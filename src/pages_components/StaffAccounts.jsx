"use client";

// StaffAccounts — admin provisioning of staff records + portal logins
// (requirement 10). Creating an account makes a Supabase auth user (via the
// service-role API route), shows the auto-generated default password ONCE,
// and stores the staff row with staff_no auto-filled by a DB trigger.
// Admins can also reset passwords and block/suspend/activate staff here;
// blocked staff are force-signed-out of the staff portal server-side.
// Only admins/developers may open this page (secretary and staff cannot).

import React, { useEffect, useState, useMemo } from "react";
import { Modal } from "react-bootstrap";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  RiTeamLine,
  RiAddLine,
  RiSearchLine,
  RiEditLine,
  RiKeyLine,
  RiForbidLine,
  RiPauseCircleLine,
  RiPlayCircleLine,
  RiBookOpenLine,
  RiInboxLine,
  RiErrorWarningLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiCameraLine,
  RiUploadLine,
  RiFileCopyLine,
  RiLoader4Line,
} from "react-icons/ri";
import "../styles/AdminPages.css";
import { fetchAuthRoles, isAdmin, isDev } from "../utils/authUtils";
import { logAction } from "../api/auditLog.js";
import { schoolSubjects } from "../utils/subjectUtils";

const CLASS_OPTIONS = [
  "Creche", "PreNursery1", "PreNursery2", "Nursery 1", "Nursery 2",
  "Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Year 6",
  "Year 7", "Year 8", "Year 9", "Year 10", "Year 11", "Year 12",
];

const ALL_SUBJECTS = Array.from(new Set(Object.values(schoolSubjects).flat())).sort();

const picUrl = (file) => {
  if (!file) return "/logo.png";
  if (file.startsWith("http")) return file;
  // staff pics live in staff_passport; fall back to the student passport bucket
  return (
    supabase.storage.from("staff_passport").getPublicUrl(file).data
      .publicUrl || file
  );
};

const emptyForm = {
  name: "", sex: "", address: "", class_assigned: "", designation: "",
  department: "Academic", subjects: [], email: "", phone: "", profile_pic: "",
};

