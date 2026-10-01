"use client";

import dynamic from "next/dynamic";

// Loaded client-side only: the page reads the live session and Supabase auth.
const AdminAssignments = dynamic(() => import("../../src/components/AdminAssignments"), {
  ssr: false,
  loading: () => <div>Loading…</div>,
});

export default function AssignmentsPage() {
  return <AdminAssignments />;
}
