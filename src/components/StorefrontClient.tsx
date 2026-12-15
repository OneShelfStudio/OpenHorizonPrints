"use client";

import React, { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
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
  Package,
  Menu,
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

function LifestyleIcon({ id }: { id: string }) {
  if (id === "wall-calendar-2027") return <Calendar className="h-3.5 w-3.5 shrink-0" />;
  if (id === "puzzle-blanket-combo") return <Package className="h-3.5 w-3.5 shrink-0" />;
  if (id === "coastal-beach-towel") return <Sun className="h-3.5 w-3.5 shrink-0" />;
  return <Mail className="h-3.5 w-3.5 shrink-0" />;
}

export default function StorefrontClient({
  initialPhotos,
  initialBundles,
}: {
  initialPhotos?: SkylinePhoto[];
  initialBundles?: DigitalBundle[];
}) {
  const catalogPhotos =
    initialPhotos && initialPhotos.length > 0 ? initialPhotos : SKYLINE_PHOTOS;
  const catalogBundles =
    initialBundles && initialBundles.length > 0 ? initialBundles : DIGITAL_BUNDLES;

  const [selectedMood, setSelectedMood] = useState<"All" | MoodTag>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<SkylinePhoto | null>(null);
  const [modalFormat, setModalFormat] = useState<"puzzle" | "digital">("puzzle");
  const [selectedTier, setSelectedTier] = useState<PuzzleTier["id"]>("520");
  const [showPuzzleGrid, setShowPuzzleGrid] = useState(true);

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

  const [subEmail, setSubEmail] = useState("");
  const [subStatus, setSubStatus] = useState<string | null>(null);
  const [submittingSub, setSubmittingSub] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!subEmail.trim()) return;
    setSubmittingSub(true);
    setSubStatus(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subEmail.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setSubStatus(data.error || "Unable to send right now.");
      } else {
        track("wallpaper_signup", { source: "free-wallpaper" });
        setSubEmail("");
        setSubStatus("Sent! Check your inbox for your free sunset wallpaper.");
      }
    } catch {
      setSubStatus("Unable to send right now.");
    } finally {
      setSubmittingSub(false);
    }
  }

  const findPhoto = (slug: string) =>
    catalogPhotos.find((p) => p.slug === slug) || SKYLINE_PHOTOS[0];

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
    track("add_to_cart", {
      kind: "puzzle",
      slug: photo.slug,
      tier: tier.id,
      priceCents: tier.priceCents,
    });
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
    const photo = findPhoto(slug);
    track("add_to_cart", {
      kind: "lifestyle",
      productId: product.id,
      variantId: variant.id,
      priceCents: variant.priceCents,
    });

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
          subtitle: `${variant.label} • Free US shipping`,
          image: photo.image,
          unitPriceCents: variant.priceCents,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function addDigitalToCart(photo: SkylinePhoto) {
    track("add_to_cart", {
      kind: "digital",
      slug: photo.slug,
      priceCents: DIGITAL_PRINT_PRICE_CENTS,
    });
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
    track("add_to_cart", {
      kind: "bundle",
      bundleId: bundle.id,
      priceCents: bundle.priceCents,
    });
    const coverPhoto = findPhoto(bundle.photoSlugs[0] || "crimson-palm-horizon");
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
          image: coverPhoto.image,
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
    track("begin_checkout", {
      items: cartCount,
      subtotalCents: cartSubtotal,
    });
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
      <header className="sticky top-0 z-40 border-b border-sand-deep/70 bg-cream/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 md:px-8">
          <a href="#" className="flex items-center gap-3 group min-w-0">
            <img
              src="/images/logo.webp"
              alt="Open Horizon Prints logo"
              className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-[#7B4B94]/25 transition duration-300 group-hover:scale-105 md:h-11 md:w-11"
            />
            <div className="min-w-0">
              <span className="block truncate font-serif text-base font-semibold tracking-tight text-slate-horizon sm:text-lg md:text-xl">
                Open Horizon Prints
              </span>
              <span className="block whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.14em] text-[#7B4B94] sm:text-[11px]">
                Puzzles • Home • Digital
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

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-slate-horizon px-4 py-2 text-sm font-medium text-cream shadow-md transition hover:bg-[#7B4B94]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D46A92] px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex rounded-full border border-sand-deep bg-white p-2 text-slate-horizon md:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-sand-deep bg-cream px-5 py-3 flex flex-col gap-2.5 text-sm font-medium text-slate-horizon md:hidden">
            <a
              href="#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1"
            >
              Skyline Puzzles
            </a>
            <a
              href="#lifestyle"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1"
            >
              Calendar, Beach &amp; Combos
            </a>
            <a
              href="#bundles"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1"
            >
              Digital Bundles
            </a>
            <a
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1"
            >
              Our Story
            </a>
          </div>
        )}
      </header>

      {/* Flowy Purplish-Pink & Golden Sunset Hero */}
      <section className="relative horizon-glow pt-12 pb-16 md:pt-18 md:pb-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-12 md:px-8">
          <div className="md:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7B4B94]/25 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B4B94] shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D46A92]" />
              <span>Skyline Collection • Free US Shipping</span>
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
              <strong className="whitespace-nowrap font-semibold text-slate-horizon">
                300-DPI
              </strong>{" "}
              digital bundles.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7B4B94]/25 transition hover:-translate-y-0.5 hover:opacity-95"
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
                <p className="whitespace-nowrap font-serif text-base font-semibold text-slate-horizon sm:text-lg">
                  {catalogPhotos.length} Horizons
                </p>
                <p>Barbados, US &amp; UK</p>
              </div>
              <div>
                <p className="whitespace-nowrap font-serif text-base font-semibold text-slate-horizon sm:text-lg">
                  Free US Ship
                </p>
                <p>On every order</p>
              </div>
              <div>
                <p className="whitespace-nowrap font-serif text-base font-semibold text-slate-horizon sm:text-lg">
                  Instant ZIP
                </p>
                <p className="whitespace-nowrap">300-DPI digital art</p>
              </div>
            </div>
          </div>

          {/* Non-Overlapping Layered Hero Showcase */}
          <div className="md:col-span-6">
            <div className="mx-auto max-w-lg space-y-4">
              <div
                onClick={() => {
                  setActivePhoto(featuredPrimary);
                  setModalFormat("puzzle");
                }}
                className="group cursor-pointer overflow-hidden rounded-[2rem] border border-white/90 bg-white p-3 shadow-xl shadow-[#7B4B94]/12 transition duration-500 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                  <img
                    src={featuredPrimary.image}
                    alt={featuredPrimary.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="puzzle-grid-overlay pointer-events-none absolute inset-0 opacity-35 transition group-hover:opacity-55" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-2xl bg-slate-horizon/80 px-4 py-2.5 text-xs text-cream backdrop-blur-md">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-semibold">
                        {featuredPrimary.title}
                      </p>
                      <p className="truncate text-[11px] text-amber-soft">
                        252 / 520 / 1,014 Pieces • {featuredPrimary.location}
                      </p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-[#D46A92] px-3 py-1 font-semibold text-white">
                      From $29.99
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Non-Overlapping Secondary Strip */}
              <div
                onClick={() => {
                  setActivePhoto(featuredSecondary);
                  setModalFormat("digital");
                }}
                className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sand-deep bg-white p-3 shadow-md transition hover:border-[#7B4B94]/40 hover:shadow-lg"
              >
                <img
                  src={featuredSecondary.image}
                  alt={featuredSecondary.title}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-sm font-semibold text-slate-horizon">
                    {featuredSecondary.title}
                  </p>
                  <p className="truncate text-xs text-slate-muted">
                    {featuredSecondary.location} • Instant 300-DPI Print
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#7B4B94]/10 px-3 py-1.5 text-xs font-semibold text-[#7B4B94]">
                  $4.99 Digital
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fill="#FAF7F2" />

      {/* Catalog Section (3-col desktop grid = zero orphan cards with 18 horizons) */}
      <section id="catalog" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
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
              1,014 pieces, or grab the{" "}
              <span className="whitespace-nowrap font-medium">300-DPI</span>{" "}
              digital print for instant framing.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOODS.map((mood) => {
              const active = selectedMood === mood;
              return (
                <button
                  key={mood}
                  onClick={() => setSelectedMood(mood)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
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

        {/* Balanced 3-Column Gallery Grid */}
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo) => (
            <article
              key={photo.slug}
              className="group flex flex-col overflow-hidden rounded-3xl border border-sand-deep/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#7B4B94]/10"
            >
              <div
                onClick={() => {
                  track("open_puzzle", { slug: photo.slug, location: photo.location });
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
                <div className="absolute top-3 left-3">
                  <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-horizon backdrop-blur">
                    {photo.mood}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-slate-horizon/80 px-2.5 py-1 text-[10px] font-medium text-cream backdrop-blur">
                  <MapPin className="h-3 w-3 text-[#F5B864]" />
                  <span>{photo.location}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={`/puzzles/${photo.slug}`}
                    className="font-serif text-lg font-semibold text-slate-horizon hover:text-[#7B4B94] transition"
                  >
                    {photo.title}
                  </a>
                  <div className="flex shrink-0 gap-1 pt-1.5">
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
                    className="flex-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#7B4B94] to-[#D46A92] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
                  >
                    <Puzzle className="h-3.5 w-3.5" />
                    Puzzle • $29.99+
                  </button>
                  <button
                    onClick={() => addDigitalToCart(photo)}
                    className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-sand-deep bg-cream px-3.5 py-2.5 text-xs font-semibold text-slate-horizon transition hover:border-[#7B4B94] hover:text-[#7B4B94]"
                    title="Add Instant Digital Print ($4.99)"
                  >
                    <Download className="h-3.5 w-3.5" />
                    $4.99
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <WaveDivider fill="#FFFFFF" />

      {/* US-Printed Lifestyle, Calendar, Beach Towel & Puzzle+Blanket Combo */}
      <section id="lifestyle" className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D46A92]">
              Printed in the USA • Free US Shipping
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
              Calendars, Beach Towels, Cards &amp; Cozy Combos
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-muted md:text-base">
              All calendars, beach towels, greeting cards, and puzzle-and-blanket
              combos are printed in the United States and include free domestic
              shipping.
            </p>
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
              const previewPhoto = findPhoto(selectedSlug);

              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-sand-deep bg-cream p-6 shadow-sm transition hover:shadow-lg"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-sand sm:w-44">
                      <img
                        src={previewPhoto.image}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                      {product.badge && (
                        <span className="absolute top-2.5 left-2.5 whitespace-nowrap rounded-full bg-[#7B4B94] px-2.5 py-1 text-[10px] font-semibold text-white shadow">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#D46A92]">
                        <LifestyleIcon id={product.id} />
                        <span className="truncate">{product.subtitle}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-horizon">
                        {product.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-muted">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* Balanced 2-Column Selectors */}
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
                        className="mt-1 w-full truncate rounded-xl border border-sand-deep bg-white px-3 py-2 text-xs font-medium text-slate-horizon focus:border-[#7B4B94] focus:outline-none"
                      >
                        {product.variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label} ({formatUSD(v.priceCents)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {product.selectablePhoto ? (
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
                          className="mt-1 w-full truncate rounded-xl border border-sand-deep bg-white px-3 py-2 text-xs font-medium text-slate-horizon focus:border-[#7B4B94] focus:outline-none"
                        >
                          {catalogPhotos.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                          Edition
                        </label>
                        <div className="mt-1 rounded-xl border border-sand-deep/70 bg-white/70 px-3 py-2 text-xs font-medium text-slate-muted truncate">
                          Jan to Dec 2027 (12 Horizons)
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-2xl font-semibold text-slate-horizon">
                        {formatUSD(selectedVar.priceCents)}
                      </span>
                      <span className="whitespace-nowrap text-xs font-medium text-[#7B4B94]">
                        Free US shipping
                      </span>
                    </div>
                    <button
                      onClick={() => addLifestyleToCart(product)}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-horizon px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-[#7B4B94]"
                    >
                      <span>Add to Cart</span>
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
      <section id="bundles" className="bg-sand py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B4B94]">
              Instant Digital Collections
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
              Digital Print Bundles
            </h2>
            <p className="mt-3 text-sm text-slate-muted md:text-base">
              Download multi-print sets starting at $14.99. Delivered right after
              Stripe Checkout in full{" "}
              <span className="whitespace-nowrap font-medium">300-DPI</span>{" "}
              JPEG resolution for wall frames, studios, and screens.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {catalogBundles.map((bundle) => {
              const previews = bundle.photoSlugs
                .slice(0, 3)
                .map((s) => findPhoto(s));

              return (
                <div
                  key={bundle.id}
                  className="flex flex-col rounded-3xl border border-sand-deep bg-cream p-6 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#7B4B94]/10 px-3 py-1 text-xs font-semibold text-slate-horizon">
                      <Layers className="h-3.5 w-3.5 text-[#7B4B94]" />
                      {bundle.photoSlugs.length} Prints
                    </span>
                    {bundle.badge && (
                      <span className="whitespace-nowrap rounded-full bg-[#D46A92] px-3 py-1 text-xs font-semibold text-white">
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
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-horizon px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-[#7B4B94]"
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

      {/* Free Sunset Wallpaper Email Capture */}
      <section className="mx-auto max-w-4xl px-5 pt-10 md:px-8">
        <form
          onSubmit={handleSubscribe}
          className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-sand-deep bg-white p-6 shadow-sm sm:flex-row sm:items-center md:p-8"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#7B4B94]">
              Free Sunset Wallpaper
            </span>
            <h2 className="mt-1 font-serif text-xl font-semibold text-slate-horizon">
              Get a free high-res sunset phone wallpaper
            </h2>
            <p className="mt-1 text-xs text-slate-muted">
              Enter your email and we will send you our Crimson Palm Horizon
              wallpaper right away.
            </p>
            {subStatus && (
              <p className="mt-2 text-xs font-medium text-[#7B4B94]">
                {subStatus}
              </p>
            )}
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <input
              type="email"
              required
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-full border border-sand-deep bg-cream px-4 py-2.5 text-xs text-slate-horizon focus:border-[#7B4B94] focus:outline-none sm:w-56"
            />
            <button
              type="submit"
              disabled={submittingSub}
              className="shrink-0 whitespace-nowrap rounded-full bg-[#7B4B94] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              {submittingSub ? "Sending..." : "Send Free"}
            </button>
          </div>
        </form>
      </section>

      {/* Our Story & Ownership Section */}
      <section id="story" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid items-start gap-8 rounded-[2rem] border border-sand-deep bg-white p-7 shadow-sm md:grid-cols-12 md:p-10">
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
              this shop turns those real, geo-tagged moments from New England,
              the UK, and the Caribbean into tactile jigsaw puzzles, cozy
              blankets, calendars, and digital prints meant to slow your evening
              down.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4 border border-sand-deep/60">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-horizon">
                  <Puzzle className="h-4 w-4 text-[#7B4B94]" />
                  Printed in the USA
                </div>
                <p className="mt-1.5 text-xs text-slate-muted leading-relaxed">
                  All physical puzzles, calendars, beach towels, greeting cards,
                  and blankets are produced in US facilities with free domestic
                  shipping.
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-4 border border-sand-deep/60">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-horizon">
                  <ShieldCheck className="h-4 w-4 text-[#D46A92]" />
                  Stripe-Secured Instant Delivery
                </div>
                <p className="mt-1.5 text-xs text-slate-muted leading-relaxed">
                  Safe checkout via Stripe with instant signed{" "}
                  <span className="whitespace-nowrap">300-DPI</span> digital
                  download links right on your confirmation page.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-3xl bg-sand p-7 md:col-span-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo.webp"
                alt="Open Horizon Prints"
                className="h-14 w-14 shrink-0 rounded-full object-cover shadow"
              />
              <div>
                <p className="whitespace-nowrap font-serif text-xl font-semibold text-slate-horizon">
                  Open Horizon Prints
                </p>
                <p className="text-xs text-slate-muted">openhorizonprints.com</p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-muted">
              <p>
                <strong className="text-slate-horizon">Registered Owner:</strong>{" "}
                Alaina Bedisee
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#7B4B94]" />
                <a
                  href="mailto:support@openhorizonprints.com"
                  className="underline decoration-[#7B4B94]/40 hover:text-[#7B4B94]"
                >
                  support@openhorizonprints.com
                </a>
              </p>
              <p>
                <strong className="text-slate-horizon">Built &amp; Operated by:</strong>{" "}
                <span className="whitespace-nowrap">Digital Dads LLC</span>
              </p>
            </div>

            <div className="border-t border-sand-deep pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-muted">
              <span>
                © {new Date().getFullYear()} Open Horizon Prints • Owned by
                Alaina Bedisee • Built by Digital Dads LLC.
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/return-policy"
                  className="underline decoration-[#7B4B94]/40 hover:text-[#7B4B94]"
                >
                  Shipping &amp; Returns
                </a>
                <a
                  href="/privacy"
                  className="underline decoration-[#7B4B94]/40 hover:text-[#7B4B94]"
                >
                  Privacy
                </a>
                <a
                  href="https://www.evermarkprints.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#7B4B94]/40 hover:text-[#7B4B94]"
                >
                  Evermark Prints
                </a>
              </div>
            </div>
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
                    Digital ($4.99)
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
                              {tier.pieces} pieces • {tier.dimensions} • Free US
                              shipping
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
                      Add Digital Print ($4.99)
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
                  <span className="text-slate-muted">Delivery</span>
                  <span className="font-medium text-slate-horizon">
                    {hasPhysicalInCart
                      ? "Free US Shipping"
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
