import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import HqVideosClient from "./HqVideosClient";

export const dynamic = "force-dynamic";

export default async function HqVideosPage() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    redirect("/hq/login");
  }

  return <HqVideosClient />;
}
