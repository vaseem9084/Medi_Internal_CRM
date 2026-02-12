import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import { sendTaskUpdatedEmail } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(req) {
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

    if (!body?._id) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Task ID missing",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const task = await Task.findByIdAndUpdate(
      body._id,
      {
        title: body.title,
        description: body.description,
        dueDate: body.dueDate,
      },
      { new: true }
    );

    if (!task) {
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

    /* ================= SEND UPDATE MAIL ================= */
    if (task.assignedTo?.email) {
      try {
        await sendTaskUpdatedEmail({
          to: task.assignedTo.email,
          taskTitle: task.title,
          updatedByName: user.username || task.assignedBy?.name || "Admin" , 
        });
      } catch (mailError) {
        console.error(
          "Task updated, but email failed:",
          mailError.message
        );
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        task,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Update task error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Task update failed",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
