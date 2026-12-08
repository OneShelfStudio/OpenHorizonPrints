export type MoodTag = "Golden Hour" | "Coastal Palms" | "Cloudscape" | "City & Coast";
export type Orientation = "landscape" | "portrait" | "panoramic";

export interface SkylinePhoto {
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  mood: MoodTag;
  orientation: Orientation;
  image: string;
  masterFile: string;
  dimensions: string;
  palette: [string, string, string];
  featured?: boolean;
}

export interface PuzzleTier {
  id: "252" | "520" | "1014";
  label: string;
  pieces: number;
  priceCents: number;
  dimensions: string;
  blueprintId: number;
  printProviderId: number;
  horizontalVariantId: number;
  verticalVariantId: number;
  badge?: string;
}

export interface DigitalBundle {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  priceCents: number;
  compareAtCents: number;
  photoSlugs: string[];
  badge?: string;
}

export interface LifestyleVariant {
  id: string;
  label: string;
  priceCents: number;
  usShippingCents: number;
  printifyItems: Array<{
    blueprintId: number;
    printProviderId: number;
    variantId: number;
    providerName: string;
  }>;
}

export interface LifestyleProduct {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  usFulfillmentNote: string;
  badge?: string;
  selectablePhoto: boolean;
  defaultPhotoSlug: string;
  variants: LifestyleVariant[];
}

// Verified Printify Blueprint 1149 (District Photo - US) variant IDs
export const PUZZLE_TIERS: PuzzleTier[] = [
  {
    id: "252",
    label: "252-Piece Collector",
    pieces: 252,
    priceCents: 2999,
    dimensions: '14" × 11"',
    blueprintId: 1149,
    printProviderId: 28,
    horizontalVariantId: 87920,
    verticalVariantId: 87924,
  },
  {
    id: "520",
    label: "520-Piece Signature",
    pieces: 520,
    priceCents: 3999,
    dimensions: '20" × 16"',
    blueprintId: 1149,
    printProviderId: 28,
    horizontalVariantId: 87921,
    verticalVariantId: 87925,
    badge: "Most Popular",
  },
  {
    id: "1014",
    label: "1,014-Piece Horizon Master",
    pieces: 1014,
    priceCents: 5999,
    dimensions: '30" × 20"',
    blueprintId: 1149,
    printProviderId: 28,
    horizontalVariantId: 87922,
    verticalVariantId: 87917,
    badge: "Gallery Size",
  },
];

