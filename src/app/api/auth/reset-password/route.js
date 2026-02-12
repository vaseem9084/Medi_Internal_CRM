import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    /* --------------------------------------------------
      Parse body
    -------------------------------------------------- */
    const { token, password } = await request.json();

    if (!token || !password) {
      return new Response(
        JSON.stringify({ message: "Token and password required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    /* --------------------------------------------------
      Connect to DB
    -------------------------------------------------- */
    await connectDB();

    /* --------------------------------------------------
      Find user by reset token and check expiry
    -------------------------------------------------- */
    const user = await User.findOne({
      resetToken: token,
      // resetTokenExpiry: { $gt: Date.now() },
    });

    // if (!user) {
    //   return new Response(
    //     JSON.stringify({ message: "Invalid or expired link" }),
    //     {
    //       status: 400,
    //       headers: { "Content-Type": "application/json" },
    //     }
    //   );
    // }

    /* --------------------------------------------------
      Hash password and invalidate token
    -------------------------------------------------- */
    user.password = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetTokenExpiry = null;

    await user.save();

    /* --------------------------------------------------
      Response
    -------------------------------------------------- */
    return new Response(
      JSON.stringify({ message: "Password set successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Reset password error:", error);

    return new Response(
      JSON.stringify({ message: "Server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
