"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { supabase } from "../supabaseClient.js";
import { listPlans, setReview, REVIEW_STATUSES } from "../utils/lessonPlanApi.js";
import LessonPlanDoc from "./LessonPlanDoc.jsx";
import "../styles/AdminPages.css";
import {
  RiDraftLine,
  RiSearchLine,
  RiRefreshLine,
  RiEyeLine,
  RiCloseLine,
  RiPrinterLine,
} from "react-icons/ri";

const STATUS_BADGE = { approved: "ok", reviewed: "info", revision: "warn", pending: "neutral" };

// Admin / academic-office view of submitted lesson plans: filter, review
// (approve / mark revision) and print any plan in the school's paper format.
export default function AdminLessonPlans() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");
  const [clsFilter, setClsFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setEmail(user?.email || "admin@school"));
    load();
  }, []);

  const load = () => {
    setLoading(true);
    listPlans()
      .then(setRows)
      .catch((e) => toast.error("Could not load lesson plans: " + e.message))
      .finally(() => setLoading(false));
  };

  const changeStatus = async (r, status) => {
    try {
      const updated = await setReview(r.id, status, email);
      setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, review_status: status, reviewed_by: email } : x)));
      toast.success(`Marked “${status}”.`);
      void updated;
    } catch (e) { toast.error(e.message || "Could not update review"); }
  };

  const classes = useMemo(() => Array.from(new Set(rows.map((r) => r.class).filter(Boolean))).sort(), [rows]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (clsFilter && r.class !== clsFilter) return false;
      if (statusFilter && (r.review_status || "pending") !== statusFilter) return false;
      if (!q) return true;
      return JSON.stringify(r).toLowerCase().includes(q);
    });
  }, [rows, search, clsFilter, statusFilter]);

  return (
    <div className="ap-page">
      <ToastContainer position="top-center" />
      <div className="ap-head">
        <div>
          <h1 className="ap-title"><span className="ap-title-ic"><RiDraftLine /></span>Lesson Plans</h1>
          <p className="ap-sub">Review lesson plans submitted by teachers, set their status and print any plan in the school format.</p>
        </div>
        <div className="ap-actions">
          <span className="ap-pill blue">{visible.length} plan{visible.length === 1 ? "" : "s"}</span>
          <button className="ap-btn" onClick={load}><RiRefreshLine /> Refresh</button>
        </div>
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <RiSearchLine />
          <input className="ap-input" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ap-input" value={clsFilter} onChange={(e) => setClsFilter(e.target.value)}>
          <option value="">All classes</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="ap-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {REVIEW_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /> Loading…</div>
        ) : (
          <div className="ap-tablewrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Class</th><th>Subject</th><th>Topic</th><th>Teacher</th>
                  <th>Term</th><th>Review</th><th>Status</th><th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr><td colSpan={8} className="ap-empty">No lesson plans submitted yet.</td></tr>
                ) : visible.map((r) => (
                  <tr key={r.id}>
                    <td>{r.class || "—"}</td>
                    <td>{r.subject || "—"}</td>
                    <td>{r.topic || r.objectives || "—"}</td>
                    <td>{r.teacher_name || r.submitted_by || "—"}</td>
                    <td>{[r.academic_session, r.term].filter(Boolean).join(" · ") || "—"}</td>
                    <td>{r.reviewed_by || "—"}</td>
                    <td>
                      <select
                        className="ap-input"
                        style={{ minWidth: 130 }}
                        value={r.review_status || "pending"}
                        onChange={(e) => changeStatus(r, e.target.value)}
                      >
                        {REVIEW_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="text-end">
                      <span className={"ap-badge " + (STATUS_BADGE[r.review_status] || "neutral")} style={{ marginRight: 8 }}>{r.review_status || "pending"}</span>
                      <button className="ap-btn sm" title="Preview / Print" onClick={() => setPreview(r)}><RiEyeLine /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {preview && (
        <div className="lp-overlay">
          <div className="lp-overlay-bar no-print">
            <b>Lesson Plan Preview</b>
            <div>
              <button className="ap-btn primary" onClick={() => window.print()}><RiPrinterLine /> Print / Save as PDF</button>
              <button className="ap-btn" onClick={() => setPreview(null)}><RiCloseLine /> Close</button>
            </div>
          </div>
          <div className="lp-overlay-scroll">
            <LessonPlanDoc plan={preview} school={{ name: "Jeshurun Montessori International School", logo: "/logo.jpg" }} />
          </div>
        </div>
      )}
    </div>
  );
}
