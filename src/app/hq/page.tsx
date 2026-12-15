import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import { HqCockpitClient } from "./HqCockpitClient";

export const dynamic = "force-dynamic";

export default async function HqPage() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    redirect("/hq/login");
  }

  return <HqCockpitClient />;
}

