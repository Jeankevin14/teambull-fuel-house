import Image from "next/image";
import { SITE } from "@/config/site";
import { COMING_SOON } from "@/config/comingSoon";

/**
 * The red "launching soon" strip at the top of the home page.
 *
 * Colours are written out in full (bg-[#...], text-[rgb(...)]) rather than as
 * bg-neutral-950 or text-white/60, because globals.css rewrites those dark
 * classes into light ones site-wide and the strip would come out pale pink.
 *
 * The brownie picture is a whole scene, not a cut-out, so the band behind it is
 * near-black with a red glow to match the picture rather than a flat red. The
 * picture is faded at its edges with a mask so it melts into the band instead of
 * sitting there as a square.
 *
 * It is a stand-in image, not a photograph of the real product - replace
 * public/images/protein-brownie.webp once the brownie actually exists.
 */

export default function ComingSoonBanner() {
  if (!COMING_SOON.show) return null;

  const href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(COMING_SOON.whatsappMessage)}`;

  return (
    <aside
      aria-label={`${COMING_SOON.title}: ${COMING_SOON.kicker}`}
      className="relative overflow-hidden bg-[#0d0404]"
    >
      {/* the red glow, so the band carries the same light as the picture */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-1/2 h-64 w-96 -translate-y-1/2 rounded-full bg-[rgb(190_25_25/0.55)] blur-3xl sm:left-10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[rgb(220_38_38/0.6)]"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-4 text-center sm:flex-row sm:gap-4 sm:text-left">
        <Image
          src="/images/protein-brownie.webp"
          alt=""
          width={260}
          height={260}
          priority
          className="h-28 w-28 shrink-0 object-contain [mask-image:radial-gradient(circle,black_52%,transparent_76%)] sm:h-32 sm:w-32"
        />

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[rgb(248_113_113/0.95)]">
            {COMING_SOON.kicker}
          </p>
          <p className="font-display text-2xl font-bold uppercase leading-none tracking-wide text-white sm:text-3xl">
            {COMING_SOON.title}
          </p>
          <p className="mt-1 text-xs leading-snug text-[rgb(255_255_255/0.7)]">{COMING_SOON.line}</p>
        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full bg-[#dc2626] px-5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-[0_8px_26px_-6px_rgba(220,38,38,0.9)] transition hover:bg-[#ef4444] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0404]"
        >
          {COMING_SOON.cta}
        </a>
      </div>
    </aside>
  );
}
