/**
 * Welcome mail admin kill-switch: App config save + login gate.
 * Spies sendWelcome (no real SMTP).
 */
import { PrismaClient } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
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
  const col = await prisma.$queryRawUnsafe<Array<{ column_name: string }>>(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'app_config' AND column_name = 'welcome_mail_enabled'`,
  );
  col.length === 1
    ? pass('DB column welcome_mail_enabled exists')
    : fail('DB column welcome_mail_enabled exists');

  const tpl = welcomeEmail({ displayName: 'Sachin', returning: false });
  const need = [
    'Ready to OB56 Update',
    'FF Premium paid sensitivity',
    'accurate headshots',
    'Best Premium Sensi',
    'Premium Sensi Pro Max',
    'One Tap Premium Sensi',
    'Open App',
    'Rate on Play Store',
  ];
  const miss = need.filter((k) => !tpl.html.includes(k));
  miss.length === 0
    ? pass('welcome template complete')
    : fail('welcome template complete', miss.join(','));

  const { NestFactory } = require('@nestjs/core');
  const { AppModule } = require('../src/app.module');
  const { UserAuthService } = require('../src/user-auth/user-auth.service');
  const { WelcomeMailService } = require('../src/user-auth/welcome-mail.service');
  const { AppConfigService } = require('../src/app-config/app-config.service');

  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();
  const auth = app.get(UserAuthService) as {
    loginWithGoogle: (d: { idToken: string }) => Promise<{
      user: { id: string };
    }>;
  };
  const welcome = app.get(WelcomeMailService) as {
    sendWelcome: (input: unknown) => Promise<boolean>;
  };
  const appConfig = app.get(AppConfigService) as {
    adminGet: () => Promise<{ status: { welcomeMailEnabled: boolean } }>;
    adminSave: (
      adminId: string,
      dto: unknown,
    ) => Promise<{ status: { welcomeMailEnabled: boolean } }>;
    isWelcomeMailEnabled: () => Promise<boolean>;
  };

  const calls: unknown[] = [];
  welcome.sendWelcome = async (input) => {
    calls.push(input);
    return true;
  };

  const stamp = Date.now().toString(36);
  const userIds: string[] = [];
  let prevEnabled = true;
  const adminRow = await prisma.admin.findFirst({
    where: { isActive: true },
    select: { id: true },
    orderBy: { createdAt: 'asc' },
  });
  if (!adminRow) {
    fail('active admin exists for adminSave audit');
    await app.close();
    await prisma.$disconnect();
    process.exit(1);
  }
  pass('active admin for adminSave', adminRow.id.slice(0, 8));

  try {
    const before = await appConfig.adminGet();
    prevEnabled = before.status.welcomeMailEnabled !== false;
    typeof before.status.welcomeMailEnabled === 'boolean'
      ? pass('adminGet exposes welcomeMailEnabled', String(before.status.welcomeMailEnabled))
      : fail('adminGet exposes welcomeMailEnabled');

    const base = await appConfig.adminGet();
    const savedOff = await appConfig.adminSave(adminRow.id, {
      ...base,
      status: { ...base.status, welcomeMailEnabled: false },
    });
    savedOff.status.welcomeMailEnabled === false &&
    (await appConfig.isWelcomeMailEnabled()) === false
      ? pass('adminSave OFF persists')
      : fail('adminSave OFF persists', JSON.stringify(savedOff.status));

    googlePayload = {
      sub: `e2e-w-admin-off-${stamp}`,
      email: `e2e.w.admin.off.${stamp}@example.com`,
      email_verified: true,
      name: 'Off User',
      picture: 'https://example.com/a.png',
    };
    const offUser = await auth.loginWithGoogle({ idToken: 't' });
    userIds.push(offUser.user.id);
    calls.length === 0
      ? pass('new login with toggle OFF sends 0 mails')
      : fail('new login with toggle OFF sends 0 mails', `calls=${calls.length}`);

    const savedOn = await appConfig.adminSave(adminRow.id, {
      ...base,
      status: { ...base.status, welcomeMailEnabled: true },
    });
    savedOn.status.welcomeMailEnabled === true &&
    (await appConfig.isWelcomeMailEnabled()) === true
      ? pass('adminSave ON persists')
      : fail('adminSave ON persists');

    googlePayload = {
      sub: `e2e-w-admin-on-${stamp}`,
      email: `e2e.w.admin.on.${stamp}@example.com`,
      email_verified: true,
      name: 'On User',
      picture: 'https://example.com/a.png',
    };
    const onUser = await auth.loginWithGoogle({ idToken: 't' });
    userIds.push(onUser.user.id);
    calls.length === 1
      ? pass('new login with toggle ON sends welcome once', `calls=${calls.length}`)
      : fail('new login with toggle ON sends welcome once', `calls=${calls.length}`);

    await auth.loginWithGoogle({ idToken: 't' });
    calls.length === 1
      ? pass('2nd login still once-only with toggle ON')
      : fail('2nd login still once-only with toggle ON', `calls=${calls.length}`);
  } finally {
    try {
      const cur = await appConfig.adminGet();
      await appConfig.adminSave(adminRow.id, {
        ...cur,
        status: { ...cur.status, welcomeMailEnabled: prevEnabled },
      });
    } catch {
      await prisma.appConfig.update({
        where: { id: 1 },
        data: { welcomeMailEnabled: prevEnabled },
      });
    }
    for (const id of userIds) {
      await prisma.user.delete({ where: { id } }).catch(() => {});
    }
    await app.close();
    await prisma.$disconnect();
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(
    `\n--- Summary ---\nTotal: ${checks.length}  Pass: ${checks.length - failed.length}  Fail: ${failed.length}`,
  );
  if (failed.length) process.exit(1);
  console.log('WELCOME_ADMIN_TOGGLE_E2E_OK');
}

main().catch(async (e) => {
  console.error(e);
  try {
    await prisma.$disconnect();
  } catch {}
  process.exit(1);
});
