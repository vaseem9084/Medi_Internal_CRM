import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { connectDB } from "@/lib/db";
import User from "@/models/User";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
console.log("ENV CHECK:", process.env.JWT_SECRET);

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ message: "Email and password required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }



    

    await connectDB();

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return new Response(
        JSON.stringify({ message: "Invalid credentials" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return new Response(
        JSON.stringify({ message: "Invalid credentials" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET not configured");
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    const token = await new SignJWT({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      username: user.username,
      team: user.team,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1d")
      .sign(secret);

    // SAME RESPONSE STRUCTURE
    return new Response(
      JSON.stringify({
        token,
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        username: user.username,
        team: user.team,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Login error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
