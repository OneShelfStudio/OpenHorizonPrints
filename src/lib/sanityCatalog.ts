import {
  DIGITAL_BUNDLES,
  SKYLINE_PHOTOS,
  type DigitalBundle,
  type MoodTag,
  type Orientation,
  type SkylinePhoto,
} from "@/data/catalog";

const PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "c7qc61r2";
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const API_VERSION = "2024-01-01";

export interface SanitySkylineDoc extends SkylinePhoto {
  _id: string;
  active?: boolean;
  orderRank?: number;
}

export interface SanityBundleDoc extends DigitalBundle {
  _id: string;
  active?: boolean;
  orderRank?: number;
}

export async function fetchLivePhotos(
  includeInactive = false
): Promise<SanitySkylineDoc[]> {
  try {
    const filter = includeInactive
      ? `*[_type == "skylinePhoto"]`
      : `*[_type == "skylinePhoto" && active != false]`;
    const query = encodeURIComponent(
      `${filter} | order(orderRank asc, _createdAt desc) {
        _id,
        slug,
        title,
        subtitle,
        location,
        mood,
        orientation,
        image,
        masterFile,
        dimensions,
        palette,
        featured,
        active,
        orderRank
      }`
    );

    const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${query}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Sanity query failed: ${res.status}`);
    const data = (await res.json()) as { result?: SanitySkylineDoc[] };
    const docs = data.result ?? [];
    if (docs.length > 0) return docs;
  } catch (err) {
    console.error("Sanity fetchLivePhotos fallback:", err);
  }

  return SKYLINE_PHOTOS.map((p, idx) => ({
    ...p,
    _id: `skyline-${p.slug}`,
    active: true,
    orderRank: idx + 1,
  }));
}

export async function fetchLiveBundles(
  includeInactive = false
): Promise<SanityBundleDoc[]> {
  try {
    const filter = includeInactive
      ? `*[_type == "digitalBundle"]`
      : `*[_type == "digitalBundle" && active != false]`;
    const query = encodeURIComponent(
      `${filter} | order(orderRank asc, _createdAt desc) {
        _id,
        id,
        title,
        subtitle,
        description,
        priceCents,
        compareAtCents,
        photoSlugs,
        badge,
        active,
        orderRank
      }`
    );

    const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${query}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Sanity bundle query failed: ${res.status}`);
    const data = (await res.json()) as { result?: SanityBundleDoc[] };
    const docs = data.result ?? [];
    if (docs.length > 0) return docs;
  } catch (err) {
    console.error("Sanity fetchLiveBundles fallback:", err);
  }

  return DIGITAL_BUNDLES.map((b, idx) => ({
    ...b,
    _id: b.id,
    active: true,
    orderRank: idx + 1,
  }));
}

export async function uploadImageToSanity(
  buffer: Buffer,
  filename: string,
  contentType: string
): Promise<string> {
  const token = process.env.SANITY_API_TOKEN;
  if (!token) throw new Error("Missing SANITY_API_TOKEN");

  const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/assets/images/${DATASET}?filename=${encodeURIComponent(
    filename
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": contentType || "image/jpeg",
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sanity image upload error (${res.status}): ${text}`);
  }

  const json = (await res.json()) as { document?: { url?: string } };
  if (!json.document?.url) throw new Error("Sanity returned no image URL");
  return json.document.url;
}

export async function mutateSanity(mutations: unknown[]) {
  const token = process.env.SANITY_API_TOKEN;
  if (!token) throw new Error("Missing SANITY_API_TOKEN");

  const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/mutate/${DATASET}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ mutations }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sanity mutation error (${res.status}): ${text}`);
  }

  return res.json();
}

export function normalizeMood(m: string): MoodTag {
  if (
    m === "Golden Hour" ||
    m === "Coastal Palms" ||
    m === "Cloudscape" ||
    m === "City & Coast"
  ) {
    return m;
  }
  return "Golden Hour";
}

export function normalizeOrientation(o: string): Orientation {
  if (o === "landscape" || o === "portrait" || o === "panoramic") return o;
  return "landscape";
}
