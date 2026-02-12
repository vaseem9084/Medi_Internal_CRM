"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";


export default function FinanceApprovePage() {
    const router = useRouter();
    const { id } = useParams();
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [request, setRequest] = useState(null);

    const [approvedBudget, setApprovedBudget] = useState("");
    const [timeline, setTimeline] = useState("");
    const [quantity, setQuantity] = useState("");
    // Fetch request details
    useEffect(() => {
        const fetchRequest = async () => {
            if (!user) return;
            try {
                const res = await fetch(`/api/finance/requests?single=true&id=${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (!res.ok) throw new Error("Failed to fetch");

                const data = await res.json();
                const req = data.request || data.requests?.[0];

                setRequest(req);
                setApprovedBudget(req?.approvedBudget || "");
                setTimeline(req?.timeline || "");
                setQuantity(req?.quantity || "");
            } catch (error) {
                console.error("Failed to load request:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id && user) fetchRequest();
    }, [id, user]);

    // Submit approval
    const handleApprove = async (e) => {
        e.preventDefault();

        if (!approvedBudget || !timeline || !quantity ) {
            alert("Please fill all fields");
            return;
        }

        const res = await fetch("/api/finance/update", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json", 
                Authorization: `Bearer ${user.token}`,
            },
            body: JSON.stringify({
                id,
                approvedBudget,
                timeline,
                quantity,
                status: "approved",
                approvedBy: user.username,   // add this line now
            }),
            
            
        });

        if (!res.ok) {
            alert("Failed to approve request");
            return;
        }

        alert("Request approved successfully");
        router.push("/finance/dashboard");
    };

    if (loading) {
        return (
            <div 
                className="min-h-screen flex items-center justify-center"
            >
                Loading...
            </div>
        )
    }

    if (!request) {
        return <div className="min-h-screen flex items-center justify-center">Request not found</div>;
    }

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
        <Sidebar role="finance" />

            <div className="flex-1 p-6">
                <h2 className="text-lg font-semibold text-[#2f7a5b] mb-4">
                    Approve Request
                </h2>

                <form
                    onSubmit={handleApprove}
                    className="bg-white border rounded-lg p-6 max-w-2xl space-y-4"
                >
                    {/* Request Info (Read Only) */}
                    <div>
                        <label className="text-sm text-gray-600">Requester Name</label>
                        <input
                            type="text"
                            value={request.requesterName}
                            disabled
                            className="w-full border rounded px-3 py-2 text-sm bg-gray-100"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Purchase Type</label>
                        <input
                            type="text"
                            value={request.purchaseType}
                            disabled
                            className="w-full border rounded px-3 py-2 text-sm bg-gray-100"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Urgency</label>
                        <input
                            type="text"
                            value={request.urgency}
                            disabled
                            className="w-full border rounded px-3 py-2 text-sm bg-gray-100"
                        />
                    </div>

                    {/* Finance Inputs */}
                    <div>
                        <label className="text-sm text-gray-600">Approved Budget</label>
                        <input
                            type="text"
                            value={approvedBudget}
                            onChange={(e) => setApprovedBudget(e.target.value)}
                            className="w-full border rounded px-3 py-2 text-sm"
                            placeholder="Enter approved budget"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Quantity</label>
                        <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            className="w-full border rounded px-3 py-2 text-sm"
                            placeholder="Enter quantity"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Timeline</label>
                        <input
                            type="text"
                            value={timeline}
                            onChange={(e) => setTimeline(e.target.value)}
                            className="w-full border rounded px-3 py-2 text-sm"
                            placeholder="e.g. 7 days, 2 weeks"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Approved By</label>
                        <input
                            type="text"
                            value={user?.username || ""}
                            disabled
                            className="w-full border rounded px-3 py-2 text-sm bg-gray-100"
                        />
                    </div>


                    {/* Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-4 py-2 border rounded text-sm"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="px-4 py-2 bg-green-600 text-white rounded text-sm"
                        >
                            Approve Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
