"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/app/components/Sidebar";

export default function AdminViewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  // Reject Modal State
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [loadingReject, setLoadingReject] = useState(false);

  //  Approve Modal State
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [approveNote, setApproveNote] = useState("");
  const [loadingApprove, setLoadingApprove] = useState(false);

  //  AUTH GUARD
  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "admin") {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  //  FETCH REQUEST DETAILS
  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const res = await fetch(`/api/admin/requests?single=true&id=${id}`, {
            headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!res.ok) {
          console.error("Failed to fetch request");
          setLoading(false);
          return;
        }

        const data = await res.json();
        setRequest(data.requests[0]);
        setLoading(false);
      } catch (error) {
        console.error("Error loading request:", error);
        setLoading(false);
      }
    };

    if (user?.role === "admin") {
      fetchRequest();
    }
  }, [id, user]);


  // OPEN APPROVE MODAL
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

      // Update UI immediately
      setRequest((prev) => ({
        ...prev,
        adminStatus: "approved",
        adminNote: approveNote,
      }));

      setShowApproveModal(false);
    } catch (error) {
      console.error("Admin approve error:", error);
    } finally {
      setLoadingApprove(false);
    }
  };

  

  // OPEN REJECT MODAL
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
        setRequest((prev) => ({
          ...prev,
          adminStatus: "rejected",
          reason: rejectReason,
        }));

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

    if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Request not found
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="mb-4">
          <button
            onClick={() => router.back()}
            className="text-sm text-blue-600 hover:underline"
          >
            Back
          </button>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-[#2f7a5b] mb-4">
            Request Details
          </h2>

          {/* BASIC DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <Detail label="Requester Name" value={request.requesterName} />
            <Detail label="Team" value={request.team} />
            <Detail label="Purchase Type" value={request.purchaseType} />
            <Detail label="Urgency" value={request.urgency} />
            <Detail
              label="Request Date"
              value={new Date(request.createdAt).toLocaleDateString()}
            />
            <Detail label="Purpose" value={request.purpose} />
            <Detail label="Description" value={request.description} />
          </div>

          <hr className="my-4" />

          {/* FINANCE REVIEW */}
          <h3 className="font-semibold text-gray-700 mb-3">
            Finance Review
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <Detail
              label="Finance Status"
              value={request.financeStatus}
              status
            />
            <Detail label="Approved By" value={request.approvedBy || "-"} />
            <Detail
              label="Approved Budget"
              value={request.approvedBudget || "-"}
            />
            <Detail label="Quantity" value={request.quantity || "-"} />
            <Detail label="Timeline" value={request.timeline || "-"} />

            {request.financeStatus === "rejected" && request.reason && (
              <div className="md:col-span-2">
                <p className="text-xs font-medium text-gray-600">
                  Rejection Reason
                </p>
                <p className="text-sm text-red-600 mt-1">
                  {request.reason}
                </p>
              </div>
            )}
          </div>

          <hr className="my-4" />

          {/* ADMIN REVIEW */}
          <h3 className="font-semibold text-gray-700 mb-3">
            Admin Review
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <Detail
              label="Admin Status"
              value={request.adminStatus}
              status
            />
          </div>

          {/* ADMIN NOTE (IF APPROVED) */}
          {request.adminStatus === "approved" && request.adminNote && (
            <p className="text-sm text-green-700 mt-3">
              <b>Admin Note:</b> {request.adminNote}
            </p>
          )}

          {/* ADMIN REASON (IF REJECTED) */}
          {request.adminStatus === "rejected" && request.reason && (
            <p className="text-sm text-red-600 mt-3">
              <b>Reason:</b> {request.reason}
            </p>
          )}

           {/* ACTION BUTTONS */}
            {request.adminStatus === "pending" && (
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => openApproveModal(request._id)}   // ✅ POPUP
                  className="bg-green-600 text-white px-4 py-2 rounded text-sm"
                >
                  Accept
                </button>

                <button
                  onClick={() => openRejectModal(request._id)}
                  className="bg-red-600 text-white px-4 py-2 rounded text-sm"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
      </div>

      {/* APPROVE MODAL */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-white bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-gray-200 rounded-lg p-6 w-[420px]">
            <h3 className="text-lg font-semibold mb-2 text-green-600">
              Approve Request
            </h3>

            <p className="text-xs text-gray-600 mb-4">
              Please enter a description for approval.
            </p>

            <textarea
              placeholder="Enter approval description..."
              value={approveNote}
              onChange={(e) => setApproveNote(e.target.value)}
              className="w-full border rounded-md p-2 text-sm mb-4"
              rows={4}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowApproveModal(false)}
                className="px-4 py-1 border rounded text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleFinalApprove}
                disabled={loadingApprove}
                className="px-4 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
              >
                {loadingApprove ? "Approving..." : "Final Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/*  REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-white bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-gray-200 rounded-lg p-6 w-[400px]">
            <h3 className="text-lg font-semibold mb-3 text-red-600">
              Reject Request
            </h3>
            <p className="text-xs text-gray-600 mb-4">
              Please provide a reason for rejecting this request.
            </p>

            <textarea
              placeholder="Enter rejection reason..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full border rounded-md p-2 text-sm mb-4"
              rows={4}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-1 border rounded text-sm"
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

//  Reusable Field Component
function Detail({ label, value, status }) {
  let color = "text-gray-800";
  if (status) {
    if (value === "approved") color = "text-green-600";
    if (value === "rejected") color = "text-red-600";
    if (value === "pending") color = "text-yellow-600";
  }

  return (
    <div>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`text-sm mt-1 ${color}`}>{value || "-"}</p>
    </div>
  );
}
