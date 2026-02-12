import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import { verifyToken } from "@/lib/auth";

export async function GET(req) {
    await connectDB();

    const user = await verifyToken(req);

    if (user.role !== "admin") {
        return Response.json({ message: "Unauthorized" }, { status: 403 });
    }

    const tasks = await Task.find()
        .populate("assignedTo", "name email")
        .populate("assignedBy", "name email")
        .sort({ createdAt: -1 });

    return Response.json({
        total: tasks.length,
        tasks,
    });
}
