// ============================================================
//  NEW YEAR OFFER POPUP — one switch for the whole site
// ============================================================
//
//  mode: "auto"  the popup shows until `endsAt` below, then stops
//                on its own. Nothing to remember on 1 January.
//        "on"    it shows right now, whatever the date. For testing.
//        "off"   no popup at all.
//
//  Change the one word below, save, and Sync. Nothing else.
//
//  To run a different offer later: change the price, the two product
//  ids and the end date here. The poster works itself out from those.

export const NEW_YEAR_OFFER = {
  mode: "auto" as "on" | "auto" | "off",

  /**
   * The moment the offer dies, on the shop's own clock (+05:30 is India).
   * The countdown runs to this and the popup stops showing after it.
   */
  endsAt: "2027-01-01T00:00:00+05:30",

  /**
   * true  = the poster opens by itself once per visit, and the red tab stays
   *         on the left edge so people can open it again.
   * false = no popup at all; only the red tab on the left edge.
   */
  popupOnOpen: true,

  /** Big words on the poster. */
  heading: "New Year Offer",
  kicker: "Combo deal",

  /** What the pair costs together in this offer, in rupees. */
  price: 6700,

  /**
   * The products in the deal. `id` comes from src/data/products.ts — the photo
   * and the normal price are read from there, so the saving on the poster is
   * always worked out from real prices and can never drift.
   *
   * `label` is the short name printed under the photo. The full product name is
   * long and wraps badly on a phone, so keep this to a few words.
   */
  items: [
    { id: 5, label: "Syntha-6 · 2.5 kg" },
    { id: 49, label: "Xtend BCAA · 420 g" },
  ],

  /** One line of small print under the button. Leave "" for none. */
  note: "Any Xtend flavour. While stocks last.",
};

/** When the offer ends, as a real date. */
export function offerEndsAt() {
  return new Date(NEW_YEAR_OFFER.endsAt);
}

/**
 * Whether the offer is live.
 *
 * Called in the browser, never during the build: the pages are built once
 * and served for weeks, so a date read at build time would freeze on that
 * day and the popup would still be up in March.
 */
export function offerIsOn(now = new Date()) {
  if (NEW_YEAR_OFFER.mode === "off") return false;
  if (NEW_YEAR_OFFER.mode === "on") return true;
  return now.getTime() < offerEndsAt().getTime();
}
