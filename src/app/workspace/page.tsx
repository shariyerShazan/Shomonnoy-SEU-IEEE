import { WorkspaceClient } from "@/components/WorkspaceClient";
import { getSessionUser } from "@/lib/auth/session";
import { getOverviewData } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export default async function WorkspacePage() {
  const [user, data] = await Promise.all([getSessionUser(), getOverviewData()]);
  return <WorkspaceClient initialUser={user} initialData={data} />;
}
