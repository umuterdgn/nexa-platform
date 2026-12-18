import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import { HqProjectsClient } from "./HqProjectsClient";

export const dynamic = "force-dynamic";

export default async function HqProjectsPage() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    redirect("/hq/login");
  }

  return <HqProjectsClient />;
}
