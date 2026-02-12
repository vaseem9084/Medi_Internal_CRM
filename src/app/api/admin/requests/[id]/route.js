import { NextResponse } from "next/server";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import PurchaseRequest from "@/models/PurchaseRequest";
import { verifyToken } from "@/lib/auth";

/**
 * GET /api/admin/request/[id]
 * Fetch a single purchase request by its ID (Admin only)
 */
export async function GET(request, { params }) {
  try {
    // Verify admin user
    const user = await verifyToken(request);
    if (!user || user.role !== "admin") {
      return new NextResponse(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Validate param
    const { id } = params || {};
    if (!id) {
      return new NextResponse(
        JSON.stringify({ message: "Request ID is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Fetch request
    const purchaseRequest = await PurchaseRequest.findById(id).lean();

    if (!purchaseRequest) {
      return new NextResponse(
        JSON.stringify({ message: "Not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return new NextResponse(
      JSON.stringify({ request: purchaseRequest }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin request fetch error:", error);
    return new NextResponse(
      JSON.stringify({ message: "Failed to fetch request" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
