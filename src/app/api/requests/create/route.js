import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { authGuard } from "@/lib/auth";

import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";
import { sendNewRequestToFinance } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
  try {
    //  // 🔐 AUTH
    // const auth = await authGuard(request, "employee");
    // if (auth.error) {
    //   return new Response(JSON.stringify({ message: auth.error }), {
    //     status: auth.status,
    //     headers: { "Content-Type": "application/json" },
    //   });
    // }

    // const user = auth.user;
    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "employee") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    /* --------------------------------------------------
       Body validation
    -------------------------------------------------- */
    const {
      requesterName,
      team,
      requestDate,
      purchaseType,
      description,
      purpose,
      urgency,
      userId,
    } = await request.json();

    // console.log(userId)

    if (
      !requesterName ||
      !team ||
      !requestDate ||
      !purchaseType ||
      !description ||
      !purpose ||
      !urgency
    ) {
      return new Response(
        JSON.stringify({ message: "All fields are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    const purchaseRequest = await PurchaseRequest.create({
      requesterName,
      team,
      requestDate,
      purchaseType,
      description,
      purpose,
      urgency,
      createdBy: user.id,
      status: "pending",
      adminStatus: "pending",
      financeStatus: "pending",
    });

    const financeUsers = await User.find({ role: "finance" })
      .select("email")
      .lean();

    const financeEmails = financeUsers.map((u) => u.email);
    try {
      await sendNewRequestToFinance({
        financeEmails,
        requesterName,
        team,
        purchaseType,
        urgency,
        requestId: purchaseRequest._id,
      });
    } catch (mailError) {
      console.error("Finance email failed:", mailError);
    }

    return new Response(
      JSON.stringify({
        message: "Request submitted successfully",
        request: purchaseRequest,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Create request error:", error);
    return new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
