/**
 * URL Utilities for Public Device Pairing & Universal QR Code Access
 * 
 * In Google AI Studio Cloud Run containers:
 * - 'ais-dev-...' is the private development URL restricted to the project owner's Google account.
 * - 'ais-pre-...' is the public gateway accessible to ANY smartphone, guest, or security device
 *   without requiring the owner's Google login.
 */

export function getPublicAppOrigin(): string {
  if (typeof window === 'undefined') return '';

  // Check if manual override is set in localStorage
  try {
    const customOverride = localStorage.getItem('nexus_public_origin_override');
    if (customOverride && customOverride.trim()) {
      return customOverride.trim().replace(/\/$/, '');
    }
  } catch (e) {
    // localStorage might be unavailable
  }

  const origin = window.location.origin;

  // Convert private Google AI Studio dev URL to the public shared URL
  if (origin.includes('ais-dev-')) {
    return origin.replace('ais-dev-', 'ais-pre-');
  }

  return origin;
}

/**
 * Builds a universal public link for QR codes, visitor passes, and remote cameras
 */
export function getPublicShareableUrl(queryString: string = ''): string {
  const publicOrigin = getPublicAppOrigin();
  const path = window.location.pathname || '';
  const cleanQuery = queryString.startsWith('?') ? queryString : queryString ? `?${queryString}` : '';
  return `${publicOrigin}${path}${cleanQuery}`;
}

/**
 * Checks if the current browser session is running on the private developer domain
 */
export function isRunningOnDevDomain(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.origin.includes('ais-dev-');
}
