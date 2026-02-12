"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import Sidebar from "@/app/components/Sidebar";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import axios from "axios";

const { MonthPicker } = DatePicker;

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const role = user?.role;

  const [showForm, setShowForm] = useState(false); // Add request
  const [showViewForm, setShowViewForm] = useState(false); // View request
  const [loading, setLoading] = useState(false);

  const [myRequests, setMyRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);

// const [userId, setUserId] = useState(null);

  const [formData, setFormData] = useState({
    requesterName: "",
    team: "",
    requestDate: "",
    purchaseType: "",
    description: "",
    purpose: "",
    urgency: "",
  });

  // console.log(localStorage.getItem('user'))

  /* --------------------------------------------------
     Fetch employee requests
  -------------------------------------------------- */
  const fetchMyRequests = async (monthValue = selectedMonth) => {
  if (!user) return;

  try {
    let url = "/api/requests/my";

    if (monthValue) {
      const from = dayjs(monthValue).startOf("month").format("YYYY-MM-DD");
      const to = dayjs(monthValue).endOf("month").format("YYYY-MM-DD");
      url += `?from=${from}&to=${to}`;
    }

    const res = await axios.post(
      url,
      {},
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    // ✅ SUCCESS PATH
    setMyRequests(res.data.requests || []);
  } catch (err) {
    // 🔐 TOKEN TAMPERED / SESSION EXPIRED
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      console.warn("Session invalid. Logging out...");

      localStorage.removeItem("user");
      window.location.href = "/login";
      return;
    }

    console.error("Fetch my requests failed:", err);
  }
};

// useEffect(() => {
//   const storedUser = localStorage.getItem("user");
//   if (storedUser) {
//     const parsed = JSON.parse(storedUser);
//     setUserId(parsed.id);
//   }
// }, []);

