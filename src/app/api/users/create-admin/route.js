import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
  try {
    /* --------------------------------------------------
       Body validation
    -------------------------------------------------- */
    const { username, email, password } = await request.json();
    if (!username || !email || !password) {
      return new Response(
        JSON.stringify({ message: "All fields are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    /* --------------------------------------------------
       DB
    -------------------------------------------------- */
    await connectDB();

    /* --------------------------------------------------
       Check existing user
    -------------------------------------------------- */
    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return new Response(
        JSON.stringify({ message: "User already exists" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    /* --------------------------------------------------
       Hash password
    -------------------------------------------------- */
    const hashedPassword = await bcrypt.hash(password, 10);

    /* --------------------------------------------------
       Create admin
    -------------------------------------------------- */
    await User.create({
      username,
      email,
      password: hashedPassword,
      role: "admin",
    });

    return new Response(
      JSON.stringify({ message: "Admin created successfully" }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Create admin error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
