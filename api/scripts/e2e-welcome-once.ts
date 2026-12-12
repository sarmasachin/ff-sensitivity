/**
 * Welcome mail: first Google login / rejoin only — never every login.
 * Mocks Google token verify; spies WelcomeMailService (no real SMTP).
 */
import { PrismaClient } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
import { welcomeMailPlan } from '../src/user-auth/welcome-once';
import { welcomeEmail } from '../src/user-auth/welcome-email';

function loadEnv() {
  const raw = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!process.env[m[1]]) process.env[m[1]] = v;
  }
}

loadEnv();

type GooglePayload = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

let googlePayload: GooglePayload | null = null;
OAuth2Client.prototype.verifyIdToken = async function () {
  if (!googlePayload) throw new Error('missing test google payload');
  return { getPayload: () => googlePayload };
};

const prisma = new PrismaClient();
const checks: { name: string; ok: boolean; detail?: string }[] = [];
function pass(name: string, detail?: string) {
  checks.push({ name, ok: true, detail });
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name: string, detail?: string) {
  checks.push({ name, ok: false, detail });
  console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function main() {
  // Pure gate
  const g1 = welcomeMailPlan(null);
  g1.send && !g1.returning
    ? pass('plan: new user sends welcome')
    : fail('plan: new user sends welcome', JSON.stringify(g1));
  const g2 = welcomeMailPlan({
    dataDeletedAt: null,
    googleBanned: false,
  });
  !g2.send
    ? pass('plan: existing active user does NOT send')
    : fail('plan: existing active user does NOT send', JSON.stringify(g2));
  const g3 = welcomeMailPlan({
    dataDeletedAt: new Date(),
    googleBanned: false,
  });
  g3.send && g3.returning
    ? pass('plan: rejoin after self-delete sends welcome-back')
    : fail('plan: rejoin after self-delete sends welcome-back', JSON.stringify(g3));
  const g4 = welcomeMailPlan({
    dataDeletedAt: new Date(),
    googleBanned: true,
  });
  !g4.send
    ? pass('plan: banned deleted seat does not welcome')
    : fail('plan: banned deleted seat does not welcome', JSON.stringify(g4));

  const tpl = welcomeEmail({ displayName: 'Sachin', returning: false });
  tpl.html.includes('FF Capudo Sensitivity') &&
  tpl.html.includes('Open App') &&
  tpl.html.includes('Rate on Play Store') &&
  tpl.html.includes('https://api.sensitivitysettings.com/api/v1/app/open') &&
  !tpl.html.includes('intent:#Intent') &&
  tpl.html.includes('FF Premium paid sensitivity') &&
  tpl.html.includes('accurate headshots') &&
  tpl.html.includes('Best Premium Sensi') &&
  tpl.html.includes('Premium Sensi Pro Max') &&
  tpl.html.includes('One Tap Premium Sensi') &&
  !/Automated/i.test(tpl.html)
    ? pass('welcome template premium + https Open App present')
    : fail('welcome template premium + https Open App present');

  const { NestFactory } = require('@nestjs/core');
  const { AppModule } = require('../src/app.module');
  const { UserAuthService } = require('../src/user-auth/user-auth.service');
  const { UserProfileService } = require('../src/user-profile/user-profile.service');
  const { WelcomeMailService } = require('../src/user-auth/welcome-mail.service');

  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();
  const auth = app.get(UserAuthService) as {
    loginWithGoogle: (d: { idToken: string }) => Promise<{
      user: { id: string; email: string };
    }>;
  };
  const profile = app.get(UserProfileService) as {
    deleteAccount: (id: string) => Promise<{ ok: boolean }>;
  };
  const welcome = app.get(WelcomeMailService) as {
    sendWelcome: (input: {
      to: string;
      displayName: string;
      returning?: boolean;
    }) => Promise<boolean>;
  };

  const calls: Array<{
    to: string;
    displayName: string;
    returning?: boolean;
  }> = [];
  welcome.sendWelcome = async (input) => {
    calls.push({ ...input });
    return true;
  };

  const stamp = Date.now().toString(36);
  const sub = `e2e-welcome-${stamp}`;
  const email = `e2e.welcome.${stamp}@example.com`;
  let userId = '';

  async function login(name: string) {
    googlePayload = {
      sub,
      email,
      email_verified: true,
      name,
      picture: 'https://example.com/w.png',
    };
    return auth.loginWithGoogle({ idToken: 'e2e-welcome-token' });
  }

  try {
    const first = await login('Welcome One');
    userId = first.user.id;
    calls.length === 1 && calls[0].returning !== true
      ? pass('1st login sends welcome once', `calls=${calls.length}`)
      : fail(
          '1st login sends welcome once',
          `calls=${calls.length} ${JSON.stringify(calls)}`,
        );

    await login('Welcome One');
    calls.length === 1
      ? pass('2nd login does NOT send again', `calls=${calls.length}`)
      : fail('2nd login does NOT send again', `calls=${calls.length}`);

    await login('Welcome One Again');
    calls.length === 1
      ? pass('3rd login still no extra mail', `calls=${calls.length}`)
      : fail('3rd login still no extra mail', `calls=${calls.length}`);

    await profile.deleteAccount(userId);
    const afterDelete = await login('Welcome Rejoin');
    userId = afterDelete.user.id;
    calls.length === 2 && calls[1].returning === true
      ? pass('rejoin after delete sends welcome-back once', `calls=${calls.length}`)
      : fail(
          'rejoin after delete sends welcome-back once',
          `calls=${calls.length} ${JSON.stringify(calls)}`,
        );

    await login('Welcome Rejoin');
    calls.length === 2
      ? pass('login after rejoin does NOT spam', `calls=${calls.length}`)
      : fail('login after rejoin does NOT spam', `calls=${calls.length}`);

    // Admin kill-switch: welcomeMailEnabled=false → no mail even on new signup
    const beforeToggle = await prisma.appConfig.findUnique({ where: { id: 1 } });
    const prevWelcome = beforeToggle?.welcomeMailEnabled ?? true;
    await prisma.appConfig.update({
      where: { id: 1 },
      data: { welcomeMailEnabled: false },
    });
    const offSub = `e2e-welcome-off-${stamp}`;
    const offEmail = `e2e.welcome.off.${stamp}@example.com`;
    const beforeOff = calls.length;
    googlePayload = {
      sub: offSub,
      email: offEmail,
      email_verified: true,
      name: 'Welcome Off',
      picture: 'https://example.com/w.png',
    };
    const offUser = await auth.loginWithGoogle({ idToken: 'e2e-welcome-off' });
    calls.length === beforeOff
      ? pass('admin toggle OFF skips welcome mail', `calls=${calls.length}`)
      : fail('admin toggle OFF skips welcome mail', `calls=${calls.length}`);
    await prisma.user.delete({ where: { id: offUser.user.id } }).catch(() => {});
    await prisma.appConfig.update({
      where: { id: 1 },
      data: { welcomeMailEnabled: prevWelcome },
    });
  } finally {
    if (userId) {
      await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    }
    await prisma.user.deleteMany({ where: { googleSub: sub } }).catch(() => {});
    await app.close();
    await prisma.$disconnect();
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(
    `\n--- Summary ---\nTotal: ${checks.length}  Pass: ${checks.length - failed.length}  Fail: ${failed.length}`,
  );
  if (failed.length) {
    process.exit(1);
  }
  console.log('WELCOME_ONCE_E2E_OK');
}

main().catch(async (e) => {
  console.error(e);
  try {
    await prisma.$disconnect();
  } catch {}
  process.exit(1);
});
