"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { LAUNCH_POPUP } from "@/config/launchPopup";
import { claimPopupSlot } from "@/lib/popupSlot";

/*  COLOURS
 *
 *  globals.css rewrites dark classes into light ones across the whole site:
 *  bg-neutral-950 becomes pale pink, text-white/40 to /70 become grey. This
 *  poster is meant to be dark, so every colour here is written out in full
 *  (bg-[#0c0a0a], text-[rgb(255_255_255/0.6)]). Do not swap them back to the
 *  usual Tailwind names or the popup turns pink.
 */

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function LaunchPopup() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const product = PRODUCTS.find((p) => p.id === LAUNCH_POPUP.productId);
  const ready = LAUNCH_POPUP.show && Boolean(product);

  const close = useCallback(() => setOpen(false), []);

  // Decided in the browser, never at build time: these pages are cached for
  // weeks, so anything decided during the build would be frozen in.
  useEffect(() => {
    if (!ready || !claimPopupSlot()) return;
    const t = setTimeout(() => setOpen(true), 700); // let the page paint first
    return () => clearTimeout(t);
  }, [ready]);

  // Escape closes it, and the page behind does not scroll.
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

  if (!open || !product) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[rgb(0_0_0/0.8)] p-4 backdrop-blur-sm"
      onClick={close}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="launch-popup-heading"
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-xs overflow-hidden rounded-2xl bg-[#0c0a0a] text-white shadow-[0_0_60px_-10px_rgba(220,38,38,0.8)] ring-1 ring-[rgb(220_38_38/0.55)] motion-safe:animate-[nyPop_.35s_cubic-bezier(.2,.9,.3,1.3)] sm:max-w-sm"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-[rgb(0_0_0/0.55)] text-white ring-1 ring-[rgb(255_255_255/0.3)] backdrop-blur-sm transition hover:bg-[rgb(0_0_0/0.8)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>

        {/* the poster does the talking */}
        <Image
          src={LAUNCH_POPUP.image}
          alt={product.name}
          width={800}
          height={800}
          priority
          className="block w-full"
        />

        <div className="relative bg-[#0c0a0a] px-5 pb-5 pt-4 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-400">{LAUNCH_POPUP.kicker}</p>
          <h2 id="launch-popup-heading" className="sr-only">
            {product.name}
          </h2>
          <p className="font-display mt-1 text-3xl font-bold leading-none tracking-tight text-white">
            {rupees(product.price)}
          </p>

          <Link
            href={`/products/${product.id}`}
            onClick={close}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#dc2626] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[0_8px_26px_-6px_rgba(220,38,38,0.9)] transition hover:bg-[#ef4444] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {LAUNCH_POPUP.cta}
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 4l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
