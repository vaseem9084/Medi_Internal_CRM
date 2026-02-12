import { connectDB } from "@/lib/db";
import PurchaseClosure from "@/models/PurchaseClosure";
import PurchaseRequest from "@/models/PurchaseRequest";
import { sendFinanceClosureEmailToAdmin } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";


export async function POST(request) {
  try {
    const {
      purchaseRequestId,
      actualAmount,
      vendorName,
      billNumber,
      paymentDate,
      billFiles,
      notes,
      closedBy,
    } = await request.json();

    if (!purchaseRequestId || !actualAmount) {
      return new Response(JSON.stringify({ message: "Missing fields" }), {
        status: 400,
      });
    }

    await connectDB();

    const existingClosure = await PurchaseClosure.findOne({
      purchaseRequestId,
    });

    if (existingClosure) {
      return new Response(
        JSON.stringify({ message: "This request is already closed" }),
        { status: 409 }
      );
    }

    const purchaseRequest = await PurchaseRequest.findById(
      purchaseRequestId
    ).lean();

    if (!purchaseRequest) {
      return new Response(
        JSON.stringify({ message: "Purchase request not found" }),
        { status: 404 }
      );
    }


    await PurchaseClosure.create({
      purchaseRequestId,
      actualAmount,
      vendorName,
      billNumber,
      paymentDate,
      billFiles,
      notes,
      closedBy,
    });

    await PurchaseRequest.findByIdAndUpdate(purchaseRequestId, {
      lifecycleStatus: "closed",
    })

    //
  try{
    await sendFinanceClosureEmailToAdmin({
      adminEmail:process.env.ADMIN_EMAIL,
      employeeName: PurchaseRequest.requesterName,
      actualAmount,
    });
  }catch(mailErr){
    console.error("Closure created,but email failed:".mailErr.message)
  }

    //
    return new Response(
      JSON.stringify({ message: "Purchase closed successfully" }),
      { status: 200 },
    );
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
    });
  }
}
