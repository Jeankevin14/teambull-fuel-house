/**
 * One popup per visit, for the whole site.
 *
 * The site can have more than one thing worth popping up - a launch, an offer.
 * Two of them opening on top of each other is worse than either, so they share
 * this one slot: the first to ask for it gets it, everything else stays quiet
 * and waits to be opened from its own button or tab.
 *
 * Who asks first is decided by the order the components sit in app/layout.tsx,
 * so moving one above the other changes which popup wins.
 *
 * It is sessionStorage, so the slot frees up again on the person's next visit.
 */
const KEY = "tfh-popup-shown";

/** true if this popup may open now. Asking claims the slot. */
export function claimPopupSlot(): boolean {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, "1");
    return true;
  } catch {
    // Private browsing can make storage throw. A popup is never worth an
    // error, so allow it and accept that it may show again on the next page.
    return true;
  }
}
