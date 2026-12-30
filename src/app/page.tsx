import { PublicHubClient } from "@/components/PublicHubClient";
import { getOverviewData } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getOverviewData();
  return <PublicHubClient initialData={data} />;
}
