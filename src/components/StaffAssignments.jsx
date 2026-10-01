"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { supabase } from "../supabaseClient.js";
import { logAction } from "../api/auditLog.js";
import { schoolSubjects } from "../utils/subjectUtils.js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/AdminPages.css";
import {
  RiTeamLine,
  RiAddLine,
  RiSearchLine,
  RiRefreshLine,
  RiDeleteBinLine,
  RiCloseLine,
  RiInboxLine,
  RiErrorWarningLine,
} from "react-icons/ri";

// Canonical class list (matches Setting.jsx CLASS_SEQUENCE / Year 1-12 naming).
const CLASSES = [
  "Creche", "PreNursery1", "PreNursery2", "Nursery 1", "Nursery 2",
  "Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Year 6",
  "Year 7", "Year 8", "Year 9", "Year 10", "Year 11", "Year 12",
];

// Every subject the school teaches (union of all class subject lists).
const ALL_SUBJECTS = Array.from(new Set(Object.values(schoolSubjects).flat())).sort();

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : "—");

// Admin view of every class/subject assignment across all academic staff
// (jmis_staff_assignments). This used to live inside the Staff Accounts edit
// modal; it now has its own page so admins can see the whole teaching map —
// which teacher owns which class/subject — and add or remove entries directly.
export default function StaffAssignments() {
  const [rows, setRows] = useState([]);
  const [staffMap, setStaffMap] = useState({});   // id -> { name, staff_no, designation }
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [session, setSession] = useState("");
  const [search, setSearch] = useState("");
  const [clsFilter, setClsFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ staff_id: "", class: "", subject: "", assignment_type: "subject_teacher", academic_session: "" });
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setEmail(user?.email || "admin@school"));
    supabase.from("jmis_settings").select("session").limit(1).then(({ data }) => {
      if (data && data[0]?.session) setSession(data[0].session);
    });
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [assignRes, staffRes] = await Promise.all([
        supabase.from("jmis_staff_assignments").select("*").order("created_at", { ascending: false }).limit(2000),
        supabase.from("jmis_staff").select("id, name, staff_no, designation").order("name", { ascending: true }),
      ]);
      if (assignRes.error) throw assignRes.error;
      const map = {};
      for (const s of staffRes.data || []) map[s.id] = s;
      setStaffMap(map);
      setRows(assignRes.data || []);
    } catch (e) {
      toast.error("Could not load assignments: " + (e.message || ""));
    } finally {
      setLoading(false);
    }
  };

  const staffName = (id) => staffMap[id]?.name || "Unknown staff";

  const openNew = () => {
    setForm({ staff_id: "", class: "", subject: "", assignment_type: "subject_teacher", academic_session: session || "" });
    setShow(true);
  };
  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.staff_id) { toast.warn("Select the staff member."); return; }
    if (!form.class) { toast.warn("Select a class."); return; }
    const isClassTeacher = form.assignment_type === "class_teacher";
    if (!isClassTeacher && !form.subject) { toast.warn("Select a subject (or switch the type to Class Teacher)."); return; }
    setSaving(true);
    const payload = {
      staff_id: form.staff_id,
      class: form.class,
      subject: isClassTeacher ? null : form.subject,
      assignment_type: form.assignment_type,
      academic_session: form.academic_session || null,
    };
    const res = await supabase.from("jmis_staff_assignments").insert([payload]).select();
    setSaving(false);
    if (res.error) {
      toast.error(res.error.message?.includes("unique") ? "That staff member already has this assignment." : res.error.message);
      return;
    }
    logAction(supabase, {
      email, role: "admin", action: "staff_assignment_add",
      targetTable: "jmis_staff_assignments", recordId: res.data?.[0]?.id,
      details: { staff: staffName(form.staff_id), class: form.class, subject: payload.subject, type: form.assignment_type },
    });
    setShow(false);
    setRows((rs) => [res.data[0], ...rs]);
    toast.success("Assignment added.");
  };

  const confirmDelete = async () => {
    const r = pendingDelete;
    if (!r) return;
    const { error } = await supabase.from("jmis_staff_assignments").delete().eq("id", r.id);
    setPendingDelete(null);
    if (error) { toast.error(error.message); return; }
    logAction(supabase, {
      email, role: "admin", action: "staff_assignment_delete",
      targetTable: "jmis_staff_assignments", recordId: r.id,
      details: { staff: staffName(r.staff_id), class: r.class, subject: r.subject, type: r.assignment_type },
    });
    setRows((rs) => rs.filter((x) => x.id !== r.id));
    toast.success("Assignment removed.");
  };

  // Only staff who actually appear in assignments drive the filter list, but we
  // show the whole roster so admins can filter to someone with none too.
  const staffOptions = useMemo(
    () => Object.values(staffMap).sort((a, b) => (a.name || "").localeCompare(b.name || "")),
    [staffMap]
  );

  const classes = useMemo(
    () => Array.from(new Set(rows.map((r) => r.class).filter(Boolean))).sort(),
    [rows]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (clsFilter && r.class !== clsFilter) return false;
      if (staffFilter && r.staff_id !== staffFilter) return false;
      if (!q) return true;
      const hay = `${staffName(r.staff_id)} ${r.class} ${r.subject || ""} ${r.assignment_type} ${r.academic_session || ""}`.toLowerCase();
      return hay.includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, search, clsFilter, staffFilter, staffMap]);

  const typeBadge = (t) => (
    <span className={`ap-badge ${t === "class_teacher" ? "info" : "neutral"}`}>
      {t === "class_teacher" ? "Class Teacher" : "Subject Teacher"}
    </span>
  );

  return (
    <div className="ap-page">
      <ToastContainer position="top-center" />
      <div className="ap-head">
        <div>
          <h1 className="ap-title"><span className="ap-title-ic"><RiTeamLine /></span>Staff Assignments</h1>
          <p className="ap-sub">Every class and subject taught across the school, grouped by the academic staff member responsible for it.</p>
        </div>
        <div className="ap-actions">
          <span className="ap-pill blue"><RiTeamLine /> {visible.length} assignment{visible.length === 1 ? "" : "s"}</span>
          <button className="ap-btn primary" onClick={openNew}><RiAddLine /> New Assignment</button>
        </div>
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <RiSearchLine />
          <input className="ap-input" placeholder="Search staff, class, subject…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ap-input" value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)}>
          <option value="">All staff</option>
          {staffOptions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.staff_no ? ` (${s.staff_no})` : ""}</option>)}
        </select>
        <select className="ap-input" value={clsFilter} onChange={(e) => setClsFilter(e.target.value)}>
          <option value="">All classes</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="ap-btn ghost" onClick={load}><RiRefreshLine /> Refresh</button>
      </div>

      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /> Loading…</div>
        ) : (
          <div className="ap-tablewrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Staff</th><th>Class</th><th>Subject</th><th>Type</th><th>Session</th><th>Added</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr><td colSpan={7} className="ap-empty"><RiInboxLine /> No class/subject assignments found.</td></tr>
                ) : visible.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <b>{staffName(r.staff_id)}</b>
                      {staffMap[r.staff_id]?.staff_no ? <div className="ap-muted" style={{ fontSize: "0.78rem" }}>{staffMap[r.staff_id].staff_no}</div> : null}
                    </td>
                    <td>{r.class || "—"}</td>
                    <td>{r.subject || "All subjects"}</td>
                    <td>{typeBadge(r.assignment_type)}</td>
                    <td>{r.academic_session || "—"}</td>
                    <td>{fmtDate(r.created_at)}</td>
                    <td className="text-end">
                      <button className="ap-btn sm red" onClick={() => setPendingDelete(r)}><RiDeleteBinLine /> Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add assignment modal */}
      <Modal show={show} onHide={() => setShow(false)} centered contentClassName="ap-modal-content">
        <Modal.Header className="ap-modal-head" closeButton closeVariant="white">
          <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>New Staff Assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="ap-modal-body">
          <div className="row g-3">
            <div className="col-12">
              <label className="ap-label">Staff member *</label>
              <select className="ap-input" value={form.staff_id} onChange={(e) => setField("staff_id", e.target.value)}>
                <option value="">Select staff…</option>
                {staffOptions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.staff_no ? ` (${s.staff_no})` : ""}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="ap-label">Class *</label>
              <select className="ap-input" value={form.class} onChange={(e) => setField("class", e.target.value)}>
                <option value="">Select class…</option>
                {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="ap-label">Type *</label>
              <select className="ap-input" value={form.assignment_type} onChange={(e) => setField("assignment_type", e.target.value)}>
                <option value="subject_teacher">Subject Teacher</option>
                <option value="class_teacher">Class Teacher</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="ap-label">Subject {form.assignment_type === "class_teacher" ? "" : "*"}</label>
              <select
                className="ap-input"
                value={form.subject}
                disabled={form.assignment_type === "class_teacher"}
                onChange={(e) => setField("subject", e.target.value)}
              >
                <option value="">{form.assignment_type === "class_teacher" ? "Whole class" : "Select subject…"}</option>
                {ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="ap-label">Academic session</label>
              <input className="ap-input" placeholder="e.g. 2025/2026" value={form.academic_session} onChange={(e) => setField("academic_session", e.target.value)} />
            </div>
          </div>
          <p className="ap-hint" style={{ marginTop: 10 }}>
            <RiErrorWarningLine /> Class teachers get the full class in the staff portal; subject teachers only the subjects assigned here.
          </p>
        </Modal.Body>
        <Modal.Footer className="ap-modal-foot">
          <Button variant="light" onClick={() => setShow(false)}><RiCloseLine /> Cancel</Button>
          <Button variant="success" disabled={saving} onClick={save}>{saving ? "Saving…" : "Add Assignment"}</Button>
        </Modal.Footer>
      </Modal>

      {/* Delete confirmation (admin UI convention: no browser confirm) */}
      <Modal show={!!pendingDelete} onHide={() => setPendingDelete(null)} centered contentClassName="ap-modal-content">
        <Modal.Header className="ap-modal-head red" closeButton closeVariant="white">
          <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>Remove assignment?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="ap-modal-body">
          {pendingDelete && (
            <p style={{ margin: 0 }}>
              Remove <b>{pendingDelete.subject || "whole class"}</b> for <b>{pendingDelete.class}</b> from <b>{staffName(pendingDelete.staff_id)}</b>?
              This cannot be undone.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer className="ap-modal-foot">
          <button className="ap-btn ghost" onClick={() => setPendingDelete(null)}><RiCloseLine /> Cancel</button>
          <button className="ap-btn red" onClick={confirmDelete}><RiDeleteBinLine /> Remove</button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
