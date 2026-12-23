"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { SITE } from "@/config/site";
import { NEW_YEAR_OFFER, offerEndsAt, offerIsOn } from "@/config/newyear";

/*  A NOTE ON THE COLOURS IN THIS FILE
 *
 *  globals.css has a compatibility block that turns dark-theme classes into
 *  light ones site-wide: bg-neutral-950 becomes pale pink, text-white/40 to
 *  text-white/70 become grey, bg-black becomes white. This poster is meant to
 *  be dark, so it uses exact colours like bg-[#0c0a0a] instead. Do not swap
 *  them back to the usual Tailwind names or the poster turns pink again.
 */

/** Shown once per visit. sessionStorage, so a new visit shows it again. */
const SEEN_KEY = "tfh-newyear-offer-seen";

/** Private browsing can make storage throw, and a popup is never worth an error. */
function seenThisVisit() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}
function rememberSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* nothing to do: the popup simply shows again on the next page */
  }
}

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Left = { days: number; hours: number; mins: number; secs: number; over: boolean };

function timeLeft(): Left {
  const ms = offerEndsAt().getTime() - Date.now();
  if (ms <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, over: true };
  const secs = Math.floor(ms / 1000);
  return {
    days: Math.floor(secs / 86400),
    hours: Math.floor(secs / 3600) % 24,
    mins: Math.floor(secs / 60) % 60,
    secs: secs % 60,
    over: false,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Nothing is left: what the server always sees, so the poster never renders there. */
const OVER: Left = { days: 0, hours: 0, mins: 0, secs: 0, over: true };

/**
 * The clock, as a store React can subscribe to.
 *
 * It is read this way rather than with a timer writing state, so the server
 * and the first browser render agree (both "over", so nothing is drawn) and
 * the date is never decided during the build, which would freeze it.
 */
function subscribeToClock(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}

// React needs the same object back when nothing has changed, or it re-renders forever.
let lastKey = "";
let lastValue: Left = OVER;
function readClock(): Left {
  const now = timeLeft();
  const key = `${now.days}:${now.hours}:${now.mins}:${now.secs}:${now.over}`;
  if (key !== lastKey) {
    lastKey = key;
    lastValue = now;
  }
  return lastValue;
}
const clockOnServer = () => OVER;

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-[3.25rem] flex-col items-center rounded-lg bg-[rgb(255_255_255/0.12)] px-2 py-1.5 ring-1 ring-[rgb(255_255_255/0.18)]">
      <span className="font-display text-xl leading-none tabular-nums text-white sm:text-2xl">{pad(value)}</span>
      <span className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-[rgb(255_255_255/0.6)]">
        {label}
      </span>
    </div>
  );
}

