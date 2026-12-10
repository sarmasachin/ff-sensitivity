/**
 * E2E (static, no guess): why 10d+ inactive users look "not updated" on reopen.
 * Traces lastActive + Activity Feed + Screen Journey write paths.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '../..');

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function main() {
  const checks: Record<string, boolean> = {};
  const notes: string[] = [];
  const detail: Record<string, unknown> = {};

  const row = read('api/src/users/users-row.ts');
  const feed = read('api/src/users/users-activity-feed.service.ts');
  const journey = read('api/src/users/users-screen-journey.service.ts');
  const devices = read('api/src/devices/devices.service.ts');
  const auth = read('api/src/user-auth/user-auth.service.ts');
  const analyticsSec = read('api/src/analytics/analytics-security.ts');
  const analyticsSvc = read('api/src/analytics/analytics.service.ts');
  const home = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/HomeScreen.kt',
  );
  const analyticsKt = read(
    'app/src/main/java/com/ffsensitivity/app/data/remote/AnalyticsApi.kt',
  );
  const deviceRepo = read(
    'app/src/main/java/com/ffsensitivity/app/data/remote/DeviceRepository.kt',
  );
  const mainAct = read(
    'app/src/main/java/com/ffsensitivity/app/MainActivity.kt',
  );
  const deskSec = read('api/src/devices/devices-security.ts');
  const feedUi = read(
    'admin/src/components/users-desk/UsersActivityFeed.tsx',
  );

  // --- lastActive source ---
  checks.lastActive_uses_install_or_login =
    /install\.lastSeenAt/.test(row) && /user\.lastLoginAt/.test(row);
  checks.lastActive_requires_owned_install =
    /ownsInstall/.test(row) &&
    /install\.userId === user\.id/.test(row);

  // --- writers ---
  checks.heartbeat_sets_lastSeen =
    /lastSeenAt:\s*new Date\(\)/.test(devices) &&
    /devices\/heartbeat|async heartbeat|upsert/.test(devices);
  checks.login_sets_lastLogin =
    /lastLoginAt:\s*new Date\(\)/.test(auth);
  checks.heartbeat_tracks_home_open =
    /name:\s*'home_open'/.test(devices);

  // --- app call sites ---
  checks.app_home_calls_heartbeat =
    /DeviceRepository\.syncHeartbeat\(context\)/.test(home);
  checks.app_heartbeat_needs_token =
    /accessToken\(\)/.test(deviceRepo) &&
    /if \(access\.isBlank\(\)\)/.test(deviceRepo);
  checks.app_anon_open_skips_signed_in =
    /fun trackAnonOpenIfNeeded/.test(analyticsKt) &&
    /if \(session\.isSignedIn\(\).*return/.test(analyticsKt);
  checks.app_main_calls_anon_open =
    /trackAnonOpenIfNeeded/.test(mainAct);
  checks.app_no_signed_in_app_open =
    !/name\s*=\s*"app_open"/.test(analyticsKt) &&
    !/name:\s*"app_open"/.test(home) &&
    !/\"app_open\"/.test(mainAct);

  // --- Activity Feed window + events ---
  checks.feed_default_7_days = /DEFAULT_DAYS = 7/.test(feed);
  checks.feed_max_30_days = /MAX_DAYS = 30/.test(feed);
  checks.feed_events_include_home_open =
    /ACTIVITY_FEED_EVENTS[\s\S]*'home_open'/.test(feed);
  checks.feed_ui_labels_home_open =
    /home_open:\s*"App open"/.test(feedUi) ||
    /home_open:\s*'App open'/.test(feedUi);
  checks.feed_ui_opens_sums_home =
    /home_open/.test(feedUi) && /Opens/.test(feedUi);
  checks.feed_ui_says_7_days = /Last 7 days/.test(feedUi);
  checks.client_may_post_home_open =
    /CLIENT_EVENT_NAMES[\s\S]*'home_open'/.test(analyticsSec);
  checks.analytics_track_does_not_touch_lastSeen =
    !/lastSeenAt/.test(analyticsSvc);

  // --- Screen journey ---
  checks.journey_only_screen_session =
    /name = 'screen_session'/.test(journey) ||
    /name = \"screen_session\"/.test(journey);
  checks.journey_default_7_days = /DEFAULT_DAYS = 7/.test(journey);

  // --- JWT / stale ---
  checks.jwt_90_days =
    /expiresIn:\s*60 \* 60 \* 24 \* 90/.test(auth) ||
    /expiresIn:\s*60\*60\*24\*90/.test(auth);
  const staleMatch = deskSec.match(/STALE_HOURS\s*=\s*(\d+)/);
  detail.staleHours = staleMatch ? Number(staleMatch[1]) : null;
  checks.stale_hours_defined = staleMatch != null;
  // No hard 10-day block on lastSeen write
  checks.no_ten_day_block_on_heartbeat =
    !/10\s*\*\s*24|10\s*days|days\s*<\s*10|inactive.*10/.test(devices);

  // Root-cause facts for ops
  notes.push(
    'Last active updates only when POST /devices/heartbeat succeeds (lastSeenAt) or user re-logins (lastLoginAt).',
  );
  notes.push(
    'Signed-in reopen does NOT send app_open; heartbeat sends home_open — Activity Feed includes home_open as App open.',
  );
  notes.push(
    'Activity Feed + Screen Journey UI are hard-capped to last 7 days — older opens never show there.',
  );
  notes.push(
    'No code path blocks updates after 10 days; JWT is 90d. Empty feed after reopen usually means heartbeat failed (expired/revoked token).',
  );
  if (detail.staleHours != null) {
    notes.push(
      `Ops "stale" threshold is STALE_HOURS=${detail.staleHours} (~${(Number(detail.staleHours) / 24).toFixed(1)}d) — label only, does not stop writes.`,
    );
  }

  detail.rootCause = {
    lastActiveWriter: 'devices.heartbeat → device_installs.last_seen_at',
    activityFeedEvents: [
      'app_open',
      'home_open',
      'login',
      'redeem_claim',
      'scratch_roll',
      'logout',
    ],
    signedInOpenEvent: 'home_open (in activity feed)',
    signedInAppOpen: false,
    feedWindowDays: 7,
    tenDayHardBlock: false,
  };

  const failed = Object.entries(checks)
    .filter(([, v]) => !v)
    .map(([k]) => k);

  const out = {
    ok: failed.length === 0,
    failed,
    counts: {
      total: Object.keys(checks).length,
      passed: Object.keys(checks).length - failed.length,
      failed: failed.length,
    },
    checks,
    detail,
    notes,
  };
  console.log(JSON.stringify(out, null, 2));
  if (!out.ok) {
    console.error('USERS_LAST_ACTIVE_REOPEN_FAIL');
    process.exit(1);
  }
  console.log('USERS_LAST_ACTIVE_REOPEN_OK');
}

main();
