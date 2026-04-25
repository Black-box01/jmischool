// Import necessary modules and components
import "../styles/fullpayment.css";
import * as XLSX from "xlsx";
import React, { useEffect, useState } from "react";
import ReactDOMServer from "react-dom/server";
import backgroundImage from "../assets/bgtest.png";
import { useRouter } from "next/router";
import { NavbarComponent } from "../components/Navbar.jsx";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { sendEmailNotification } from '../api/emailNotificationService';

export default function FullPayment() {
  const [user, setUser] = useState();
  const [teacherAuth, setTeacherAuth] = useState([]);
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
  const [pay, setPay] = useState([]);
  const [editedPayment, setEditedPayment] = useState(null); // Edited payment state
  const [searchTerm, setSearchTerm] = useState(""); // State for search filter
  const [termFilter, setTermFilter] = useState(""); // State for term filter
  const [totalAmountPaid, setTotalAmountPaid] = useState(0); // State for total amount paid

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
        const [teacherData] = await Promise.all([
          supabase.from('jmis_teacherauth').select('email')
        ]);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
        
        // Check if user is a teacher and redirect if needed
        const isTeacher = teacherData.data && teacherData.data.some(auth => auth.email === currentUser?.user_metadata?.email);
        if (isTeacher) {
          if (isRouterAvailable) {
            router.push('/home');
          } else {
            // Fallback to window.location for cases where router is not available
            window.location.href = '/home';
          }
          return;
        }
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        // Only set loading to false after all verification is complete
        setLoading(false);
      }
    };
    
    initializeData();
  }, [router]);

  useEffect(() => {
    // Fetch all payment records
    async function fetchPayments() {
      try {
        const { data, error } = await supabase.from("jmis_paymentsinfo").select("*");
        if (error) throw error;
        if (data != null) {
          setPay(data);
          // Calculate total amount paid
          const total = data.reduce((sum, payment) => sum + parseFloat(payment.amountpaid || 0), 0);
          setTotalAmountPaid(total);
        }
      } catch (error) {
        console.error("Error fetching payments:", error);
        toast.error(error.message);
      }
    }
    fetchPayments();
  }, []);

  // Get current user's email for audit trail
  const getCurrentUserEmail = () => {
    return user?.user_metadata?.email || 'Unknown User';
  };

  const handleDelete = async (id) => {
    try {
      // First, get the payment details before deleting
      const { data: paymentData, error: fetchError } = await supabase
        .from("jmis_paymentsinfo")
        .select('*')
        .eq("id", id)
        .single();
      
      if (fetchError) {
        toast.error("Error fetching payment details: " + fetchError.message);
        return;
      }
      
      const { error } = await supabase.from("jmis_paymentsinfo").delete().eq("id", id);
      if (error) {
        toast.error("Error deleting payment: " + error.message);
        return;
      }
      setPay(pay.filter(payment => payment.id !== id));
      toast.success("Payment deleted successfully!");
      
      // Send email notification for deleted payment
      const currentUserEmail = getCurrentUserEmail();
      const emailSubject = 'Payment Record Deleted';
      const emailMessage = `A payment record has been deleted by ${currentUserEmail}:

Student Name: ${paymentData.name}
Class: ${paymentData.class}
Payment Type: ${paymentData.description}
Amount: ${paymentData.amountpaid}
Term: ${paymentData.currentterm}
Date: ${paymentData.date}`;
      await sendEmailNotification(supabase, emailSubject, emailMessage);
    } catch (error) {
      console.error("Error deleting payment:", error);
      toast.error("Error deleting payment: " + error.message);
    }
  };

  function handleEdit(payment) {
    // Set edited payment details
    setEditedPayment({ ...payment });
  }

  async function handleSave(paymentId) {
    // Save updated payment details
    const { data, error } = await supabase.from("jmis_paymentsinfo").update(editedPayment).eq("id", paymentId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Payment updated successfully!");
      setEditedPayment(null);
      window.location.reload();
    }
  };

  const [userauth, setUserAuth] = useState([]);

  useEffect(() => {
    // Fetch user authorization data
    const fetchUserAuth = async () => {
      try {
        const { data, error } = await supabase.from("jmis_userauth").select("email");
        if (error) throw error;
        setUserAuth(data);
      } catch (error) {
        toast.error("Failed to fetch data. Please check your internet connection.");
      }
    };
    fetchUserAuth();
  }, []);


  const handleExportToExcel = () => {
    // Export payment data to Excel file
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(pay);
    XLSX.utils.book_append_sheet(wb, ws, "Payments");
    const fileName = `Payments_${new Date().toISOString().split("T")[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  function handlePrintReceipt(payment) {
    // Print receipt for a payment
    const Receipt = () => (
      <div className="container mt-4" style={{ backgroundColor: "var(--container-bg, #f8f9fa)", padding: "20px", borderRadius: "5px" }}>
        <div className="receipt border p-4" style={{ backgroundImage: `url(${backgroundImage})`, backgroundSize: "cover", color: "#333" }}>
          <h2 className="text-center bold" style={{ marginTop: "130px", color: 'green' }}>
            Receipt
          </h2>
          <hr />
          <div className="row">
            <div className="col-6">
              <h5>
                Name: <strong>{payment.name}</strong>{" "}
              </h5>
              <h5>
                Class: <strong>{payment.class}</strong>{" "}
              </h5>
              <h5>
                Term: <strong>{payment.currentterm}</strong>{" "}
              </h5>
            </div>
            <div className="col-6 text-end">
              <h5>
                Invoice No: <strong>{payment.invoiceno}</strong>{" "}
              </h5>
              <h5>
                Date: <strong>{payment.date}</strong>{" "}
              </h5>
            </div>
          </div>
          <div className="row">
            <div className="col-12">
              <h5>
                Amount Paid:<strong> ₦ {payment.amountpaid}</strong>
              </h5>
              <h5>
                Description: <strong>{payment.description}</strong>{" "}
              </h5>
              <h5>
                Payment Description: <strong>{payment.paymentdescription}</strong>{" "}
              </h5>
            </div>
          </div>
          <hr />
          <div className="text-center" style={{marginTop: '20px',
        textAlign: 'center',
        backgroundColor: 'rgb(3, 148, 25)',
        padding: '10px',
        fontSize: '20px',
        color: 'white',
        fontWeight: 'bold'}}>
            <h6>Thank you for doing business!</h6>
          </div>
        </div>
      </div>
    );

    const printWindow = window.open("", "_blank");
    printWindow.document.write("<html><head><title>Receipt</title>");
    printWindow.document.write('<link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css">');
    printWindow.document.write(
      '<style>@media print { .receipt { background-image: url(`url(${backgroundImage})`); background-size: cover; } }</style>'
    );
    printWindow.document.write("</head><body>");
    printWindow.document.write(ReactDOMServer.renderToString(<Receipt />));
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.print();
  }

  // Filter payments based on search term and term filter
  const filteredPayments = pay.filter((payment) => {
    const matchesSearch = payment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTerm = termFilter ? payment.currentterm.includes(termFilter) : true;

    return matchesSearch && matchesTerm;
  });

  return (
    <div className="flex flex-col items-center justify-start min-h-screen py-5 w-full">
      <div className="flex flex-col items-center justify-center">
        {/* Show loading indicator while verifying credentials */}
        {loading ? (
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
              }}
            >
              <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', marginBottom: '1rem' }}>
                <span className="visually-hidden">Loading...</span>
              </div>
              <div>Verifying credentials...</div>
            </div>
          </div>
        ) : (userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email)) ? (
          <div>
            {/* <NavbarComponent /> */}
            <ToastContainer />
            <div className="m-5">
              <h2>Full Payment Record</h2>
              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                <button onClick={handleExportToExcel} className="btn btn-success mt-3">Export to Excel</button>
              ) : (
                <button className="btn" disabled>Only For Admins</button>
              )}

              {/* Search and filter inputs */}
              <div className="my-3">
                <input
                  type="text"
                  placeholder="Search by name, class, or description"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Filter by term"
                  value={termFilter}
                  onChange={(e) => setTermFilter(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="table-responsive">
                <br />
                <table className="table table-striped mt-4">
                  <thead>
                    <tr>
                      <th>Serial No</th>
                      <th>Name</th>
                      <th>Class</th>
                      <th>Description</th>
                      <th>Term</th>
                      <th>Amount Paid</th>
                      <th>Date</th>
                      <th>Invoice No</th>
                      <th>Payment Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((payment, index) => (
                      <tr key={payment.id}>
                        {editedPayment && editedPayment.id === payment.id ? (
                          <>
                            <td>{index + 1}</td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.name}
                                onChange={(e) => setEditedPayment({ ...editedPayment, name: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.class}
                                onChange={(e) => setEditedPayment({ ...editedPayment, class: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.description}
                                onChange={(e) => setEditedPayment({ ...editedPayment, description: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.currentterm}
                                onChange={(e) => setEditedPayment({ ...editedPayment, currentterm: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.amountpaid}
                                onChange={(e) => setEditedPayment({ ...editedPayment, amountpaid: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.date}
                                onChange={(e) => setEditedPayment({ ...editedPayment, date: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.invoiceno}
                                onChange={(e) => setEditedPayment({ ...editedPayment, invoiceno: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={editedPayment.paymentdescription}
                                onChange={(e) => setEditedPayment({ ...editedPayment, paymentdescription: e.target.value })}
                                className="form-control"
                              />
                            </td>
                            <td>
                              <button onClick={() => handleSave(payment.id)} className="btn btn-success mr-2">
                                Save
                              </button>
                              <button onClick={() => setEditedPayment(null)} className="btn btn-secondary">
                                Cancel
                              </button>
                            </td>
                          </>
                        ) : (
                          <>
                            <td>{index + 1}</td>
                            <td>{payment.name}</td>
                            <td>{payment.class}</td>
                            <td>{payment.description}</td>
                            <td>{payment.currentterm}</td>
                            <td>₦ {payment.amountpaid}</td>
                            <td>{payment.date}</td>
                            <td>{payment.invoiceno}</td>
                            <td>{payment.paymentdescription}</td>
                            <td>
                              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                                <>
                                  <button onClick={() => handleEdit(payment)} className="btn btn-primary mr-2">
                                    Edit
                                  </button>
                                  <button onClick={() => handleDelete(payment.id)} className="btn btn-danger mr-2">
                                    Delete
                                  </button>
                                  <button onClick={() => handlePrintReceipt(payment)} className="btn btn-info">
                                    Print Receipt
                                  </button>
                                </>
                              ) : (
                                <button className="btn" disabled>Only For Admins</button>
                              )}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3">
                <h5>Total Amount Paid: ₦ {totalAmountPaid.toFixed(2)}</h5>
              </div>
            </div>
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
                backgroundColor: 'var(--card-bg, #fff)',
                borderRadius: '10px',
                boxShadow: '0 4px 8px var(--shadow-color, rgba(0, 0, 0, 0.1))',
                textAlign: 'center',
              }}
            >
              <h1 style={{ marginBottom: '20px', color: 'var(--text-primary, #333)' }}>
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
    </div>
  );
}