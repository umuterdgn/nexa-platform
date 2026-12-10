import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongoDB } from "@/lib/mongodb";
import { Subscription } from "@/models/Subscription";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 403 });
    }

    const { subscriptionId } = await req.json();
    if (!subscriptionId) {
      return NextResponse.json({ error: "Abonelik ID gerekli" }, { status: 400 });
    }

    await connectMongoDB();
    await Subscription.findByIdAndUpdate(subscriptionId, {
      $set: { status: "cancelled" },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/musteriler");

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Abonelik iptal edilemedi." },
      { status: 500 },
    );
  }
}
