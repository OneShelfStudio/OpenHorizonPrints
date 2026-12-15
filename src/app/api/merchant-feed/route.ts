import { NextResponse } from "next/server";
import {
  DIGITAL_PRINT_PRICE_CENTS,
  LIFESTYLE_PRODUCTS,
  PUZZLE_TIERS,
} from "@/data/catalog";
import { fetchLiveBundles, fetchLivePhotos } from "@/lib/sanityCatalog";

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = "https://www.openhorizonprints.com";
  const [photos, bundles] = await Promise.all([
    fetchLivePhotos(false),
    fetchLiveBundles(false),
  ]);
  const items: string[] = [];

  for (const photo of photos) {
    const imgUrl = photo.image.startsWith("http")
      ? photo.image
      : `${baseUrl}${photo.image}`;

    // 520-pc Signature Puzzle as primary physical SKU per photo
    const sigTier = PUZZLE_TIERS[1];
    items.push(`    <item>
      <g:id>puzzle-${esc(photo.slug)}-520</g:id>
      <g:title>${esc(`${photo.title} 520-Piece Jigsaw Puzzle (${photo.location})`)}</g:title>
      <g:description>${esc(`${photo.subtitle}. Photographed in ${photo.location}. Printed in the USA on satin chipboard (${sigTier.dimensions}). Recommended Age: 14+ years. Theme: ${photo.mood}, ${photo.location}, Sunset & Skyline Photography.`)}</g:description>
      <g:link>${baseUrl}/puzzles/${esc(photo.slug)}</g:link>
      <g:image_link>${esc(imgUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${(sigTier.priceCents / 100).toFixed(2)} USD</g:price>
      <g:brand>Open Horizon Prints</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:age_group>adult</g:age_group>
      <g:product_type>Jigsaw Puzzles &gt; Scenic &amp; Sunset Puzzles</g:product_type>
      <g:google_product_category>Toys &amp; Games &gt; Puzzles &gt; Jigsaw Puzzles</g:google_product_category>
      <g:product_detail>
        <g:section_name>Specifications</g:section_name>
        <g:attribute_name>Recommended Age</g:attribute_name>
        <g:attribute_value>14+ years</g:attribute_value>
      </g:product_detail>
      <g:product_detail>
        <g:section_name>Specifications</g:section_name>
        <g:attribute_name>Theme</g:attribute_name>
        <g:attribute_value>${esc(`${photo.mood}, ${photo.location}, Skyline`)}</g:attribute_value>
      </g:product_detail>
      <g:product_detail>
        <g:section_name>Specifications</g:section_name>
        <g:attribute_name>Piece Count</g:attribute_name>
        <g:attribute_value>520 pieces</g:attribute_value>
      </g:product_detail>
      <g:shipping>
        <g:country>US</g:country>
        <g:price>0.00 USD</g:price>
      </g:shipping>
    </item>`);

    // Digital Print SKU
    items.push(`    <item>
      <g:id>digital-${esc(photo.slug)}</g:id>
      <g:title>${esc(`${photo.title} High-Res Digital Print (${photo.location})`)}</g:title>
      <g:description>${esc(`Instant 300-DPI digital print download (${photo.dimensions}). Photographed in ${photo.location}. Theme: ${photo.mood}, Skyline Photography.`)}</g:description>
      <g:link>${baseUrl}/puzzles/${esc(photo.slug)}</g:link>
      <g:image_link>${esc(imgUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${(DIGITAL_PRINT_PRICE_CENTS / 100).toFixed(2)} USD</g:price>
      <g:brand>Open Horizon Prints</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>Digital Art &gt; Printable Photography</g:product_type>
      <g:google_product_category>Arts &amp; Entertainment &gt; Hobbies &amp; Creative Arts &gt; Artwork &gt; Posters, Prints, &amp; Visual Artwork</g:google_product_category>
    </item>`);
  }

  for (const prod of LIFESTYLE_PRODUCTS) {
    const v = prod.variants[0];
    const photo = photos.find((p) => p.slug === prod.defaultPhotoSlug);
    const imgUrl = photo
      ? photo.image.startsWith("http")
        ? photo.image
        : `${baseUrl}${photo.image}`
      : `${baseUrl}/images/logo.webp`;
    const isCombo = prod.id === "puzzle-blanket-combo";
    items.push(`    <item>
      <g:id>${esc(prod.id)}</g:id>
      <g:title>${esc(prod.title)}</g:title>
      <g:description>${esc(`${prod.description}${isCombo ? " Recommended Age: 14+ years. Theme: Sunset & Skyline Gift Set." : ""}`)}</g:description>
      <g:link>${baseUrl}/#lifestyle</g:link>
      <g:image_link>${esc(imgUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${(v.priceCents / 100).toFixed(2)} USD</g:price>
      <g:brand>Open Horizon Prints</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>${isCombo ? "Jigsaw Puzzles &gt; Puzzle &amp; Blanket Gift Combos" : "Home &amp; Lifestyle &gt; Horizon Prints"}</g:product_type>
      <g:shipping>
        <g:country>US</g:country>
        <g:price>0.00 USD</g:price>
      </g:shipping>
    </item>`);
  }

  for (const bundle of bundles) {
    const photo = photos.find((p) => p.slug === bundle.photoSlugs[0]);
    const imgUrl = photo
      ? photo.image.startsWith("http")
        ? photo.image
        : `${baseUrl}${photo.image}`
      : `${baseUrl}/images/logo.webp`;
    items.push(`    <item>
      <g:id>${esc(bundle.id)}</g:id>
      <g:title>${esc(bundle.title)}</g:title>
      <g:description>${esc(bundle.description)}</g:description>
      <g:link>${baseUrl}/#bundles</g:link>
      <g:image_link>${esc(imgUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${(bundle.priceCents / 100).toFixed(2)} USD</g:price>
      <g:brand>Open Horizon Prints</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>Digital Art &gt; Digital Print Bundles</g:product_type>
    </item>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Open Horizon Prints</title>
    <link>${baseUrl}</link>
    <description>Skyline jigsaw puzzles, lifestyle prints, and instant 300-DPI digital bundles.</description>
${items.join("\n")}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
