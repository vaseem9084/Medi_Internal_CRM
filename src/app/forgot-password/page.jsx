"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const COOLDOWN = 10 * 60 * 1000; // 10 minutes

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const router = useRouter();

  // Load cooldown on refresh
  useEffect(() => {
    const lastSent = localStorage.getItem("resetCooldown");
    if (lastSent) {
      const diff = COOLDOWN - (Date.now() - Number(lastSent));
      if (diff > 0) setCooldownLeft(diff);
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!cooldownLeft) return;

    const timer = setInterval(() => {
      setCooldownLeft((prev) => {
        if (prev <= 1000) {
          clearInterval(timer);
          localStorage.removeItem("resetCooldown");
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownLeft]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cooldownLeft > 0) return;

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(
          "If an account exists, a password reset link has been sent."
        );

        // start cooldown
        localStorage.setItem("resetCooldown", Date.now().toString());
        setCooldownLeft(COOLDOWN);
      } else {
        setMessage(data?.error || "Something went wrong");
      }
    } catch (error) {
      console.error(error);
      setMessage("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const minutesLeft = Math.ceil(cooldownLeft / 60000);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4fbf7]">
      <div className="w-full max-w-md bg-white shadow-lg rounded-md p-6">
        <h2 className="text-xl font-semibold mb-4 text-[#2f7a5b]">
          Reset Password
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Enter your email address and we'll send you a link to reset your
          password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />

          <button
            type="submit"
            disabled={loading || cooldownLeft > 0}
            className="w-full bg-[#2f7a5b] text-white py-2 rounded hover:bg-[#256a4d] disabled:opacity-70"
          >
            {loading
              ? "Sending..."
              : cooldownLeft > 0
              ? `Try again in ${minutesLeft} min`
              : "Send Reset Link"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-center text-gray-700 bg-gray-100 p-2 rounded">
            {message}
          </p>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={() => router.push("/login")}
            className="text-sm text-gray-500 hover:underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
