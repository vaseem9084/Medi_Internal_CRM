import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const user = await verifyToken(request);
    // 🔐 Verify JWT
    if (!user ) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // // 🛑 BLOCK ROLE TAMPERING
    // if (user.role !== "employee") {
    //   return new Response(JSON.stringify({ message: "Forbidden" }), {
    //     status: 403,
    //     headers: { "Content-Type": "application/json" },
    //   });
    // }

    await connectDB();

    // ✅ use token email (NOT query param)
    const email = user.email;

//     console.log("JWT EMAIL:", email);

// const all = await Task.find().limit(3);
// console.log("SAMPLE TASK:", all);


    const tasks = await Task.find({
      "assignedTo.email": email,
    }).sort({ createdAt: -1 });

    return new Response(JSON.stringify({ tasks }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Fetch my tasks error:", error);
    return new Response(
      JSON.stringify({ message: "Failed to fetch tasks" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
