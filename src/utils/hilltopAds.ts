// Configurable HilltopAds Video / Direct Link Placement Configuration
// Paste your exact HilltopAds Direct Link URL or Video/Script zone URL below before deploying.

export const HILLTOPADS_CONFIG = {
  // Replace with your HilltopAds Direct Link / Video Pop URL:
  directUrl: 'PASTE_MY_HILLTOPADS_DIRECT_LINK_HERE',
  // Optional: Replace with your HilltopAds Video/Zone script URL (leave empty if using directUrl only):
  scriptUrl: '',
  // Countdown seconds required for verification:
  verificationSeconds: 10,
  // Session storage key for persisting Depth 22 unlock across the current browser/PWA session:
  sessionStorageKey: 'stockmax_depth22_unlocked',
} as const;

export interface HilltopAdTriggerResult {
  opened: boolean;
  blocked: boolean;
  isPlaceholder: boolean;
}

function isPlaceholderUrl(url: string): boolean {
  return (
    !url ||
    url.includes('example.com') ||
    url.includes('your-hilltopads')
  );
}

export function isDepth22UnlockedInSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(HILLTOPADS_CONFIG.sessionStorageKey) === '1';
  } catch {
    return false;
  }
}

export function markDepth22UnlockedInSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(HILLTOPADS_CONFIG.sessionStorageKey, '1');
  } catch {
    // Ignore storage restriction errors
  }
}

/**
 * Triggers the configured HilltopAds script and/or direct placement link.
 * Detects pop-up / ad blockers safely so the UI can provide a non-blocking fallback.
 */
export function triggerHilltopAdFlow(): HilltopAdTriggerResult {
  if (typeof window === 'undefined') {
    return { opened: false, blocked: false, isPlaceholder: true };
  }

  // Optional: inject HilltopAds script tag once if configured
  if (HILLTOPADS_CONFIG.scriptUrl && !isPlaceholderUrl(HILLTOPADS_CONFIG.scriptUrl)) {
    const existing = document.querySelector(
      `script[data-hilltopads="true"][src="${HILLTOPADS_CONFIG.scriptUrl}"]`
    );
    if (!existing) {
      try {
        const script = document.createElement('script');
        script.src = HILLTOPADS_CONFIG.scriptUrl;
        script.async = true;
        script.referrerPolicy = 'no-referrer-when-downgrade';
        script.setAttribute('data-hilltopads', 'true');
        document.body.appendChild(script);
      } catch {
        // Script blocked by client extension
      }
    }
  }

  const directUrl = HILLTOPADS_CONFIG.directUrl;
  const placeholder = isPlaceholderUrl(directUrl);

  if (placeholder) {
    // Placeholder configured: proceed cleanly with verification timer without opening a dead external URL
    return { opened: false, blocked: false, isPlaceholder: true };
  }

  try {
    const adTab = window.open(directUrl, '_blank', 'noopener,noreferrer');
    if (!adTab || adTab.closed || typeof adTab.closed === 'undefined') {
      return { opened: false, blocked: true, isPlaceholder: false };
    }
    return { opened: true, blocked: false, isPlaceholder: false };
  } catch {
    return { opened: false, blocked: true, isPlaceholder: false };
  }
}
