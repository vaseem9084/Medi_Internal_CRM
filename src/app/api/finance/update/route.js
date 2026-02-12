import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import User from "@/models/User";
import { sendFinanceDecisionEmails } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
  try {
    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "finance") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       Body validation
    -------------------------------------------------- */
    const {
      id,
      approvedBudget,
      timeline,
      quantity,
      status,
      reason,
      approvedBy,    // add this line now
    } = await request.json();

    const normalizedStatus = status?.toLowerCase();

    if (!id) {
      return new Response(
        JSON.stringify({ message: "Request ID is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    if (!["approved", "rejected"].includes(normalizedStatus)) {
      return new Response(
        JSON.stringify({ message: "Invalid status" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    const purchaseRequest = await PurchaseRequest.findById(id);
    if (!purchaseRequest) {
      return new Response(
        JSON.stringify({ message: "Request not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const employee = await User.findById(purchaseRequest.createdBy).lean();
    if (!employee) {
      return new Response(
        JSON.stringify({ message: "Employee not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       Update request
    -------------------------------------------------- */
    if (normalizedStatus === "approved") {
      purchaseRequest.approvedBudget = approvedBudget;
      purchaseRequest.timeline = timeline;
      purchaseRequest.quantity = quantity;
      purchaseRequest.approvedBy = approvedBy;
      purchaseRequest.financeStatus = "approved";
      purchaseRequest.adminStatus = "pending";
      purchaseRequest.reason = "";
    }

    if (normalizedStatus === "rejected") {
      purchaseRequest.financeStatus = "rejected";
      purchaseRequest.adminStatus = "pending";
      purchaseRequest.reason = reason || "No reason provided";
    }

    await purchaseRequest.save();

    /* --------------------------------------------------
       Send emails (non-blocking)
    -------------------------------------------------- */
    try {
      await sendFinanceDecisionEmails({
        employeeEmail: employee.email,
        employeeName: employee.username,
        adminEmail: process.env.ADMIN_EMAIL,
        status: purchaseRequest.financeStatus,
        reason: purchaseRequest.reason,
        requestId: purchaseRequest._id.toString(),
      });
    } catch (emailError) {
      console.error("Finance email failed:", emailError);
    }

    return new Response(
      JSON.stringify({ message: "Finance updated successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Finance update error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
