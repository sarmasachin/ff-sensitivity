package com.ffsensitivity.app.data

/**
 * Local defaults until Challenge API pushes admin quiz timing + coins + ad bonus.
 * Matches admin ChallengeRules.
 */
object ChallengeQuizTimingConfig {
    /** Minutes after wrong before rewarded-ad second chance (default 20). */
    @Volatile
    var wrongAnswerLockMinutes: Int = 20
        set(value) {
            field = value.coerceIn(1, 24 * 60)
        }

    @Deprecated("Use wrongAnswerLockMinutes")
    @Volatile
    var wrongAnswerLockHours: Int = 4
        set(value) {
            field = value.coerceIn(1, 72)
        }

    @Volatile
    var quizOpenWindowHours: Int = 2
        set(value) {
            field = value.coerceIn(1, 48)
        }

    /** Coins on daily check-in (≥ 0). From economy admin. */
    @Volatile
    var checkinCoins: Int = 20
        set(value) {
            field = value.coerceIn(0, 100_000)
        }

    @Volatile
    var checkInEnabled: Boolean = true

    @Volatile
    var quizEnabled: Boolean = true

    /** Coins on correct answer (≥ 0). */
    @Volatile
    var quizCorrectCoins: Int = 50
        set(value) {
            field = value.coerceIn(0, 9999)
        }

    /**
     * Coins on wrong answer. Negative = penalty; balance may go below 0
     * (e.g. 0 + (−10) → −10).
     */
    @Volatile
    var quizWrongCoins: Int = -10
        set(value) {
            field = value.coerceIn(-9999, 9999)
        }

    /** When false, Watch Ad Bonus is hidden/disabled. */
    @Volatile
    var adBonusOptional: Boolean = true

    /** Hours before another Watch Ad Bonus claim (legacy; prefer minutes). */
    @Volatile
    var adBonusCooldownHours: Int = 4
        set(value) {
            field = value.coerceIn(0, 168)
        }

    /** Minutes before another Watch Ad Bonus claim (admin source of truth). */
    @Volatile
    var adBonusCooldownMinutes: Int = 240
        set(value) {
            field = value.coerceIn(0, 168 * 60)
            adBonusCooldownHours =
                if (field <= 0) 0 else ((field + 59) / 60).coerceIn(1, 168)
        }

    /**
     * Coins paid for one completed Watch Ad Bonus (`challenge_config.adBonusCoins`).
     * Shown on the button only after [noteAdBonusCoins] — never the local default.
     */
    @Volatile
    var adBonusCoins: Int = 30
        private set

    /** True after today's challenge rules included `adBonusCoins`. */
    @Volatile
    var adBonusCoinsLoaded: Boolean = false
        private set

    fun noteAdBonusCoins(value: Int) {
        adBonusCoins = value.coerceIn(0, 100_000)
        adBonusCoinsLoaded = true
    }

    fun adBonusSubtitle(coins: Int): String =
        "Watch a full ad to earn +${coins.coerceIn(0, 100_000)} coins"

    fun adBonusButton(coins: Int): String =
        "Watch ad · get +${coins.coerceIn(0, 100_000)} coins"

    fun adBonusIncomplete(coins: Int): String =
        "Watch the full ad to claim +${coins.coerceIn(0, 100_000)} coins."

    /** Check-in opt-in. Amount is the coins the server will pay, not the remote button label. */
    fun checkInAdButton(coins: Int): String =
        "Watch ad · get +${coins.coerceIn(0, 100_000)} coins"

    fun checkInIncomplete(coins: Int): String =
        "Watch the full ad to claim +${coins.coerceIn(0, 100_000)} coins."

    fun lockDurationMs(): Long = wrongAnswerLockMinutes * 60L * 1000L

    fun openWindowMs(): Long = quizOpenWindowHours * 60L * 60L * 1000L

    fun adCooldownDurationMs(): Long =
        adBonusCooldownMinutes.toLong().coerceAtLeast(0L) * 60L * 1000L

    fun signedCoins(delta: Int): String = if (delta > 0) "+$delta" else "$delta"
}

enum class QuizUiPhase {
    /** First try today — question visible. */
    AVAILABLE,
    /** Wrong answer — waiting for lock to end. */
    LOCKED,
    /** Lock ended — watch rewarded ad to unlock a new question. */
    AWAITING_AD,
    /** Legacy alias: treated like AWAITING_AD / second-chance available. */
    OPEN,
    /** Open window ended / second chance used up. */
    CLOSED,
    /** Correct answer already earned today. */
    DONE_CORRECT
}
