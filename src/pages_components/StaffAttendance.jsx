"use client";

import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  RiCalendarLine,
  RiCalendar2Line,
  RiRefreshLine,
  RiBarChart2Line,
  RiTimeLine,
  RiUserLine,
  RiInboxLine,
  RiErrorWarningLine,
} from 'react-icons/ri';
import '../styles/AdminPages.css';
import { fetchAuthRoles, isAdmin, isDev } from "../utils/authUtils";
import { endOfMonth } from "../utils/dateUtils";

const PAGE_SIZE = 50;

// current month as YYYY-MM for the month filter
const currentMonth = () => new Date().toISOString().slice(0, 7);

const StaffAttendance = () => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState({ adminEmails: [], teacherEmails: [], devEmails: [] });
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(0);
  const [month, setMonth] = useState(currentMonth());
  const [day, setDay] = useState("");

  const email = user?.user_metadata?.email;
  // admin/dev only (teachers must not access staff attendance management)
  const allowed = isAdmin(email, roles.adminEmails) || isDev(email, roles.devEmails);

  useEffect(() => {
    const init = async () => {
      const { data: { user: cu } } = await supabase.auth.getUser();
      setUser(cu);
      const r = await fetchAuthRoles(supabase);
      setRoles(r);
      setReady(true);
    };
    init();
  }, []);

  const load = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    try {
      let q = supabase
        .from("jmis_staff_attendance")
        .select("*")
        .order("date", { ascending: false })
        .order("check_in_time", { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (day) {
        q = q.eq("date", day);
      } else if (month) {
        // real last day of month — "-31" breaks short months (date out of range)
        q = q.gte("date", `${month}-01`).lte("date", endOfMonth(month));
      }
      const { data, error } = await q;
      if (error) throw error;
      setRecords(data || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load staff attendance: " + e.message);
    } finally {
      setLoading(false);
    }
  }, [allowed, page, month, day]);

  useEffect(() => { load(); }, [load]);

  // month summary: distinct days present per staff member
  const monthSummary = React.useMemo(() => {
    const map = {};
    records.forEach((r) => {
      if (!map[r.staff_name]) map[r.staff_name] = { role: r.role, days: new Set() };
      map[r.staff_name].days.add(r.date);
    });
    return Object.entries(map).map(([name, v]) => ({
      name,
      role: v.role,
      daysPresent: v.days.size,
    }));
  }, [records]);

  if (!ready) {
    return (
      <>
        <ToastContainer />
        <div className="ap-loading">
          <div className="ap-spinner" />
          <div>Loading staff attendance...</div>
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
          <h2>Access denied</h2>
          <p>Only administrators can view staff attendance records.</p>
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
              <span className="ap-title-ic blue"><RiCalendar2Line /></span>
              Staff Attendance Records
            </h1>
            <p className="ap-sub">Check-in / check-out history and days present per staff member.</p>
          </div>
          <div className="ap-pills">
            <span className="ap-pill"><RiInboxLine /> {records.length} record(s)</span>
            <span className="ap-pill blue"><RiUserLine /> {monthSummary.length} staff on this page</span>
          </div>
        </div>

        <div className="ap-toolbar">
          <div className="ap-field">
            <span className="ap-label"><RiCalendarLine /> Specific Day</span>
            <input type="date" className="ap-input" value={day}
              onChange={(e) => { setDay(e.target.value); setPage(0); }} />
          </div>
          <div className="ap-field">
            <span className="ap-label"><RiCalendar2Line /> Month</span>
            <input type="month" className="ap-input" value={month} disabled={!!day}
              onChange={(e) => { setMonth(e.target.value); setPage(0); }} />
          </div>
          <button className="ap-btn ghost" onClick={() => { setDay(""); setMonth(currentMonth()); setPage(0); }}>
            <RiRefreshLine /> Reset
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start', marginBottom: 16 }}>
          <div className="ap-card" style={{ marginBottom: 0 }}>
            <div className="ap-card-head">
              <span className="ic"><RiBarChart2Line /></span>
              Days Present (this page)
            </div>
            <div className="ap-tablewrap">
              <table className="ap-table">
                <thead><tr><th>Staff</th><th>Role</th><th>Days</th></tr></thead>
                <tbody>
                  {monthSummary.map((s) => (
                    <tr key={s.name}><td>{s.name}</td><td>{s.role || "—"}</td><td><span className="ap-badge ok">{s.daysPresent}</span></td></tr>
                  ))}
                  {monthSummary.length === 0 && (
                    <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-secondary, #6b7280)', padding: '22px 12px' }}>No records for this period.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="ap-card" style={{ marginBottom: 0 }}>
            <div className="ap-card-head">
              <span className="ic blue"><RiTimeLine /></span>
              Check-in History
            </div>
            <div className="ap-tablewrap">
              <table className="ap-table">
                <thead><tr><th>Date</th><th>Name</th><th>Check-in</th><th>Check-out</th></tr></thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td className="ap-num">{r.date}</td>
                      <td>{r.staff_name}</td>
                      <td className="ap-num">{r.check_in_time ? new Date(r.check_in_time).toLocaleTimeString() : "—"}</td>
                      <td className="ap-num">
                        {r.check_out_time
                          ? new Date(r.check_out_time).toLocaleTimeString()
                          : <span className="ap-badge ok">Still in</span>}
                      </td>
                    </tr>
                  ))}
                  {records.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary, #6b7280)', padding: '22px 12px' }}>No records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="ap-btn ghost sm" disabled={page === 0 || loading} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span className="ap-sub">{loading ? "Loading..." : `Page ${page + 1}`}</span>
          <button className="ap-btn ghost sm" disabled={records.length < PAGE_SIZE || loading} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>
    </>
  );
};

export default StaffAttendance;
