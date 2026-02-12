"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";

export default function RejectRequestPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();

    const [request, setRequest] = useState(null);
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    // Fetch single request
    useEffect(() => {
        const fetchRequest = async () => {
            if (!user) return;
            try {
                const res = await fetch(`/api/finance/requests?single=true&id=${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (data.requests && data.requests.length > 0) {
                    setRequest(data.requests[0]);
                }
            } catch (error) {
                console.error("Failed to fetch request:", error);
            }
        };

        if (id && user) fetchRequest();
    }, [id, user]);

    const handleFinalReject = async () => {
        if (!reason.trim()) {
            alert("Please enter rejection reason");
            return;
        }

        setLoading(true);

        try {
        const res = await fetch("/api/finance/update", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${user.token}`,
            },
            body: JSON.stringify({
                id,
                status: "rejected",
                reason,
            }),
        });

        if (!res.ok) throw new Error("Reject failed");

        alert("Request rejected successfully");
        router.push("/finance/requests?financeStatus=rejected");
        } catch (error) {
            console.error("Reject error:", error);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    if (!request) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading request...
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
            <Sidebar role="finance" />

            <div className="flex-1 p-6">
                <h2 className="font-semibold text-red-600 text-lg mb-6">
                    Reject Request
                </h2>

                <div className="bg-white border rounded-lg p-6 max-w-xl mx-auto space-y-4">
                
                    {/* REQUEST INFO */}
                    <div>
                        <p className="text-sm text-gray-500">Requester</p>
                        <p className="font-medium">{request.requesterName}</p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Description</p>
                        <p className="text-sm text-gray-700 border rounded-md p-2 bg-gray-50">
                        {request.description || "No description provided"}
                        </p>
                    </div>

                    {/* REASON INPUT */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Rejection Reason
                        </label>
                        <textarea
                            rows={4}
                            placeholder="Enter rejection reason..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full border rounded-md p-2 text-sm"
                        />
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={() => router.back()}
                            className="px-4 py-1 border rounded text-sm"
                        >
                            Cancel
                        </button>

                        <button
                        onClick={handleFinalReject}
                            disabled={loading}
                            className="px-4 py-1 bg-red-600 text-white rounded text-sm disabled:opacity-50"
                        >
                            {loading ? "Rejecting..." : "Final Reject"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
