import React from "react";
import { useRouter } from "next/router";
import { usePathname } from "next/navigation";
import { supabase } from "../supabaseClient";
import { FaHome, FaMoneyBill, FaUserGraduate, FaCalendarAlt, FaFileAlt, FaChalkboardTeacher, FaCreditCard, FaBook, FaUsers, FaChartBar, FaCog, FaSignOutAlt, FaClipboardList, FaUserShield, FaEnvelopeOpenText, FaClipboardCheck } from "react-icons/fa";

const getNavItems = (isTeacher, isAdmin, isSecretary) => {
  // Secretary: read-only view + attendance only — never the admin toolset
  if (isSecretary && !isAdmin) {
    return [
      { path: "/secretary", icon: <FaUserShield />, label: "My View" },
      { path: "/attendance", icon: <FaClipboardCheck />, label: "Attendance" },
    ];
  }
  return [
    { path: "/home", icon: <FaHome />, label: "Home" },
    // Show these items only if the user is NOT a teacher
    ...(!isTeacher ? [
      { path: "/payments", icon: <FaMoneyBill />, label: "New Payment" },
      { path: "/student", icon: <FaUserGraduate />, label: "New Student" },
      { path: "/termly_fees", icon: <FaCalendarAlt />, label: "Set Termly Fees" },
      { path: "/receipt", icon: <FaFileAlt />, label: "Upload/View Receipts" }
    ] : []),
    { path: "/class_payment", icon: <FaChalkboardTeacher />, label: "Classes School Fees Record" },
    { path: "/other_payment", icon: <FaCreditCard />, label: "Other Payments Record" },
    // Show these items only if the user is NOT a teacher
    ...(!isTeacher ? [
      { path: "/full_payment", icon: <FaBook />, label: "Full Payment Record" },
      { path: "/full_student", icon: <FaUsers />, label: "Full Student Record" },
      { path: "/staff_accounts", icon: <FaUserShield />, label: "Staff Accounts" },
      { path: "/enquiries", icon: <FaEnvelopeOpenText />, label: "Enquiries" },
      { path: "/setting", icon: <FaCog />, label: "Settings" }
    ] : []),
    { path: "/CBTQuestions", icon: <FaClipboardList />, label: "CBT Questions" },
    { path: "/result", icon: <FaChartBar />, label: "Results" },
    { path: "/midterm_result", icon: <FaChartBar />, label: "Midterm Results" },
  ];
};

const BottomNav = ({ isTeacher, isAdmin, isSecretary }) => {
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }
  
  const pathname = usePathname();

  const signOutUser = async () => {
    await supabase.auth.signOut();
    if (isRouterAvailable) {
      router.push("/login");
    } else {
      // Fallback to window.location for cases where router is not available
      window.location.href = "/login";
    }
  };

  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        width: "100%",
        background: "#222",
        borderTop: "1px solid #444",
        display: "flex",
        overflowX: "auto",
        zIndex: 2000,
        height: 75,
      }}
    >
      {getNavItems(isTeacher, isAdmin, isSecretary).map((item) => (
        <button
          key={item.path}
          onClick={() => {
            if (isRouterAvailable) {
              router.push(item.path);
            } else {
              // Fallback to window.location for cases where router is not available
              window.location.href = item.path;
            }
          }}
          style={{
            flex: "1 0 80px",
            background: "none",
            border: "none",
            color: pathname === item.path ? "#007bff" : "#fff",
            fontSize: 24,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 0,
            cursor: "pointer",
            minWidth: 80,
          }}
        >
          {item.icon}
          <span style={{ fontSize: 12 }}>{item.label}</span>
        </button>
      ))}
      <button
        onClick={signOutUser}
        style={{
          flex: "1 0 80px",
          background: "none",
          border: "none",
          color: "#ff4d4f",
          fontSize: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          cursor: "pointer",
          minWidth: 80,
        }}
      >
        <FaSignOutAlt />
        <span style={{ fontSize: 12 }}>Sign Out</span>
      </button>
    </nav>
  );
};

export default BottomNav;