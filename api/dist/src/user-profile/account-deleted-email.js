"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountDeletedEmail = accountDeletedEmail;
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
function accountDeletedEmail(input) {
    const name = input.displayName.trim() || 'Player';
    const email = input.email.trim();
    const subject = 'Your FF Capudo Sensitivity account has been deleted';
    const text = [
        `Dear ${name},`,
        '',
        'This email confirms that your FF Capudo Sensitivity account and associated app data have been deleted as requested.',
        '',
        'What this means:',
        '• Your profile, coins, community posts, and related activity were removed from the app.',
        '• You are signed out on this account.',
        '• You may create a fresh experience later by signing in again with the same Google account, unless access is restricted by policy.',
        '',
        `Account email on file: ${email || 'your Google email'}`,
        '',
        'If you did not request this deletion, contact support through the app or website as soon as possible.',
        '',
        'Thank you for trying FF Capudo Sensitivity.',
        '',
        '— FF Capudo Sensitivity Team',
        '',
        `Get the app again anytime: ${PLAY_STORE_URL}`,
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
            <div style="margin-top:7px;font-size:22px;font-weight:700;color:#ffffff;">Account</div>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 32px 12px;">
            <div style="font-size:22px;line-height:30px;font-weight:700;color:#0f172a;">Account deleted</div>
            <p style="margin:12px 0 0;font-size:14px;line-height:22px;color:#64748b;">Confirmation of your deletion request</p>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 32px 8px;">
            <div style="border-left:3px solid #64748b;background:#f8fafc;padding:14px 16px;font-size:14px;line-height:22px;color:#334155;">
              Dear <strong>${escapeHtml(name)}</strong>,<br><br>
              This email confirms that your <strong>FF Capudo Sensitivity</strong> account and associated app data have been deleted as requested.
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 32px 12px;">
            <div style="border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;background:#ffffff;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94a3b8;">What this means</div>
              <ul style="margin:12px 0 0;padding-left:18px;font-size:14px;line-height:22px;color:#475569;">
                <li>Your profile, coins, community posts, and related activity were removed.</li>
                <li>You are signed out on this account.</li>
                <li>You may sign in again later with the same Google account to start fresh, unless access is restricted by policy.</li>
              </ul>
              <p style="margin:14px 0 0;font-size:13px;line-height:20px;color:#64748b;">Account email on file: <strong style="color:#0f172a;">${escapeHtml(email || 'your Google email')}</strong></p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 32px 28px;">
            <div style="border-left:3px solid #f59e0b;background:#fffbeb;padding:13px 14px;font-size:13px;line-height:20px;color:#78350f;">
              If you did not request this deletion, contact support through the app or website as soon as possible.
            </div>
            <p style="margin:18px 0 0;font-size:14px;line-height:22px;color:#475569;">Thank you for trying FF Capudo Sensitivity.</p>
            <p style="margin:8px 0 0;font-size:13px;line-height:20px;color:#94a3b8;">— FF Capudo Sensitivity Team</p>
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:22px;width:100%;">
              <tr>
                <td align="center">
                  <a href="${PLAY_STORE_URL}" style="display:inline-block;min-width:200px;background:#0b1220;color:#ffffff;font-size:14px;font-weight:700;line-height:20px;text-decoration:none;padding:14px 22px;border-radius:12px;">Get the app on Play Store</a>
                </td>
              </tr>
            </table>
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
//# sourceMappingURL=account-deleted-email.js.map