import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const user = await verifyToken(req);
   if (!user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 🛑 BLOCK ROLE TAMPERING
    // if (user.role !== "employee") {
    //   return new Response(JSON.stringify({ message: "Forbidden" }), {
    //     status: 403,
    //     headers: { "Content-Type": "application/json" },
    //   });
    // }
    await connectDB();

    const body = await req.json();

    const updatedTask = await Task.findByIdAndUpdate(
      body.taskId,
      {
        $push: {
          comments: {
            message: body.message,
            number: body.number,
            user: {
              username: user.username,
              email: user.email,
              role: user.role,
            },
            createdAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: false, // MOST IMPORTANT
      }
    );

    if (!updatedTask) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Task not found",
        }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        task: updatedTask,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Add comment error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Comment failed",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
