"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const { login, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  //  Redirect after login based on role
  useEffect(() => {
    if (user) {
      const role = user.role;

      if (role === "admin") router.push("/admin/dashboard");
      else if (role === "finance") router.push("/finance/dashboard");
      else router.push(`/${user.role}/dashboard`);

    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await login(email, password);

    setLoading(false);

    if (res?.error) {
      alert(res.error);
    }
    // Success case is handled by the useEffect watching 'user'
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4fbf7]">
      <div className="w-full max-w-md bg-white shadow-lg rounded-md">
        <div className="bg-[#2f7a5b] text-white px-6 py-4 text-lg font-semibold rounded-t-md">
          LOGIN
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />


          <div className="flex justify-end">
            <a
              href="/forgot-password"
              className="text-sm text-[#2f7a5b] hover:underline"
            >
              Forgot Password?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2f7a5b] text-white py-2 rounded"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
