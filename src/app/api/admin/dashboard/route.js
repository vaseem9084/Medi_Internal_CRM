import { NextResponse } from "next/server";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";

export async function GET(request) {
  try {
    // Auth
    // const user = await verifyToken(request);
    // if (!user || user.role !== "admin") {
    //   return new NextResponse(JSON.stringify({ message: "Unauthorized" }), {
    //     status: 401,
    //     headers: { "Content-Type": "application/json" },
    //   });
    // }

    // DB
    await connectDB();

    const requests = await PurchaseRequest.find({
      financeStatus: { $in: ["approved", "rejected"] },
    }).lean();

    // Stats
    const stats = {
      total: requests.length,
      financeApproved: 0,
      financeRejected: 0,
      adminApproved: 0,
      adminRejected: 0,
    };

    for (const r of requests) {
      if (r.financeStatus === "approved") stats.financeApproved++;
      if (r.financeStatus === "rejected") stats.financeRejected++;
      if (r.adminStatus === "approved") stats.adminApproved++;
      if (r.adminStatus === "rejected") stats.adminRejected++;
    }

    return new NextResponse(JSON.stringify(stats), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Purchase stats error:", error);
    return new NextResponse(JSON.stringify({ message: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
