import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import { HqProjectDetailClient } from "./HqProjectDetailClient";

export const dynamic = "force-dynamic";

export default async function HqProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    redirect("/hq/login");
  }

  const { id } = await params;
  return <HqProjectDetailClient projectId={id} />;
}
