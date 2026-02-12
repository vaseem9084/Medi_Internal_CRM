"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function PurchaseHistoryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [history, setHistory] = useState([]);
  const [selectedClosure, setSelectedClosure] = useState(null);

  // 🔹 NEW
  const [month, setMonth] = useState("");
  const [name, setName] = useState("");
  const [totalExpense, setTotalExpense] = useState(0);

  /* --------------------------------------------------
     Auth Guard
  -------------------------------------------------- */
  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "finance") {
      router.replace("/login");
    }
  }, [user, loading, router]);

  /* --------------------------------------------------
     Fetch Purchase History (UPDATED)
  -------------------------------------------------- */
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = user?.token;
      if (!token) return;
        let url = "/api/finance/closures/history";

        if (month) {
          url += `?month=${month}`;
        }

        if (name) {
          url += `${url.includes("?") ? "&" : "?"}name=${name}`;
        }

        const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
        if (!res.ok) return;

        const data = await res.json();
        setHistory(data.history || []);
        setTotalExpense(data.totalExpense || 0);
      } catch (err) {
        console.error("Failed to load history", err);
      }
    };

    fetchHistory();
  }, [month, name,user]);

  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar role="finance" />

      <div className="flex-1 p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-[#2f7a5b]">
            Purchase History
          </h2>

          <span className="bg-[#2f7a5b] text-white px-4 py-1 rounded-full text-sm">
            Total Expense: ₹ {totalExpense.toLocaleString()}
          </span>
        </div>

        {/* FILTERS */}
        <div className="flex gap-4 mb-6">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Search by requester name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded px-3 py-2 text-sm w-64"
          />
        </div>

        {/* LIST */}
        {history.length === 0 ? (
          <p className="text-sm text-gray-500">No closed purchases.</p>
        ) : (
          <div className="bg-white border rounded-lg">
            {history.map((h) => (
              <div
                key={h._id}
                onClick={() => setSelectedClosure(h)}
                className="p-4 border-b last:border-none cursor-pointer hover:bg-gray-50"
              >
                <p className="font-medium text-sm">
                  {h.purchaseRequestId?.requesterName} — ₹{h.actualAmount}
                </p>
                <p className="text-xs text-gray-500">
                  Closed on {new Date(h.closedAt).toDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* VIEW CLOSURE MODAL */}
      {selectedClosure && (
        <ViewClosureModal
          closure={selectedClosure}
          onClose={() => setSelectedClosure(null)}
        />
      )}
    </div>
  );
}

/* ======================================================
   VIEW CLOSURE MODAL (UNCHANGED)
====================================================== */

function ViewClosureModal({ closure, onClose }) {
  const req = closure.purchaseRequestId;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg w-[600px] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold mb-4 text-[#2f7a5b]">
          Purchase Closure Details
        </h3>

        <Section title="Request Information">
          <Info label="Requester Name" value={req?.requesterName || "-"} />
          <Info label="Team" value={req?.team || "-"} />
          <Info label="Purchase Type" value={req?.purchaseType || "-"} />
          <Info label="Purpose" value={req?.purpose || "-"} />
          <Info label="Description" value={req?.description || "-"} />
          <Info label="AdminNote" value={req?.adminNote || "-"} />
          <Info
            label="Request Date"
            value={
              req?.requestDate
                ? new Date(req.requestDate).toDateString()
                : "-"
            }
          />
        </Section>

        <Section title="Closure Information">
          <Info label="Actual Amount" value={`₹ ${closure.actualAmount}`} />
          <Info label="Vendor Name" value={closure.vendorName || "-"} />
          <Info label="Bill Number" value={closure.billNumber || "-"} />
          <Info
            label="Payment Date"
            value={
              closure.paymentDate
                ? new Date(closure.paymentDate).toDateString()
                : "-"
            }
          />
          <Info
            label="Closed On"
            value={new Date(closure.closedAt).toDateString()}
          />
        </Section>

        {closure.notes && (
          <Section title="Notes">
            <p className="text-sm text-gray-700">{closure.notes}</p>
          </Section>
        )}

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="border px-4 py-2 rounded hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   HELPERS (UNCHANGED)
====================================================== */

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <h4 className="text-sm font-bold text-black mb-3">
        {title}
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-m text-black">{label}</p>
      <p className="text-sm text-gray-600">{value}</p>
    </div>
  );
}
