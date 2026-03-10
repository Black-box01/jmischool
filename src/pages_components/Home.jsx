import React, { useEffect, useState } from "react";
import { FaUserGraduate, FaChalkboardTeacher, FaReceipt, FaBookDead, FaFileExcel } from "react-icons/fa";
import CardComponent from "../components/Card";
import { Col, Row, Modal, Form, Button } from "react-bootstrap";
import { useRouter } from "next/router";
import { supabase } from "../supabaseClient";
import GraphComponent from '../components/GraphComponent';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/Home.css';
import * as XLSX from 'xlsx';

const cardStyles = {
  boxShadow: "0 6px 24px rgba(44,62,80,0.13)",
  borderRadius: "18px",
  width: "15rem",
  background: "linear-gradient(135deg, #f8fafc 0%, #e3e9f7 100%)",
  padding: "22px 18px",
  display: "flex",
  alignItems: "center",
  gap: "18px",
  margin: "0 auto",
  transition: "box-shadow 0.2s, transform 0.2s",
  border: "1px solid #f0f2f5",
  minHeight: 120,
};

const iconBox = (bg, icon) => (
  <div
    style={{
      background: bg,
      borderRadius: "50%",
      padding: 14,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 56,
      minHeight: 56,
      boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
    }}
  >
    {icon}
  </div>
);

const StudentPaymentDashboard = ({ payment, totalStudents, staff, isTeacher }) => {
  return (
    <div style={{ margin: "0 auto", maxWidth: 1200, padding: "40px 0 0 0" }}>
      <Row
        className="justify-content-center mb-5"
        style={{
          gap: "28px 0",
          rowGap: 32,
        }}
      >
        <Col xs={12} sm={6} md={3} className="d-flex justify-content-center">
          <div style={cardStyles} className="dashboard-card hoverable">
            {iconBox("linear-gradient(135deg, #e3e9f7 0%, #cfd9f6 100%)", <FaUserGraduate size={32} color="#4e73df" />)}
            <div>
              <div style={{ fontWeight: 700, color: "#4e73df", fontSize: 15, marginBottom: 2 }}>Students</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>{totalStudents}</div>
              <div style={{ color: "#888", fontSize: 13 }}>Total Students</div>
            </div>
          </div>
        </Col>
        <Col xs={12} sm={6} md={3} className="d-flex justify-content-center">
          <div style={cardStyles} className="dashboard-card hoverable">
            {iconBox("linear-gradient(135deg, #eafaf1 0%, #d2f4e6 100%)", <FaChalkboardTeacher size={32} color="#1cc88a" />)}
            <div>
              <div style={{ fontWeight: 700, color: "#1cc88a", fontSize: 15, marginBottom: 2 }}>Staff</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>{staff.length - 2}</div>
              <div style={{ color: "#888", fontSize: 13 }}>Staff Accounts</div>
            </div>
          </div>
        </Col>
        {!isTeacher && (
          <>
            <Col xs={12} sm={6} md={3} className="d-flex justify-content-center">
              <div style={cardStyles} className="dashboard-card hoverable">
                {iconBox("linear-gradient(135deg, #f6eafc 0%, #e9d2f4 100%)", <FaReceipt size={32} color="#a14ee7" />)}
                <div>
                  <div style={{ fontWeight: 700, color: "#a14ee7", fontSize: 15, marginBottom: 2 }}>Payments</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>{payment.length}</div>
                  <div style={{ color: "#888", fontSize: 13 }}>Successful</div>
                </div>
              </div>
            </Col>
            <Col xs={12} sm={6} md={3} className="d-flex justify-content-center">
              <div style={cardStyles} className="dashboard-card hoverable">
                {iconBox("linear-gradient(135deg, #fbeaea 0%, #f6d2d2 100%)", <FaBookDead size={32} color="#e74a3b" />)}
                <div>
                  <div style={{ fontWeight: 700, color: "#e74a3b", fontSize: 15, marginBottom: 2 }}>Debtors</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>Loading...</div>
                  <div style={{ color: "#888", fontSize: 13 }}>Outstanding</div>
                </div>
              </div>
            </Col>
          </>
        )}
      </Row>
    </div>
  );
};

