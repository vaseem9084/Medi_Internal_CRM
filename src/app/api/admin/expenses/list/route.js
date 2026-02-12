import { connectDB } from "@/lib/db";
import PurchaseClosure from "@/models/PurchaseClosure";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {

    /* --------------------------------------------------
       Auth
    -------------------------------------------------- */
    const user = await verifyToken(request);
    if (!user || user.role !== "admin") {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }
    await connectDB();

    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");   // requester name
    const month = searchParams.get("month"); // YYYY-MM

    const pipeline = [
      {
        $lookup: {
          from: "purchaserequests",
          localField: "purchaseRequestId",
          foreignField: "_id",
          as: "request",
        },
      },
      { $unwind: "$request" },
    ];

    /* 
       Filter by name
     */
    if (name) {
      pipeline.push({
        $match: {
          "request.requesterName": {
            $regex: name,
            $options: "i",
          },
        },
      });
    }

    /* 
       Filter by month (CLOSED DATE)
     */
    if (month) {
      const [year, m] = month.split("-");
      const start = new Date(year, m - 1, 1);
      const end = new Date(year, m, 1);

      pipeline.push({
        $match: {
          closedAt: {
            $gte: start,
            $lt: end,
          },
        },
      });
    }

    /* 
       Sort
     */
    pipeline.push({ $sort: { closedAt: -1 } });

    /* 
       List + Total
     */
    pipeline.push({
      $facet: {
        expenses: [
          {
            $project: {
              actualAmount: 1,
              vendorName: 1,
              billNumber: 1,
              paymentDate: 1,
              billFiles: 1,
              notes: 1,
              closedAt: 1,
              purchaseRequestId: "$request",
            },
          },
        ],
        summary: [
          {
            $group: {
              _id: null,
              totalExpense: { $sum: "$actualAmount" },
            },
          },
        ],
      },
    });

    const result = await PurchaseClosure.aggregate(pipeline);

    return new Response(
      JSON.stringify({
        expenses: result[0]?.expenses || [],
        totalExpense: result[0]?.summary[0]?.totalExpense || 0,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Admin expense list error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500 }
    );
  }
}
