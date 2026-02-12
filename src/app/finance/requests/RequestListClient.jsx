"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";

export default function RequestListPage() {
    const searchParams = useSearchParams();
    const financeStatusParam = searchParams.get("financeStatus");
    const adminStatusParam = searchParams.get("adminStatus");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const { user, loading } = useAuth();

    const [requests, setRequests] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchName, setSearchName] = useState("");

    const router = useRouter();
    const limit = 5;

    useEffect(() => {
        const fetchRequests = async () => {
            if (!user) return; // Wait for user
            try {
                let url = `/api/finance/requests?financeStatus=${financeStatusParam || ""}&page=${page}&limit=${limit}`;

                // Admin status filter
                if (adminStatusParam) {
                    url += `&adminStatus=${adminStatusParam}`;
                }

                // Date filter
                if (startDate && endDate) {
                    url += `&startDate=${startDate}&endDate=${endDate}`;
                }

                // Name search
                if (searchName) {
                    url += `&name=${searchName}`;
                }

                const res = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                });
                if (!res.ok) throw new Error("API error");

                const data = await res.json();
                setRequests(data.requests || []);
                setTotalPages(data.totalPages || 1);
            } catch (error) {
                console.error("Failed to load requests:", error);
                setRequests([]);
            }
        };

        fetchRequests();
    }, [financeStatusParam, adminStatusParam, startDate, endDate, page, searchName, user]);

    /* --------------------------------------------------
        Redirect if not finance
      -------------------------------------------------- */
    useEffect(() => {
        if (!loading && (!user || user.role !== "finance")) {
            router.replace("/login");
        }
    }, [user, loading, router]);

    // STATUS BADGE
    const StatusBadge = ({ status }) => {
        let color = "bg-gray-200 text-gray-700";
        if (status === "approved") color = "bg-green-100 text-green-700";
        if (status === "rejected") color = "bg-red-100 text-red-700";
        if (status === "pending") color = "bg-yellow-100 text-yellow-700";

        return (
            <span className={`px-2 py-1 rounded text-xs font-medium ${color}`}>
                {status}
            </span>
        );
    };

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
            <Sidebar role="finance" />

            <div className="flex-1 p-6">
                {/* HEADER + SEARCH */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-[#2f7a5b] text-lg capitalize">
                        {startDate && endDate
                            ? `Requests for ${startDate} / ${endDate}`
                            : adminStatusParam
                            ? adminStatusParam === "approved"
                                ? "Admin Accepted Requests"
                                : "Admin Rejected Requests"
                            : financeStatusParam
                            ? `${financeStatusParam} Requests`
                            : "All Requests"}
                    </h2>

                    {/* SEARCH BY NAME */}
                    <input
                        type="text"
                        placeholder="Search by name..."
                        value={searchName}
                        onChange={(e) => {
                            setSearchName(e.target.value);
                            setPage(1);
                        }}
                        className="border rounded-md px-3 py-1 text-sm w-[200px]"
                    />
                </div>

                <div className="space-y-3">
                    {requests.map((req) => {
                        // IMPORTANT FIX:
                        // If Admin filter is applied → show ADMIN STATUS
                        // Else → show FINANCE STATUS
                        const currentStatus = adminStatusParam
                            ? req.adminStatus
                            : req.financeStatus || req.status;

                        return (
                            <div
                                key={req._id}
                                className="bg-white border rounded-lg p-4 flex items-center justify-between"

                            >
                                {/* LEFT SIDE */}
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium">{req.requesterName}</p>
                                    <p className="text-sm text-gray-600">
                                        {req.purchaseType} | {req.urgency}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(req.requestDate || req.createdAt).toLocaleDateString()}
                                    </p>

                                    {/* ADMIN REJECTION REASON */}

                                    {req.adminStatus === "rejected" && req.reason && (
                                        <p className="text-xs text-red-600 mt-1 max-w-[260px]">
                                            Reason: {req.reason}
                                        </p>
                                    )}

                                    {/* ADMIN APPROVAL NOTE */}
                                    {req.adminStatus === "approved" && req.adminNote && (
                                        <p className="text-xs text-green-700 mt-1 max-w-[260px]">
                                            Admin Note: {req.adminNote}
                                        </p>
                                    )}

                                </div>

                                {/* STATUS BADGE */}
                                <div className="w-[110px] flex justify-center">
                                    <StatusBadge status={currentStatus} />
                                </div>

                                {/* ACTION BUTTONS */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => router.push(`/finance/view/${req._id}`)}
                                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                                    >
                                        View
                                    </button>

                                    {/* FINANCE ACTIONS ONLY WHEN FINANCE PENDING */}
                                    {!adminStatusParam &&
                                        (req.financeStatus === "pending" || !req.financeStatus) && (
                                            <>
                                                <button
                                                    onClick={() => router.push(`/finance/reject/${req._id}`)}
                                                    className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                                                >
                                                    Reject
                                                </button>

                                                <button
                                                    onClick={() => router.push(`/finance/approve/${req._id}`)}
                                                    className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                                                >
                                                    Accept
                                                </button>
                                            </>
                                        )}
                                </div>
                            </div>
                        );
                    })}

                    {requests.length === 0 && (
                        <p className="text-gray-500 text-sm text-center">No requests found</p>
                    )}
                </div>

                {/* PAGINATION */}
                <div className="flex justify-center items-center gap-4 mt-6">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Prev
                    </button>

                    <span className="text-sm">
                        Page {page} of {totalPages}
                    </span>

                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
