import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    // Auth
    const user = await verifyToken(request);
    
    if (!user || user.role !== "admin") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // DB
    await connectDB();

    const { searchParams } = new URL(request.url);

    const financeStatus = searchParams.get("financeStatus");
    const adminStatus = searchParams.get("adminStatus");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const name = searchParams.get("name");
    const single = searchParams.get("single");
    const id = searchParams.get("id");

    /* --------------------------------------------------
       Single request fetch
    -------------------------------------------------- */
    if (single === "true" && id) {
      const requestDoc = await PurchaseRequest.findById(id).lean();

      return new Response(
        JSON.stringify({
          requests: requestDoc ? [requestDoc] : [],
          totalCount: requestDoc ? 1 : 0,
          totalPages: 1,
          currentPage: 1,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       Pagination
    -------------------------------------------------- */
    const page = Math.max(parseInt(searchParams.get("page")) || 1, 1);
    const limit = Math.min(parseInt(searchParams.get("limit")) || 10, 100);
    const skip = (page - 1) * limit;

    /* --------------------------------------------------
       Filters
    -------------------------------------------------- */
    const filter = {
      financeStatus: { $in: ["approved", "rejected"] },
    };

    // Finance filter
    if (financeStatus === "pending") {
      filter.$or = [
        { financeStatus: "pending" },
        { financeStatus: { $exists: false } },
      ];
    } else if (financeStatus) {
      filter.financeStatus = financeStatus;
    }

    // Admin filter
    if (adminStatus) {
      filter.adminStatus = adminStatus;
    }

    // Date range filter
    if (startDate && endDate) {
      filter.requestDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Name filter
    if (name) {
      filter.requesterName = { $regex: name, $options: "i" };
    }

    /* --------------------------------------------------
       Queries
    -------------------------------------------------- */
    const totalCount = await PurchaseRequest.countDocuments(filter);

    const requests = await PurchaseRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return new Response(
      JSON.stringify({
        requests,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Admin requests fetch error:", error);
    return new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
