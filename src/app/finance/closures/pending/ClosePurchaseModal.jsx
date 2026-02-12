"use client";

import { useState } from "react";

export default function ClosePurchaseModal({ request, onClose, onSuccess }) {
  const [form, setForm] = useState({
    actualAmount: "",
    vendorName: "",
    billNumber: "",
    paymentDate: "",
    notes: "",
  });

  const handleSubmit = async () => {
    if (!form.actualAmount) {
      alert("Actual amount is required");
      return;
    }

    const res = await fetch("/api/finance/closures/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        purchaseRequestId: request._id,
        ...form,
      }),
    });

    if (!res.ok) {
      alert("Failed to close purchase");
      return;
    }

    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-[500px]">
        <h3 className="font-semibold text-lg mb-4">Close Purchase</h3>

        <input
          className="w-full border p-2 rounded mb-2"
          placeholder="Actual Amount"
          type="number"
          value={form.actualAmount}
          onChange={(e) =>
            setForm({ ...form, actualAmount: e.target.value })
          }
        />

        <input
          className="w-full border p-2 rounded mb-2"
          placeholder="Vendor Name"
          value={form.vendorName}
          onChange={(e) =>
            setForm({ ...form, vendorName: e.target.value })
          }
        />

        <input
          className="w-full border p-2 rounded mb-2"
          placeholder="Bill Number"
          value={form.billNumber}
          onChange={(e) =>
            setForm({ ...form, billNumber: e.target.value })
          }
        />

        <input
          type="date"
          className="w-full border p-2 rounded mb-2"
          value={form.paymentDate}
          onChange={(e) =>
            setForm({ ...form, paymentDate: e.target.value })
          }
        />

        <textarea
          rows={3}
          className="w-full border p-2 rounded mb-4"
          placeholder="Notes"
          value={form.notes}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
        />

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="border px-4 py-2 rounded">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-[#2f7a5b] text-white px-4 py-2 rounded"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
