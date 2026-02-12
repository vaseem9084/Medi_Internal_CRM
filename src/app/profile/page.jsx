"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "@/app/components/Sidebar";

export default function ProfilePage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
        router.replace("/login");
        }
    }, [user, loading]);

    if (loading || !user) return null;

    const profile =
        user.user || user; // supports both structures

    return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
        <Sidebar />

        <div className="flex-1 flex items-center justify-center p-6">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-xl relative overflow-hidden">

                {/* TOP COLOR BAR */}
                <div className="h-28 bg-gradient-to-r from-[#2f7a5b] to-[#46a37c]" />


                    {/* USER INFO */}
                    <div className="text-center mt-3 px-6">
                        <h2 className="text-lg font-semibold text-gray-800">
                            {profile.username}
                        </h2>

                        <p className="text-sm text-gray-500 capitalize">
                            {profile.role}
                        </p>

                        {profile.lastLogin && (
                        <p className="text-xs text-gray-400 mt-1">
                            Last login: {new Date(profile.lastLogin).toLocaleString()}
                        </p>
                        )}
                    </div>

                    {/* FORM */}
                    <div className="px-6 py-6 space-y-4">

                        <Input label="Username" value={profile.username} />
                        <Input label="Email" value={profile.email} />
                        <Input label="Role" value={profile.role} />
                        <Input label="Team" value={profile.team || "N/A"} />

                    </div>

                </div>
            </div>
        </div>
    ); 
}

function Input({ label, value }) {
    return (
        <div>
        <label className="text-xs font-medium text-gray-600">
            {label}
        </label>
        <input
            value={value}
            disabled
            className="w-full mt-1 border px-3 py-2 rounded-lg bg-gray-100 text-sm"
        />
        </div>
    );
}
