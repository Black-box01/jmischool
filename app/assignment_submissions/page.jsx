"use client";

import dynamic from "next/dynamic";
import { useState, useEffect } from "react";

// Dynamically import the component to avoid SSR issues (reads live session).
const AdminAssignmentSubmissions = dynamic(() => import("../../src/pages_components/AdminAssignmentSubmissions"), {
  ssr: false,
  loading: () => <div>Loading…</div>,
});

export default function AssignmentSubmissionsPage() {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => { setIsClient(true); }, []);
  if (!isClient) return <div>Loading…</div>;
  return <AdminAssignmentSubmissions />;
}
