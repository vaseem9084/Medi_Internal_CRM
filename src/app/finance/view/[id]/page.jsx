"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";

export default function FinanceRequestView() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRequest = async () => {
            if (!user) return;
            try {
                const res = await fetch(`/api/finance/requests?single=true&id=${id}`, {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                });
                if (!res.ok) {
                alert("Request not found");
                router.back();
                return;
                }

                const data = await res.json();
                setRequest(data.requests[0]);
            } catch (error) {
                console.error("Failed to fetch request:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRequest();
    }, [id, router, user]);
    if (loading) {
        return (
        <div className="min-h-screen flex items-center justify-center">
            Loading...
        </div>
        );
    }

    if (!request) {
        return (
        <div className="min-h-screen flex items-center justify-center">
            No data found
        </div>
        );
    }

    const statusColor =
        request.financeStatus === "approved"
        ? "text-green-600"
        : request.financeStatus === "rejected"
        ? "text-red-600"
        : "text-yellow-600";

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
            <Sidebar role="finance" />

            <div className="flex-1 p-6">
                <button
                    onClick={() => router.back()}
                    className="mb-4 text-sm text-blue-600 hover:underline"
                >
                    Back
                </button>

                <div className="bg-white border rounded-lg p-6">
                    <h2 className="text-lg font-semibold text-[#2f7a5b] mb-4">
                        Request Details
                    </h2>

                    {/* USER DETAILS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                            <p><b>Requester Name:</b> {request.requesterName}</p>
                            <p><b>Team:</b> {request.team}</p>
                            <p><b>Purchase Type:</b> {request.purchaseType}</p>
                            <p><b>Urgency:</b> {request.urgency}</p>
                        </div>

                        <div>
                            <p><b>Request Date:</b> {new Date(request.requestDate).toLocaleDateString()}</p>
                            <p><b>Purpose:</b> {request.purpose}</p>
                            <p><b>Description:</b> {request.description}</p>
                        </div>
                    </div>

                    <hr className="my-4" />

                    {/* FINANCE REVIEW */}
                    <h3 className="font-semibold mb-2">Finance Review</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <p>
                            <b>Status:</b>{" "}
                            <span className={`font-medium ${statusColor}`}>
                                {request.financeStatus}
                            </span>
                        </p>
                        <p><b>Approved By:</b> {request.approvedBy || "-"}</p>
                        <p><b>Approved Budget:</b> {request.approvedBudget || "-"}</p>
                        <p><b>Quantity:</b> {request.quantity || "-"}</p>
                        <p><b>Timeline:</b> {request.timeline || "-"}</p>
                    </div>

                    {request.financeStatus === "rejected" && request.reason && (
                        <p className="text-red-600 text-sm">
                            <b>Rejection Reason:</b> {request.reason}
                        </p>
                    )}

                    <hr className="my-4" />

                    {/* ADMIN REVIEW */}
                    <h3 className="font-semibold mb-2">Admin Review</h3>

                    <p>
                        <b>Status:</b>{" "}
                        <span
                            className={
                            request.adminStatus === "approved"
                                ? "text-green-600"
                                : request.adminStatus === "rejected"
                                ? "text-red-600"
                                : "text-yellow-600"
                            }
                        >
                            {request.adminStatus}
                        </span>
                    </p>

                    {/* SHOW ADMIN NOTE IF APPROVED */}
                    {request.adminStatus === "approved" && request.adminNote && (
                        <p className="text-green-700 text-sm mt-2">
                            <b>Admin Note:</b> {request.adminNote}
                        </p>
                    )}

                    {/* SHOW REASON IF REJECTED */}
                    {request.adminStatus === "rejected" && request.reason && (
                    <p className="text-red-600 text-sm mt-2">
                        <b>Reason:</b> {request.reason}
                    </p>
                    )}

                </div>
            </div>
        </div>
    );
}
