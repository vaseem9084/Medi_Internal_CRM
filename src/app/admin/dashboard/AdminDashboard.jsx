"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// CLICKABLE STAT CARD
function StatCard({ title, value, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white border rounded-lg p-4 cursor-pointer hover:bg-gray-"
    >
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold text-[#2F7A5B] mt-2">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading } = useAuth();

  const router = useRouter();
  const searchParams = useSearchParams();

  const [expenseSummary, setExpenseSummary] = useState({
    totalExpense: 0,
    count: 0,
  });

  //  READ FILTERS FROM URL
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const name = searchParams.get("name");

  const [stats, setStats] = useState({
    total: 0,
    financeApproved: 0,
    financeRejected: 0,
    adminPending: 0,
    adminApproved: 0,
    adminRejected: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  //  AUTH GUARD
  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "admin") {
      router.replace("/login");
    }
  }, [user, loading, router]);

  //  FETCH FILTERED DATA
  useEffect(() => {
    const fetchStats = async () => {
      try {
        let url = "/api/admin/requests?limit=100000";

        if (startDate && endDate) {
          url += `&startDate=${startDate}&endDate=${endDate}`;
        }

        if (name) {
          url += `&name=${name}`;
        }

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        if (res.status === 401 || res.status === 403) {
        console.warn("Session invalid. Logging out...");

        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }
        if (!res.ok) return;

        const data = await res.json();
        const requests = data.requests || [];

        const total = requests.length;

        const financeApproved = requests.filter(
          (r) => r.financeStatus === "approved",
        ).length;

        const financeRejected = requests.filter(
          (r) => r.financeStatus === "rejected",
        ).length;

        const adminPending = requests.filter(
          (r) => r.adminStatus === "pending",
        ).length;

        const adminApproved = requests.filter(
          (r) => r.adminStatus === "approved",
        ).length;

        const adminRejected = requests.filter(
          (r) => r.adminStatus === "rejected",
        ).length;

        setStats({
          total,
          financeApproved,
          financeRejected,
          adminPending,
          adminApproved,
          adminRejected,
        });
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setLoadingStats(false);
      }
    };

    if (user?.role === "admin") {
      fetchStats();
    }
  }, [user, startDate, endDate, name]);
  useEffect(() => {
    const fetchExpenseSummary = async () => {
      try {
        const res = await fetch("/api/admin/expenses/summary", {
  headers: {
    Authorization: `Bearer ${user.token}`,
  },
});

        if (!res.ok) return;

        const data = await res.json();
        setExpenseSummary(data);
      } catch (err) {
        console.error("Failed to fetch expense summary:", err);
      }
    };

    if (user?.role === "admin") {
      fetchExpenseSummary();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  const chartData = [
    {
      name: "Requests",
      "Finance Approved": stats.financeApproved,
      "Finance Rejected": stats.financeRejected,
      "Admin Pending": stats.adminPending,
      "Admin Approved": stats.adminApproved,
      "Admin Rejected": stats.adminRejected,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F5F7F6]">
      <Sidebar />

      <div className="flex-1">
        <div className="h-14 bg-white border-b px-6 flex items-center">
          <span className="font-semibold text-[#2F7A5B]">Admin Dashboard</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <StatCard
              title="Total Requests"
              value={stats.total}
              onClick={() => router.push("/admin/requests")}
            />
            <StatCard
              title="Finance Approved"
              value={stats.financeApproved}
              onClick={() =>
                router.push("/admin/requests?financeStatus=approved")
              }
            />
            <StatCard
              title="Finance Rejected"
              value={stats.financeRejected}
              onClick={() =>
                router.push("/admin/requests?financeStatus=rejected")
              }
            />
            <StatCard
              title="Admin Pending"
              value={stats.adminPending}
              onClick={() => router.push("/admin/requests?adminStatus=pending")}
            />
            <StatCard
              title="Admin Accepted"
              value={stats.adminApproved}
              onClick={() =>
                router.push("/admin/requests?adminStatus=approved")
              }
            />
            <StatCard
              title="Admin Rejected"
              value={stats.adminRejected}
              onClick={() =>
                router.push("/admin/requests?adminStatus=rejected")
              }
            />
            <StatCard
              title="Total Expenses"
              value={`₹ ${expenseSummary.totalExpense.toLocaleString()}`}
              onClick={() => router.push("/admin/expenses")}
            />
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-gray-700 mb-4">
              Request Status Overview
            </h3>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Finance Approved" fill="#16A34A" />
                  <Bar dataKey="Finance Rejected" fill="#DC2626" />
                  <Bar dataKey="Admin Pending" fill="#F59E0B" />
                  <Bar dataKey="Admin Approved" fill="#2563EB" />
                  <Bar dataKey="Admin Rejected" fill="#7C2D12" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
