/**
 * Whether the visitor has asked the OS to minimise animation.
 * Safe to call during render — returns false on the server.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