// US-sourced Printify Lifestyle & Combo Products (lowest US shipping verified)
export const LIFESTYLE_PRODUCTS: LifestyleProduct[] = [
  {
    id: "wall-calendar-2027",
    title: "2027 Open Horizon Wall Calendar",
    subtitle: "12 Skyline Photos • Printed in the USA",
    description:
      "Twelve full-bleed months of sunset horizons and coastal palms, spiral-bound on heavy stock.",
    usFulfillmentNote: "Printed in the USA • Free US shipping",
    badge: "12-Month Edition",
    selectablePhoto: false,
    defaultPhotoSlug: "crimson-palm-horizon",
    variants: [
      {
        id: "cal-11x8",
        label: '11" × 8.5" Matte',
        priceCents: 3499,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 1183,
            printProviderId: 28,
            variantId: 103467,
            providerName: "District Photo (US)",
          },
        ],
      },
      {
        id: "cal-14x11",
        label: '14" × 11.5" Glossy',
        priceCents: 4299,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 1183,
            printProviderId: 28,
            variantId: 103468,
            providerName: "District Photo (US)",
          },
        ],
      },
    ],
  },
  {
    id: "puzzle-blanket-combo",
    title: "Cozy Horizon Combo (Puzzle + Blanket)",
    subtitle: "520-Piece Puzzle + Plush Blanket • Save $15",
    description:
      "A cozy night-in set: pair any 520-piece skyline jigsaw puzzle with a matching full-bleed Sherpa or Woven Photo blanket.",
    usFulfillmentNote: "Printed in the USA • Free US shipping",
    badge: "Best Gift Combo",
    selectablePhoto: true,
    defaultPhotoSlug: "twilight-pine-ember",
    variants: [
      {
        id: "combo-sherpa",
        label: '520-pc Puzzle + 50"×60" Sherpa Blanket',
        priceCents: 8499,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 1149,
            printProviderId: 28,
            variantId: 87921,
            providerName: "District Photo (US)",
          },
          {
            blueprintId: 238,
            printProviderId: 10,
            variantId: 41656,
            providerName: "MWW On Demand (US)",
          },
        ],
      },
      {
        id: "combo-woven",
        label: '520-pc Puzzle + 60"×50" Woven Blanket',
        priceCents: 9999,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 1149,
            printProviderId: 28,
            variantId: 87921,
            providerName: "District Photo (US)",
          },
          {
            blueprintId: 1626,
            printProviderId: 10,
            variantId: 112798,
            providerName: "MWW On Demand (US)",
          },
        ],
      },
    ],
  },
  {
    id: "coastal-beach-towel",
    title: "Skyline Beach Towel",
    subtitle: "Plush Sublimated Microfiber-Cotton • Printed in the USA",
    description:
      "Oversized sunset beach towel printed edge-to-edge for coastal getaways and pool days.",
    usFulfillmentNote: "Printed in the USA • Free US shipping",
    selectablePhoto: true,
    defaultPhotoSlug: "ocean-horizon-gold",
    variants: [
      {
        id: "towel-30x60",
        label: '30" × 60" Classic',
        priceCents: 4299,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 352,
            printProviderId: 1,
            variantId: 44444,
            providerName: "SPOKE Custom Products (US)",
          },
        ],
      },
      {
        id: "towel-36x72",
        label: '36" × 72" Oversized',
        priceCents: 4999,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 352,
            printProviderId: 1,
            variantId: 44445,
            providerName: "SPOKE Custom Products (US)",
          },
        ],
      },
    ],
  },
  {
    id: "horizon-greeting-cards",
    title: "Fine-Art Horizon Greeting Cards",
    subtitle: '4.25" × 5.5" Matte Cards + Envelopes • Printed in the USA',
    description:
      "Heavyweight matte note cards blank inside for thank-yous, birthdays, or framing.",
    usFulfillmentNote: "Printed in the USA • Free US shipping",
    selectablePhoto: true,
    defaultPhotoSlug: "ember-sky-mackerel-clouds",
    variants: [
      {
        id: "cards-8",
        label: "Set of 8 Cards",
        priceCents: 2699,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 819,
            printProviderId: 84,
            variantId: 76175,
            providerName: "CatPrint (US)",
          },
        ],
      },
      {
        id: "cards-16",
        label: "Set of 16 Cards",
        priceCents: 3699,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 819,
            printProviderId: 84,
            variantId: 77839,
            providerName: "CatPrint (US)",
          },
        ],
      },
      {
        id: "cards-24",
        label: "Set of 24 Cards",
        priceCents: 4499,
        usShippingCents: 0,
        printifyItems: [
          {
            blueprintId: 819,
            printProviderId: 84,
            variantId: 77840,
            providerName: "CatPrint (US)",
          },
        ],
      },
    ],
  },
];

export const DIGITAL_PRINT_PRICE_CENTS = 499; // $4.99 single high-res print

