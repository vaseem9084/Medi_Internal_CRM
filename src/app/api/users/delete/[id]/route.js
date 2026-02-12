import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function DELETE(request, { params }) {
  try {
    
    const authUser = await verifyToken(request);
    if (!authUser || authUser.role !== "admin") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    /* --------------------------------------------------
       Params validation
    -------------------------------------------------- */
    const { id } = params || {};
    if (!id) {
      return new Response(
        JSON.stringify({ message: "ID is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
       Delete user
    -------------------------------------------------- */
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return new Response(
        JSON.stringify({ message: "User not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ message: "User deleted successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Delete user error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
