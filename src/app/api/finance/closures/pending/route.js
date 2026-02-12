import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    /* -------- AUTH -------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "finance") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    /* -------- DB -------- */
    await connectDB();

    const requests = await PurchaseRequest.find({
      adminStatus: "approved",
      lifecycleStatus: { $ne: "closed" },
    }).sort({ updatedAt: -1 });

    return new Response(
      JSON.stringify({ requests }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Pending closure error:", err);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500 }
    );
  }
}
