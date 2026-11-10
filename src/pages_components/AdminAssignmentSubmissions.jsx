"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient.js";
import { fetchAuthRoles, isAdmin, isDev } from "../utils/authUtils.js";
import { logAction } from "../api/auditLog.js";
import { toast } from "react-toastify";
import {
  RiInboxLine,
  RiSearchLine,
  RiRefreshLine,
  RiCheckLine,
  RiDownloadLine,
} from "react-icons/ri";
import "../styles/AdminPages.css";

// Admin view of every student assignment submission across the school.
// Loads all jmis_assignment_submissions rows and enriches each with the
// assignment it belongs to (title / subject / class / type) so an admin can
// see what work was done, for which subject and question.
export default function AdminAssignmentSubmissions() {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState({ adminEmails: [], teacherEmails: [], devEmails: [], disabledEmails: [] });
  const [ready, setReady] = useState(false);
  const [subs, setSubs] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [expanded, setExpanded] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Resolve the caller's roles once.
  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (!currentUser) { setReady(true); return; }
        setUser(currentUser);
        const email = currentUser.user_metadata?.email || currentUser.email || "";
        const r = await fetchAuthRoles(supabase);
        setRoles(r);
      } catch { /* fall through */ }
      finally { setReady(true); }
    };
    init();
  }, []);

  const mayView = useMemo(() => {
    if (!user) return false;
    const email = user.user_metadata?.email || user.email || "";
    return isAdmin(email, roles.adminEmails, roles.disabledEmails) || isDev(email, roles.devEmails, roles.disabledEmails);
  }, [user, roles]);

  const load = useCallback(() => {
    if (!ready || !mayView) return;
    setLoading(true);
    (async () => {
      try {
        const { data: s, error: e1 } = await supabase
          .from("jmis_assignment_submissions")
          .select("*")
          .order("submitted_at", { ascending: false })
          .limit(2000);
        if (e1) throw e1;
        setSubs(s || []);

        const { data: a, error: e2 } = await supabase
          .from("jmis_assignments")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(2000);
        if (e2) throw e2;
        setAssignments(a || []);
      } catch (e) {
        toast.error("Could not load submissions: " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [ready, mayView]);

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [load]);

  const byId = useMemo(() => {
    const m = {};
    for (const a of assignments) m[a.id] = a;
    return m;
  }, [assignments]);

  const q = search.trim().toLowerCase();
  const visible = useMemo(() => {
    return subs
      .filter((s) => {
        if (classFilter && String(s.class || "").toLowerCase() !== classFilter.toLowerCase()) return false;
        if (statusFilter && String(s.status || "") !== statusFilter) return false;
        if (!q) return true;
        const a = byId[s.assignment_id] || {};
        return (
          String(s.student_name || "").toLowerCase().includes(q) ||
          String(a.title || "").toLowerCase().includes(q) ||
          String(a.subject || "").toLowerCase().includes(q) ||
          String(s.subject || "").toLowerCase().includes(q) ||
          String(s.submission_text || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.submitted_at || 0) - new Date(a.submitted_at || 0));
  }, [subs, byId, q, classFilter, statusFilter]);

  const totalPending = useMemo(() => subs.filter((s) => s.status !== "reviewed").length, [subs]);

  const classes = useMemo(() => [...new Set(subs.map((s) => s.class).filter(Boolean))], [subs]);

  const markReviewed = async (s) => {
    const { error } = await supabase
      .from("jmis_assignment_submissions")
      .update({ status: "reviewed", updated_at: new Date().toISOString() })
      .eq("id", s.id);
    if (error) { toast.error(error.message); return; }
    try {
      await logAction(supabase, {
        action: "jmis_assignment_submissions_review", targetTable: "jmis_assignment_submissions",
        recordId: s.id, details: { student: s.student_name, assignment_id: s.assignment_id },
      });
    } catch { /* audit log is best effort */ }
    setSubs((list) => list.map((x) => (x.id === s.id ? { ...x, status: "reviewed" } : x)));
    toast.success(`Marked ${s.student_name}'s work reviewed.`);
  };

  const attachmentsOf = (s) => {
    const list = Array.isArray(s.attachments) && s.attachments.length
      ? s.attachments
      : s.file_url ? [{ url: s.file_url, name: "attached file", type: "file" }] : [];
    return list;
  };

  if (!ready) return null;

  return (
    <div>
      <div className="ap-head">
        <div>
          <h1 className="ap-title"><span className="ap-title-ic"><RiInboxLine /></span>Assignment Submissions</h1>
          <p className="ap-sub">All student work submitted against class assignments, assessments and projects — every class, every subject.</p>
        </div>
        <div className="ap-actions">
          <span className="ap-pill amber">{totalPending} to review</span>
          <span className="ap-pill blue">{subs.length} total</span>
        </div>
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <RiSearchLine />
          <input className="ap-input" placeholder="Search student, title or subject…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ap-input" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
          <option value="">All classes</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="ap-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="reviewed">Reviewed</option>
        </select>
        <button className="ap-btn" onClick={load}><RiRefreshLine /> Refresh</button>
      </div>

      {loading ? (
        <div className="ap-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300 }}>
          <div className="ap-loading"><div className="ap-spinner" /> Loading submissions…</div>
        </div>
      ) : visible.length === 0 ? (
        <div className="ap-card"><div className="ap-empty">No assignment submissions found.</div></div>
      ) : (
        <div className="ap-tablewrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Assignment (question)</th>
                <th>Type</th>
                <th>Answer</th>
                <th>File</th>
                <th>Submitted</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => {
                const a = byId[s.assignment_id] || {};
                const list = attachmentsOf(s);
                return (
                  <tr key={s.id}>
                    <td><b>{s.student_name || "—"}</b></td>
                    <td>{s.class || "—"}</td>
                    <td>{s.subject || a.subject || "—"}</td>
                    <td style={{ maxWidth: 200 }}>
                      <span style={{ whiteSpace: "pre-wrap", display: "-webkit-box", overflow: "hidden", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {a.title || "—"}
                      </span>
                    </td>
                    <td>{a.assignment_type || "—"}</td>
                    <td style={{ maxWidth: 300 }}>
                      <div style={{ position: "relative" }}>
                        <span
                          style={{
                            whiteSpace: "pre-wrap",
                            display: "-webkit-box",
                            overflow: "hidden",
                            WebkitLineClamp: expanded.has(s.id) ? "unset" : 3,
                            WebkitBoxOrient: "vertical",
                            cursor: "pointer",
                          }}
                          onClick={() => {
                            if (expanded.has(s.id)) setExpanded((prev) => { prev.delete(s.id); return new Set(prev); });
                            else setExpanded((prev) => { prev.add(s.id); return new Set(prev); });
                          }}
                        >
                          {s.submission_text || <span className="ap-muted">—</span>}
                        </span>
                        {s.submission_text && !expanded.has(s.id) && (
                          <span className="ap-toggle">Show more</span>
                        )}
                        {s.submission_text && expanded.has(s.id) && (
                          <span className="ap-toggle">Show less</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {list.length ? (
                        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 220 }}>
                          {list.map((att, i) =>
                            att.type === "image" ? (
                              <a key={att.url + i} href={att.url} target="_blank" rel="noopener noreferrer" title={att.name || "image"}>
                                <img src={att.url} alt={att.name || "image"} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e7eb", display: "block" }} />
                              </a>
                            ) : (
                              <a key={att.url + i} className="ap-btn sm ghost" href={att.url} target="_blank" rel="noopener noreferrer" style={{ maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                <RiDownloadLine /> {att.name || "Open"}
                              </a>
                            )
                          )}
                        </div>
                      ) : <span className="ap-muted">—</span>}
                    </td>
                    <td>{s.submitted_at ? new Date(s.submitted_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—"}</td>
                    <td><span className={"ap-badge " + (s.status === "reviewed" ? "info" : "neutral")}>{s.status || "submitted"}</span></td>
                    <td className="text-end">
                      {s.status !== "reviewed" && (
                        <button className="ap-btn sm primary" onClick={() => markReviewed(s)}><RiCheckLine /> Reviewed</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
