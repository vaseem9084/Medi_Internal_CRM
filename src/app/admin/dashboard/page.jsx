import { Suspense } from "react";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading dashboard...</div>}>
      <AdminDashboard />
    </Suspense>
  );
}
