"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_COPY_CONFIG = exports.PLAY_STORE_SHARE_URL = void 0;
exports.sanitizeCopyText = sanitizeCopyText;
exports.sanitizeCopyMultiline = sanitizeCopyMultiline;
exports.assertSafeCopyText = assertSafeCopyText;
exports.assertSafeFooterLine = assertSafeFooterLine;
exports.assertAllowedPlaceholders = assertAllowedPlaceholders;
exports.normalizePlaceholders = normalizePlaceholders;
exports.shareLinkForApp = shareLinkForApp;
const app_error_1 = require("../common/errors/app-error");
const app_config_security_1 = require("../app-config/app-config-security");
function sanitizeCopyText(raw, max) {
    return [...(raw ?? '')]
        .filter((ch) => {
        const code = ch.codePointAt(0) ?? 0;
        if (code < 0x20 || code === 0x7f)
            return false;
        if (code >= 0x200b && code <= 0x200f)
            return false;
        if (code === 0xfeff)
            return false;
        return true;
    })
        .join('')
        .trim()
        .slice(0, max);
}
function sanitizeCopyMultiline(raw, max) {
    return [...(raw ?? '')]
        .filter((ch) => {
        const code = ch.codePointAt(0) ?? 0;
        if (ch === '\n' || ch === '\r')
            return true;
        if (code < 0x20 || code === 0x7f)
            return false;
        if (code >= 0x200b && code <= 0x200f)
            return false;
        if (code === 0xfeff)
            return false;
        return true;
    })
        .join('')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .trim()
        .slice(0, max);
}
function assertSafeCopyText(text, field) {
    const lower = text.toLowerCase();
    if (lower.includes('javascript:') ||
        lower.includes('data:text/html') ||
        /<script[\s>]/i.test(text)) {
        throw new app_error_1.AppError('COPY_UNSAFE_TEXT', `${field} contains disallowed content.`, 400);
    }
}
function assertSafeFooterLine(raw) {
    const text = sanitizeCopyText(raw, 300);
    if (!text) {
        throw new app_error_1.AppError('COPY_BAD_FOOTER', 'Share footer line is required.', 400);
    }
    assertSafeCopyText(text, 'Share footer');
    if (/^https?:\/\//i.test(text)) {
        return (0, app_config_security_1.assertSafeHttpsUrl)(text, 'Share footer');
    }
    return text;
}
function assertAllowedPlaceholders(template) {
    const found = template.match(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g) ?? [];
    for (const token of found) {
        const key = token.replace(/[{}]/g, '').trim();
        if (key !== 'device' && key !== 'settings') {
            throw new app_error_1.AppError('COPY_BAD_PLACEHOLDER', `Unknown placeholder {{${key}}}. Only {{device}} and {{settings}} are allowed.`, 400);
        }
    }
}
function normalizePlaceholders(template) {
    return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, key) => `{{${key}}}`);
}
exports.PLAY_STORE_SHARE_URL = 'https://play.google.com/store/apps/details?id=com.ffsensitivity.app';
function shareLinkForApp(footerLine) {
    const text = footerLine.trim();
    if (!text)
        return exports.PLAY_STORE_SHARE_URL;
    if (!/^https?:\/\//i.test(text))
        return text;
    try {
        const host = new URL(text).hostname.replace(/\.$/, '').toLowerCase();
        if (host === 'sensitivitysettings.com' ||
            host === 'www.sensitivitysettings.com') {
            return exports.PLAY_STORE_SHARE_URL;
        }
    }
    catch {
        return text;
    }
    return text;
}
exports.DEFAULT_COPY_CONFIG = {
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
        bodyTemplate: 'My Free Fire sensitivity for {{device}} — generated with FF Sensitivity.\n\n{{settings}}\n\nGet yours:',
        footerLine: exports.PLAY_STORE_SHARE_URL,
        hashtags: '#FreeFire #FFSensitivity',
    },
    about: {
        headline: 'FF Sensitivity Settings',
        blurb: 'FF Sensitivity Settings is a mobile companion built for Free Fire players who want cleaner aim, smarter controls, and a faster setup — without guesswork.\n\n' +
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
//# sourceMappingURL=copy-security.js.map