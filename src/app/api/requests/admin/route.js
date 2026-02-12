import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
    // const user = await verifyToken(request);
    // if (!user || user.role !== "admin") {
    //   return new Response(
    //     JSON.stringify({ message: "Unauthorized" }),
    //     { status: 401, headers: { "Content-Type": "application/json" } }
    //   );
    // }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    // Fetch only necessary fields for dashboard summary
    const requests = await PurchaseRequest.find()
      .select("financeStatus adminStatus requesterName purchaseType urgency requestDate")
      .lean();

    const total = requests.length;
    const financeApproved = requests.filter(r => r.financeStatus === "approved").length;
    const financeRejected = requests.filter(r => r.financeStatus === "rejected").length;
    const adminApproved = requests.filter(r => r.adminStatus === "approved").length;
    const adminRejected = requests.filter(r => r.adminStatus === "rejected").length;

    return new Response(
      JSON.stringify({
        total,
        financeApproved,
        financeRejected,
        adminApproved,
        adminRejected,
        requests,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin requests fetch error:", error);
    return new Response(
      JSON.stringify({ message: "Failed to fetch requests" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
