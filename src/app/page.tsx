import { PublicHubClient } from "@/components/PublicHubClient";
import { getCachedOverviewData } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { value, backend } = await getCachedOverviewData();
  return <PublicHubClient initialData={value} cacheBackend={backend} />;
}
