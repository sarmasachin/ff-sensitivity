export type CopyTabId = "rate" | "share" | "about" | "legal" | "tabs";

export type CopyRateConfig = {
  enabled: boolean;
  title: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
  minSessions: number;
};

export type CopyShareConfig = {
  sheetTitle: string;
  bodyTemplate: string;
  footerLine: string;
  hashtags: string;
};

export type CopyAboutConfig = {
  headline: string;
  blurb: string;
  versionPrefix: string;
  websiteCta: string;
  privacyCta: string;
};

export type CopyLegalConfig = {
  privacyLabel: string;
  termsLabel: string;
  supportLabel: string;
  storeLabel: string;
};

export type CopyTabsConfig = {
  home: string;
  redeem: string;
  stylish: string;
};

export type CopyRemoteConfig = {
  rate: CopyRateConfig;
  share: CopyShareConfig;
  about: CopyAboutConfig;
  legal: CopyLegalConfig;
  tabs: CopyTabsConfig;
};

export const COPY_DEFAULT_CONFIG: CopyRemoteConfig = {
  rate: {
    enabled: true,
    title: "Enjoying FF Sensitivity?",
    body: "A quick Play Store rating helps more players find accurate sensitivity settings.",
    primaryCta: "Rate on Play Store",
    secondaryCta: "Not now",
    minSessions: 3,
  },
  share: {
    sheetTitle: "Share sensitivity",
    bodyTemplate:
      "My Free Fire sensitivity for {{device}} — generated with FF Sensitivity.\n\n{{settings}}\n\nGet yours:",
    footerLine:
      "https://play.google.com/store/apps/details?id=com.ffsensitivity.app",
    hashtags: "#FreeFire #FFSensitivity",
  },
  about: {
    headline: "FF Sensitivity Settings",
    blurb:
      "FF Sensitivity Settings is a mobile companion built for Free Fire players who want cleaner aim, smarter controls, and a faster setup — without guesswork.\n\n" +
      "The app helps you find device-aware sensitivity, HUD and graphics guidance, safe DPI limits, stylish names, daily challenges with rewards, a coin shop, redeem codes, and shareable sensitivity cards — all in one place.\n\n" +
      "This is an independent fan-made utility. It is not owned by, affiliated with, or endorsed by Garena or any game publisher. Always follow Free Fire’s rules and fair-play policy.",
    versionPrefix: "Version",
    websiteCta: "Our website",
    privacyCta: "Read privacy policy",
  },
  legal: {
    privacyLabel: "Privacy policy",
    termsLabel: "Terms of use",
    supportLabel: "Contact support",
    storeLabel: "Rate on Google Play",
  },
  tabs: {
    home: "Home",
    redeem: "Redeem",
    stylish: "Stylish",
  },
};

export const COPY_CAPABILITIES = [
  {
    title: "Rate-app prompt",
    body: "Title, body, CTAs, and session gate pushed to Android without a store release.",
  },
  {
    title: "Share sheet",
    body: "Sensitivity share text templates with device/settings placeholders and footer URL.",
  },
  {
    title: "About blurbs",
    body: "About screen headline, description, and action labels for website / privacy.",
  },
  {
    title: "Legal labels",
    body: "Drawer and footer link labels — URLs stay on the App page; copy lives here.",
  },
  {
    title: "Validation",
    body: "Required fields, safe text, https footer, and placeholder checks before publish.",
  },
  {
    title: "Live Nest wire",
    body: "PUT /api/v1/admin/copy publishes to GET /api/v1/app/copy for Android.",
  },
] as const;

export function computeCopyStats(config: CopyRemoteConfig) {
  const sections = 4;
  const rateOn = config.rate.enabled ? 1 : 0;
  const filled =
    (config.rate.title.trim() ? 1 : 0) +
    (config.share.bodyTemplate.trim() ? 1 : 0) +
    (config.about.blurb.trim() ? 1 : 0) +
    (config.legal.privacyLabel.trim() ? 1 : 0);
  const chars =
    config.rate.title.length +
    config.rate.body.length +
    config.share.bodyTemplate.length +
    config.about.blurb.length;
  return {
    sections,
    rateOn,
    filled,
    chars,
    minSessions: config.rate.minSessions,
  };
}

export function validateCopyRate(rate: CopyRateConfig): string | null {
  if (!rate.title.trim()) return "Rate prompt title is required.";
  if (!rate.body.trim()) return "Rate prompt body is required.";
  if (!rate.primaryCta.trim()) return "Primary CTA is required.";
  if (!rate.secondaryCta.trim()) return "Secondary CTA is required.";
  if (!Number.isFinite(rate.minSessions) || rate.minSessions < 1) {
    return "Min sessions must be ≥ 1.";
  }
  return null;
}

export function validateCopyShare(share: CopyShareConfig): string | null {
  if (!share.sheetTitle.trim()) return "Share sheet title is required.";
  if (!share.bodyTemplate.trim()) return "Share body template is required.";
  if (!share.bodyTemplate.includes("{{settings}}")) {
    return "Share body must include {{settings}} placeholder.";
  }
  if (!share.footerLine.trim()) return "Share footer line is required.";
  return null;
}

export function validateCopyAbout(about: CopyAboutConfig): string | null {
  if (!about.headline.trim()) return "About headline is required.";
  if (!about.blurb.trim()) return "About blurb is required.";
  if (!about.websiteCta.trim()) return "Website CTA label is required.";
  if (!about.privacyCta.trim()) return "Privacy CTA label is required.";
  return null;
}

export function validateCopyTabs(tabs: CopyTabsConfig): string | null {
  const home = tabs.home.trim();
  const redeem = tabs.redeem.trim();
  const stylish = tabs.stylish.trim();
  if (!home || !redeem || !stylish) return "Each home tab label is required.";
  if (home.length > 16 || redeem.length > 16 || stylish.length > 16) {
    return "Each home tab label must be 16 characters or fewer.";
  }
  return null;
}

export function validateCopyLegal(legal: CopyLegalConfig): string | null {
  if (!legal.privacyLabel.trim()) return "Privacy label is required.";
  if (!legal.termsLabel.trim()) return "Terms label is required.";
  if (!legal.supportLabel.trim()) return "Support label is required.";
  if (!legal.storeLabel.trim()) return "Store label is required.";
  return null;
}
