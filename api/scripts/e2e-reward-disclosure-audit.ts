/**
 * Static e2e: AdMob "Rewards implementation — Full disclosure".
 * No device. Checks the Daily Challenge copy, server coin wire, and 400-line cap.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '../..');

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function lines(rel: string) {
  return read(rel).split(/\r?\n/).length;
}

function main() {
  const checks: Record<string, boolean> = {};
  const detail: Record<string, unknown> = {};

  const timing = read(
    'app/src/main/java/com/ffsensitivity/app/data/ChallengeQuizTimingConfig.kt',
  );
  const api = read(
    'app/src/main/java/com/ffsensitivity/app/data/remote/ChallengeApi.kt',
  );
  const shared = read('api/src/challenge/challenge-shared.ts');
  const earn = read('api/src/economy/economy-earn.service.ts');
  const rates = read('api/src/economy/economy-rates.ts');
  const today = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeTodayTab.kt',
  );
  const card = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeAdBonusCard.kt',
  );
  const gate = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeAdBonusGate.kt',
  );
  const quizUi = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeTodayQuiz.kt',
  );
  const quizCard = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeQuizCard.kt',
  );
  const gradle = read('app/build.gradle.kts');

  checks.rules_send_ad_bonus_coins = /adBonusCoins: c\.adBonusCoins/.test(shared);
  checks.earn_uses_same_ad_bonus_coins = /const coins = rates\.adBonusCoins/.test(earn);
  checks.rates_read_ad_bonus_coins = /adBonusCoins: Math\.max\(0, row\?\.adBonusCoins/.test(
    rates,
  );

  checks.client_notes_server_coins =
    /rules\.has\("adBonusCoins"\)/.test(api) &&
    /noteAdBonusCoins\(/.test(api);
  checks.coins_hidden_until_server =
    /adBonusCoinsLoaded = true/.test(timing) &&
    /var adBonusCoins by remember \{ mutableIntStateOf\(-1\) \}/.test(today);
  checks.offer_names_amount =
    /Watch a full ad to earn \+\$\{coins\.coerceIn\(0, 100_000\)\} coins/.test(timing) &&
    /Watch ad · get \+\$\{coins\.coerceIn\(0, 100_000\)\} coins/.test(timing) &&
    /Watch the full ad to claim \+\$\{coins\.coerceIn\(0, 100_000\)\} coins\./.test(timing);

  checks.card_uses_server_copy =
    /adBonusSubtitle\(adBonusCoins\)/.test(card) &&
    /adBonusButton\(adBonusCoins\)/.test(card);
  checks.card_blocks_tap_until_known =
    /adBonusCoins >= 0/.test(card) &&
    /rewardKnown && !busy/.test(card);
  checks.card_does_not_use_remote_button =
    !/AdBonusAdConfig\.buttonLabel/.test(card) &&
    !/earn bonus coins/.test(card) &&
    !/Watch Ad for Bonus Coins/.test(card);
  checks.gate_rejects_unknown_reward = /if \(rewardCoins < 0\)/.test(gate);
  checks.gate_incomplete_names_amount =
    /adBonusIncomplete\(rewardCoins\)/.test(gate) &&
    !/AdBonusAdConfig\.incompleteMessage/.test(gate);
  checks.gate_still_rewarded_slot =
    /Slot\.AD_BONUS/.test(gate) && /onRewarded = \{ claim\(\) \}/.test(gate);
  checks.toast_uses_server_delta =
    /\+\$\{earn\.delta\} coins · ad bonus/.test(
      read('app/src/main/java/com/ffsensitivity/app/data/DailyChallengeStore.kt'),
    );

  checks.quiz_button_is_submit_not_watch_ad =
    /needsQuizAd -> "Submit Answer"/.test(quizUi) &&
    !/QuizAdConfig\.buttonLabel/.test(quizUi);
  checks.quiz_says_ad_gives_no_coins =
    /The ad does not give coins\./.test(quizCard) &&
    /submitRequiresAd/.test(quizUi);
  checks.second_chance_does_not_promise_vague_coins =
    !/earn coins again/.test(quizCard) &&
    /The ad does not add coins\./.test(quizCard);

  checks.checkin_button_uses_paid_coins =
    /checkInAdButton\(checkInReward\)/.test(today) &&
    !/CheckInAdConfig\.buttonLabel/.test(today);
  checks.checkin_reward_matches_subtitle =
    /val checkInReward = if \(checkInPlus > 0\) checkInBoostCoins else checkInCoins/.test(
      today,
    );
  const checkInGate = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeCheckInAdGate.kt',
  );
  checks.checkin_incomplete_names_amount =
    /checkInIncomplete\(rewardCoins\)/.test(checkInGate) &&
    !/CheckInAdConfig\.incompleteMessage/.test(checkInGate);
  checks.checkin_copy_names_amount =
    /Watch ad · get \+\$\{coins\.coerceIn\(0, 100_000\)\} coins/.test(timing) &&
    /Watch the full ad to claim \+\$\{coins\.coerceIn\(0, 100_000\)\} coins\./.test(
      timing,
    );

  checks.version_bumped =
    /versionCode = 13/.test(gradle) && /versionName = "1\.0\.12"/.test(gradle);

  const capped = [
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeTodayTab.kt',
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeAdBonusCard.kt',
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeAdBonusGate.kt',
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeCheckInAdGate.kt',
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeTodayQuiz.kt',
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/DailyChallengeQuizCard.kt',
    'app/src/main/java/com/ffsensitivity/app/data/ChallengeQuizTimingConfig.kt',
    'app/src/main/java/com/ffsensitivity/app/data/remote/ChallengeApi.kt',
  ];
  const lineCounts: Record<string, number> = {};
  checks.files_at_or_under_400 = capped.every((rel) => {
    const n = lines(rel);
    lineCounts[rel] = n;
    return n <= 400;
  });
  detail.lineCounts = lineCounts;

  const failed = Object.entries(checks)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  const ok = failed.length === 0;
  console.log(JSON.stringify({ ok, checks, failed, detail }, null, 2));
  console.log(ok ? 'REWARD_DISCLOSURE_AUDIT_OK' : 'REWARD_DISCLOSURE_AUDIT_FAIL');
  process.exit(ok ? 0 : 1);
}

main();
