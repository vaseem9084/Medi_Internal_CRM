import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const tokenUser = await verifyToken(request);

    // 1️⃣ Token must be valid
    if (!tokenUser?.id) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    await connectDB();

    // 2️⃣ Fetch real user from DB
    const dbUser = await User.findById(tokenUser.id).lean();

    if (!dbUser) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(parseInt(searchParams.get("page")) || 1, 1);
    const limit = 9;
    const search = (searchParams.get("search") || "").trim();
    const skip = (page - 1) * limit;

    const query = {};
    if (search !== "") {
      query.username = { $regex: search, $options: "i" };
    }

    const totalUsers = await User.countDocuments(query);

    let users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // 3️⃣ Data access control (DB role, not token role)
    if (dbUser.role !== "admin") {
      users = users.map((u) => ({
        _id: u._id,
        username: u.username,
        team: u.team,
        email: u.email, // needed for assignment
      }));
    }

    return new Response(
      JSON.stringify({
        users,
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit),
        currentPage: page,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("User list error:", error);
    return new Response(
      JSON.stringify({ message: "Failed to fetch users" }),
      { status: 500 }
    );
  }
}
