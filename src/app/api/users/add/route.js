import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendResetEmail } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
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
       Body validation
    -------------------------------------------------- */
    const { username, email, role, team } = await request.json();
    if (!username || !email || !role) {
      return new Response(JSON.stringify({ message: "All fields are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    /* --------------------------------------------------
       Check existing user
    -------------------------------------------------- */
    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return new Response(JSON.stringify({ message: "User already exists" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    /* --------------------------------------------------
       Generate reset token
    -------------------------------------------------- */
    const token = crypto.randomBytes(32).toString("hex");

    /* --------------------------------------------------
       Create user
    -------------------------------------------------- */
    await User.create({
      username,
      email,
      role,
      team,
      password: null,
      resetToken: token,
      resetTokenExpiry: Date.now() + 6 * 60 * 60 * 1000, // 6 hours
    });

    /* --------------------------------------------------
       Send password setup email (non-blocking)
    -------------------------------------------------- */
    try {
      await sendResetEmail(email, token);
    } catch (emailError) {
      console.error("Send reset email failed:", emailError);
    }

    return new Response(
      JSON.stringify({ message: "User added. Password setup email sent." }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Create user error:", error);
    return new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
