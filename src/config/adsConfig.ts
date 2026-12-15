/**
 * HilltopAds Video Ad Configuration & Trigger Module for StockMax Chess
 *
 * Isolated and decoupled from core Stockfish engine, piece styles, board themes,
 * sound settings, opening book, PGN tools, and PWA capabilities.
 *
 * Toggle ENABLE_HILLTOP_ADS to false at any time for a 100% ad-free build.
 * Set TEST_AD_MODE to true to preview the 3-analysis counter & 3-minute cooldown
 * with a simulated 5s video ad overlay instead of loading external HilltopAds scripts.
 */

export const ADS_CONFIG = {
  // Master toggle: set to false for completely ad-free build
  ENABLE_HILLTOP_ADS: true,

  // Safe Preview / Test toggle: when true, shows a simulated 5s video ad overlay
  // and subtle Game Review footer counter instead of firing live HilltopAds scripts
  TEST_AD_MODE: true,

  // Frequency: Trigger ad only on every 3rd Game Review / Re-Analyze action
  ANALYSES_PER_AD: 3,

  // Cooldown: 3-minute minimum cooldown between video ad triggers (180,000 ms)
  AD_COOLDOWN_MS: 180000,

  // Placeholders for HilltopAds integration: paste your exact zone script / URL here
  HILLTOP_AD_SCRIPT_URL: 'PASTE_MY_HILLTOPADS_SCRIPT_URL_HERE',
  HILLTOP_ZONE_ID: 'PASTE_MY_HILLTOPADS_ZONE_ID_HERE',

  // Direct sponsor link URL for Pro unlock (Depth-22 + 3650 Bot)
  HILLTOP_DIRECT_AD_URL: 'PASTE_MY_HILLTOPADS_DIRECT_LINK_HERE',

  // LocalStorage keys for state tracking
  STORAGE_KEYS: {
    ANALYSIS_COUNT: 'stockmax_analysis_count',
    LAST_AD_TIMESTAMP: 'stockmax_last_ad_timestamp',
  },
} as const;

export interface AdTriggerCheckResult {
  shouldTrigger: boolean;
  currentCount: number;
  lastAdTimestamp: number;
  timeSinceLastAd: number;
  reason?: string;
}

export interface AdDebugStatus {
  totalCount: number;
  cycleCount: number;
  analysesPerAd: number;
  cooldownRemainingMs: number;
  cooldownLabel: string;
}

/**
 * Gets current analysis count from localStorage safely.
 */
export function getAnalysisCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = window.localStorage.getItem(ADS_CONFIG.STORAGE_KEYS.ANALYSIS_COUNT);
    const parsed = val ? parseInt(val, 10) : 0;
    return isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
}

/**
 * Gets timestamp of last triggered ad from localStorage safely.
 */
export function getLastAdTimestamp(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = window.localStorage.getItem(ADS_CONFIG.STORAGE_KEYS.LAST_AD_TIMESTAMP);
    const parsed = val ? parseInt(val, 10) : 0;
    return isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
}

/**
 * Returns formatted counter and cooldown details for TEST_AD_MODE inspection.
 */
