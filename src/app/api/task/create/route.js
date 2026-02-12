import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import fs from "fs";
import path from "path";
import { sendTaskAssignedEmail } from "@/lib/mailer";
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

    const formData = await request.formData();

    const title = formData.get("title");
    const description = formData.get("description");
    const dueDate = formData.get("dueDate");
    const priority = formData.get("priority");

    const assignedToRaw = formData.get("assignedTo");
    // ❌ assignedBy from frontend ignored
    const assignedTo = assignedToRaw ? JSON.parse(assignedToRaw) : null;

    if (!title || !assignedTo?.email) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing required fields",
        }),
        { status: 400 },
      );
    }

    /* ============ FILE UPLOAD ============ */
    const files = formData.getAll("files");
    const uploadedFiles = [];

    const uploadDir = path.join(process.cwd(), "public/uploads");

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    for (const file of files) {
      if (!file || !file.name) continue;

      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = `${Date.now()}-${file.name}`;

      fs.writeFileSync(path.join(uploadDir, filename), buffer);

      uploadedFiles.push({
        name: file.name,
        url: `/uploads/${filename}`, 
        type: file.type,
      });
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,
      status: "PENDING",

      assignedTo: {
        name: assignedTo.username,
        email: assignedTo.email,
        team: assignedTo.team,
        role: assignedTo.role || "user",
      },

      // 🔒 assignedBy from TOKEN (cannot be tampered)
      assignedBy: {
        name: user.username,
        email: user.email,
        team: user.team,
        role: user.role,
      },

      attachments: uploadedFiles,
      comments: [],
    });

    try {
      await sendTaskAssignedEmail({
        to: assignedTo.email,
        employeeName: assignedTo.username,
        taskTitle: title,
        assignedByName: user.username,
      });
    } catch (mailError) {
      console.error("Task created, but email failed:", mailError.message);
    }

    return new Response(JSON.stringify({ success: true, task }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create task error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: error.message || "Task create failed",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
