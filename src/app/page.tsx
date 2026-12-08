import StorefrontClient from "@/components/StorefrontClient";
import { fetchLiveBundles, fetchLivePhotos } from "@/lib/sanityCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [photos, bundles] = await Promise.all([
    fetchLivePhotos(false),
    fetchLiveBundles(false),
  ]);
  return <StorefrontClient initialPhotos={photos} initialBundles={bundles} />;
}
