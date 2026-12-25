// ============================================================
//  "LAUNCHING SOON" BANNER - one switch for the home page
// ============================================================
//
//  show: true   the red strip shows at the top of the home page.
//        false  it disappears. Nothing else to change.
//
//  When the product actually launches: set show to false, and add the
//  product to src/data/products.ts in the normal way.
//
//  Every word below is yours to edit. Keep `line` to what you can stand
//  behind - do not promise protein amounts or ingredients here, those
//  belong on the product page once the real label exists.

export const COMING_SOON = {
  show: false,

  kicker: "Launching soon",
  title: "Protein Brownie",
  line: "A new one is coming to the shop. Ask us to tell you the day it lands.",

  /** The button. The message is what gets typed into WhatsApp for the customer. */
  cta: "Tell me when it lands",
  whatsappMessage: "Hi Teambull! Tell me when the Protein Brownie launches.",
};
