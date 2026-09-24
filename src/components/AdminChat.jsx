"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Chat from "./Chat.jsx";
import { supabase } from "../supabaseClient.js";
import "../styles/AdminPages.css";
import "../styles/Chat.css";

// School Admin / Office view of the shared chat. Any admin/developer sees every
// parent thread (their own office threads and teachers' threads) and can reply
// as "School Admin/Office", or start a chat with any parent.
export default function AdminChat() {
  const [email, setEmail] = useState(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (alive) setEmail(user?.email || "admin@school");
    });
    return () => { alive = false; };
  }, []);

  const me = useMemo(
    () => ({ side: "school", key: `admin:${email || ""}`, name: "School Admin/Office" }),
    [email]
  );
  const listFilter = useMemo(() => ({ adminAll: true }), []);

  const loadContacts = async () => {
    const { data, error } = await supabase
      .from("jmis_student").select("id, name, class").order("name").limit(1000);
    if (error) throw error;
    return (data || []).map((s) => ({
      key: `stu:${s.id}`, kind: "student",
      title: s.name, subtitle: s.class,
      studentId: s.id, studentName: s.name, studentClass: s.class,
      schoolType: "admin", schoolLabel: "School Admin/Office",
    }));
  };

  const getPeer = (conv) => ({ title: conv.student_name || "Parent", subtitle: conv.student_class || "" });

  if (!email) {
    return <div className="ap-page"><div style={{ padding: 24, color: "#9ca3af" }}>Loading messages…</div></div>;
  }
  return (
    <>
      <ToastContainer position="top-center" />
      <Chat me={me} listFilter={listFilter} loadContacts={loadContacts} getPeer={getPeer} placeholder="Message the parent…" />
    </>
  );
}
