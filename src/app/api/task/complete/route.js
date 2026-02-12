import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import { sendTaskCompletedEmail } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const user = await verifyToken(request);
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

    const { taskId } = await request.json();

    if (!taskId) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Task ID missing",
        }),
        { status: 400 }
      );
    }

    //  return updated task
    const task = await Task.findById(taskId);

      if (!task) {
        return new Response(
          JSON.stringify({ success: false, message: "Task not found" }),
          { status: 404 }
        );
      }

    //  allow submit even after due date
    task.status = "COMPLETED";
    task.submittedAt = new Date();

    await task.save()



    if (!task) {
      return new Response(
        JSON.stringify({ success: false, message: "Task not found" }),
        { status: 404 }
      );
    }

    if (task.assignedBy?.email) {
      try {
        await sendTaskCompletedEmail({
          to: task.assignedBy.email,
          taskTitle: task.title,
          completedByName: user.username || task.assignedTo?.name || "Employee",
        });
      } catch (mailError) {
        console.error(
          "Task completed, but email failed:",
          mailError.message
        );
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        task,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Complete task error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Failed to complete task",
      }),
      { status: 500 }
    );
  }
}
