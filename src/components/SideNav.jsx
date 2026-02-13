import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { supabase } from "../supabaseClient";
// Using public logo directly, no import needed
import Button from "react-bootstrap/Button";
import { FaBars } from "react-icons/fa";

const SIDEBAR_WIDTH_EXPANDED = 240;
const SIDEBAR_WIDTH_COLLAPSED = 70;

const SideNav = ({ collapsed, setCollapsed }) => {
  const [userauth, setUserAuth] = useState([]);
  const [teacherAuth, setTeacherAuth] = useState([]);
  const [user, setUser] = useState();
  const [loading, setLoading] = useState(true); // Add loading state
  
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }

  const signOutUser = async () => {
    await supabase.auth.signOut();
    if (isRouterAvailable) {
      router.push("/login");
    } else {
      // Fallback to window.location for cases where router is not available
      window.location.href = "/login";
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        
        if (!currentUser) {
          setLoading(false);
          return;
        }
        
        setUser(currentUser);
        
        // Fetch all required data in parallel
        const [userData, teacherData] = await Promise.all([
          supabase.from('jmis_userauth').select('email'),
          supabase.from('jmis_teacherauth').select('email')
        ]);
        
        // Handle user auth data
        if (userData.error) throw userData.error;
        setUserAuth(userData.data || []);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        // Only set loading to false after all verification is complete
        setLoading(false);
      }
    };
    
    initializeData();
  }, []);

  // Check if the current user is a teacher
  const isTeacher = user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email);
  
  // Helper for active link styling
  const isActive = (path) => {
    if (!isRouterAvailable) return false;
    return router.pathname === path;
  };

  // Show loading indicator while verifying credentials
  if (loading) {
    return (
      <div
        style={{
          width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED,
          minHeight: "100vh",
          background: "#222",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          position: "fixed",
          left: 0,
          top: 0,
          zIndex: 1000,
          transition: "width 0.2s"
        }}
      >
        <div className="spinner-border" role="status" style={{ width: '2rem', height: '2rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <div style={{ marginTop: '10px', fontSize: '0.9rem' }}>Verifying...</div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED,
        minHeight: "100vh",
        background: "#222",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        padding: 0,
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 1000,
        transition: "width 0.2s"
      }}
    >
      {/* Top section with logo and toggle button */}
      <div
        style={{
          padding: "18px 0 18px 0",
          textAlign: "center",
          borderBottom: "1px solid #444",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          height: 70,
        }}
      >
        <img
          src="/logo.jpg"
          alt="School Logo"
          style={{
            width: 40,
            height: 40,
            cursor: "pointer",
            marginLeft: collapsed ? 0 : 16,
            marginRight: collapsed ? 0 : 8,
            transition: "width 0.2s, height 0.2s",
            objectFit: "contain",
            display: "block",
            borderRadius: '100px'
          }}
          onClick={() => {
            if (isRouterAvailable) {
              router.push("/home");
            } else {
              // Fallback to window.location for cases where router is not available
              window.location.href = "/home";
            }
          }}
          onError={(e) => {
            console.error('Logo failed to load:', e);
            console.log('Logo source:', '/logo.jpg');
          }}
          onLoad={() => {
            console.log('Logo loaded successfully');
          }}
        />
        <button
          onClick={() => setCollapsed((prev) => !prev)}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            fontSize: 22,
            marginRight: collapsed ? 0 : 16,
            cursor: "pointer"
          }}
          aria-label="Toggle sidebar"
        >
          <FaBars />
        </button>
      </div>
      {/* Scrollable nav section */}
      <nav
        style={{
          flex: 1,
          overflowY: "auto",
          padding: collapsed ? "12px 0" : "24px 0",
          minHeight: 0, // Ensures flexbox allows scrolling
          maxHeight: "calc(100vh - 140px)", // Adjust based on header/footer height
        }}
      >
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          <li>
            <Link
              href="/home"
              className={isActive("/home") ? "sidenav-link active" : "sidenav-link"}
              style={linkStyle(isActive("/home"), collapsed)}
              title="Dashboard"
            >
              {collapsed ? <span>🏠</span> : "Dashboard"}
            </Link>
          </li>
          
          {/* Show these items only if the user is NOT a teacher */}
          {!isTeacher && (
            <>
              <li>
                <Link
                  href="/payments"
                  className={isActive("/payments") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/payments"), collapsed)}
                  title="New Payment"
                >
                  {collapsed ? <span>💵</span> : "New Payment"}
                </Link>
              </li>
              <li>
                <Link
                  href="/student"
                  className={isActive("/student") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/student"), collapsed)}
                  title="New Student"
                >
                  {collapsed ? <span>👨‍🎓</span> : "New Student"}
                </Link>
              </li>
              <li>
                <Link
                  href="/termly_fees"
                  className={isActive("/termly_fees") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/termly_fees"), collapsed)}
                  title="Set Termly Fees"
                >
                  {collapsed ? <span>📅</span> : "Set Termly Fees"}
                </Link>
              </li>
              <li>
                <Link
                  href="/receipt"
                  className={isActive("/receipt") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/receipt"), collapsed)}
                  title="Upload/View Receipts"
                >
                  {collapsed ? <span>🧾</span> : "Upload/View Receipts"}
                </Link>
              </li>
            </>
          )}
          
          {/* Records section - show Classes School Fees Record and Other Payments Record for everyone, including teachers */}
          <li>
            <div
              style={{
                color: "#bbb",
                fontSize: 13,
                margin: collapsed ? "16px 0 4px 0" : "16px 0 4px 24px",
                paddingLeft: collapsed ? 0 : 8,
                transition: "padding 0.2s"
              }}
            >
              {collapsed ? <></> : "Records"}
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              <li>
                <Link
                  href="/class_payment"
                  className={isActive("/class_payment") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/class_payment"), collapsed)}
                  title="Classes School Fees Record"
                >
                  {collapsed ? <span>🏫</span> : "Classes School Fees Record"}
                </Link>
              </li>
              <li>
                <Link
                  href="/other_payment"
                  className={isActive("/other_payment") ? "sidenav-link active" : "sidenav-link"}
                  style={linkStyle(isActive("/other_payment"), collapsed)}
                  title="Other Payments Record"
                >
                  {collapsed ? <span>💳</span> : "Other Payments Record"}
                </Link>
              </li>
              
              {/* Show these items only if the user is NOT a teacher */}
              {!isTeacher && (
                <>
                  <li>
                    <Link
                      href="/full_payment"
                      className={isActive("/full_payment") ? "sidenav-link active" : "sidenav-link"}
                      style={linkStyle(isActive("/full_payment"), collapsed)}
                      title="Full Payment Record"
                    >
                      {collapsed ? <span>📒</span> : "Full Payment Record"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/full_student"
                      className={isActive("/full_student") ? "sidenav-link active" : "sidenav-link"}
                      style={linkStyle(isActive("/full_student"), collapsed)}
                      title="Full Student Record"
                    >
                      {collapsed ? <span>🗂️</span> : "Full Student Record"}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </li>
          
          {/* Show Settings only if the user is NOT a teacher */}
          {!isTeacher && (
            <li>
              <Link
                href="/setting"
                className={isActive("/setting") ? "sidenav-link active" : "sidenav-link"}
                style={linkStyle(isActive("/setting"), collapsed)}
                title="Settings"
              >
                {collapsed ? <span>⚙️</span> : "Settings"}
              </Link>
            </li>
          )}
          
          <li>
            <Link
              href="/CBTQuestions"
              className={isActive("/CBTQuestions") ? "sidenav-link active" : "sidenav-link"}
              style={linkStyle(isActive("/CBTQuestions"), collapsed)}
              title="CBT Question"
            >
              {collapsed ? <span>🖥️</span> : "CBT Questions"}
            </Link>
          </li>
          <li>
            <Link
              href="/result"
              className={isActive("/result") ? "sidenav-link active" : "sidenav-link"}
              style={linkStyle(isActive("/result"), collapsed)}
              title="Results"
            >
              {collapsed ? <span>📊</span> : "Results"}
            </Link>
          </li>
          {/* <li>
            <Link
              href="/midterm_result"
              className={isActive("/midterm_result") ? "sidenav-link active" : "sidenav-link"}
              style={linkStyle(isActive("/midterm_result"), collapsed)}
              title="Midterm Results"
            >
              {collapsed ? <span>📈</span> : "Midterm Results"}
            </Link>
          </li> */}
        </ul>
      </nav>
      <div style={{ padding: collapsed ? "12px" : "24px", borderTop: "1px solid #444" }}>
        <Button variant="danger" onClick={signOutUser} style={{ width: "100%" }}>
          {collapsed ? <span>🚪</span> : "Sign Out"}
        </Button>
      </div>
    </div>
  );
};

// Helper for link style
function linkStyle(active, collapsed) {
  return {
    display: "block",
    padding: collapsed ? "12px 0 12px 0" : "12px 24px",
    color: active ? "#fff" : "#bbb",
    background: active ? "#007bff" : "transparent",
    textDecoration: "none",
    borderRadius: 4,
    fontWeight: active ? 600 : 400,
    marginBottom: 2,
    textAlign: collapsed ? "center" : "left",
    fontSize: 16,
    transition: "background 0.2s, padding 0.2s, font-size 0.2s"
  };
}

export default SideNav;