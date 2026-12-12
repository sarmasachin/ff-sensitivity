/** Shared Play / Open links for ops emails. Gmail blocks intent: — use HTTPS only. */
export const PACKAGE_ID = 'com.ffsensitivity.app';
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`;
export const RATE_URL = `${PLAY_STORE_URL}&showAllReviews=true`;

/**
 * Email-safe Open App URL (https).
 * Hits API bridge which launches the app on Android, else Play Store.
 * Override with OPEN_APP_PUBLIC_URL if the public API host differs.
 */
export const OPEN_APP_URL = (
  process.env.OPEN_APP_PUBLIC_URL?.trim() ||
  'https://api.sensitivitysettings.com/api/v1/app/open'
).replace(/\/$/, '');

/** HTML page served at GET /api/v1/app/open */
export function openAppBridgeHtml(): string {
  const play = PLAY_STORE_URL;
  const intent =
    `intent:#Intent;action=android.intent.action.MAIN;` +
    `category=android.intent.category.LAUNCHER;` +
    `package=${PACKAGE_ID};` +
    `S.browser_fallback_url=${encodeURIComponent(play)};end`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Open FF Capudo Sensitivity</title>
  <script>
(function () {
  var play = ${JSON.stringify(play)};
  var intent = ${JSON.stringify(intent)};
  var ua = navigator.userAgent || "";
  if (/Android/i.test(ua)) {
    window.location.href = intent;
    setTimeout(function () { window.location.href = play; }, 1500);
  } else {
    window.location.href = play;
  }
})();
  </script>
</head>
<body style="margin:0;font-family:Arial,'Helvetica Neue',sans-serif;background:#f1f5f9;color:#0f172a;">
  <div style="max-width:420px;margin:48px auto;padding:24px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;text-align:center;">
    <div style="font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#64748b;">FF Capudo Sensitivity</div>
    <p style="margin:14px 0 0;font-size:16px;font-weight:700;">Opening the app…</p>
    <p style="margin:10px 0 0;font-size:13px;line-height:20px;color:#64748b;">If nothing happens, open it from Google Play.</p>
    <p style="margin:22px 0 0;">
      <a href="${play}" style="display:inline-block;background:#0b1220;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:12px;">Open on Google Play</a>
    </p>
  </div>
</body>
</html>`;
}
