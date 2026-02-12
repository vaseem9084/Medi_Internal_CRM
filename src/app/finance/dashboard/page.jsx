"use client";

import { useEffect, useState,useRef } from "react";
import Sidebar from "@/app/components/Sidebar";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function StatCard({ title, value, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white border rounded-lg p-6 cursor-pointer hover:bg-gray-100"
    >
      <p className="text-sm text-gray-600">{title}</p>
      <p className="text-2xl font-semibold text-[#2f7a5b]">{value}</p>
    </div>
  );
}

export default function FinanceDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    adminApproved: 0,
    adminRejected: 0,
    pendingClosure: 0,
  });

  const [selectedMonth, setSelectedMonth] = useState(null);
  const fetchedRef = useRef(false);


  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
  if (loading) return;
  if (!user) return;

  // 🚨 ROLE ↔ ROUTE MISMATCH → logout
  if (user.role !== "finance") {
    console.warn("Role mismatch. Logging out...");
    localStorage.removeItem("user");
    router.replace("/login");
    return;
  }

  // 🛑 prevent infinite loop
  if (fetchedRef.current) return;
  fetchedRef.current = true;

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/finance/requests?limit=100000", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      const data = await res.json();
      const requests = data.requests || [];

      const total = requests.length;
      const pending = requests.filter(
        (r) => r.financeStatus === "pending" || !r.financeStatus
      ).length;

      const approved = requests.filter(
        (r) => r.financeStatus === "approved"
      ).length;

      const rejected = requests.filter(
        (r) => r.financeStatus === "rejected"
      ).length;

      const adminApproved = requests.filter(
        (r) => r.adminStatus === "approved"
      ).length;

      const adminRejected = requests.filter(
        (r) => r.adminStatus === "rejected"
      ).length;

      setStats((prev) => ({
        ...prev,
        total,
        pending,
        approved,
        rejected,
        adminApproved,
        adminRejected,
      }));
    } catch (err) {
      console.error("Finance stats error:", err);
    }
  };

  const fetchClosureCount = async () => {
    try {
      const res = await fetch("/api/finance/closures/stats", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      const data = await res.json();

      setStats((prev) => ({
        ...prev,
        pendingClosure: data.pendingClosure,
        closed: data.closed,
      }));
    } catch (err) {
      console.error("Closure stats error:", err);
    }
  };

  fetchStats();
  fetchClosureCount();
}, [user?.id, user?.role, loading]);



  const handleMonthChange = (date) => {
    setSelectedMonth(date);

    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    const startDate = firstDay.toISOString().split("T")[0];
    const endDate = lastDay.toISOString().split("T")[0];

    router.push(`/finance/requests?startDate=${startDate}&endDate=${endDate}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Checking access...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar role="finance" />

      <div className="flex-1 p-6 flex flex-col">
        <div className="flex justify-between items-start mb-8">
          <h2 className="font-semibold text-[#2f7a5b] text-lg">
            Finance Dashboard
          </h2>

          <div className="relative">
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

        <div className="flex-1 flex items-start justify-center">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 w-full max-w-6xl">
            <StatCard
              title="Total Requests"
              value={stats.total}
              onClick={() => router.push("/finance/requests")}
            />

            <StatCard
              title="Pending Requests"
              value={stats.pending}
              onClick={() =>
                router.push("/finance/requests?financeStatus=pending")
              }
            />

            <StatCard
              title="Approved Requests"
              value={stats.approved}
              onClick={() =>
                router.push("/finance/requests?financeStatus=approved")
              }
            />

            <StatCard
              title="Rejected Requests"
              value={stats.rejected}
              onClick={() =>
                router.push("/finance/requests?financeStatus=rejected")
              }
            />

            <StatCard
              title="Admin Accepted"
              value={stats.adminApproved}
              onClick={() =>
                router.push("/finance/requests?adminStatus=approved")
              }
            />

            <StatCard
              title="Admin Rejected"
              value={stats.adminRejected}
              onClick={() =>
                router.push("/finance/requests?adminStatus=rejected")
              }
            />
            <StatCard
              title="Pending Closure"
              value={stats.pendingClosure}
              onClick={() => router.push("/finance/closures/pending")}
            />

            <StatCard
              title="Purchase History"
              value={stats.closed}
              onClick={() => router.push("/finance/closures/history")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