export const SKYLINE_PHOTOS: SkylinePhoto[] = [
  {
    slug: "crimson-palm-horizon",
    title: "Crimson Palm Horizon",
    subtitle: "Fiery Caribbean twilight silhouetted by coastal palms",
    location: "Frere Pilgrim, Barbados",
    mood: "Coastal Palms",
    orientation: "landscape",
    image: "/images/skyline/crimson-palm-horizon.webp",
    masterFile: "crimson-palm-horizon.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#B9382C", "#E87A48", "#1B1E28"],
    featured: true,
  },
  {
    slug: "ember-sky-mackerel-clouds",
    title: "Ember Sky Mackerel Clouds",
    subtitle: "Rippling amber and cobalt cloudbank at dusk",
    location: "Collymore Rock, Barbados",
    mood: "Cloudscape",
    orientation: "landscape",
    image: "/images/skyline/ember-sky-mackerel-clouds.webp",
    masterFile: "ember-sky-mackerel-clouds.jpg",
    dimensions: "4032 × 3024 px",
    palette: ["#D96B27", "#4874A6", "#1D2432"],
    featured: true,
  },
  {
    slug: "twilight-pine-ember",
    title: "Twilight Pine Ember",
    subtitle: "Molten orange horizon glowing behind evergreen pines",
    location: "Bellingham, Massachusetts",
    mood: "Golden Hour",
    orientation: "portrait",
    image: "/images/skyline/twilight-pine-ember.webp",
    masterFile: "twilight-pine-ember.jpg",
    dimensions: "3024 × 4032 px",
    palette: ["#E86A1C", "#546E9C", "#161B22"],
    featured: true,
  },
  {
    slug: "lavender-rose-horizon",
    title: "Lavender & Rose Horizon",
    subtitle: "Soft pastel dusk drifting over quiet island hills",
    location: "Frere Pilgrim, Barbados",
    mood: "Cloudscape",
    orientation: "landscape",
    image: "/images/skyline/lavender-rose-horizon.webp",
    masterFile: "lavender-rose-horizon.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#D89BB5", "#9B9EC7", "#2A303D"],
  },
  {
    slug: "highland-gold-dusk",
    title: "Highland Gold Dusk",
    subtitle: "Warm coral sky above rolling coastal meadows",
    location: "Frere Pilgrim, Barbados",
    mood: "Golden Hour",
    orientation: "landscape",
    image: "/images/skyline/highland-gold-dusk.webp",
    masterFile: "highland-gold-dusk.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#E68A5C", "#5E7C4C", "#2F3845"],
  },
  {
    slug: "silver-amber-palms",
    title: "Silver & Amber Palms",
    subtitle: "Layered storm clouds lit from beneath by setting sun",
    location: "Frere Pilgrim, Barbados",
    mood: "Coastal Palms",
    orientation: "landscape",
    image: "/images/skyline/silver-amber-palms.webp",
    masterFile: "silver-amber-palms.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#D9A86C", "#7A8799", "#181C24"],
  },
  {
    slug: "magenta-dusk-palms",
    title: "Magenta Dusk Palms",
    subtitle: "Deep rose and burgundy twilight framing island palms",
    location: "Frere Pilgrim, Barbados",
    mood: "Coastal Palms",
    orientation: "landscape",
    image: "/images/skyline/magenta-dusk-palms.webp",
    masterFile: "magenta-dusk-palms.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#A8384F", "#DE7666", "#161820"],
  },
  {
    slug: "golden-rooftop-glow",
    title: "Golden Rooftop Glow",
    subtitle: "Sunburst dipping behind tropical ridge and rooftops",
    location: "Collymore Rock, Barbados",
    mood: "Golden Hour",
    orientation: "portrait",
    image: "/images/skyline/golden-rooftop-glow.webp",
    masterFile: "golden-rooftop-glow.jpg",
    dimensions: "3024 × 4032 px",
    palette: ["#E59746", "#8FA2B8", "#232220"],
  },
  {
    slug: "stormfront-flame",
    title: "Stormfront Flame",
    subtitle: "Dramatic charcoal rainclouds ignited by sunset fire",
    location: "North Attleborough, Massachusetts",
    mood: "Cloudscape",
    orientation: "portrait",
    image: "/images/skyline/stormfront-flame.webp",
    masterFile: "stormfront-flame.jpg",
    dimensions: "3024 × 4032 px",
    palette: ["#E56527", "#6B6B78", "#1F2024"],
  },
  {
    slug: "ocean-horizon-gold",
    title: "Ocean Horizon Gold",
    subtitle: "Calm sea reflecting warm apricot clouds at sundown",
    location: "Lazaretto, Barbados",
    mood: "City & Coast",
    orientation: "portrait",
    image: "/images/skyline/ocean-horizon-gold.webp",
    masterFile: "ocean-horizon-gold.jpg",
    dimensions: "3000 × 4000 px",
    palette: ["#D8944C", "#5B6472", "#1A1E26"],
    featured: true,
  },
  {
    slug: "violet-cloud-tower",
    title: "Violet Cloud Tower",
    subtitle: "Towering cumulus catching lilac and rose twilight",
    location: "Frere Pilgrim, Barbados",
    mood: "Cloudscape",
    orientation: "portrait",
    image: "/images/skyline/violet-cloud-tower.webp",
    masterFile: "violet-cloud-tower.jpg",
    dimensions: "3000 × 4000 px",
    palette: ["#9E72A8", "#58689E", "#191C26"],
  },
  {
    slug: "crescent-moon-dawn",
    title: "Crescent Moon Dawn",
    subtitle: "Early crescent moon and morning star over pink clouds",
    location: "Frere Pilgrim, Barbados",
    mood: "Coastal Palms",
    orientation: "landscape",
    image: "/images/skyline/crescent-moon-dawn.webp",
    masterFile: "crescent-moon-dawn.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#D9929B", "#52658A", "#151822"],
  },
  {
    slug: "sunburst-ridge",
    title: "Sunburst Ridge",
    subtitle: "Radiant gold breaking beneath heavy indigo clouds",
    location: "North Attleborough, Massachusetts",
    mood: "Golden Hour",
    orientation: "landscape",
    image: "/images/skyline/sunburst-ridge.webp",
    masterFile: "sunburst-ridge.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#E57A25", "#5D6982", "#1C212A"],
  },
  {
    slug: "gilded-cloud-crest",
    title: "Gilded Cloud Crest",
    subtitle: "Sunlit golden rim tracing evening clouds",
    location: "Frere Pilgrim, Barbados",
    mood: "Coastal Palms",
    orientation: "portrait",
    image: "/images/skyline/gilded-cloud-crest.webp",
    masterFile: "gilded-cloud-crest.jpg",
    dimensions: "3000 × 4000 px",
    palette: ["#DFA65D", "#9B98A4", "#1A191B"],
  },
  {
    slug: "panoramic-island-sunset",
    title: "Panoramic Island Sunset",
    subtitle: "Wide-angle sweep of coral, gold, and violet horizon",
    location: "Frere Pilgrim, Barbados",
    mood: "City & Coast",
    orientation: "panoramic",
    image: "/images/skyline/panoramic-island-sunset.webp",
    masterFile: "panoramic-island-sunset.jpg",
    dimensions: "7040 × 3200 px",
    palette: ["#E56E5A", "#68789E", "#1D202A"],
  },
  {
    slug: "charles-river-skyline",
    title: "Charles River Skyline",
    subtitle: "Classic Boston architectural skyline across the river",
    location: "Boston, Massachusetts",
    mood: "City & Coast",
    orientation: "portrait",
    image: "/images/skyline/charles-river-skyline.webp",
    masterFile: "charles-river-skyline.jpg",
    dimensions: "3024 × 4032 px",
    palette: ["#879BAE", "#B8C6D4", "#24313D"],
  },
  {
    slug: "thames-shard-london",
    title: "Thames & The Shard Skyline",
    subtitle: "Glass towers and river cruiser along the Thames in London",
    location: "London, United Kingdom",
    mood: "City & Coast",
    orientation: "portrait",
    image: "/images/skyline/thames-shard-london.webp",
    masterFile: "thames-shard-london.jpg",
    dimensions: "1960 × 4032 px",
    palette: ["#5B7394", "#9FB2C9", "#243040"],
  },
  {
    slug: "west-coast-twilight-barbados",
    title: "West Coast Twilight Sea",
    subtitle: "Rose and violet sunset reflecting across the calm Caribbean Sea",
    location: "St. James, Barbados",
    mood: "City & Coast",
    orientation: "landscape",
    image: "/images/skyline/west-coast-twilight-barbados.webp",
    masterFile: "west-coast-twilight-barbados.jpg",
    dimensions: "4000 × 3000 px",
    palette: ["#D46A92", "#5D698E", "#1E2436"],
  },
];