export default function NewYearOffer() {
  const [open, setOpen] = useState(false);
  const left = useSyncExternalStore(subscribeToClock, readClock, clockOnServer);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Only products that exist and have a photo; the poster is pictures, so one
  // without an image is left out rather than shown as a gap.
  const items = NEW_YEAR_OFFER.items.flatMap(({ id, label }) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return p && p.image ? [{ id: p.id, name: p.name, label, image: p.image, price: p.price }] : [];
  });

  const normal = items.reduce((sum, p) => sum + p.price, 0);
  const save = normal - NEW_YEAR_OFFER.price;
  const pct = normal > 0 ? Math.round((save / normal) * 100) : 0;

  const close = useCallback(() => {
    setOpen(false);
    rememberSeen();
  }, []);

  const live = !left.over && offerIsOn() && items.length >= 2;

  // The poster opens itself once per visit, after the page has painted.
  useEffect(() => {
    if (!live || !NEW_YEAR_OFFER.popupOnOpen || seenThisVisit()) return;
    const t = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(t);
  }, [live]);

  // Escape closes the poster, and the page behind it does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close]);

  if (!live) return null;

  const waText = `Hi Teambull! I want the New Year offer: ${items
    .map((p) => p.name)
    .join(" + ")} for ${rupees(NEW_YEAR_OFFER.price)}.`;
  const waHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(waText)}`;

  return (
    <>
      {/* ---------- the floating tab on the left edge ---------- */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${NEW_YEAR_OFFER.heading}: ${rupees(NEW_YEAR_OFFER.price)}. Open the offer.`}
          className="fixed left-0 top-1/2 z-40 -translate-y-1/2 rounded-r-2xl bg-gradient-to-br from-red-600 to-red-700 py-3 pl-2.5 pr-3 text-center text-white shadow-[0_10px_40px_-8px_rgba(220,38,38,0.9)] ring-1 ring-[rgb(255_255_255/0.25)] transition hover:pr-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span className="block text-[8px] font-bold uppercase leading-tight tracking-[0.15em] text-[rgb(255_255_255/0.85)]">
            New Year
            <br />
            Offer
          </span>
          <span className="font-display mt-1 block text-lg leading-none tracking-tight sm:text-xl">
            {rupees(NEW_YEAR_OFFER.price)}
          </span>
          <span className="mt-1.5 block rounded-full bg-[rgb(0_0_0/0.3)] px-1.5 py-0.5 text-[9px] font-bold tabular-nums leading-none tracking-wide">
            {left.days}d {pad(left.hours)}h
          </span>
        </button>
      )}

      {/* ---------- the full poster ---------- */}
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[rgb(0_0_0/0.8)] p-4 backdrop-blur-sm"
          onClick={close}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="newyear-offer-heading"
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-sm overflow-hidden rounded-2xl bg-[#0c0a0a] text-white shadow-[0_0_60px_-10px_rgba(220,38,38,0.8)] ring-1 ring-[rgb(220_38_38/0.55)] motion-safe:animate-[nyPop_.35s_cubic-bezier(.2,.9,.3,1.3)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-[rgb(220_38_38/0.4)] blur-3xl"
            />

            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close the offer"
              className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-[rgb(255_255_255/0.14)] text-white ring-1 ring-[rgb(255_255_255/0.25)] transition hover:bg-[rgb(255_255_255/0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>

            <div className="relative px-5 pb-5 pt-6 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-400">{NEW_YEAR_OFFER.kicker}</p>
              <h2
                id="newyear-offer-heading"
                className="font-display mt-1 text-3xl font-bold uppercase leading-none tracking-wide text-white sm:text-4xl"
              >
                {NEW_YEAR_OFFER.heading}
              </h2>
              <p className="mt-1.5 text-[11px] font-medium uppercase tracking-widest text-[rgb(255_255_255/0.55)]">
                {SITE.name}
              </p>

              {/* the products, each with its short label underneath */}
              <div className="mt-5 flex items-start justify-center gap-2">
                {items.map((p, i) => (
                  <div key={p.id} className="flex items-start gap-2">
                    {i > 0 && (
                      <span className="font-display mt-9 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red-600 text-lg leading-none text-white shadow-lg sm:mt-11">
                        +
                      </span>
                    )}
                    <div className="w-[6.5rem] sm:w-28">
                      <div className="grid h-24 w-full place-items-center rounded-xl bg-white p-1.5 shadow-lg sm:h-28">
                        <Image src={p.image} alt={p.name} width={112} height={112} className="h-full w-full object-contain" />
                      </div>
                      <p className="mt-2 text-[10px] font-semibold leading-tight text-[rgb(255_255_255/0.8)]">{p.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* price */}
              <div className="mt-4 rounded-xl bg-gradient-to-b from-red-600 to-red-700 px-4 py-3 shadow-lg">
                <p className="text-[11px] font-medium uppercase tracking-widest text-[rgb(255_255_255/0.85)]">
                  Both together <span className="line-through decoration-[rgb(255_255_255/0.7)]">{rupees(normal)}</span>
                </p>
                <p className="font-display text-4xl font-bold leading-none tracking-tight text-white sm:text-5xl">
                  {rupees(NEW_YEAR_OFFER.price)}
                </p>
                {save > 0 && (
                  <p className="mt-1.5 inline-block rounded-full bg-[rgb(0_0_0/0.35)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                    You save {rupees(save)} · {pct}% off
                  </p>
                )}
              </div>

              {/* countdown */}
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[rgb(255_255_255/0.55)]">
                Offer ends in
              </p>
              <div className="mt-2 flex items-start justify-center gap-1.5">
                <Unit value={left.days} label="Days" />
                <Unit value={left.hours} label="Hrs" />
                <Unit value={left.mins} label="Min" />
                <Unit value={left.secs} label="Sec" />
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg transition hover:bg-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.6 14.2c-.2.7-1.3 1.3-1.9 1.3-.5 0-1.1.2-3.6-.8-3-1.3-5-4.4-5.1-4.6-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .7.5l.9 2.1c.1.2.1.4 0 .6l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.5Z" />
                </svg>
                Order on WhatsApp
              </a>

              <Link
                href="/products"
                onClick={close}
                className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-widest text-[rgb(255_255_255/0.55)] underline-offset-4 transition hover:text-white hover:underline"
              >
                See all products
              </Link>

              {NEW_YEAR_OFFER.note && (
                <p className="mt-3 text-[10px] leading-relaxed text-[rgb(255_255_255/0.45)]">{NEW_YEAR_OFFER.note}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