export function getAdDebugStatus(now = Date.now()): AdDebugStatus {
  const totalCount = getAnalysisCount();
  const perAd = ADS_CONFIG.ANALYSES_PER_AD;
  const cycleCount =
    totalCount === 0 ? 0 : ((totalCount - 1) % perAd) + 1;

  const lastAdTimestamp = getLastAdTimestamp();
  const elapsed = lastAdTimestamp > 0 ? Math.max(0, now - lastAdTimestamp) : ADS_CONFIG.AD_COOLDOWN_MS;
  const cooldownRemainingMs =
    lastAdTimestamp > 0 ? Math.max(0, ADS_CONFIG.AD_COOLDOWN_MS - elapsed) : 0;

  let cooldownLabel = 'Ready';
  if (!ADS_CONFIG.ENABLE_HILLTOP_ADS) {
    cooldownLabel = 'Ads Disabled';
  } else if (cooldownRemainingMs > 0) {
    const totalSec = Math.ceil(cooldownRemainingMs / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    cooldownLabel = mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
  }

  return {
    totalCount,
    cycleCount,
    analysesPerAd: perAd,
    cooldownRemainingMs,
    cooldownLabel,
  };
}

/**
 * Records that a user initiated a Game Review or Re-Analysis.
 * Increments the analysis counter and determines if an ad should trigger according to:
 * 1. ENABLE_HILLTOP_ADS === true
 * 2. stockmax_analysis_count is a multiple of ANALYSES_PER_AD (e.g. 3rd, 6th, 9th)
 * 3. At least AD_COOLDOWN_MS (3 minutes) has passed since stockmax_last_ad_timestamp
 */
export function recordAnalysisAndCheckAdTrigger(): AdTriggerCheckResult {
  if (typeof window === 'undefined') {
    return {
      shouldTrigger: false,
      currentCount: 0,
      lastAdTimestamp: 0,
      timeSinceLastAd: 0,
      reason: 'SSR',
    };
  }

  const prevCount = getAnalysisCount();
  const nextCount = prevCount + 1;
  const now = Date.now();
  const lastAdTimestamp = getLastAdTimestamp();
  const timeSinceLastAd = now - lastAdTimestamp;

  try {
    window.localStorage.setItem(ADS_CONFIG.STORAGE_KEYS.ANALYSIS_COUNT, nextCount.toString());
  } catch {
    // Ignore storage quota or disabled errors
  }

  if (!ADS_CONFIG.ENABLE_HILLTOP_ADS) {
    return {
      shouldTrigger: false,
      currentCount: nextCount,
      lastAdTimestamp,
      timeSinceLastAd,
      reason: 'Ads disabled via ENABLE_HILLTOP_ADS',
    };
  }

  // Condition 1: Must be on a multiple of ANALYSES_PER_AD (3, 6, 9, ...)
  const isMultipleOfInterval = nextCount > 0 && nextCount % ADS_CONFIG.ANALYSES_PER_AD === 0;
  if (!isMultipleOfInterval) {
    return {
      shouldTrigger: false,
      currentCount: nextCount,
      lastAdTimestamp,
      timeSinceLastAd,
      reason: `Interval not reached (${nextCount % ADS_CONFIG.ANALYSES_PER_AD}/${ADS_CONFIG.ANALYSES_PER_AD})`,
    };
  }

  // Condition 2: Must satisfy 3-minute cooldown (180,000 ms)
  const isCooldownSatisfied = lastAdTimestamp === 0 || timeSinceLastAd >= ADS_CONFIG.AD_COOLDOWN_MS;
  if (!isCooldownSatisfied) {
    return {
      shouldTrigger: false,
      currentCount: nextCount,
      lastAdTimestamp,
      timeSinceLastAd,
      reason: `Cooldown active (${Math.ceil((ADS_CONFIG.AD_COOLDOWN_MS - timeSinceLastAd) / 1000)}s remaining)`,
    };
  }

  return {
    shouldTrigger: true,
    currentCount: nextCount,
    lastAdTimestamp,
    timeSinceLastAd,
  };
}

/**
 * Records that an ad was triggered, saving the current timestamp to localStorage.
 */
export function recordAdShown(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ADS_CONFIG.STORAGE_KEYS.LAST_AD_TIMESTAMP,
      Date.now().toString()
    );
  } catch {
    // Ignore
  }
}

/**
 * Attempts to load and invoke the HilltopAds video ad script (or simulated test ad when TEST_AD_MODE is true).
 * Fully isolated with try/catch, timeout protection, and zero blocking overlay.
 * If an ad blocker is present or placeholders are not yet replaced with live tags,
 * it safely resolves immediately so the user's Game Review flow never freezes.
 */
export async function triggerHilltopVideoAd(onShowTestAd?: () => void): Promise<boolean> {
  if (typeof window === 'undefined' || !ADS_CONFIG.ENABLE_HILLTOP_ADS) return false;

  recordAdShown();

  // In Test Mode, never load any external HilltopAds scripts; show simulated preview modal instead
  if (ADS_CONFIG.TEST_AD_MODE) {
    onShowTestAd?.();
    return true;
  }

  const scriptUrl = ADS_CONFIG.HILLTOP_AD_SCRIPT_URL;
  const isPlaceholder = !scriptUrl || scriptUrl.startsWith('PASTE_') || scriptUrl.trim() === '';

  // If still using placeholder, log in dev and resolve gracefully
  if (isPlaceholder) {
    if (import.meta.env?.DEV) {
      console.log(
        '[HilltopAds] Rate-limit trigger met (every 3rd Game Review + 3m cooldown). Ready for live zone script tag in src/config/adsConfig.ts.'
      );
    }
    return true;
  }

  // Safe isolated script injection with timeout
  return new Promise<boolean>((resolve) => {
    let resolved = false;
    const finish = (success: boolean) => {
      if (resolved) return;
      resolved = true;
      window.clearTimeout(timeoutId);
      resolve(success);
    };

    // Safety timeout: Never let ad loading delay the app by more than 2 seconds
    const timeoutId = window.setTimeout(() => {
      finish(false);
    }, 2000);

    try {
      // Check if script already injected
      const existing = document.querySelector(`script[src="${scriptUrl}"]`);
      if (existing) {
        finish(true);
        return;
      }

      const script = document.createElement('script');
      script.src = scriptUrl;
      script.async = true;
      script.setAttribute('data-zone', ADS_CONFIG.HILLTOP_ZONE_ID);
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.appendChild(script);
    } catch {
      finish(false);
    }
  });
}
