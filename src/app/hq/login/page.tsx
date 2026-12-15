import { redirect } from "next/navigation";
import { verifyHqSession } from "@/lib/hq-auth";
import { HqLoginForm } from "./HqLoginForm";

export const dynamic = "force-dynamic";

export default async function HqLoginPage() {
  const isAuthenticated = await verifyHqSession();
  if (isAuthenticated) {
    redirect("/hq");
  }

  return <HqLoginForm />;
}