export const Home = () => {
  const [user, setUser] = useState();
  const [teacherAuth, setTeacherAuth] = useState([]);
  const [userAuth, setUserAuthState] = useState([]);
  const [loading, setLoading] = useState(true);
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }
  const [pay, setPay] = useState('');
  const [succ, setSucc] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);

  const handleInputChange = (e) => {
    setPay(e.target.value);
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
        const [teacherData, userData] = await Promise.all([
          supabase.from('jmis_teacherauth').select('*'),
          supabase.from('jmis_userauth').select('*')
        ]);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
        
        // Handle user auth data
        if (userData.error) throw userData.error;
        setUserAuthState(userData.data || []);
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        // Only set loading to false after all verification is complete
        setLoading(false);
      }
    };
    
    initializeData();
  }, []);

  const [paymentList, setPaymentList] = useState([]);
  
  useEffect(() => {
    getProducts();
  }, []);

  async function getProducts() {
    try {
      const { data, error } = await supabase
        .from('jmis_paymentsinfo')
        .select("*");
      if (error) throw error;
      if (data != null) {
        setSucc(data);
        setPaymentList([...data].reverse());
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => {
    const getTotalStudents = async () => {
      try {
        const { data, error } = await supabase
          .from('jmis_student')
          .select('*');
        if (error) throw error;
        setTotalStudents(data.length);
      } catch (error) {
        toast.error("Failed to fetch data. Please check your internet connection.");
      }
    };
    getTotalStudents();
  }, []);



  // Check if the current user is a teacher
  const isTeacher = user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email);
  // Check if the current user is an admin
  const isAdmin = user && userAuth && userAuth.some && userAuth.some(auth => auth.email === user?.user_metadata?.email);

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

  if (!user) {
    return null;
  }

  return (
    <div>
      {isTeacher ? (
        <div>
          <ToastContainer />
          <div
            className="d-flex align-items-center justify-content-between my-4 px-4 px-md-5"
            style={{
              background: "linear-gradient(90deg, #f8fafc 60%, #e3e9f7 100%)",
              borderRadius: "18px",
              boxShadow: "0 4px 16px rgba(44,62,80,0.08)",
              padding: "24px 32px",
              margin: "32px 0 40px 0",
              minHeight: 80,
            }}
          >
            <div>
              <h3 style={{
                fontWeight: 900,
                color: "#4e73df",
                margin: 0,
                fontSize: 28,
                letterSpacing: 1,
              }}>
                Hello <span role="img" aria-label="wave">👋🏼</span>
              </h3>
              <div style={{
                color: "#888",
                fontWeight: 500,
                fontSize: 16,
                marginTop: 4,
                letterSpacing: 0.5,
              }}>
                Welcome back to your dashboard!
              </div>
            </div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#fff",
              borderRadius: 12,
              boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
              padding: "12px 24px",
              minWidth: 180,
              justifyContent: "center"
            }}>
              <span style={{
                fontWeight: 700,
                color: "#1cc88a",
                fontSize: 18,
                textShadow: "0 1px 0 #e3e9f7"
              }}>
                {user.identities && user.identities[0]?.identity_data?.full_name
                  ? user.identities[0].identity_data.full_name
                  : user.email}
              </span>
              <span style={{ fontSize: 22 }} role="img" aria-label="you">🫵🏼</span>
            </div>
          </div>
          <StudentPaymentDashboard payment={succ} totalStudents={totalStudents} staff={teacherAuth} isTeacher={!isAdmin} />

          {isAdmin && (
            <>
              <GraphComponent paymentData={paymentList} />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  marginBottom: 40,
                  marginTop: 24,
                  width: "100%",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "90%",
                    maxWidth: 900,
                    marginBottom: 18,
                  }}
                >
                  <h2
                    className="fw-bold"
                    style={{
                      color: "#4e73df",
                      fontWeight: 900,
                      fontSize: 30,
                      letterSpacing: 1,
                      margin: 0,
                    }}
                  >
                    Recent Payments
                  </h2>
                  <input
                    value={pay}
                    onChange={handleInputChange}
                    placeholder="🔍 Search Name of Student..."
                    style={{
                      padding: "12px 18px",
                      borderRadius: 12,
                      border: "1.5px solid #e3e9f7",
                      width: 320,
                      maxWidth: "60vw",
                      fontSize: 16,
                      background: "#f8fafc",
                      color: "#222",
                      boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
                      outline: "none",
                      transition: "border 0.2s, box-shadow 0.2s",
                    }}
                    className="home-input"
                    onFocus={e => (e.target.style.border = "1.5px solid #4e73df")}
                    onBlur={e => (e.target.style.border = "1.5px solid #e3e9f7")}
                  />
                </div>
              </div>
              <Row xs={1} sm={2} lg={3} className='g-3 ms-5 mb-5' >
                {paymentList
                  .filter(payment =>
                    payment.name && payment.name.toLowerCase().includes(pay.toLowerCase())
                  )
                  .map((payment) => (
                    <Col key={payment.id}>
                      <CardComponent payments={payment} />
                    </Col>
                  ))}
              </Row>
            </>
          )}
        </div>
      ) : isAdmin ? (
        <div>
          <ToastContainer />
          <div
            className="d-flex align-items-center justify-content-between my-4 px-4 px-md-5"
            style={{
              background: "linear-gradient(90deg, #f8fafc 60%, #e3e9f7 100%)",
              borderRadius: "18px",
              boxShadow: "0 4px 16px rgba(44,62,80,0.08)",
              padding: "24px 32px",
              margin: "32px 0 40px 0",
              minHeight: 80,
            }}
          >
            <div>
              <h3 style={{
                fontWeight: 900,
                color: "#4e73df",
                margin: 0,
                fontSize: 28,
                letterSpacing: 1,
              }}>
                Hello <span role="img" aria-label="wave">👋🏼</span>
              </h3>
              <div style={{
                color: "#888",
                fontWeight: 500,
                fontSize: 16,
                marginTop: 4,
                letterSpacing: 0.5,
              }}>
                Welcome back to your dashboard!
              </div>
            </div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#fff",
              borderRadius: 12,
              boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
              padding: "12px 24px",
              minWidth: 180,
              justifyContent: "center"
            }}>
              <span style={{
                fontWeight: 700,
                color: "#1cc88a",
                fontSize: 18,
                textShadow: "0 1px 0 #e3e9f7"
              }}>
                {user.identities && user.identities[0]?.identity_data?.full_name
                  ? user.identities[0].identity_data.full_name
                  : user.email}
              </span>
              <span style={{ fontSize: 22 }} role="img" aria-label="you">🫵🏼</span>
            </div>
          </div>
          <StudentPaymentDashboard payment={succ} totalStudents={totalStudents} staff={teacherAuth} isTeacher={false} />
          <GraphComponent paymentData={paymentList} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: 40,
              marginTop: 24,
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "90%",
                maxWidth: 900,
                marginBottom: 18,
              }}
            >
              <h2
                className="fw-bold"
                style={{
                  color: "#4e73df",
                  fontWeight: 900,
                  fontSize: 30,
                  letterSpacing: 1,
                  margin: 0,
                }}
              >
                Recent Payments
              </h2>
              <input
                value={pay}
                onChange={handleInputChange}
                placeholder="🔍 Search Name of Student..."
                style={{
                  padding: "12px 18px",
                  borderRadius: 12,
                  border: "1.5px solid #e3e9f7",
                  width: 320,
                  maxWidth: "60vw",
                  fontSize: 16,
                  background: "#f8fafc",
                  color: "#222",
                  boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
                  outline: "none",
                  transition: "border 0.2s, box-shadow 0.2s",
                }}
                className="home-input"
                onFocus={e => (e.target.style.border = "1.5px solid #4e73df")}
                onBlur={e => (e.target.style.border = "1.5px solid #e3e9f7")}
              />
            </div>
          </div>
          <Row xs={1} sm={2} lg={3} className='g-3 ms-5 mb-5' >
            {paymentList
              .filter(payment =>
                payment.name && payment.name.toLowerCase().includes(pay.toLowerCase())
              )
              .map((payment) => (
                <Col key={payment.id}>
                  <CardComponent payments={payment} />
                </Col>
              ))}
          </Row>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            backgroundColor: '#f0f2f5',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              width: '60%',
              padding: '40px',
              backgroundColor: '#fff',
              borderRadius: '10px',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              textAlign: 'center',
            }}
          >
            <h1 style={{ marginBottom: '20px', color: '#333' }}>
              User not authorised
            </h1>
            <p style={{ marginBottom: '40px', color: 'red' }}>
              Please login with proper credentials or check your internet connection.
            </p>
            <button
              onClick={() => {
                if (isRouterAvailable) {
                  router.push('/login');
                } else {
                  // Fallback to window.location for cases where router is not available
                  window.location.href = '/login';
                }
              }}
              className="btn btn-primary"
              style={{
                padding: '10px 20px',
                fontSize: '16px',
                borderRadius: '5px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
              }}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  )
}