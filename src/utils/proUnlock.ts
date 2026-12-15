export const PRO_STORAGE_KEY = 'stockmax_pro_until';

/**
 * Returns the expiration timestamp (ms) from localStorage if present.
 */
export function getProUnlockExpiry(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return null;
    const expiry = parseInt(raw, 10);
    return isNaN(expiry) ? null : expiry;
  } catch {
    return null;
  }
}

/**
 * Checks whether Pro access (3650 Bot & Depth-22 Deep Review) is active.
 */
export function isProUnlocked(): boolean {
  const expiry = getProUnlockExpiry();
  return expiry !== null && Date.now() < expiry;
}

/**
 * Returns remaining active Pro minutes (e.g. 60, 45, 1).
 */
export function getRemainingProMinutes(): number {
  const expiry = getProUnlockExpiry();
  if (!expiry) return 0;
  const remaining = expiry - Date.now();
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / (60 * 1000));
}

/**
 * Sets stockmax_pro_until in localStorage to 60 minutes from now.
 */
export function setProUnlockedFor60Minutes(): number {
  if (typeof window === 'undefined') return Date.now();
  const expiry = Date.now() + 60 * 60 * 1000;
  try {
    localStorage.setItem(PRO_STORAGE_KEY, String(expiry));
  } catch {
    // Ignore storage quota errors
  }
  return expiry;
}
