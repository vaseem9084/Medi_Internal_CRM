import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request, { params }) {
  try {
    /* --------------------------------------------------
       Auth (optional but recommended)
    -------------------------------------------------- */
     const user = await verifyToken(request);
    if (!user || user.role !== "finance") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    /* --------------------------------------------------
       Params
    -------------------------------------------------- */
    const { id } = params || {};
    if (!id) {
      return new Response(
        JSON.stringify({ message: "ID is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    const purchaseRequest = await PurchaseRequest.findById(id).lean();

    if (!purchaseRequest) {
      return new Response(
        JSON.stringify({ message: "Request not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ request: purchaseRequest }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Fetch single request error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
