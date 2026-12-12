"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.welcomeEmail = welcomeEmail;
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
const OPEN_APP_URL = `intent:#Intent;action=android.intent.action.MAIN;` +
    `category=android.intent.category.LAUNCHER;` +
    `package=${PACKAGE_ID};` +
    `S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`;
const RATE_URL = `${PLAY_STORE_URL}&showAllReviews=true`;
function welcomeEmail(input) {
    const name = input.displayName.trim() || 'Player';
    const returning = Boolean(input.returning);
    const subject = returning
        ? 'Welcome back to FF Capudo Sensitivity'
        : 'Welcome to FF Capudo Sensitivity';
    const heading = returning ? 'Welcome back' : 'Welcome aboard';
    const lead = returning
        ? `Dear ${name}, welcome back. Your FF Capudo Sensitivity account is ready again — a fresh start with premium tools built for accurate Free Fire headshots.`
        : `Dear ${name}, welcome to FF Capudo Sensitivity. We’re glad you’re here. Your account is ready — explore FF Premium paid sensitivity crafted for cleaner aim and higher headshot accuracy.`;
    const text = [
        lead,
        '',
        'Ready to OB56 Update',
        '',
        'Why players choose FF Capudo Sensitivity',
        'Free Fire rewards precision. The right sensitivity keeps your crosshair steady on the head, shortens flick recovery, and makes mid-range fights feel controlled — not lucky.',
        '',
        'FF Premium paid sensitivity (unlock in-app)',
        '• Best Premium Sensi — balanced control for consistent headshot tracking',
        '• Premium Sensi Pro Max — deeper device-tuned values for competitive aim',
        '• One Tap Premium Sensi — headshot-first path for precise mid-range taps',
        '',
        'Also inside the app',
        '• Calculate sensitivity for your device and play style',
        '• Compare with Free Fire and save what works',
        '• Community, Redeem, and Daily Challenge',
        '',
        'Open the app anytime to continue. If you enjoy FF Capudo Sensitivity, a Play Store rating helps other players find accurate settings.',
        '',
        `Open / install: ${PLAY_STORE_URL}`,
        `Rate on Play Store: ${RATE_URL}`,
        '',
        '— FF Capudo Sensitivity Team',
    ].join('\n');
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;background:#f1f5f9;font-family:Arial,'Helvetica Neue',sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(15,23,42,.08);">
        <tr>
          <td style="background:#0b1220;padding:28px 32px;">
            <div style="font-size:12px;font-weight:700;letter-spacing:1.6px;color:#93c5fd;text-transform:uppercase;">FF Capudo Sensitivity</div>
            <div style="margin-top:7px;font-size:22px;font-weight:700;color:#ffffff;">Welcome</div>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 32px 12px;">
            <div style="font-size:22px;line-height:30px;font-weight:700;color:#0f172a;">${escapeHtml(heading)}</div>
            <p style="margin:12px 0 0;font-size:14px;line-height:22px;color:#64748b;">FF Premium sensitivity for accurate Free Fire headshots</p>
            <div style="margin-top:14px;font-size:26px;line-height:32px;font-weight:800;letter-spacing:0.2px;color:#0f172a;">Ready to OB56 Update</div>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 32px 8px;">
            <div style="border-left:3px solid #10b981;background:#ecfdf5;padding:14px 16px;font-size:14px;line-height:22px;color:#065f46;">
              ${returning
        ? `Dear <strong>${escapeHtml(name)}</strong>, welcome back. Your <strong>FF Capudo Sensitivity</strong> account is ready again — a fresh start with premium tools built for accurate Free Fire headshots.`
        : `Dear <strong>${escapeHtml(name)}</strong>, welcome to <strong>FF Capudo Sensitivity</strong>. We’re glad you’re here. Your account is ready — explore <strong>FF Premium</strong> paid sensitivity crafted for cleaner aim and higher headshot accuracy.`}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 32px 6px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94a3b8;">Why it matters</div>
            <p style="margin:10px 0 0;font-size:14px;line-height:23px;color:#475569;">
              Free Fire rewards precision. The right sensitivity keeps your crosshair steady on the head, shortens flick recovery, and makes mid-range fights feel controlled — not lucky. <strong>FF Capudo Sensitivity</strong> is built around that goal: calibrated values that support <strong>accurate headshots</strong> on your device, not one-size-fits-all numbers.
            </p>
            <p style="margin:12px 0 0;font-size:14px;line-height:23px;color:#475569;">
              When you are ready for a sharper edge, unlock <strong>FF Premium paid sensitivity</strong> in the app. Each path is tuned for different play styles — from balanced tracking to headshot-first one-tap aim — so you can move from good sprays to cleaner, more consistent kills.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 32px 8px;">
            <div style="border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;background:#f8fafc;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94a3b8;">FF Premium paid sensitivity</div>
              <p style="margin:10px 0 0;font-size:13px;line-height:20px;color:#64748b;">Unlock in-app when you want the strongest headshot-focused setups:</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:12px;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
                    <div style="font-size:14px;font-weight:700;color:#0f172a;">Best Premium Sensi</div>
                    <div style="margin-top:4px;font-size:13px;line-height:20px;color:#64748b;">Balanced control for steady tracking and reliable headshot accuracy in everyday ranked play.</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
                    <div style="font-size:14px;font-weight:700;color:#0f172a;">Premium Sensi Pro Max</div>
                    <div style="margin-top:4px;font-size:13px;line-height:20px;color:#64748b;">Deeper, device-tuned values for competitive aim — sharper micro-adjustments when every pixel counts.</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0 0;">
                    <div style="font-size:14px;font-weight:700;color:#0f172a;">One Tap Premium Sensi</div>
                    <div style="margin-top:4px;font-size:13px;line-height:20px;color:#64748b;">Headshot-first path for precise mid-range taps — built for players who win fights with accuracy, not spray.</div>
                  </td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 32px 12px;">
            <div style="border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;background:#ffffff;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94a3b8;">Also in the app</div>
              <ul style="margin:12px 0 0;padding-left:18px;font-size:14px;line-height:22px;color:#475569;">
                <li>Calculate sensitivity for your device and play style</li>
                <li>Compare with Free Fire and save what works</li>
                <li>Explore Community, Redeem, and Daily Challenge</li>
              </ul>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 32px 28px;">
            <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;">
              <tr>
                <td align="center" style="padding:0 4px 10px;">
                  <a href="${OPEN_APP_URL}" style="display:inline-block;min-width:200px;background:#0b1220;color:#ffffff;font-size:14px;font-weight:700;line-height:20px;text-decoration:none;padding:14px 22px;border-radius:12px;">Open App</a>
                </td>
              </tr>
              <tr>
                <td align="center" style="padding:0 4px;">
                  <a href="${RATE_URL}" style="display:inline-block;min-width:200px;background:#ffffff;color:#0b1220;font-size:14px;font-weight:700;line-height:20px;text-decoration:none;padding:13px 22px;border-radius:12px;border:1px solid #cbd5e1;">Rate on Play Store</a>
                </td>
              </tr>
            </table>
            <p style="margin:14px 0 0;font-size:12px;line-height:18px;color:#94a3b8;text-align:center;">If Open App does not launch, get FF Capudo Sensitivity on <a href="${PLAY_STORE_URL}" style="color:#2563eb;text-decoration:none;">Google Play</a>.</p>
            <p style="margin:18px 0 0;font-size:13px;line-height:20px;color:#94a3b8;">— FF Capudo Sensitivity Team</p>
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
    return { subject, text, html };
}
//# sourceMappingURL=welcome-email.js.map