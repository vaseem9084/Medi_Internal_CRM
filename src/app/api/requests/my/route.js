import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { authGuard } from "@/lib/auth";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
  try {
    // // 🔐 AUTH
    // const auth = await authGuard(request, "employee");
    // if (auth.error) {
    //   return new Response(JSON.stringify({ message: auth.error }), {
    //     status: auth.status,
    //     headers: { "Content-Type": "application/json" },
    //   });
    // }

    // const user = auth.user; // ✅ verified user
    
    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "employee") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    /* --------------------------------------------------
       Query parameters
    -------------------------------------------------- */
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

  //  const user = await verifyToken(request);
    const userId = user.id;

    /* --------------------------------------------------
       Build filter
    -------------------------------------------------- */
    const filter = { createdBy: user.id };
    if (from && to) {
      filter.createdAt = { $gte: new Date(from), $lte: new Date(to) };
    }

    /* --------------------------------------------------
       Fetch requests
    -------------------------------------------------- */
    const requests = await PurchaseRequest.find(filter)
      .select(
        "requesterName team requestDate purchaseType description purpose urgency approvedBudget timeline quantity approvedBy reason adminStatus createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return new Response(
      JSON.stringify({ requests }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Fetch employee requests error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
