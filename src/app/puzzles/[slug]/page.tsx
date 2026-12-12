import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/ProductDetailClient";
import { PUZZLE_TIERS } from "@/data/catalog";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const photos = await fetchLivePhotos(false);
  const photo = photos.find((p) => p.slug === params.slug);
  if (!photo) {
    return { title: "Horizon Not Found | Open Horizon Prints" };
  }

  const url = `https://www.openhorizonprints.com/puzzles/${photo.slug}`;
  return {
    title: `${photo.title} Jigsaw Puzzle (${photo.location}) | Open Horizon Prints`,
    description: `${photo.subtitle}. Photographed in ${photo.location}. Available as a 252, 520, or 1,014-piece US-printed jigsaw puzzle with free shipping, or a $4.99 instant digital print.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${photo.title} Jigsaw Puzzle | Open Horizon Prints`,
      description: `${photo.subtitle}. Photographed in ${photo.location}.`,
      url,
      images: [{ url: photo.image }],
    },
  };
}

export default async function PuzzleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const photos = await fetchLivePhotos(false);
  const photo = photos.find((p) => p.slug === params.slug);
  if (!photo) notFound();

  const related = photos.filter((p) => p.slug !== photo.slug).slice(0, 3);
  const baseUrl = "https://www.openhorizonprints.com";
  const imageUrl = photo.image.startsWith("http")
    ? photo.image
    : `${baseUrl}${photo.image}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${photo.title} Jigsaw Puzzle (${photo.location})`,
    image: [imageUrl],
    description: `${photo.subtitle}. Photographed in ${photo.location}. Printed in the USA with free domestic shipping.`,
    brand: {
      "@type": "Brand",
      name: "Open Horizon Prints",
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: (PUZZLE_TIERS[0].priceCents / 100).toFixed(2),
      highPrice: (PUZZLE_TIERS[2].priceCents / 100).toFixed(2),
      offerCount: PUZZLE_TIERS.length,
      availability: "https://schema.org/InStock",
      url: `${baseUrl}/puzzles/${photo.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient photo={photo} related={related} />
    </>
  );
}
