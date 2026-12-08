import StorefrontClient from "@/components/StorefrontClient";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const photos = await fetchLivePhotos(false);
  return <StorefrontClient initialPhotos={photos} />;
}
