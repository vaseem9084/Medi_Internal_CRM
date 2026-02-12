"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/app/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function AdminExpenseHistory() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [expenses, setExpenses] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [selectedClosure, setSelectedClosure] = useState(null);

  //  filters
  const [month, setMonth] = useState("");
  const [name, setName] = useState("");

  /* --------------------------------------------------
     Auth Guard
  -------------------------------------------------- */
  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "admin") {
      router.replace("/login");
    }
  }, [user, loading, router]);

  /* --------------------------------------------------
     Fetch Expense History (with filters)
  -------------------------------------------------- */
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        let url = "/api/admin/expenses/list";

        const params = new URLSearchParams();
        if (month) params.append("month", month);
        if (name) params.append("name", name);

        if (params.toString()) {
          url += `?${params.toString()}`;
        }

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        if (!res.ok) return;

        const data = await res.json();
        setExpenses(data.expenses || []);
        setTotalExpense(data.totalExpense || 0);
      } catch (err) {
        console.error("Failed to load expenses", err);
      }
    };

    if (user?.role === "admin") {
      fetchExpenses();
    }
  }, [user, month, name]);

  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar />

      <div className="flex-1 p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-[#2f7a5b]">
            Expense History
          </h2>

          {/* TOTAL BADGE */}
          <div className="bg-green-200 border rounded-lg px-4 py-2">
            <p className="text-xs text-gray-700">Total Expense</p>
            <p className="text-lg font-semibold text-black">₹ {totalExpense}</p>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="flex gap-4 mb-6">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Search by name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded px-3 py-2 text-sm w-64"
          />
        </div>

        {/* LIST */}
        {expenses.length === 0 ? (
          <p className="text-sm text-gray-500">No expenses recorded.</p>
        ) : (
          <div className="bg-white border rounded-lg">
            {expenses.map((e) => (
              <div
                key={e._id}
                onClick={() => setSelectedClosure(e)}
                className="p-4 border-b last:border-none cursor-pointer hover:bg-gray-50"
              >
                <p className="font-medium text-sm">
                  {e.purchaseRequestId?.requesterName} — ₹{e.actualAmount}
                </p>
                <p className="text-xs text-gray-500">
                  Vendor: {e.vendorName || "-"} | Closed on{" "}
                  {new Date(e.closedAt).toDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* VIEW EXPENSE MODAL */}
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
        className="bg-white p-6 rounded-lg w-[650px] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold mb-4 text-[#2f7a5b]">
          Expense Details
        </h3>

        <Section title="Request Information">
          <Info label="Requester Name" value={req?.requesterName || "-"} />
          <Info label="Team" value={req?.team || "-"} />
          <Info label="Purchase Type" value={req?.purchaseType || "-"} />
          <Info label="Purpose" value={req?.purpose || "-"} />
          <Info label="Description" value={req?.description || "-"} />
          <Info label="Admin Note" value={req?.adminNote || "-"} />
          <Info
            label="Request Date"
            value={
              req?.requestDate ? new Date(req.requestDate).toDateString() : "-"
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

        {closure.billFiles?.length > 0 && (
          <Section title="Bills">
            {closure.billFiles.map((file, i) => (
              <a
                key={i}
                href={file.fileUrl}
                target="_blank"
                className="text-sm text-blue-600 underline block"
              >
                {file.fileName}
              </a>
            ))}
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
   UI HELPERS (UNCHANGED)
====================================================== */

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <h4 className="text-sm font-bold text-red-600 mb-3">{title}</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-sm font-medium text-black">{label}</p>
      <p className="text-sm text-gray-600">{value}</p>
    </div>
  );
}
