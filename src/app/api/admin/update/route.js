import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import User from "@/models/User";
import { sendRequestStatusEmail } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
     const authUser = await verifyToken(request);
    if (!authUser || authUser.role !== "admin") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    /* --------------------------------------------------
      Body validation
    -------------------------------------------------- */
    const { id, status, reason, adminNote } = await request.json();

    if (!id || !status) {
      return new Response(JSON.stringify({ message: "Missing parameters" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const normalizedStatus = status.toLowerCase();
    if (!["approved", "rejected"].includes(normalizedStatus)) {
      return new Response(JSON.stringify({ message: "Invalid status" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    /* --------------------------------------------------
      DB
    -------------------------------------------------- */
    await connectDB();

    const purchaseRequest = await PurchaseRequest.findById(id);
    if (!purchaseRequest) {
      return new Response(JSON.stringify({ message: "Request not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const user = await User.findById(purchaseRequest.createdBy).lean();
    const financeUsers = await User.find({ role: "finance" })
      .select("email")
      .lean();

    const financeEmails = financeUsers.map((u) => u.email);

    if (!user) {
      return new Response(JSON.stringify({ message: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    /* --------------------------------------------------
      Update admin decision
    -------------------------------------------------- */
    if (normalizedStatus === "approved") {
      purchaseRequest.adminStatus = "approved";
      purchaseRequest.reason = "";
      purchaseRequest.adminNote = adminNote || "";
    }

    if (normalizedStatus === "rejected") {
      purchaseRequest.adminStatus = "rejected";
      purchaseRequest.reason = reason || "No reason provided";
      purchaseRequest.adminNote = "";
    }

    await purchaseRequest.save();

    /* --------------------------------------------------
       Email (non-blocking-safe)
    -------------------------------------------------- */
    try {
      await sendRequestStatusEmail({
        to: user.email,
        requesterName: user.username,
        status: normalizedStatus,
        reason:
          normalizedStatus === "rejected"
            ? purchaseRequest.reason
            : "No Reason",
        financeEmails,
      });
    } catch (mailError) {
      console.error("Email send failed:", mailError);
    }

    return new Response(JSON.stringify({ message: "Admin decision saved" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Admin update error:", error);
    return new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
