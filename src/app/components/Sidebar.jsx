"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const role = user?.role;


  if (!role) return null; 

  return (
    <div className="w-56 min-h-screen bg-gray-200 border-r p-4">
      <div className="text-xl font-bold text-[#2f7a5b] mb-6">
        Medi-CRM
      </div>

      <div className="space-y-2 text-sm">
        <button
          onClick={() => router.push(`/${role}/dashboard`)}
          className="block w-full text-left p-2 rounded hover:bg-gray-100"
        >
          Dashboard
        </button>

        {role === "admin" && (
          <button
            onClick={() => router.push("/admin/users")}
            className="block w-full text-left p-2 rounded hover:bg-[#eef8f3]"
          >
            Users
          </button>
        )}

        {/*  Task – visible for all roles */}
        <button
          onClick={() => router.push(`/${role}/task`)}
          className="block w-full text-left p-2 rounded hover:bg-[#eef8f3]"
        >
          Task
        </button>

        <Link
          href="/profile"
          className="flex items-center gap-3 p-2 rounded hover:bg-green-100"
        >
          <span>Profile</span>
        </Link>


        <button
          onClick={logout}
          className="block w-full text-left p-2 rounded text-red-600 hover:bg-red-100"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
