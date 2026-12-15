"use client";

import React, { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Grid3X3,
  MapPin,
  Puzzle,
} from "lucide-react";
import {
  DIGITAL_PRINT_PRICE_CENTS,
  PUZZLE_TIERS,
  type PuzzleTier,
  type SkylinePhoto,
  formatUSD,
} from "@/data/catalog";

export default function ProductDetailClient({
  photo,
  related,
}: {
  photo: SkylinePhoto;
  related: SkylinePhoto[];
}) {
  const [format, setFormat] = useState<"puzzle" | "digital">("puzzle");
  const [selectedTier, setSelectedTier] = useState<PuzzleTier["id"]>("520");
  const [showGrid, setShowGrid] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBuyNow() {
    track("begin_checkout", {
      slug: photo.slug,
      format,
      tier: format === "puzzle" ? selectedTier : "digital",
    });
    setLoading(true);
    setError(null);
    try {
      const item =
        format === "puzzle"
          ? { kind: "puzzle", slug: photo.slug, tierId: selectedTier, quantity: 1 }
          : { kind: "digital", slug: photo.slug, quantity: 1 };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [item] }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Unable to start checkout.");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream text-slate-horizon">
      <header className="border-b border-sand-deep bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/logo.webp"
              alt="Open Horizon Prints"
              className="h-10 w-10 rounded-full object-cover"
            />
            <span className="font-serif text-lg font-semibold text-slate-horizon">
              Open Horizon Prints
            </span>
          </Link>
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B4B94] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Horizons
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-sand-deep bg-white p-3 shadow-md">
              <div className="relative overflow-hidden rounded-2xl bg-sand">
                <img
                  src={photo.image}
                  alt={`${photo.title} photographed in ${photo.location}`}
                  className="w-full object-cover"
                />
                {format === "puzzle" && showGrid && (
                  <div className="puzzle-grid-overlay pointer-events-none absolute inset-0 opacity-45" />
                )}
              </div>
            </div>
            {format === "puzzle" && (
              <button
                onClick={() => setShowGrid((v) => !v)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sand-deep bg-white px-4 py-1.5 text-xs font-medium text-slate-horizon hover:text-[#7B4B94]"
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                {showGrid ? "Hide Puzzle Cut Grid" : "Preview Puzzle Cut Grid"}
              </button>
            )}
          </div>

          <div className="md:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-[#7B4B94]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{photo.location}</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
              {photo.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-muted md:text-base">
              {photo.subtitle}. Printed in the USA with free domestic shipping
              or available as an instant 300-DPI digital download ({photo.dimensions}).
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-sand p-1.5">
              <button
                onClick={() => setFormat("puzzle")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                  format === "puzzle"
                    ? "bg-white text-slate-horizon shadow-sm"
                    : "text-slate-muted"
                }`}
              >
                <Puzzle className="h-4 w-4 text-[#7B4B94]" />
                Jigsaw Puzzle
              </button>
              <button
                onClick={() => setFormat("digital")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                  format === "digital"
                    ? "bg-white text-slate-horizon shadow-sm"
                    : "text-slate-muted"
                }`}
              >
                <Download className="h-4 w-4 text-[#D46A92]" />
                Digital Print ($4.99)
              </button>
            </div>

            {format === "puzzle" ? (
              <div className="mt-5 space-y-2.5">
                {PUZZLE_TIERS.map((tier) => {
                  const active = selectedTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      onClick={() => setSelectedTier(tier.id)}
                      className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-[#7B4B94] bg-white shadow-sm ring-1 ring-[#7B4B94]"
                          : "border-sand-deep bg-white/70 hover:bg-white"
                      }`}
                    >
                      <div>
                        <span className="text-sm font-semibold text-slate-horizon">
                          {tier.label}
                        </span>
                        <p className="text-xs text-slate-muted">
                          {tier.pieces} pieces ({tier.dimensions}), Free US shipping
                        </p>
                      </div>
                      <span className="font-serif text-lg font-semibold text-[#7B4B94]">
                        {formatUSD(tier.priceCents)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-sand-deep bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-horizon">
                    High-Res 300-DPI Digital Print
                  </span>
                  <span className="font-serif text-xl font-semibold text-[#7B4B94]">
                    {formatUSD(DIGITAL_PRINT_PRICE_CENTS)}
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-muted">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#7B4B94]" />
                    Full {photo.dimensions} master JPEG
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#7B4B94]" />
                    Instant download link right after checkout
                  </li>
                </ul>
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              onClick={handleBuyNow}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] py-4 text-sm font-semibold text-white shadow-lg shadow-[#7B4B94]/25 transition hover:opacity-95 disabled:opacity-60"
            >
              <span>
                {loading ? "Opening Stripe Checkout..." : "Buy Now with Stripe"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 text-center text-xs text-slate-muted">
              Free US shipping on puzzles. 30-day returns.{" "}
              <Link href="/return-policy" className="underline text-[#7B4B94]">
                Shipping &amp; Return Policy
              </Link>
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-sand-deep pt-12">
            <h2 className="font-serif text-2xl font-semibold text-slate-horizon">
              More Horizons
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/puzzles/${item.slug}`}
                  className="group overflow-hidden rounded-2xl border border-sand-deep bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-sand">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-serif text-base font-semibold text-slate-horizon">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-muted">
                      {item.location}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
