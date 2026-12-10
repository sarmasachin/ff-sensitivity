import { AppError } from '../common/errors/app-error';
import { assertSafeHttpsUrl } from '../app-config/app-config-security';

// --- Start: Copy CMS live wire (Sachin) ---
export function sanitizeCopyText(raw: string, max: number): string {
  return [...(raw ?? '')]
    .filter((ch) => {
      const code = ch.codePointAt(0) ?? 0;
      if (code < 0x20 || code === 0x7f) return false;
      if (code >= 0x200b && code <= 0x200f) return false;
      if (code === 0xfeff) return false;
      return true;
    })
    .join('')
    .trim()
    .slice(0, max);
}

/** Allow newlines in multi-line marketing copy. */
export function sanitizeCopyMultiline(raw: string, max: number): string {
  return [...(raw ?? '')]
    .filter((ch) => {
      const code = ch.codePointAt(0) ?? 0;
      if (ch === '\n' || ch === '\r') return true;
      if (code < 0x20 || code === 0x7f) return false;
      if (code >= 0x200b && code <= 0x200f) return false;
      if (code === 0xfeff) return false;
      return true;
    })
    .join('')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .slice(0, max);
}

export function assertSafeCopyText(text: string, field: string) {
  const lower = text.toLowerCase();
  if (
    lower.includes('javascript:') ||
    lower.includes('data:text/html') ||
    /<script[\s>]/i.test(text)
  ) {
    throw new AppError(
      'COPY_UNSAFE_TEXT',
      `${field} contains disallowed content.`,
      400,
    );
  }
}

/** Footer may be plain text or https URL — never http / private hosts. */
export function assertSafeFooterLine(raw: string): string {
  const text = sanitizeCopyText(raw, 300);
  if (!text) {
    throw new AppError('COPY_BAD_FOOTER', 'Share footer line is required.', 400);
  }
  assertSafeCopyText(text, 'Share footer');
  if (/^https?:\/\//i.test(text)) {
    return assertSafeHttpsUrl(text, 'Share footer');
  }
  return text;
}

export function assertAllowedPlaceholders(template: string) {
  const found = template.match(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g) ?? [];
  for (const token of found) {
    const key = token.replace(/[{}]/g, '').trim();
    if (key !== 'device' && key !== 'settings') {
      throw new AppError(
        'COPY_BAD_PLACEHOLDER',
        `Unknown placeholder {{${key}}}. Only {{device}} and {{settings}} are allowed.`,
        400,
      );
    }
  }
}

/** Collapse {{ device }} → {{device}} so clients can match exact tokens. */
export function normalizePlaceholders(template: string): string {
  return template.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_m, key: string) => `{{${key}}}`,
  );
}

export const PLAY_STORE_SHARE_URL =
  'https://play.google.com/store/apps/details?id=com.ffsensitivity.app';

/** Share text must open the app. The marketing site is not the app listing. */
export function shareLinkForApp(footerLine: string): string {
  const text = footerLine.trim();
  if (!text) return PLAY_STORE_SHARE_URL;
  if (!/^https?:\/\//i.test(text)) return text;
  try {
    const host = new URL(text).hostname.replace(/\.$/, '').toLowerCase();
    if (
      host === 'sensitivitysettings.com' ||
      host === 'www.sensitivitysettings.com'
    ) {
      return PLAY_STORE_SHARE_URL;
    }
  } catch {
    return text;
  }
  return text;
}

export const DEFAULT_COPY_CONFIG = {
  rate: {
    enabled: true,
    title: 'Enjoying FF Sensitivity?',
    body: 'A quick Play Store rating helps more players find accurate sensitivity settings.',
    primaryCta: 'Rate on Play Store',
    secondaryCta: 'Not now',
    minSessions: 3,
  },
  share: {
    sheetTitle: 'Share sensitivity',
    bodyTemplate:
      'My Free Fire sensitivity for {{device}} — generated with FF Sensitivity.\n\n{{settings}}\n\nGet yours:',
    footerLine: PLAY_STORE_SHARE_URL,
    hashtags: '#FreeFire #FFSensitivity',
  },
  about: {
    headline: 'FF Sensitivity Settings',
    blurb:
      'FF Sensitivity Settings is a mobile companion built for Free Fire players who want cleaner aim, smarter controls, and a faster setup — without guesswork.\n\n' +
      'The app helps you find device-aware sensitivity, HUD and graphics guidance, safe DPI limits, stylish names, daily challenges with rewards, a coin shop, redeem codes, and shareable sensitivity cards — all in one place.\n\n' +
      'This is an independent fan-made utility. It is not owned by, affiliated with, or endorsed by Garena or any game publisher. Always follow Free Fire’s rules and fair-play policy.',
    versionPrefix: 'Version',
    websiteCta: 'Our website',
    privacyCta: 'Read privacy policy',
  },
  legal: {
    privacyLabel: 'Privacy policy',
    termsLabel: 'Terms of use',
    supportLabel: 'Contact support',
    storeLabel: 'Rate on Google Play',
  },
  tabs: {
    home: 'Home',
    redeem: 'Redeem',
    stylish: 'Stylish',
  },
};
// --- End: Copy CMS live wire (Sachin) ---
