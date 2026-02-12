"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import ClosePurchaseModal from "./ClosePurchaseModal";

export default function PendingClosurePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "finance") {
      router.replace("/login");
    }
  }, [user, loading, router]);


  const token =
  user?.token ??
  (typeof window !== "undefined" && localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))?.token
    : null);


  useEffect(() => {
  if (!token) return;

  const fetchPendingClosures = async () => {
    try {
      const res = await fetch("/api/finance/closures/pending", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Unauthorized");

      const data = await res.json();
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Fetch pending closures failed:", err);
    }
  };

  fetchPendingClosures();
}, [token]);


  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar role="finance" />

      <div className="flex-1 p-6">
        <h2 className="text-lg font-semibold text-[#2f7a5b] mb-6">
          Pending Closure Requests
        </h2>

        {requests.length === 0 ? (
          <p className="text-sm text-gray-500">No pending closures.</p>
        ) : (
          <div className="bg-white border rounded-lg">
            {requests.map((r) => (
              <div
                key={r._id}
                className="flex justify-between items-center p-4 border-b last:border-none"
              >
                <div>
                  <p className="font-medium text-sm">
                    {r.requesterName} — {r.purchaseType}
                  </p>
                  <p className="text-xs text-gray-500">
                    Requested on {new Date(r.requestDate).toDateString()}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedRequest(r)}
                  className="bg-[#2f7a5b] text-white px-3 py-1 rounded text-sm"
                >
                  Close Purchase
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedRequest && (
        <ClosePurchaseModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onSuccess={() => {
            setSelectedRequest(null);
            setRequests((prev) =>
              prev.filter((r) => r._id !== selectedRequest._id)
            );
          }}
        />
      )}
    </div>
  );
}
