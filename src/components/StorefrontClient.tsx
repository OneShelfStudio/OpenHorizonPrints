"use client";

import React, { useMemo, useState } from "react";
import {
  ShoppingBag,
  Sparkles,
  Puzzle,
  Download,
  X,
  Plus,
  Minus,
  Trash2,
  Grid3X3,
  ArrowRight,
  Check,
  Mail,
  ShieldCheck,
  Layers,
  Calendar,
  Sun,
  MapPin,
} from "lucide-react";
import {
  DIGITAL_BUNDLES,
  DIGITAL_PRINT_PRICE_CENTS,
  LIFESTYLE_PRODUCTS,
  PUZZLE_TIERS,
  SKYLINE_PHOTOS,
  type DigitalBundle,
  type LifestyleProduct,
  type MoodTag,
  type PuzzleTier,
  type SkylinePhoto,
  formatUSD,
  getPhotoBySlug,
} from "@/data/catalog";
import { WaveDivider } from "./WaveDivider";

type CartItem =
  | {
      key: string;
      kind: "puzzle";
      slug: string;
      title: string;
      image: string;
      tierId: PuzzleTier["id"];
      tierLabel: string;
      unitPriceCents: number;
      quantity: number;
    }
  | {
      key: string;
      kind: "lifestyle";
      productId: string;
      variantId: string;
      slug: string;
      title: string;
      subtitle: string;
      image: string;
      unitPriceCents: number;
      quantity: number;
    }
  | {
      key: string;
      kind: "digital";
      slug: string;
      title: string;
      image: string;
      unitPriceCents: number;
      quantity: number;
    }
  | {
      key: string;
      kind: "bundle";
      bundleId: string;
      title: string;
      image: string;
      unitPriceCents: number;
      quantity: number;
      count: number;
    };

const MOODS: Array<"All" | MoodTag> = [
  "All",
  "Golden Hour",
  "Coastal Palms",
  "Cloudscape",
  "City & Coast",
];

