package com.ffsensitivity.app.presentation.screens

import android.content.Context
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.PlayCircle
import androidx.compose.runtime.Composable
import com.ffsensitivity.app.ads.findActivity
import com.ffsensitivity.app.data.AdBonusAdConfig
import com.ffsensitivity.app.data.ChallengeQuizTimingConfig
import com.ffsensitivity.app.data.DailyChallengeStore
import kotlinx.coroutines.CoroutineScope

/**
 * Watch Ad Bonus row. Coin count comes from today's challenge rules,
 * never from the remote button label.
 */
@Composable
internal fun DailyChallengeAdBonusCard(
    snapshot: DailyChallengeStore.Snapshot,
    adBonusCoins: Int,
    adRemainingMs: Long,
    busy: Boolean,
    context: Context,
    scope: CoroutineScope,
    setBusy: (Boolean) -> Unit,
    onClearError: () -> Unit,
    onError: (ChallengeUiError) -> Unit,
    onSnapshot: (DailyChallengeStore.Snapshot) -> Unit
) {
    val adAvailable = snapshot.adAvailable
    val rewardKnown = adBonusCoins >= 0
    val adPlacementOn = AdBonusAdConfig.enabled
    ChallengeTaskCard(
        icon = Icons.Outlined.PlayCircle,
        title = "Watch Ad Bonus",
        subtitle = when {
            !snapshot.adBonusEnabled -> "Ad bonus is turned off"
            adAvailable && rewardKnown && adPlacementOn ->
                ChallengeQuizTimingConfig.adBonusSubtitle(adBonusCoins)
            adAvailable && rewardKnown -> "Collect +$adBonusCoins coins"
            adAvailable -> "Loading your coin reward…"
            else -> "Next Ad Available in ${formatAdCooldown(adRemainingMs)}"
        },
        done = !adAvailable && snapshot.adBonusEnabled,
        actionLabel = when {
            !snapshot.adBonusEnabled -> "Unavailable"
            busy && adAvailable && adPlacementOn -> "Watch ad…"
            busy && adAvailable -> "Collecting…"
            adAvailable && rewardKnown && adPlacementOn ->
                ChallengeQuizTimingConfig.adBonusButton(adBonusCoins)
            adAvailable && rewardKnown -> "Collect +$adBonusCoins coins"
            adAvailable -> "Loading reward…"
            else -> "On cooldown"
        },
        actionEnabled = adAvailable && snapshot.adBonusEnabled && rewardKnown && !busy,
        onAction = {
            DailyChallengeAdBonusGate.run(
                context = context,
                activity = context.findActivity(),
                busy = busy,
                scope = scope,
                setBusy = setBusy,
                onClearError = onClearError,
                onError = onError,
                onSnapshot = onSnapshot,
                rewardCoins = adBonusCoins
            )
        }
    )
}
