import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import HqBrainClient from "./HqBrainClient";

export const dynamic = "force-dynamic";

export default async function HqBrainPage() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    redirect("/hq/login");
  }

  return <HqBrainClient />;
}