export default function StorefrontClient({
  initialPhotos,
}: {
  initialPhotos?: SkylinePhoto[];
}) {
  const catalogPhotos =
    initialPhotos && initialPhotos.length > 0 ? initialPhotos : SKYLINE_PHOTOS;
  const [selectedMood, setSelectedMood] = useState<"All" | MoodTag>("All");
  const [activePhoto, setActivePhoto] = useState<SkylinePhoto | null>(null);
  const [modalFormat, setModalFormat] = useState<"puzzle" | "digital">("puzzle");
  const [selectedTier, setSelectedTier] = useState<PuzzleTier["id"]>("520");
  const [showPuzzleGrid, setShowPuzzleGrid] = useState(true);

  // Per-lifestyle-card variant & photo selection
  const [lifestyleVariantMap, setLifestyleVariantMap] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      LIFESTYLE_PRODUCTS.map((p) => [p.id, p.variants[0].id])
    )
  );
  const [lifestylePhotoMap, setLifestylePhotoMap] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      LIFESTYLE_PRODUCTS.map((p) => [p.id, p.defaultPhotoSlug])
    )
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const filteredPhotos = useMemo(() => {
    if (selectedMood === "All") return catalogPhotos;
    return catalogPhotos.filter((p) => p.mood === selectedMood);
  }, [catalogPhotos, selectedMood]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0),
    [cart]
  );

  const hasPhysicalInCart = useMemo(
    () =>
      cart.some((item) => item.kind === "puzzle" || item.kind === "lifestyle"),
    [cart]
  );

  function addPuzzleToCart(photo: SkylinePhoto, tierId: PuzzleTier["id"]) {
    const tier = PUZZLE_TIERS.find((t) => t.id === tierId) ?? PUZZLE_TIERS[1];
    const key = `puzzle:${photo.slug}:${tier.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          kind: "puzzle",
          slug: photo.slug,
          title: photo.title,
          image: photo.image,
          tierId: tier.id,
          tierLabel: `${tier.label} (${tier.dimensions})`,
          unitPriceCents: tier.priceCents,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function addLifestyleToCart(product: LifestyleProduct) {
    const variantId =
      lifestyleVariantMap[product.id] || product.variants[0].id;
    const variant =
      product.variants.find((v) => v.id === variantId) || product.variants[0];
    const slug = lifestylePhotoMap[product.id] || product.defaultPhotoSlug;
    const photo = getPhotoBySlug(slug) || SKYLINE_PHOTOS[0];

    const key = `lifestyle:${product.id}:${variant.id}:${photo.slug}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          kind: "lifestyle",
          productId: product.id,
          variantId: variant.id,
          slug: photo.slug,
          title: product.selectablePhoto
            ? `${photo.title}: ${product.title}`
            : product.title,
          subtitle: `${variant.label} • US Printed`,
          image: photo.image,
          unitPriceCents: variant.priceCents,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function addDigitalToCart(photo: SkylinePhoto) {
    const key = `digital:${photo.slug}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev;
      return [
        ...prev,
        {
          key,
          kind: "digital",
          slug: photo.slug,
          title: photo.title,
          image: photo.image,
          unitPriceCents: DIGITAL_PRINT_PRICE_CENTS,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function addBundleToCart(bundle: DigitalBundle) {
    const coverPhoto = getPhotoBySlug(bundle.photoSlugs[0]);
    const key = `bundle:${bundle.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev;
      return [
        ...prev,
        {
          key,
          kind: "bundle",
          bundleId: bundle.id,
          title: bundle.title,
          image: coverPhoto?.image || "/images/skyline/crimson-palm-horizon.webp",
          unitPriceCents: bundle.priceCents,
          quantity: 1,
          count: bundle.photoSlugs.length,
        },
      ];
    });
    setCartOpen(true);
  }

  function updateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  async function handleCheckout() {
    if (cart.length === 0) return;
    setCheckingOut(true);
    setCheckoutError(null);
    try {
      const payload = cart.map((item) => {
        if (item.kind === "puzzle") {
          return {
            kind: "puzzle" as const,
            slug: item.slug,
            tierId: item.tierId,
            quantity: item.quantity,
          };
        }
        if (item.kind === "lifestyle") {
          return {
            kind: "lifestyle" as const,
            productId: item.productId,
            variantId: item.variantId,
            slug: item.slug,
            quantity: item.quantity,
          };
        }
        if (item.kind === "digital") {
          return {
            kind: "digital" as const,
            slug: item.slug,
            quantity: item.quantity,
          };
        }
        return {
          kind: "bundle" as const,
          bundleId: item.bundleId,
          quantity: item.quantity,
        };
      });

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Unable to start Stripe Checkout.");
      }
      window.location.href = data.url;
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Checkout failed. Please try again."
      );
      setCheckingOut(false);
    }
  }

  const featuredPrimary = catalogPhotos[0] || SKYLINE_PHOTOS[0];
  const featuredSecondary = catalogPhotos[1] || SKYLINE_PHOTOS[1];

  return (
    <div className="min-h-screen bg-cream text-slate-horizon overflow-x-hidden">
      {/* Floating Glassmorphic Header */}
      <header className="sticky top-0 z-40 border-b border-sand-deep/70 bg-cream/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 md:px-8">
          <a href="#" className="flex items-center gap-3 group">
            <img
              src="/images/logo.webp"
              alt="Open Horizon Prints logo"
              className="h-11 w-11 rounded-full object-cover shadow-sm ring-1 ring-[#7B4B94]/25 transition duration-300 group-hover:scale-105"
            />
            <div>
              <span className="block font-serif text-lg font-semibold tracking-tight text-slate-horizon md:text-xl">
                Open Horizon Prints
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#7B4B94]">
                Puzzles • Home • Digital Art
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-muted md:flex">
            <a href="#catalog" className="transition hover:text-[#7B4B94]">
              Skyline Puzzles
            </a>
            <a href="#lifestyle" className="transition hover:text-[#7B4B94]">
              Calendar, Beach &amp; Combos
            </a>
            <a href="#bundles" className="transition hover:text-[#7B4B94]">
              Digital Bundles
            </a>
            <a href="#story" className="transition hover:text-[#7B4B94]">
              Our Story
            </a>
          </nav>

          <button
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-slate-horizon px-4 py-2.5 text-sm font-medium text-cream shadow-md transition hover:bg-[#7B4B94]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D46A92] px-1.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Flowy Purplish-Pink & Golden Sunset Hero */}
      <section className="relative horizon-glow pt-14 pb-16 md:pt-20 md:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-12 md:px-8">
          <div className="md:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7B4B94]/25 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B4B94] shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-[#D46A92]" />
              Skyline Collection • US-Printed &amp; Instant Digital
            </div>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-slate-horizon sm:text-5xl lg:text-6xl">
              Sunset skies,{" "}
              <span className="bg-gradient-to-r from-[#7B4B94] via-[#D46A92] to-amber-horizon bg-clip-text text-transparent">
                pieced together
              </span>{" "}
              at home.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-muted md:text-lg">
              Original sunset, coastal, and city-skyline photographs from{" "}
              <strong className="font-semibold text-slate-horizon">
                Massachusetts, Barbados, and London
              </strong>
              , printed in the USA on{" "}
              <strong className="font-semibold text-slate-horizon">
                jigsaw puzzles, cozy blanket combos, 2027 calendars, beach
                towels, and greeting cards
              </strong>
              , or downloaded right away in{" "}
              <strong className="font-semibold text-slate-horizon">
                full 300-DPI digital bundles
              </strong>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7B4B94]/25 transition hover:-translate-y-0.5 hover:opacity-95"
              >
                <Puzzle className="h-4 w-4" />
                Shop Skyline Puzzles
              </a>
              <a
                href="#lifestyle"
                className="inline-flex items-center gap-2 rounded-full border border-sand-deep bg-white/85 px-6 py-3.5 text-sm font-semibold text-slate-horizon shadow-sm backdrop-blur transition hover:border-[#D46A92]/50 hover:bg-white"
              >
                <Sun className="h-4 w-4 text-[#D46A92]" />
                Calendar, Towel &amp; Combos
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-sand-deep/80 pt-6 text-xs text-slate-muted sm:max-w-md">
              <div>
                <p className="font-serif text-lg font-semibold text-slate-horizon">
                  {catalogPhotos.length} Horizons
                </p>
                <p>Barbados, US &amp; London</p>
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-slate-horizon">
                  Printed in USA
                </p>
                <p>Low domestic shipping</p>
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-slate-horizon">
                  Instant ZIP
                </p>
                <p>300-DPI digital art</p>
              </div>
            </div>
          </div>

          {/* Floating Layered Preview Cards */}
          <div className="relative md:col-span-6">
            <div className="relative mx-auto max-w-lg">
              <div
                onClick={() => {
                  setActivePhoto(featuredPrimary);
                  setModalFormat("puzzle");
                }}
                className="group cursor-pointer overflow-hidden rounded-[2rem] border border-white/80 bg-white p-3 shadow-2xl shadow-[#7B4B94]/15 transition duration-500 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                  <img
                    src={featuredPrimary.image}
                    alt={featuredPrimary.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="puzzle-grid-overlay pointer-events-none absolute inset-0 opacity-35 transition group-hover:opacity-55" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl bg-slate-horizon/75 px-4 py-2.5 text-xs text-cream backdrop-blur-md">
                    <div>
                      <p className="font-serif text-sm font-semibold">
                        {featuredPrimary.title}
                      </p>
                      <p className="text-[11px] text-amber-soft">
                        252 / 520 / 1,014 Pieces • Digital Print Available
                      </p>
                    </div>
                    <span className="rounded-full bg-[#D46A92] px-3 py-1 font-semibold text-white">
                      From $29.99
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Floating Accent Card */}
              <div
                onClick={() => {
                  setActivePhoto(featuredSecondary);
                  setModalFormat("puzzle");
                }}
                className="animate-float-slow -mt-12 ml-auto mr-2 w-60 cursor-pointer overflow-hidden rounded-2xl border-2 border-white bg-white p-2 shadow-xl transition hover:scale-105 sm:w-68"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <img
                    src={featuredSecondary.image}
                    alt={featuredSecondary.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-2 pt-2 pb-1 text-xs">
                  <span className="font-medium text-slate-horizon truncate">
                    {featuredSecondary.title}
                  </span>
                  <span className="font-semibold text-[#7B4B94]">$8 Digital</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fill="#FAF7F2" className="-mt-8 relative z-10" />

      {/* Catalog Section */}
      <section id="catalog" className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B4B94]">
              The Skyline Gallery
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
              Choose Your Horizon
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-muted md:text-base">
              Click any skyline to preview its puzzle cut, choose 252, 520, or
              1,014 pieces, or grab the 300-DPI digital print for instant
              framing.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOODS.map((mood) => {
              const active = selectedMood === mood;
              return (
                <button
                  key={mood}
                  onClick={() => setSelectedMood(mood)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#7B4B94] text-cream shadow-sm"
                      : "bg-sand text-slate-muted hover:bg-sand-deep hover:text-slate-horizon"
                  }`}
                >
                  {mood}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPhotos.map((photo) => (
            <article
              key={photo.slug}
              className="group flex flex-col overflow-hidden rounded-3xl border border-sand-deep/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#7B4B94]/10"
            >
              <div
                onClick={() => {
                  setActivePhoto(photo);
                  setModalFormat("puzzle");
                }}
                className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-sand"
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-slate-horizon backdrop-blur">
                    {photo.mood}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-slate-horizon/75 px-2.5 py-1 text-[10px] font-medium text-cream backdrop-blur">
                  <MapPin className="h-3 w-3 text-[#F5B864]" />
                  <span>{photo.location}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-lg font-semibold text-slate-horizon">
                    {photo.title}
                  </h3>
                  <div className="flex shrink-0 gap-1 pt-1">
                    {photo.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-3 w-3 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                  {photo.subtitle}
                </p>

                <div className="mt-auto pt-5 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActivePhoto(photo);
                      setModalFormat("puzzle");
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-95"
                  >
                    <Puzzle className="h-3.5 w-3.5" />
                    Puzzle • $29.99+
                  </button>
                  <button
                    onClick={() => addDigitalToCart(photo)}
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-sand-deep bg-cream px-3.5 py-2 text-xs font-semibold text-slate-horizon transition hover:border-[#7B4B94] hover:text-[#7B4B94]"
                    title="Add Instant Digital Print ($8.00)"
                  >
                    <Download className="h-3.5 w-3.5" />
                    $8
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <WaveDivider fill="#FFFFFF" />

      {/* US-Printed Lifestyle, Calendar, Beach Towel & Puzzle+Blanket Combo */}
      <section id="lifestyle" className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D46A92]">
                Printed in the USA • Lowest Domestic Shipping
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
                Calendars, Beach Towels, Cards &amp; Cozy Combos
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-muted md:text-base">
                All calendars, beach towels, greeting cards, and puzzle-and-blanket
                combos are produced in the United States for fast delivery and
                low domestic shipping rates.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {LIFESTYLE_PRODUCTS.map((product) => {
              const selectedVarId =
                lifestyleVariantMap[product.id] || product.variants[0].id;
              const selectedVar =
                product.variants.find((v) => v.id === selectedVarId) ||
                product.variants[0];
              const selectedSlug =
                lifestylePhotoMap[product.id] || product.defaultPhotoSlug;
              const previewPhoto =
                getPhotoBySlug(selectedSlug) || SKYLINE_PHOTOS[0];

              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-sand-deep bg-cream p-6 shadow-sm transition hover:shadow-lg"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-sand sm:w-48">
                      <img
                        src={previewPhoto.image}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                      {product.badge && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#7B4B94] px-2.5 py-1 text-[10px] font-semibold text-white shadow">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#D46A92]">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{product.subtitle}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-horizon">
                        {product.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-muted">
                        {product.description}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-[#7B4B94]">
                        {product.usFulfillmentNote}
                      </p>
                    </div>
                  </div>

                  {/* Selectors */}
                  <div className="mt-5 grid gap-3 border-t border-sand-deep/70 pt-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                        Option / Size
                      </label>
                      <select
                        value={selectedVar.id}
                        onChange={(e) =>
                          setLifestyleVariantMap((prev) => ({
                            ...prev,
                            [product.id]: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-sand-deep bg-white px-3 py-2 text-xs font-medium text-slate-horizon focus:border-[#7B4B94] focus:outline-none"
                      >
                        {product.variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label} ({formatUSD(v.priceCents)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {product.selectablePhoto && (
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                          Skyline Photo
                        </label>
                        <select
                          value={selectedSlug}
                          onChange={(e) =>
                            setLifestylePhotoMap((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-sand-deep bg-white px-3 py-2 text-xs font-medium text-slate-horizon focus:border-[#7B4B94] focus:outline-none"
                        >
                          {SKYLINE_PHOTOS.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <div>
                      <span className="font-serif text-2xl font-semibold text-slate-horizon">
                        {formatUSD(selectedVar.priceCents)}
                      </span>
                      <span className="ml-2 text-xs text-slate-muted">
                        + {formatUSD(selectedVar.usShippingCents)} US ship
                      </span>
                    </div>
                    <button
                      onClick={() => addLifestyleToCart(product)}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-horizon px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-[#7B4B94]"
                    >
                      Add to Cart
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <WaveDivider fill="#F3ECE1" />

      {/* Digital Print Bundles Section */}
      <section id="bundles" className="bg-sand py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B4B94]">
              Instant Digital Collections
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
              Digital Print Bundles
            </h2>
            <p className="mt-3 text-sm text-slate-muted md:text-base">
              Download multi-print sets at up to 62% off. Delivered right after
              Stripe Checkout in full 300-DPI JPEG resolution for wall frames,
              studios, and screens.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {DIGITAL_BUNDLES.map((bundle) => {
              const previews = bundle.photoSlugs
                .slice(0, 3)
                .map((s) => getPhotoBySlug(s))
                .filter(Boolean) as SkylinePhoto[];

              return (
                <div
                  key={bundle.id}
                  className="flex flex-col rounded-3xl border border-sand-deep bg-cream p-6 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7B4B94]/10 px-3 py-1 text-xs font-semibold text-slate-horizon">
                      <Layers className="h-3.5 w-3.5 text-[#7B4B94]" />
                      {bundle.photoSlugs.length} Prints Included
                    </span>
                    {bundle.badge && (
                      <span className="rounded-full bg-[#D46A92] px-3 py-1 text-xs font-semibold text-white">
                        {bundle.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {previews.map((p) => (
                      <div
                        key={p.slug}
                        className="aspect-[4/3] overflow-hidden rounded-xl border border-white shadow-sm"
                      >
                        <img
                          src={p.image}
                          alt={p.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  <h3 className="mt-6 font-serif text-2xl font-semibold text-slate-horizon">
                    {bundle.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#7B4B94]">
                    {bundle.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-muted">
                    {bundle.description}
                  </p>

                  <div className="mt-auto pt-6 flex items-center justify-between border-t border-sand-deep/80">
                    <div>
                      <span className="font-serif text-2xl font-semibold text-slate-horizon">
                        {formatUSD(bundle.priceCents)}
                      </span>
                      <span className="ml-2 text-xs text-slate-muted line-through">
                        {formatUSD(bundle.compareAtCents)}
                      </span>
                    </div>
                    <button
                      onClick={() => addBundleToCart(bundle)}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-horizon px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-[#7B4B94]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Add Bundle
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <WaveDivider fill="#FAF7F2" />

      {/* Craft, Fulfillment & Ownership Section */}
      <section id="story" className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-10 rounded-[2rem] border border-sand-deep bg-white p-8 shadow-sm md:grid-cols-12 md:p-12">
          <div className="md:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B4B94]">
              Our Story
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon">
              Always looking up at the sky
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-muted md:text-base">
              Open Horizon Prints started with{" "}
              <strong className="text-slate-horizon">Alaina Bedisee</strong>{" "}
              and a camera roll full of skies. Whether she was crossing the
              Charles River in Boston, sailing past the Thames in London,
              watching dusk settle behind pine trees in Massachusetts, or
              stepping outside at 5:30 AM and 6:00 PM in Barbados, Alaina has
              always been the person who stops mid-walk because the clouds
              turned violet, coral, or gold.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-muted md:text-base">
              Built alongside{" "}
              <strong className="text-slate-horizon">Digital Dads LLC</strong>,
              this shop turns those real, geo-tagged moments from New England
              and the Caribbean into tactile jigsaw puzzles, cozy blankets,
              calendars, and digital prints meant to slow your evening down.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4 border border-sand-deep/60">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-horizon">
                  <Puzzle className="h-4 w-4 text-[#7B4B94]" />
                  Printed in the USA
                </div>
                <p className="mt-1.5 text-xs text-slate-muted leading-relaxed">
                  All physical puzzles, calendars, beach towels, greeting cards,
                  and blankets are produced in US facilities for fast,
                  affordable domestic shipping.
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-4 border border-sand-deep/60">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-horizon">
                  <ShieldCheck className="h-4 w-4 text-[#D46A92]" />
                  Stripe-Secured Instant Delivery
                </div>
                <p className="mt-1.5 text-xs text-slate-muted leading-relaxed">
                  Safe checkout via Stripe with instant signed 300-DPI digital
                  download links right on your confirmation page.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-sand p-7 md:col-span-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo.webp"
                alt="Open Horizon Prints"
                className="h-16 w-16 rounded-full object-cover shadow"
              />
              <div>
                <p className="font-serif text-xl font-semibold text-slate-horizon">
                  Open Horizon Prints
                </p>
                <p className="text-xs text-slate-muted">openhorizonprints.com</p>
              </div>
            </div>

            <div className="mt-6 space-y-2 text-sm text-slate-muted">
              <p>
                <strong className="text-slate-horizon">Registered Owner:</strong>{" "}
                Alaina Bedisee
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#7B4B94]" />
                <a
                  href="mailto:support@openhorizonprints.com"
                  className="underline decoration-[#7B4B94]/40 hover:text-[#7B4B94]"
                >
                  support@openhorizonprints.com
                </a>
              </p>
              <p>
                <strong className="text-slate-horizon">Built &amp; Operated by:</strong>{" "}
                Digital Dads LLC
              </p>
            </div>

            <p className="mt-6 text-[11px] text-slate-muted">
              © {new Date().getFullYear()} Open Horizon Prints • Owned by Alaina
              Bedisee • Crafted by Digital Dads LLC.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Product Studio Modal */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-horizon/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-sand-deep bg-cream shadow-2xl">
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-slate-horizon shadow hover:bg-[#7B4B94] hover:text-white transition"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid md:grid-cols-12">
              <div className="relative bg-sand p-6 md:col-span-6 flex flex-col justify-center">
                <div className="relative overflow-hidden rounded-2xl shadow-lg">
                  <img
                    src={activePhoto.image}
                    alt={activePhoto.title}
                    className="w-full object-cover"
                  />
                  {modalFormat === "puzzle" && showPuzzleGrid && (
                    <div className="puzzle-grid-overlay pointer-events-none absolute inset-0 opacity-50" />
                  )}
                </div>
                {modalFormat === "puzzle" && (
                  <button
                    onClick={() => setShowPuzzleGrid((v) => !v)}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 self-center rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-slate-horizon shadow-sm hover:text-[#7B4B94]"
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                    {showPuzzleGrid
                      ? "Hide Puzzle Cut Grid"
                      : "Preview Puzzle Cut Grid"}
                  </button>
                )}
              </div>

              <div className="p-6 md:col-span-6 md:p-8">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#7B4B94]">
                  <MapPin className="h-3.5 w-3.5" />
                  {activePhoto.location} • {activePhoto.dimensions}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-horizon md:text-3xl">
                  {activePhoto.title}
                </h3>
                <p className="mt-2 text-sm text-slate-muted">
                  {activePhoto.subtitle}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-sand p-1.5">
                  <button
                    onClick={() => setModalFormat("puzzle")}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                      modalFormat === "puzzle"
                        ? "bg-white text-slate-horizon shadow-sm"
                        : "text-slate-muted hover:text-slate-horizon"
                    }`}
                  >
                    <Puzzle className="h-4 w-4 text-[#7B4B94]" />
                    Jigsaw Puzzle
                  </button>
                  <button
                    onClick={() => setModalFormat("digital")}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                      modalFormat === "digital"
                        ? "bg-white text-slate-horizon shadow-sm"
                        : "text-slate-muted hover:text-slate-horizon"
                    }`}
                  >
                    <Download className="h-4 w-4 text-[#D46A92]" />
                    Digital Print ($8)
                  </button>
                </div>

                {modalFormat === "puzzle" ? (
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
                              : "border-sand-deep bg-white/60 hover:bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-horizon">
                                {tier.label}
                              </span>
                              {tier.badge && (
                                <span className="rounded-full bg-[#D46A92]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7B4B94]">
                                  {tier.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-muted">
                              {tier.pieces} pieces • {tier.dimensions} • US
                              printed
                            </p>
                          </div>
                          <span className="font-serif text-lg font-semibold text-[#7B4B94]">
                            {formatUSD(tier.priceCents)}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      onClick={() => {
                        addPuzzleToCart(activePhoto, selectedTier);
                        setActivePhoto(null);
                      }}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7B4B94]/25 transition hover:opacity-95"
                    >
                      Add Puzzle to Cart
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-sand-deep bg-white p-5">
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
                        Full {activePhoto.dimensions} master JPEG
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#7B4B94]" />
                        Instant download link immediately after checkout
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#7B4B94]" />
                        Print-ready up to 24&quot; × 18&quot; gallery frames
                      </li>
                    </ul>
                    <button
                      onClick={() => {
                        addDigitalToCart(activePhoto);
                        setActivePhoto(null);
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-slate-horizon py-3.5 text-sm font-semibold text-cream transition hover:bg-[#7B4B94]"
                    >
                      <Download className="h-4 w-4" />
                      Add Digital Print ($8.00)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-horizon/50 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
            <div className="flex items-center justify-between border-b border-sand-deep px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#7B4B94]" />
                <h2 className="font-serif text-xl font-semibold text-slate-horizon">
                  Your Horizon Cart
                </h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full p-1.5 text-slate-muted hover:bg-sand hover:text-slate-horizon"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Puzzle className="h-10 w-10 text-[#7B4B94]/50" />
                  <p className="mt-3 font-serif text-lg text-slate-horizon">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-muted">
                    Add a skyline puzzle, beach towel, calendar, or digital
                    print bundle to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-3.5 rounded-2xl border border-sand-deep bg-white p-3.5 shadow-sm"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-serif text-sm font-semibold text-slate-horizon">
                            {item.title}
                          </p>
                          <button
                            onClick={() => updateQty(item.key, -item.quantity)}
                            className="text-slate-muted hover:text-[#D46A92]"
                            title="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs text-slate-muted">
                          {item.kind === "puzzle"
                            ? item.tierLabel
                            : item.kind === "lifestyle"
                            ? item.subtitle
                            : item.kind === "bundle"
                            ? `Digital Bundle (${item.count} prints)`
                            : "Instant 300-DPI Digital Print"}
                        </p>

                        <div className="mt-auto pt-2 flex items-center justify-between">
                          {item.kind === "puzzle" ||
                          item.kind === "lifestyle" ? (
                            <div className="inline-flex items-center gap-2 rounded-full border border-sand-deep px-2 py-0.5">
                              <button
                                onClick={() => updateQty(item.key, -1)}
                                className="p-0.5 text-slate-muted hover:text-[#7B4B94]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQty(item.key, 1)}
                                className="p-0.5 text-slate-muted hover:text-[#7B4B94]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] font-medium text-[#7B4B94]">
                              Instant Download
                            </span>
                          )}
                          <span className="text-sm font-semibold text-slate-horizon">
                            {formatUSD(item.unitPriceCents * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-sand-deep bg-white p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-muted">Fulfillment</span>
                  <span className="font-medium text-slate-horizon">
                    {hasPhysicalInCart
                      ? "Printed & Shipped from USA"
                      : "Instant Digital"}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-serif text-lg font-semibold text-slate-horizon">
                    Subtotal
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#7B4B94]">
                    {formatUSD(cartSubtotal)}
                  </span>
                </div>

                {checkoutError && (
                  <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                    {checkoutError}
                  </p>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7B4B94]/25 transition hover:opacity-95 disabled:opacity-60"
                >
                  {checkingOut
                    ? "Connecting to Stripe..."
                    : "Checkout with Stripe"}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2.5 text-center text-[11px] text-slate-muted">
                  Payments powered by Stripe • Digital Dads LLC
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
