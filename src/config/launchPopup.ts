// ============================================================
//  "JUST LAUNCHED" POPUP - one switch
// ============================================================
//
//  show: true   the poster opens over the page on the first page
//               someone looks at, once per visit.
//        false  no popup. Nothing else to change.
//
//  This popup takes the site's one popup slot before the New Year
//  offer does, because <LaunchPopup /> sits above <NewYearOffer />
//  in src/app/layout.tsx. The New Year offer still shows its red tab
//  on the left edge, so nothing is lost - swap those two lines round
//  if you want the offer to be the one that opens instead.

export const LAUNCH_POPUP = {
  show: true,

  /** The product this is announcing. Id comes from src/data/products.ts. */
  productId: 88,

  /** The poster. A tall or square picture works best. */
  image: "/images/calorie-king-protein-brownie.webp",

  kicker: "Just launched",
  cta: "See more",
};
