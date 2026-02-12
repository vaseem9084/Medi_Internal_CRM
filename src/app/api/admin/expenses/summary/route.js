import { connectDB } from "@/lib/db";
import PurchaseClosure from "@/models/PurchaseClosure";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    /* ---------------- AUTH ---------------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "admin") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    await connectDB();

    const result = await PurchaseClosure.aggregate([
      {
        $group: {
          _id: null,
          totalExpense: { $sum: "$actualAmount" },
          count: { $sum: 1 },
        },
      },
    ]);

    return new Response(
      JSON.stringify({
        totalExpense: result[0]?.totalExpense || 0,
        count: result[0]?.count || 0,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin expense summary error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500 }
    );
  }
}