// useEffect(() => {
//   if (userId) {
//     fetchMyRequests();6
//   }
// }, [user,userId]);
useEffect(() => {
  if (user) {
    fetchMyRequests();
  }
}, [user]);



  /* --------------------------------------------------
     Redirect if not employee
  -------------------------------------------------- */
  useEffect(() => {
    if (!loading && (!user || user.role !== "employee")) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  /* --------------------------------------------------
     Form validation
  -------------------------------------------------- */
  const validateForm = () => {
    return Object.values(formData).every((val) => val && val !== "");
  };

  /* --------------------------------------------------
     Submit new request
  -------------------------------------------------- */
  const handleSubmit = async () => {
    if (!validateForm()) return alert("Please fill all required fields");

    try {
      setLoading(true);

      
    const payload = { ...formData };


      const res = await fetch("/api/requests/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit request");

      alert("Request submitted successfully");
      setShowForm(false);
      fetchMyRequests();
      setFormData({
        requesterName: "",
        team: "",
        requestDate: "",
        purchaseType: "",
        description: "",
        purpose: "",
        urgency: "",
      });
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* --------------------------------------------------
     Initialize add request form
  -------------------------------------------------- */
  const openAddForm = () => {
    setFormData({
      ...formData,
      requesterName: user?.username || "",
      team: user?.team || "",
      requestDate: dayjs().format("YYYY-MM-DD"),
      // userId
    });
    setShowForm(true);
  };

  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar />
      <div className="flex-1 p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="font-semibold text-[#2f7a5b] text-lg">Employee Dashboard</h1>
            <p className="text-sm text-gray-600">Submit and track your purchase requests.</p>
          </div>
          {role === "employee" && (
            <button
              onClick={openAddForm}
              className="bg-[#61b391] text-white px-4 py-2 rounded text-sm hover:bg-[#44866b]"
            >
              Add Request
            </button>
          )}
        </div>

        {/* REQUEST LIST */}
        <div className="bg-white border rounded-lg p-4 mb-6">
          <h2 className="font-semibold text-sm text-gray-700 mb-3">My Purchase Requests</h2>

          <div className="flex gap-3 items-center mb-4">
            <MonthPicker
              placeholder="Select Month"
              value={selectedMonth}
              onChange={(value) => {
                setSelectedMonth(value);
                fetchMyRequests(value);
              }}
              format="MMMM YYYY"
            />
          </div>

          {myRequests.length === 0 ? (
            <p className="text-sm text-gray-500">No purchase requests submitted yet.</p>
          ) : (
            <div className="space-y-2">
              {myRequests.map((req) => (
                <div
                  key={req._id}
                  onClick={() => {
                    setSelectedRequest(req);
                    setShowViewForm(true);
                  }}
                  className="flex justify-between items-center border p-2 rounded cursor-pointer hover:bg-gray-50"
                >
                  <span className="text-sm">{req.purchaseType || "Request"}</span>
                  <StatusBadge status={req.adminStatus} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ADD REQUEST FORM MODAL */}
        {showForm && (
          <Modal onClose={() => setShowForm(false)} title="Purchase Approval Request">
            <Section title="Requester Details">
              <Input label="Requester Name" value={formData.requesterName} disabled />
              <Input label="Team" value={formData.team} disabled />
              <Input label="Date" type="date" value={formData.requestDate} disabled />
            </Section>

            <Section title="Purchase Type">
              {["Marketing", "Tool", "Laptop", "Other"].map((type) => (
                <Checkbox
                  key={type}
                  label={type}
                  checked={formData.purchaseType === type}
                  onChange={() => setFormData({ ...formData, purchaseType: type })}
                />
              ))}
            </Section>

            <Section title="Purchase Details">
              <Textarea
                label="Purchase Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
              <Textarea
                label="Purpose"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              />
              <select
                value={formData.urgency}
                onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="">Select urgency</option>
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
              </select>
            </Section>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="border px-4 py-2 rounded hover:bg-gray-300">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={loading} className="bg-[#2f7a5b] text-white px-4 py-2 rounded hover:bg-[#256a4d]">
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </Modal>
        )}

        {/* VIEW REQUEST FORM MODAL */}
        {showViewForm && selectedRequest && (
          <Modal onClose={() => setShowViewForm(false)} title="Purchase Request Details">
            <Section title="Requester Details">
              <Input label="Requester Name" value={selectedRequest.requesterName} disabled />
              <Input label="Team" value={selectedRequest.team} disabled />
              <Input
                label="Date"
                type="date"
                value={dayjs(selectedRequest.requestDate).format("YYYY-MM-DD")}
                disabled
              />
            </Section>

            <Section title="Purchase Details">
              <Input label="Type" value={selectedRequest.purchaseType} disabled />
              <Textarea label="Description" value={selectedRequest.description} disabled />
              <Textarea label="Purpose" value={selectedRequest.purpose} disabled />
              <Input label="Urgency" value={selectedRequest.urgency} disabled />
            </Section>

            {selectedRequest.adminStatus === "approved" && (
              <Section title="Finance Approval">
                <Input label="Approved Budget" value={selectedRequest.approvedBudget} disabled />
                <Input label="Timeline" value={selectedRequest.timeline} disabled />
                <Input label="Quantity" value={selectedRequest.quantity} disabled />
                <Input label="Approved By" value={selectedRequest.approvedBy} disabled />
              </Section>
            )}

            {selectedRequest.adminStatus === "rejected" && (
              <Section title="Rejection Reason">
                <Textarea
                  label="Reason"
                  value={selectedRequest.reason || "No reason provided"}
                  disabled
                  className="bg-red-100"
                />
              </Section>
            )}
          </Modal>
        )}
      </div>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */
function Section({ title, children }) {
  return (
    <div className="mb-5">
      <h3 className="font-semibold text-sm mb-3 text-gray-700">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Input({ label, type = "text", value, onChange, disabled }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      <input type={type} value={value} onChange={onChange} disabled={disabled} className="w-full border p-2 rounded bg-gray-100" />
    </div>
  );
}

function Textarea({ label, value, onChange, disabled, className = "" }) {
  return (
    <div className={`space-y-1 md:col-span-2 ${className}`}>
      <label className="text-sm font-medium">{label}</label>
      <textarea rows={3} value={value} onChange={onChange} disabled={disabled} className={`w-full border p-2 bg-gray-100 ${className}`} />
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };
  return <span className={`text-xs px-3 py-1 rounded-full capitalize ${colors[status]}`}>{status}</span>;
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="radio" checked={checked} onChange={onChange} />
      {label}
    </label>
  );
}

/* ---------------- MODAL COMPONENT ---------------- */
function Modal({ children, onClose, title }) {
  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div className="bg-white p-6 rounded-lg w-[700px] max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-semibold text-lg mb-4 text-gray-800">{title}</h2>
        {children}
        {/* <div className="flex justify-end mt-4">
          <button onClick={onClose} className="border px-4 py-2 rounded bg-gray-400 hover:bg-gray-500">
            Close
          </button>
        </div> */}
      </div>
    </div>
  );
}
