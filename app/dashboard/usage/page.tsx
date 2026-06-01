"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function UsagePage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to billing page
    router.replace("/dashboard/billing");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-600">Redirecting to Billing & Usage...</p>
    </div>
  );
}