export default function StaffAccounts() {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState({ adminEmails: [], devEmails: [] });
  const [ready, setReady] = useState(false);

  const [staff, setStaff] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [session, setSession] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // create/edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // staff row when editing
  const [form, setForm] = useState(emptyForm);
  const [picFile, setPicFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);

  // one-time password modal
  const [pwModal, setPwModal] = useState({ show: false, password: "", title: "" });

  // assignments modal
  const [assignModal, setAssignModal] = useState({ show: false, staffRow: null });
  const [newAssign, setNewAssign] = useState({ class: "", subject: "", type: "class_teacher" });

  // custom confirmation modal — { show, title, message, confirmText, tone, action }
  // tone: confirm button style (green | blue | red | amber); action runs on Confirm
  const [confirm, setConfirm] = useState(null);

  const askConfirm = ({ title, message, confirmText, tone = "green", action }) =>
    setConfirm({ show: true, title, message, confirmText, tone, action });

  const closeConfirm = () => setConfirm(null);

  const runConfirm = async () => {
    if (!confirm) return;
    const action = confirm.action;
    closeConfirm();
    await action();
  };

  const email = user?.user_metadata?.email;
  const allowed = isAdmin(email, roles.adminEmails) || isDev(email, roles.devEmails);
  const actorRole = "admin"; // audit convention in this codebase (devs are not logged)

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user: cu } } = await supabase.auth.getUser();
        setUser(cu);
        const r = await fetchAuthRoles(supabase);
        setRoles(r);
      } catch (e) {
        console.error(e);
      } finally {
        setReady(true);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!allowed) return;
    loadStaff();
    supabase.from("jmis_settings").select("session").limit(1).then(({ data }) => {
      if (data?.[0]?.session) setSession(data[0].session);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  const loadStaff = async () => {
    setLoadingData(true);
    try {
      const [staffRes, assignRes] = await Promise.all([
        supabase.from("jmis_staff").select("*").order("name", { ascending: true }),
        // table appears once platform_staff_management_setup.sql has run — never fatal
        Promise.resolve(supabase.from("jmis_staff_assignments").select("*")).catch(() => ({ data: [], error: null })),
      ]);
      if (staffRes.error) throw staffRes.error;
      setStaff(staffRes.data || []);
      setAssignments((assignRes && assignRes.data) || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load staff: " + e.message);
    } finally {
      setLoadingData(false);
    }
  };

  // Call a service-role API route with the signed-in admin's bearer token.
  const api = async (url, method, body) => {
    const { data: { session: sess } } = await supabase.auth.getSession();
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sess?.access_token || ""}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
    return json;
  };

  // Validate a chosen/dropped image and stage it for upload on save.
  const applyPicFile = (file) => {
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG, PNG, etc.)");
      return;
    }
    setPicFile(file);
  };

  const uploadPic = async (file) => {
    const ext = file.name.split(".").pop();
    const fileName = `staff/${Date.now()}.${ext}`;
    let { error } = await supabase.storage.from("staff_passport").upload(fileName, file, { upsert: false });
    if (error) {
      // bucket not created yet — fall back to the long-standing passport bucket
      ({ error } = await supabase.storage.from("passport").upload(`staff-${fileName}`, file, { upsert: false }));
      if (error) throw error;
      return supabase.storage.from("passport").getPublicUrl(`staff-${fileName}`).data.publicUrl;
    }
    return supabase.storage.from("staff_passport").getPublicUrl(fileName).data.publicUrl;
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setPicFile(null);
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || "",
      sex: row.sex || "",
      address: row.address || "",
      class_assigned: row.class_assigned || "",
      designation: row.designation || "",
      department: row.department || "Academic",
      subjects: Array.isArray(row.subjects) ? row.subjects : [],
      email: row.email || "",
      phone: row.phone || "",
      profile_pic: row.profile_pic || "",
    });
    setPicFile(null);
    setFormOpen(true);
  };

  const toggleSubject = (subj) => {
    setForm((f) => ({
      ...f,
      subjects: f.subjects.includes(subj) ? f.subjects.filter((s) => s !== subj) : [...f.subjects, subj],
    }));
  };

  const doSave = async () => {
    setSaving(true);
    try {
      let picPath = form.profile_pic;
      if (picFile) {
        picPath = await uploadPic(picFile);
      }
      if (editing) {
        const { staff: updated } = await api(`/api/staff-accounts/${editing.id}`, "PATCH", {
          action: "update",
          profile: { ...form, profile_pic: picPath },
        });
        setStaff((list) => list.map((s) => (s.id === editing.id ? updated : s)));
        logAction(supabase, {
          email, role: actorRole, action: "staff_update", targetTable: "jmis_staff",
          recordId: updated.id, details: { before: editing, after: updated },
        });
        toast.success("Staff record updated");
      } else {
        const { staff: created, tempPassword } = await api("/api/staff-accounts", "POST", {
          ...form, profile_pic: picPath,
        });
        setStaff((list) => [...list, created].sort((a, b) => (a.name || "").localeCompare(b.name || "")));
        logAction(supabase, {
          email, role: actorRole, action: "staff_add", targetTable: "jmis_staff",
          recordId: created.id, details: { name: created.name, email: created.email, staff_no: created.staff_no },
        });
        setPwModal({
          show: true,
          password: tempPassword,
          title: `Portal login created for ${created.name}${created.staff_no ? ` (${created.staff_no})` : ""}`,
        });
      }
      setFormOpen(false);
    } catch (e) {
      console.error(e);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("NAME and EMAIL are required");
      return;
    }
    askConfirm({
      title: editing ? "Save changes" : "Create staff account",
      message: editing
        ? `Update the profile for ${form.name.trim()}? Changes take effect immediately, including on the staff portal.`
        : `Create the staff record for ${form.name.trim()} and a staff portal login? A system-generated password will be shown once after saving.`,
      confirmText: editing ? "Yes, save changes" : "Yes, create account",
      tone: "green",
      action: doSave,
    });
  };

  const doResetPassword = async (row) => {
    try {
      const { tempPassword } = await api(`/api/staff-accounts/${row.id}`, "PATCH", { action: "reset_password" });
      logAction(supabase, {
        email, role: actorRole, action: "staff_password_reset", targetTable: "jmis_staff",
        recordId: row.id, details: { name: row.name },
      });
      setPwModal({ show: true, password: tempPassword, title: `New password for ${row.name}` });
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleResetPassword = (row) => {
    askConfirm({
      title: "Reset password",
      message: `Generate a new temporary password for ${row.name}? Their current password stops working immediately.`,
      confirmText: "Yes, reset password",
      tone: "amber",
      action: () => doResetPassword(row),
    });
  };

  const doStatus = async (row, status) => {
    try {
      const { staff: updated } = await api(`/api/staff-accounts/${row.id}`, "PATCH", { action: "set_status", status });
      setStaff((list) => list.map((s) => (s.id === row.id ? updated : s)));
      logAction(supabase, {
        email, role: actorRole, action: "staff_status_change", targetTable: "jmis_staff",
        recordId: row.id, details: { name: row.name, status },
      });
      toast.success(`${row.name} is now ${status}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleStatus = (row, status) => {
    const messages = {
      suspended: `Suspend ${row.name}'s portal access? They will not be able to start new sessions until reactivated.`,
      blocked: `Block ${row.name}? They will be signed out of the staff portal immediately and cannot sign back in until reactivated.`,
      active: `Reactivate ${row.name}'s portal access?`,
    };
    askConfirm({
      title: `${status.charAt(0).toUpperCase() + status.slice(1)} ${row.name}`,
      message: messages[status] || `Change ${row.name}'s status to ${status}?`,
      confirmText: `Yes, set to ${status}`,
      tone: status === "blocked" ? "red" : status === "suspended" ? "amber" : "green",
      action: () => doStatus(row, status),
    });
  };

  const copyPassword = () => {
    navigator.clipboard
      .writeText(pwModal.password)
      .then(() => toast.success("Copied to clipboard"))
      .catch(() => toast.error("Select and copy manually"));
  };

  const doDeleteStaff = async (row) => {
    try {
      await api(`/api/staff-accounts/${row.id}`, "DELETE");
      setStaff((list) => list.filter((s) => s.id !== row.id));
      setSelected((prev) => {
        const next = { ...prev };
        delete next[row.id];
        return next;
      });
      setAssignments((list) => list.filter((a) => a.staff_id !== row.id));
      logAction(supabase, {
        email, role: actorRole, action: "staff_delete", targetTable: "jmis_staff",
        recordId: row.id, details: { name: row.name, email: row.email, staff_no: row.staff_no },
      });
      toast.success(`${row.name} removed from the system`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleDeleteStaff = (row) => {
    askConfirm({
      title: `Delete ${row.name}`,
      message: `Permanently remove ${row.name}${row.staff_no ? ` (${row.staff_no})` : ""} from the system? Their staff record, class/subject assignments and portal login are all deleted. This cannot be undone — use Block instead if you only want to revoke access.`,
      confirmText: "Yes, delete staff",
      tone: "red",
      action: () => doDeleteStaff(row),
    });
  };

  const assignmentsFor = (staffId) => assignments.filter((a) => a.staff_id === staffId);

  const isUnassigned = (row) =>
    !row.class_assigned && assignmentsFor(row.id).length === 0;

  const openAssignments = (row) => {
    setAssignModal({ show: true, staffRow: row });
    setNewAssign({ class: "", subject: "", type: "class_teacher" });
  };

  const doAddAssignment = async () => {
    const row = assignModal.staffRow;
    const payload = {
      staff_id: row.id,
      class: newAssign.class,
      subject: newAssign.type === "subject_teacher" ? newAssign.subject : null,
      assignment_type: newAssign.type,
      academic_session: session || null,
    };
    const { data, error } = await supabase.from("jmis_staff_assignments").insert(payload).select("*").single();
    if (error) {
      toast.error(
        error.code === "23505"
          ? "This exact assignment already exists for this staff member"
          : "Save failed: " + error.message
      );
      return;
    }
    setAssignments((list) => [...list, data]);
    logAction(supabase, {
      email, role: actorRole, action: "staff_assignment_add", targetTable: "jmis_staff_assignments",
      recordId: data.id, details: { staff: row.name, class: data.class, subject: data.subject, type: data.assignment_type },
    });
    toast.success("Assignment added");
    setNewAssign({ class: "", subject: "", type: "class_teacher" });
  };

  const addAssignment = () => {
    const row = assignModal.staffRow;
    if (!row || !newAssign.class) {
      toast.error("Pick a class for the assignment");
      return;
    }
    if (newAssign.type === "subject_teacher" && !newAssign.subject) {
      toast.error("Subject teachers need a subject");
      return;
    }
    const what = newAssign.type === "class_teacher"
      ? `class teacher for ${newAssign.class}`
      : `subject teacher (${newAssign.subject}) in ${newAssign.class}`;
    askConfirm({
      title: "Add assignment",
      message: `Assign ${row.name} as ${what} for ${session || "the current session"}? This grants them portal access to that class.`,
      confirmText: "Yes, add assignment",
      tone: "blue",
      action: doAddAssignment,
    });
  };

  const doRemoveAssignment = async (a) => {
    const { error } = await supabase.from("jmis_staff_assignments").delete().eq("id", a.id);
    if (error) {
      toast.error("Delete failed: " + error.message);
      return;
    }
    setAssignments((list) => list.filter((x) => x.id !== a.id));
    logAction(supabase, {
      email, role: actorRole, action: "staff_assignment_remove", targetTable: "jmis_staff_assignments",
      recordId: a.id, details: { staff: assignModal.staffRow?.name, class: a.class, subject: a.subject },
    });
    toast.success("Assignment removed");
  };

  const removeAssignment = (a) => {
    askConfirm({
      title: "Delete assignment",
      message: `Remove the ${a.assignment_type === "class_teacher" ? "class teacher" : "subject teacher"} assignment (${a.class}${a.subject ? ` · ${a.subject}` : ""})? The staff member loses portal access tied to it.`,
      confirmText: "Yes, delete",
      tone: "red",
      action: () => doRemoveAssignment(a),
    });
  };

  const statusBadge = (status) => {
    const s = status || "active";
    const cls = s === "active" ? "ok" : s === "suspended" ? "warn" : "danger";
    return <span className={`ap-badge ${cls}`}>{s}</span>;
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return staff.filter(
      (s) =>
        (!statusFilter || (s.status || "active") === statusFilter) &&
        (!q ||
          (s.name || "").toLowerCase().includes(q) ||
          (s.staff_no || "").toLowerCase().includes(q) ||
          (s.email || "").toLowerCase().includes(q) ||
          (s.designation || "").toLowerCase().includes(q) ||
          (s.class_assigned || "").toLowerCase().includes(q))
    );
  }, [staff, search, statusFilter]);

  if (!ready) {
    return (
      <>
        <ToastContainer />
        <div className="ap-loading">
          <div className="ap-spinner" />
          <div>Verifying credentials...</div>
        </div>
      </>
    );
  }

  if (!allowed) {
    return (
      <>
        <ToastContainer />
        <div className="ap-denied">
          <RiErrorWarningLine />
          <h2>Not authorised</h2>
          <p>Staff account management is limited to administrators and developers.</p>
          <button className="ap-btn ghost" onClick={() => (window.location.href = "/home")}>Back to Dashboard</button>
        </div>
      </>
    );
  }

  return (
    <>
      <ToastContainer />
      <div className="ap-page">
        <div className="ap-head">
          <div>
            <h1 className="ap-title">
              <span className="ap-title-ic"><RiTeamLine /></span>
              Staff Accounts
            </h1>
            <p className="ap-sub">Create staff records with portal logins, reset passwords, block or suspend access, and manage class/subject assignments.</p>
          </div>
          <div className="ap-actions">
            <span className="ap-pill blue"><RiTeamLine /> {staff.length} staff</span>
            <button className="ap-btn primary" onClick={openCreate}>
              <RiAddLine /> New Staff Account
            </button>
          </div>
        </div>

        <div className="ap-toolbar">
          <div className="ap-search">
            <RiSearchLine />
            <input
              type="text"
              placeholder="Search by name, staff no, email, role or class"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ap-input"
            />
          </div>
          <select className="ap-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ maxWidth: 180 }}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {loadingData ? (
          <div className="ap-loading">
            <div className="ap-spinner" />
            <div>Loading staff...</div>
          </div>
        ) : (
          <div className="ap-card">
            <div className="ap-card-head">
              <span className="ic"><RiTeamLine /></span>
              Staff Directory
              <span className="ap-card-sub">{filtered.length} shown of {staff.length} total</span>
            </div>
            {filtered.length === 0 ? (
              <div className="ap-empty"><RiInboxLine /> No staff match the current filters.</div>
            ) : (
              <div className="ap-tablewrap">
                <table className="ap-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Photo</th>
                      <th>Name / Staff No</th>
                      <th>Role</th>
                      <th>Class &amp; Subjects</th>
                      <th>Contact</th>
                      <th>Status</th>
                      <th style={{ minWidth: 320 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s, i) => (
                      <tr key={s.id ?? `${s.name}-${i}`}>
                        <td className="ap-num">{i + 1}</td>
                        <td>
                          <img
                            src={picUrl(s.profile_pic)}
                            alt={s.name}
                            style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", background: "#f1f5f9" }}
                          />
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{s.name}</div>
                          <div className="ap-hint">{s.staff_no || "—"}</div>
                        </td>
                        <td>
                          <div>{s.designation || "—"}</div>
                          <span className={`ap-badge ${s.department === "Non-Academic" ? "neutral" : "info"}`}>
                            {s.department || "Academic"}
                          </span>
                        </td>
                        <td>
                          {isUnassigned(s) ? (
                            <span className="ap-badge warn">Unassigned — portal gets limited access</span>
                          ) : (
                            <>
                              {s.class_assigned && <div><b>{s.class_assigned}</b></div>}
                              {assignmentsFor(s.id).slice(0, 3).map((a) => (
                                <div key={a.id} className="ap-hint">
                                  {a.assignment_type === "class_teacher" ? `${a.class} (class teacher)` : `${a.class} · ${a.subject}`}
                                </div>
                              ))}
                              {assignmentsFor(s.id).length > 3 && (
                                <div className="ap-hint">+{assignmentsFor(s.id).length - 3} more</div>
                              )}
                              {(s.subjects || []).length > 0 && !assignmentsFor(s.id).length && (
                                <div className="ap-hint">{(s.subjects || []).join(", ")}</div>
                              )}
                            </>
                          )}
                        </td>
                        <td>
                          <div style={{ fontSize: "0.85rem" }}>{s.email || "—"}</div>
                          <div className="ap-hint">{s.phone || ""}</div>
                        </td>
                        <td>{statusBadge(s.status)}</td>
                        <td>
                          {/* Grid keeps every action on one horizontal row (2 cols)
                              instead of wrapping icons vertically in narrow columns */}
                          <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: 6, justifyContent: "start", alignItems: "center" }}>
                            <button className="ap-btn sm ghost" title="Edit this staff member's profile" onClick={() => openEdit(s)}>
                              <RiEditLine /> Edit
                            </button>
                            <button className="ap-btn sm ghost" title="Generate a new temporary password" onClick={() => handleResetPassword(s)} disabled={!s.auth_user_id}>
                              <RiKeyLine /> Reset Password
                            </button>
                            <button className="ap-btn sm ghost" title="Manage class and subject assignments" onClick={() => openAssignments(s)}>
                              <RiBookOpenLine /> Assignments
                            </button>
                            {(s.status || "active") === "active" ? (
                              <>
                                <button className="ap-btn sm ghost" title="Temporarily suspend portal access" onClick={() => handleStatus(s, "suspended")}>
                                  <RiPauseCircleLine /> Suspend
                                </button>
                                <button className="ap-btn sm ghost" style={{ color: "#a13834" }} title="Block portal access and force sign-out" onClick={() => handleStatus(s, "blocked")}>
                                  <RiForbidLine /> Block
                                </button>
                              </>
                            ) : (
                              <button className="ap-btn sm ghost" style={{ color: "#0f5132" }} title="Restore portal access" onClick={() => handleStatus(s, "active")}>
                                <RiPlayCircleLine /> Activate
                              </button>
                            )}
                            <button className="ap-btn sm ghost" style={{ color: "#a13834" }} title="Permanently remove this staff member and their portal login" onClick={() => handleDeleteStaff(s)}>
                              <RiDeleteBinLine /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      <Modal show={formOpen} onHide={() => setFormOpen(false)} centered dialogClassName="ap-modal-lg" contentClassName="ap-modal-content">
        <Modal.Header className="ap-modal-head" closeButton closeVariant="white">
          <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>
            {editing ? `Edit ${editing.name}` : "New Staff Account"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ap-modal-body">
          <div className="ap-form-grid">
            <div className="ap-field">
              <label className="ap-label">Full Name *</label>
              <input className="ap-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mrs. Jane Doe" />
            </div>
            <div className="ap-field">
              <label className="ap-label">Sex</label>
              <select className="ap-input" value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Staff No</label>
              <input className="ap-input" value={editing?.staff_no || ""} readOnly disabled placeholder="Auto-generated (JMI-0001)" />
              <span className="ap-hint">Assigned automatically when the record is saved.</span>
            </div>
            <div className="ap-field">
              <label className="ap-label">Designation</label>
              <input className="ap-input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Class Teacher, Bursar, Security" />
            </div>
            <div className="ap-field">
              <label className="ap-label">Department</label>
              <select className="ap-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option value="Academic">Academic</option>
                <option value="Non-Academic">Non-Academic</option>
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Class (if any)</label>
              <select className="ap-input" value={form.class_assigned} onChange={(e) => setForm({ ...form, class_assigned: e.target.value })}>
                <option value="">No specific class</option>
                {CLASS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Email *</label>
              <input className="ap-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="staff@jmisschool.edu.ng" disabled={!!editing} />
              {editing && <span className="ap-hint">Login email is fixed here — the staff member can replace it themselves on their portal Profile page. Staff can also always sign in with their full name.</span>}
            </div>
            <div className="ap-field">
              <label className="ap-label">Phone Number</label>
              <input className="ap-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="080..." />
            </div>
            <div className="ap-field" style={{ gridColumn: "1 / -1" }}>
              <label className="ap-label">Address</label>
              <input className="ap-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Home address" />
            </div>
            <div className="ap-field" style={{ gridColumn: "1 / -1" }}>
              <label className="ap-label">Subjects</label>
              <div style={{ maxHeight: 140, overflowY: "auto", border: "1px solid var(--card-border, #e5e7eb)", borderRadius: 10, padding: "8px 12px", display: "flex", flexWrap: "wrap", gap: "4px 18px" }}>
                {ALL_SUBJECTS.map((subj) => (
                  <label key={subj} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.85rem", cursor: "pointer" }}>
                    <input type="checkbox" checked={form.subjects.includes(subj)} onChange={() => toggleSubject(subj)} />
                    {subj}
                  </label>
                ))}
              </div>
            </div>
            <div className="ap-field" style={{ gridColumn: "1 / -1" }}>
              <label className="ap-label">Profile Picture</label>
              <div
                onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setDragOver(true); }}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (!dragOver) setDragOver(true); }}
                onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragOver(false); }}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setDragOver(false); applyPicFile(e.dataTransfer?.files?.[0]); }}
                style={{ display: "flex", alignItems: "center", gap: 14, padding: 12, borderRadius: 10, border: `1.5px dashed ${dragOver ? "#1e5128" : "#cbd5e1"}`, background: dragOver ? "rgba(30,81,40,.06)" : "transparent", transition: "border-color .15s ease, background .15s ease" }}
              >
                <span style={{ position: "relative", width: 56, height: 56, borderRadius: "50%", overflow: "hidden", background: "#f1f5f9", display: "inline-flex", flex: "0 0 auto" }}>
                  <img src={picFile ? URL.createObjectURL(picFile) : picUrl(form.profile_pic)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <RiCameraLine style={{ position: "absolute", right: 4, bottom: 4, background: "rgba(30,81,40,.85)", color: "#fff", borderRadius: "50%", padding: 3, width: 18, height: 18 }} />
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <input type="file" accept="image/*" onChange={(e) => applyPicFile(e.target.files?.[0] || null)} style={{ fontSize: "0.85rem" }} />
                  <span className="ap-hint" style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <RiUploadLine /> or drag &amp; drop an image here
                  </span>
                </div>
              </div>
            </div>
          </div>
          {!editing && (
            <p className="ap-hint" style={{ marginTop: 12 }}>
              A portal login will be created with a system-generated default password shown once after saving.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer className="ap-modal-foot">
          <button className="ap-btn ghost" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
          <button className="ap-btn primary" onClick={handleSave} disabled={saving}>
            {saving ? <><RiLoader4Line className="spin" /> Saving...</> : editing ? "Save Changes" : "Create Account"}
          </button>
        </Modal.Footer>
      </Modal>

      {/* One-time password modal */}
      <Modal show={pwModal.show} onHide={() => setPwModal({ show: false, password: "", title: "" })} centered contentClassName="ap-modal-content">
        <Modal.Header className="ap-modal-head" closeButton closeVariant="white">
          <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>{pwModal.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="ap-modal-body">
          <p style={{ margin: "0 0 10px" }}>Share this temporary password with the staff member. It is shown <b>only once</b> — use Reset Password to issue a new one later.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <code style={{ fontSize: "1.15rem", fontWeight: 800, background: "#f1f5f9", padding: "10px 16px", borderRadius: 10, letterSpacing: 1 }}>{pwModal.password}</code>
            <button className="ap-btn ghost" onClick={copyPassword}><RiFileCopyLine /> Copy</button>
          </div>
        </Modal.Body>
        <Modal.Footer className="ap-modal-foot">
          <button className="ap-btn primary" onClick={() => setPwModal({ show: false, password: "", title: "" })}>Done</button>
        </Modal.Footer>
      </Modal>

      {/* Assignments modal */}
      <Modal show={assignModal.show} onHide={() => setAssignModal({ show: false, staffRow: null })} centered contentClassName="ap-modal-content">
        <Modal.Header className="ap-modal-head blue" closeButton closeVariant="white">
          <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>
            Assignments — {assignModal.staffRow?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ap-modal-body">
          {assignmentsFor(assignModal.staffRow?.id).length === 0 ? (
            <div className="ap-empty" style={{ padding: "18px 0" }}><RiInboxLine /> No class/subject assignments yet.</div>
          ) : (
            <div className="ap-tablewrap" style={{ marginBottom: 16 }}>
              <table className="ap-table">
                <thead>
                  <tr><th>Class</th><th>Subject</th><th>Type</th><th>Session</th><th></th></tr>
                </thead>
                <tbody>
                  {assignmentsFor(assignModal.staffRow?.id).map((a) => (
                    <tr key={a.id}>
                      <td><b>{a.class}</b></td>
                      <td>{a.subject || "All subjects"}</td>
                      <td>
                        <span className={`ap-badge ${a.assignment_type === "class_teacher" ? "info" : "neutral"}`}>
                          {a.assignment_type === "class_teacher" ? "Class Teacher" : "Subject Teacher"}
                        </span>
                      </td>
                      <td>{a.academic_session || "—"}</td>
                      <td style={{ textAlign: "right" }}>
                        <button className="ap-btn sm ghost" title="Remove this assignment" style={{ color: "#a13834" }} onClick={() => removeAssignment(a)}>
                          <RiDeleteBinLine /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="ap-divider" />
          <div className="ap-form-grid three" style={{ alignItems: "end" }}>
            <div className="ap-field">
              <label className="ap-label">Class</label>
              <select className="ap-input" value={newAssign.class} onChange={(e) => setNewAssign({ ...newAssign, class: e.target.value })}>
                <option value="">Select class...</option>
                {CLASS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Subject (subject teachers)</label>
              <select className="ap-input" value={newAssign.subject} disabled={newAssign.type === "class_teacher"} onChange={(e) => setNewAssign({ ...newAssign, subject: e.target.value })}>
                <option value="">{newAssign.type === "class_teacher" ? "Whole class" : "Select subject..."}</option>
                {ALL_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Type</label>
              <select className="ap-input" value={newAssign.type} onChange={(e) => setNewAssign({ ...newAssign, type: e.target.value })}>
                <option value="class_teacher">Class Teacher</option>
                <option value="subject_teacher">Subject Teacher</option>
              </select>
            </div>
          </div>
          <p className="ap-hint" style={{ marginTop: 8 }}>
            Session: <b>{session || "current"}</b> · Class teachers get the full class in the staff portal; subject teachers only their subject.
          </p>
          <button className="ap-btn primary" onClick={addAssignment} style={{ marginTop: 4 }}><RiAddLine /> Add Assignment</button>
        </Modal.Body>
        <Modal.Footer className="ap-modal-foot">
          <button className="ap-btn ghost" onClick={() => setAssignModal({ show: false, staffRow: null })}><RiCloseLine /> Close</button>
        </Modal.Footer>
      </Modal>

      {/* Custom confirmation modal — gates save/create/delete/reset/block-type actions */}
      <Modal show={!!confirm} onHide={closeConfirm} centered contentClassName="ap-modal-content">
        {confirm && (
          <>
            <Modal.Header
              className={"ap-modal-head" + (confirm.tone === "red" ? " red" : confirm.tone === "amber" ? " amber" : confirm.tone === "blue" ? " blue" : "")}
              closeButton
              closeVariant="white"
            >
              <Modal.Title style={{ fontSize: "1.05rem", fontWeight: 800 }}>
                <RiErrorWarningLine /> {confirm.title}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="ap-modal-body">{confirm.message}</Modal.Body>
            <Modal.Footer className="ap-modal-foot">
              <button className="ap-btn ghost" onClick={closeConfirm}><RiCloseLine /> Cancel</button>
              <button className={`ap-btn ${confirm.tone}`} onClick={runConfirm}>{confirm.confirmText}</button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
}
