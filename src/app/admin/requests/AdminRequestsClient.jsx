"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/app/components/Sidebar";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function AdminRequestsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();

    const financeStatus = searchParams.get("financeStatus");
    const adminStatusFilter = searchParams.get("adminStatus");
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const nameParam = searchParams.get("name");

    const [requests, setRequests] = useState([]);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [loadingReject, setLoadingReject] = useState(false);

    //  APPROVE MODAL STATE
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [approveNote, setApproveNote] = useState("");
    const [loadingApprove, setLoadingApprove] = useState(false);

    const [selectedMonth, setSelectedMonth] = useState(null);
    const [searchName, setSearchName] = useState(nameParam || "");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 4;

    const [loading, setLoading] = useState(true);

    //  CLIENT AUTH
    useEffect(() => {
        if (authLoading) return;
        if (!user || user.role !== "admin") {
            router.replace("/login");
        }
    }, [user, authLoading, router]);

    //  FETCH requests
    useEffect(() => {
        const fetchRequests = async () => {
            try {
                let url = `/api/admin/requests?`;

                if (financeStatus) url += `financeStatus=${financeStatus}&`;
                if (adminStatusFilter) url += `adminStatus=${adminStatusFilter}&`;
                if (startDateParam && endDateParam) {
                    url += `startDate=${startDateParam}&endDate=${endDateParam}&`;
                }
                if (searchName) url += `name=${searchName}&`;
                
                //pagination
                url += `page=${currentPage}&limit=${limit}`;

                const res = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                });
                if (!res.ok) return;

                const data = await res.json();
                setRequests(data.requests || []);
                setTotalPages(data.totalPages || 1);
            } catch (error) {
                console.error("Failed to load admin requests:", error);
                setRequests([]);         
            } finally{
                setLoading(false);
            }
            
        };

        if (user?.role === "admin") {
            fetchRequests();
        }
    }, [
        user,
        financeStatus,
        adminStatusFilter,
        startDateParam,
        endDateParam,
        searchName,
        currentPage,
    ]);

    // open approve model
    const openApproveModal = (id) => {
        setSelectedId(id);
        setApproveNote("");
        setShowApproveModal(true);
    };

    // FINAL APPROVE
    const handleFinalApprove = async () => {
        if (!approveNote.trim()) {
            alert("Please enter approval description");
            return;
        }

        try {
            setLoadingApprove(true);

            const res = await fetch("/api/admin/update", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({
                    id: selectedId,
                    status: "approved",
                    adminNote: approveNote,
                }),
            });

            if (!res.ok) {
                alert("Failed to approve request");
                return;
            }

            setRequests((prev) =>
                prev.map((r) =>
                    r._id === selectedId
                        ? { ...r, adminStatus: "approved", adminNote: approveNote }
                        : r
                )
            );

            setShowApproveModal(false);
        } catch (error) {
            console.error("Admin approve error:", error);
        } finally {
            setLoadingApprove(false);
        }
    };


    //  Month Filter (Same as Finance Dashboard)
    const handleMonthChange = (date) => {
        if (!date) {
            setSelectedMonth(null);
            setCurrentPage(1);
            router.push("/admin/requests"); 
            return;
        }

        setSelectedMonth(date);
        setCurrentPage(1);

        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const startDate = firstDay.toISOString().split("T")[0];
        const endDate = lastDay.toISOString().split("T")[0];

        router.push(
            `/admin/requests?startDate=${startDate}&endDate=${endDate}`
        );
    };

    //  OPEN REJECT MODAL
    const openRejectModal = (id) => {
        setSelectedId(id);
        setRejectReason("");
        setShowRejectModal(true);
    };

    //  FINAL REJECT
    const handleFinalReject = async () => {
        if (!rejectReason.trim()) {
            alert("Please enter rejection reason");
            return;
        }

        try {
            setLoadingReject(true);

            const res = await fetch("/api/admin/update", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({
                    id: selectedId,
                    status: "rejected",
                    reason: rejectReason,
                }),
            });

            if (!res.ok) {
                alert("Failed to reject request");
                return;
            }

            //  Update local state instead of removing row
            setRequests((prev) =>
                prev.map((r) =>
                r._id === selectedId
                    ? { ...r, adminStatus: "rejected", reason: rejectReason }
                    : r
                )
            );

            setShowRejectModal(false);
        } catch (error) {
            console.error("Admin reject error:", error);
        } finally {
            setLoadingReject(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
            <Sidebar />

            <div className="flex-1 p-6">
                {/* HEADER + FILTERS */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-[#2f7a5b] text-lg ">
                        {financeStatus
                            ? `Finance ${financeStatus} Requests`
                            : adminStatusFilter
                            ? `Admin ${adminStatusFilter} Requests`
                            : "Finance Reviewed Requests"}
                    </h2>

                    {/* FILTERS (TOP RIGHT) */}
                    <div className="flex gap-3">
                        {/* search by name */}
                        <input
                            type="text"
                            placeholder="Search by name"
                            value={searchName}
                            onChange={(e) => {
                                setSearchName(e.target.value)
                                setCurrentPage(1);
                            }}
                            className="border rounded-md px-3 py-2 text-sm w-[180px]"
                        />

                        {/* Month Picker (Same UI as Finance Dashboard) */}
                        <DatePicker
                            selected={selectedMonth}
                            onChange={handleMonthChange}
                            dateFormat="MMMM yyyy"
                            showMonthYearPicker
                            placeholderText="Select Month"
                            className="border rounded-md px-3 py-2 pl-9 text-sm w-[160px]"
                        />
                    </div>
                </div>


                {/* REQUEST LIST */}
                <div className="space-y-3">
                    {requests.map((req) => (
                        <div
                            key={req._id}
                            className="bg-white border rounded-lg p-4 flex justify-between items-start"
                        >
                            {/* LEFT SIDE - DETAILS */}
                            <div className="space-y-1">
                                <p className="font-medium">{req.requesterName}</p>
                                <p className="text-sm text-gray-600">
                                    {req.purchaseType} | {req.urgency}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {new Date(req.createdAt).toLocaleDateString()}
                                </p>

                                <p className="text-xs mt-1">
                                    <b>Finance Status:</b>{" "}
                                    <span className={req.financeStatus === "approved" ? "text-green-600" : "text-red-600"}>
                                        {req.financeStatus}
                                    </span>
                                </p>

                                <p className="text-xs mt-1">
                                    <b>Admin Status:</b>{" "}
                                    <span
                                        className={
                                            req.adminStatus === "approved"
                                                ? "text-green-600"
                                                : req.adminStatus === "rejected"
                                                ? "text-red-600"
                                                : "text-yellow-600"
                                        }
                                    >
                                        {req.adminStatus}
                                    </span>
                                </p>

                                {req.adminStatus === "approved" && req.adminNote && (
                                    <p className="text-xs text-green-700 mt-1">
                                        Admin Note: {req.adminNote}
                                    </p>
                                )}

                                {req.adminStatus === "rejected" && req.reason && (
                                    <p className="text-xs text-red-600 mt-1">
                                        Reason: {req.reason}
                                    </p>
                                )}
                            </div>

                            {/* RIGHT SIDE - ACTION BUTTONS */}
                            <div className="flex gap-2">
                                {/*  VIEW (ALWAYS AVAILABLE) */}
                                <button
                                    onClick={() => router.push(`/admin/view/${req._id}`)}
                                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                                >
                                View
                                </button>

                                {/*  SHOW APPROVE/REJECT ONLY IF ADMIN PENDING */}
                                {req.adminStatus === "pending" && (
                                    <>
                                        <button
                                            onClick={() => openApproveModal(req._id)}   // ✅ FIXED
                                            className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                                        >
                                            Approve
                                        </button>

                                        <button
                                            onClick={() => openRejectModal(req._id)}
                                            className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}

                    {requests.length === 0 && (
                        <p className="text-gray-500 text-sm text-center">
                            No matching requests found
                        </p>
                    )}
                </div>
                {/* PAGINATION */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-3 mt-6">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((p) => p - 1)}
                            className={`px-3 py-1 border rounded text-sm ${
                                currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                        >
                            Prev
                        </button>

                        <span className="text-sm">
                            Page {currentPage} of {totalPages}
                        </span>

                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((p) => p + 1)}
                            className={`px-3 py-1 border rounded text-sm ${
                                currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* APPROVE MODAL */}
            {showApproveModal && (
                <div className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-gray-200 rounded-xl shadow-lg w-[420px] p-6">
                        <h3 className="text-lg font-semibold text-green-600 mb-2">
                            Approve Request
                        </h3>

                        <textarea
                            placeholder="Enter approval description..."
                            value={approveNote}
                            onChange={(e) => setApproveNote(e.target.value)}
                            className="w-full border rounded-md p-2 text-sm mb-4"
                            rows={4}
                        />

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowApproveModal(false)}
                                className="px-4 py-1.5 border rounded text-sm"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleFinalApprove}
                                disabled={loadingApprove}
                                className="px-4 py-1.5 bg-green-600 text-white rounded text-sm"
                            >
                                {loadingApprove ? "Approving..." : "Final Approve"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/*  REJECT MODAL */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-gray-200 rounded-xl shadow-lg w-[420px] p-6 animate-fadeIn">
                        <h3 className="text-lg font-semibold text-red-600 mb-1">
                            Reject Request
                        </h3>
                        <p className="text-xs text-gray-600 mb-4">
                            Please provide a reason for rejecting this request.
                        </p>

                        <textarea
                            placeholder="Enter rejection reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="w-full border rounded-md p-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-red-400"
                            rows={4}
                        />

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowRejectModal(false)}
                                className="px-4 py-1.5 border rounded text-sm hover:bg-gray-100"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleFinalReject}
                                disabled={loadingReject}
                                className="px-4 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                            >
                                {loadingReject ? "Rejecting..." : "Final Reject"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
