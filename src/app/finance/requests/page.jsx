import { Suspense } from "react";
import RequestListClient from "./RequestListClient";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading requests...</div>}>
      <RequestListClient />
    </Suspense>
  );
}
