import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import PurchaseClosure from "@/models/PurchaseClosure";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    // 🔐 AUTH CHECK
    const user = await verifyToken(request);
    if (!user || user.role !== "finance") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401 }
      );
    }

    await connectDB();

    const adminApprovedCount = await PurchaseRequest.countDocuments({
      adminStatus: "approved",
    });

    const closedCount = await PurchaseClosure.countDocuments();

    const pendingClosure = Math.max(
      adminApprovedCount - closedCount,
      0
    );

    return new Response(
      JSON.stringify({
        adminApproved: adminApprovedCount,
        closed: closedCount,
        pendingClosure,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Closure stats error:", err);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500 }
    );
  }
}
