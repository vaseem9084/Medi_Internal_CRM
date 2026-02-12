import { jwtVerify } from "jose";

export async function verifyToken(request) {
  try {
    const auth = request.headers.get("authorization");

    if (!auth || !auth.startsWith("Bearer ")) {
      return null;
    }

    const token = auth.replace("Bearer ", "");
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    const { payload } = await jwtVerify(token, secret);

    return payload; // { id, role, username, team }
  } catch (err) {
    console.error("verifyToken error:", err.message);
    return null;
  }
}