export const DIGITAL_BUNDLES: DigitalBundle[] = [
  {
    id: "bundle-sunset-palms",
    title: "Sunset & Palms Digital Pack",
    subtitle: "6 High-Res Prints • Instant Download",
    description:
      "Six island twilight photographs featuring palm silhouettes, crimson horizons, and golden dusk.",
    priceCents: 1799,
    compareAtCents: 2994,
    photoSlugs: [
      "crimson-palm-horizon",
      "magenta-dusk-palms",
      "silver-amber-palms",
      "crescent-moon-dawn",
      "gilded-cloud-crest",
      "highland-gold-dusk",
    ],
    badge: "Save 40%",
  },
  {
    id: "bundle-cloudscape-ember",
    title: "Cloudscape & Ember Pack",
    subtitle: "5 High-Res Prints • Instant Download",
    description:
      "Dramatic sky studies in rich amber, violet, coral, and stormfront slate.",
    priceCents: 1499,
    compareAtCents: 2495,
    photoSlugs: [
      "ember-sky-mackerel-clouds",
      "twilight-pine-ember",
      "stormfront-flame",
      "violet-cloud-tower",
      "lavender-rose-horizon",
    ],
    badge: "Save 40%",
  },
  {
    id: "bundle-complete-skyline-vault",
    title: "Complete Skyline Vault (All 18)",
    subtitle: "All 18 High-Res Masters • Instant Download",
    description:
      "All 18 Open Horizon Prints photographs in full 300-DPI print resolution for framing, wall art, or screens.",
    priceCents: 2499,
    compareAtCents: 8982,
    photoSlugs: SKYLINE_PHOTOS.map((p) => p.slug),
    badge: "Best Value • Save 72%",
  },
];

export function getPhotoBySlug(slug: string): SkylinePhoto | undefined {
  return SKYLINE_PHOTOS.find((p) => p.slug === slug);
}

export function getBundleById(id: string): DigitalBundle | undefined {
  return DIGITAL_BUNDLES.find((b) => b.id === id);
}

export function getLifestyleProductById(
  id: string
): LifestyleProduct | undefined {
  return LIFESTYLE_PRODUCTS.find((p) => p.id === id);
}

export function formatUSD(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
