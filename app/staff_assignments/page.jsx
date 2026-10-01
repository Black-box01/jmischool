"use client";

import dynamic from "next/dynamic";

// Loaded client-side only: the page reads the live session and Supabase auth.
const StaffAssignments = dynamic(() => import("../../src/components/StaffAssignments"), {
  ssr: false,
  loading: () => <div>Loading…</div>,
});

export default function StaffAssignmentsPage() {
  return <StaffAssignments />;
}
