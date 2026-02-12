import { Suspense } from "react";
import AdminRequestsClient from "./AdminRequestsClient";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading requests...</div>}>
      <AdminRequestsClient />
    </Suspense>
  );
}
