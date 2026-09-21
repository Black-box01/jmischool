"use client";

import React, { useState, useEffect } from "react";
import SideNav from "../src/components/SideNav";
import BottomNav from "../src/components/BottomNav";
import { supabase } from "../src/supabaseClient";
import UnauthorizedModal from "../src/components/UnauthorizedModal";
import { DEV_EMAILS } from "../src/utils/authUtils";
import 'bootstrap/dist/css/bootstrap.min.css';

const SIDEBAR_WIDTH_EXPANDED = 252; // keep in sync with SideNav.jsx
const SIDEBAR_WIDTH_COLLAPSED = 76; // keep in sync with SideNav.jsx

interface UserAuth {
  email: string;
}

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userAuth, setUserAuth] = useState<UserAuth[]>([]);
  const [teacherAuth, setTeacherAuth] = useState<UserAuth[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isTeacher, setIsTeacher] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Reactive mobile detection — follows window resizes so the sidebar and the
  // content offset always match (a one-off innerWidth check could leave page
  // content sitting under the fixed sidebar after a resize).
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    // Safari < 14 fallback
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  useEffect(() => {
    const checkAuthorization = async () => {
      try {
        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        
        if (!currentUser) {
          setIsAuthorized(false);
          setLoading(false);
          return;
        }
        
        setUser(currentUser);
        
        // Fetch user authorization data
        const { data: userData, error: userError } = await supabase
          .from('jmis_userauth')
          .select('email');
        
        if (userError) throw userError;
        setUserAuth(userData || []);
        
        // Fetch teacher authorization data
        const { data: teacherData, error: teacherError } = await supabase
          .from('jmis_teacherauth')
          .select('email');
        
        if (teacherError) throw teacherError;
        setTeacherAuth(teacherData || []);
        
        // Check if user is authorized (either admin or teacher)
        const isTeacher = teacherData && teacherData.some((auth: UserAuth) => auth.email === currentUser?.user_metadata?.email);
        const isAdmin = userData && userData.some((auth: UserAuth) => auth.email === currentUser?.user_metadata?.email);
        
        // Store user roles in state
        setIsTeacher(isTeacher);
        setIsAdmin(isAdmin);
        
        // User is authorized if they are an admin, a teacher or a developer
        const isDev = DEV_EMAILS.includes((currentUser?.user_metadata?.email || "").toLowerCase());
        setIsAuthorized(isTeacher || isAdmin || isDev);
      } catch (error) {
        console.error('Error checking authorization:', error);
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuthorization();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2rem',
        flexDirection: 'column'
      }}>
        <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', marginBottom: '1rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <div>Verifying credentials...</div>
      </div>
    );
  }

  // If user is not authorized (not a teacher and not in userauth), show the unauthorized modal
  if (!isAuthorized) {
    return <UnauthorizedModal />;
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {!isMobile && (
        <aside
          style={{
            width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED,
            // never shrink: guarantees the main content starts beside the
            // fixed sidebar instead of sliding underneath it
            flex: "0 0 auto",
            transition: "width 0.2s",
          }}
        >
          <SideNav collapsed={collapsed} setCollapsed={setCollapsed} />
        </aside>
      )}
      <main
        style={{
          flex: 1,
          // allow shrinking below intrinsic content width so wide children
          // (tables) scroll inside their own containers, never under the nav
          minWidth: 0,
          padding: 24,
          transition: "margin-left 0.2s",
          minHeight: "100vh",
          marginBottom: isMobile ? 70 : 0, // space for bottom nav
        }}
      >
        {children}
      </main>
      {isMobile && <BottomNav isTeacher={isTeacher} isAdmin={isAdmin} />}
    </div>
  );
};

export default AdminLayout;