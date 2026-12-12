"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.communityApprovedEmail = communityApprovedEmail;
exports.communityRejectedEmail = communityRejectedEmail;
function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}
const PACKAGE_ID = 'com.ffsensitivity.app';
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`;
const PLAY_STORE_RATE_URL = `${PLAY_STORE_URL}&showAllReviews=true`;
const OPEN_APP_URL = `intent:#Intent;action=android.intent.action.MAIN;` +
    `category=android.intent.category.LAUNCHER;` +
    `package=${PACKAGE_ID};` +
    `S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`;
function ctaButtonsHtml() {
    return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:26px;width:100%;">
  <tr>
    <td align="center" style="padding:0 4px 10px;">
      <a href="${OPEN_APP_URL}" style="display:inline-block;min-width:200px;background:#0b1220;color:#ffffff;font-size:14px;font-weight:700;line-height:20px;text-decoration:none;padding:14px 22px;border-radius:12px;">Open App</a>
    </td>
  </tr>
  <tr>
    <td align="center" style="padding:0 4px;">
      <a href="${PLAY_STORE_RATE_URL}" style="display:inline-block;min-width:200px;background:#ffffff;color:#0b1220;font-size:14px;font-weight:700;line-height:20px;text-decoration:none;padding:13px 22px;border-radius:12px;border:1px solid #cbd5e1;">Rate on Play Store</a>
    </td>
  </tr>
</table>
<p style="margin:14px 0 0;font-size:12px;line-height:18px;color:#94a3b8;text-align:center;">If Open App does not launch, get FF Capudo Sensitivity on <a href="${PLAY_STORE_URL}" style="color:#2563eb;text-decoration:none;">Google Play</a>.</p>`;
}
function ctaButtonsText() {
    return [
        'Open App (installs from Play Store if needed):',
        PLAY_STORE_URL,
        '',
        'Rate on Play Store:',
        PLAY_STORE_RATE_URL,
    ].join('\n');
}
function shell(opts) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;background:#f1f5f9;font-family:Arial,'Helvetica Neue',sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(15,23,42,.08);">
        <tr>
          <td style="background:#0b1220;padding:28px 32px;">
            <div style="font-size:12px;font-weight:700;letter-spacing:1.6px;color:#93c5fd;text-transform:uppercase;">FF Capudo Sensitivity</div>
            <div style="margin-top:7px;font-size:22px;font-weight:700;color:#ffffff;">Community</div>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 32px 12px;">
            <div style="font-size:22px;line-height:30px;font-weight:700;color:#0f172a;">${escapeHtml(opts.heading)}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 32px 34px;">
            <div style="border-left:3px solid ${opts.accentBorder};background:${opts.accentBg};padding:13px 14px;font-size:14px;line-height:22px;color:${opts.accentText};">
              ${opts.bodyHtml}
            </div>
            <p style="margin:22px 0 0;font-size:13px;line-height:21px;color:#64748b;">Open <strong>FF Capudo Sensitivity</strong> → Community to view your submission.</p>
            ${ctaButtonsHtml()}
          </td>
        </tr>
        <tr>
          <td style="border-top:1px solid #e2e8f0;background:#f8fafc;padding:20px 32px;font-size:12px;line-height:18px;color:#94a3b8;">
            <a href="https://sensitivitysettings.com" style="color:#2563eb;text-decoration:none;">sensitivitysettings.com</a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
function communityApprovedEmail(input) {
    const name = input.displayName.trim() || 'Player';
    const ign = input.playerName.trim() || 'your profile';
    const featured = Boolean(input.featured);
    const subject = featured
        ? 'Your sensitivity has been featured — FF Capudo Sensitivity'
        : 'Your sensitivity has been approved — FF Capudo Sensitivity';
    const heading = featured
        ? 'Featured in Community'
        : 'Approved for Community';
    const text = [
        `Dear ${name},`,
        '',
        featured
            ? `Congratulations. Your sensitivity submission for Free Fire name “${ign}” has been approved and selected as a featured Community highlight.`
            : `Congratulations. Your sensitivity submission for Free Fire name “${ign}” has been reviewed and approved by our team.`,
        '',
        featured
            ? 'It is now published with Featured placement so more players can discover your settings.'
            : 'It is now live in Community for other players to explore and learn from.',
        '',
        'Thank you for contributing to FF Capudo Sensitivity. We appreciate the care you put into sharing accurate, useful settings.',
        '',
        ctaButtonsText(),
        '',
        '— FF Capudo Sensitivity Team',
    ].join('\n');
    const html = shell({
        title: subject,
        eyebrow: 'Community',
        heading,
        accentBorder: '#10b981',
        accentBg: '#ecfdf5',
        accentText: '#065f46',
        bodyHtml: featured
            ? `Dear <strong>${escapeHtml(name)}</strong>,<br><br>Congratulations. Your sensitivity submission for Free Fire name <strong>${escapeHtml(ign)}</strong> has been <strong>approved</strong> and selected as a <strong>Featured</strong> Community highlight.<br><br>It is now published with Featured placement so more players can discover your settings.<br><br>Thank you for contributing to FF Capudo Sensitivity.`
            : `Dear <strong>${escapeHtml(name)}</strong>,<br><br>Congratulations. Your sensitivity submission for Free Fire name <strong>${escapeHtml(ign)}</strong> has been reviewed and <strong>approved</strong> by our team.<br><br>It is now live in Community for other players to explore and learn from.<br><br>Thank you for contributing to FF Capudo Sensitivity.`,
    });
    return { subject, text, html };
}
function communityRejectedEmail(input) {
    const name = input.displayName.trim() || 'Player';
    const ign = input.playerName.trim() || 'your profile';
    const note = input.note.trim() ||
        'Please review your sensitivity details and submit an updated entry.';
    const subject = 'Action needed on your Community submission — FF Capudo Sensitivity';
    const text = [
        `Dear ${name},`,
        '',
        `Thank you for submitting your sensitivity for Free Fire name “${ign}”. After review, we were unable to approve this entry at this time.`,
        '',
        `Review note: ${note}`,
        '',
        'Please update your submission in the app with accurate details, then resubmit for another review. Clear, consistent information helps the whole community.',
        '',
        'We look forward to your updated entry.',
        '',
        ctaButtonsText(),
        '',
        '— FF Capudo Sensitivity Team',
    ].join('\n');
    const html = shell({
        title: subject,
        eyebrow: 'Community',
        heading: 'Update requested',
        accentBorder: '#f59e0b',
        accentBg: '#fffbeb',
        accentText: '#78350f',
        bodyHtml: `Dear <strong>${escapeHtml(name)}</strong>,<br><br>Thank you for submitting your sensitivity for Free Fire name <strong>${escapeHtml(ign)}</strong>. After review, we were unable to approve this entry at this time.<br><br><strong>Review note:</strong> ${escapeHtml(note)}<br><br>Please update your submission in the app with accurate details, then resubmit for another review.<br><br>We look forward to your updated entry.`,
    });
    return { subject, text, html };
}
//# sourceMappingURL=community-moderation-email.js.map