import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { NavbarComponent } from "../components/Navbar.jsx";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ClassPayment() {
  const [user, setUser] = useState();
  const [payments, setPayments] = useState([]); // State to hold payment data
  const [loading, setLoading] = useState(true); // State to track loading
  const [classFilter, setClassFilter] = useState(''); // State for class filter
  const [currentTerm, setCurrentTerm] = useState(''); // State for term filter
  const [classFees, setClassFees] = useState([]); // State to hold class fees data
  const [teacherAuth, setTeacherAuth] = useState([]); // Fixed: Initialize with useState
  const [userAuth, setUserAuth] = useState([]); // Add userAuth state
  
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }

  // Consolidate all data fetching into a single useEffect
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
        const [userData, teacherData, paymentsData, classFeesData] = await Promise.all([
          supabase.from('jmis_userauth').select('email'),
          supabase.from('jmis_teacherauth').select('email'),
          supabase.from('jmis_paymentsinfo').select('*'),
          supabase.from('jmis_classfees').select('*')
        ]);
        
        // Handle user auth data
        if (userData.error) throw userData.error;
        setUserAuth(userData.data || []);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
        
        // Handle payments data
        if (paymentsData.error) throw paymentsData.error;
        // Filter payments to show only those with description "School Fees"
        const filteredPayments = paymentsData.data.filter(payment => payment.description === 'School Fees');
        setPayments(filteredPayments);
        
        // Handle class fees data
        if (classFeesData.error) throw classFeesData.error;
        setClassFees(classFeesData.data || []);
      } catch (error) {
        console.error('Error initializing data:', error);
        toast.error("Failed to fetch data. Please check your internet connection.");
      } finally {
        // Only set loading to false after all verification is complete
        setLoading(false);
      }
    };
    
    initializeData();
  }, []);

  // Check if the current user is authorized (either admin or teacher)
  const isAuthorized = (user && userAuth && userAuth.some && userAuth.some(auth => auth.email === user?.user_metadata?.email)) || 
                      (user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email));

  // Filtered payment list based on class and current term
  const filteredPayments = payments.filter(payment =>
    payment.class.toLowerCase().includes(classFilter.toLowerCase()) &&
    payment.currentterm.includes(currentTerm.toLowerCase()) // Filter by current term
  );

  // Function to print the filtered payments
  const printFilteredPayments = () => {
    const printWindow = window.open('', '_blank'); // Open a new window
    printWindow.document.write('<html><head><title>Print</title>');
    printWindow.document.write('<link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css">'); // Include Bootstrap for styling
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Class School Fees Payments</h1>');
    printWindow.document.write('<table class="table table-striped">');
    printWindow.document.write('<thead><tr><th>Serial No</th><th>Name</th><th>Class</th><th>Term</th><th>Amount Paid</th><th>Debt</th></tr></thead><tbody>');

    filteredPayments.forEach((payment, index) => {
      // Calculate debt based on classFees
      let classKey;
      const className = payment.class.toLowerCase().replace(/\s+/g, '');
      if (['creche', 'nursery', 'prenursery'].includes(className)) {
        classKey = className;
      } else {
        classKey = className.replace(/(\d+)[a-zA-Z]+$/, '$1').replace(/^[a-zA-Z]+$/, match => match);
      }
      
      const classFee = classFees && classFees.length > 0 ? classFees[0][classKey] : 0; // Access fee directly using class name
      const amountPaid = payment.amountpaid || 0; // Ensure amountPaid is defined
      const feeAmount = classFee !== undefined ? classFee : 0; // Get fee amount from classFees
      const debt = amountPaid - feeAmount;
      const debitDisplay = debt === 0 ? `<span style="color: green">Paid</span>` : debt > 0 ? `<span style="color: blue;">₦ +${debt}</span>` : `<span style="color: red;">₦ ${debt}</span>`;

      printWindow.document.write(`<tr>
        <td>${index + 1}</td>
        <td>${payment.name}</td>
        <td>${payment.class}</td>
        <td>${payment.currentterm}</td>
        <td>₦ ${amountPaid}</td>
        <td>${debitDisplay}</td>
      </tr>`);
    });

    printWindow.document.write('</tbody></table>');
    printWindow.document.write('</body></html>');
    printWindow.document.close(); // Close the document
    printWindow.print(); // Trigger the print dialog
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen pt-5">
      <div className="flex flex-col items-center justify-center">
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
        ) : isAuthorized ? (
          <div>
          {/* <NavbarComponent /> */}
          <ToastContainer />
          <div className="m-5">
            <h1>Classes School Fees Payment Records</h1>
            <button onClick={printFilteredPayments} className="btn btn-success my-3">Print Filtered Payments</button>
            <br />

            {/* Input for filtering by class */}
            <div className="d-flex flex-row align-items-center gap-5 mx-5">
              <input
                type="text"
                placeholder="Filter by class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)} // Update class filter
                style={{
                  padding: 10,
                  borderRadius: 5,
                  borderWidth: 1,
                  width: '60%',
                  marginTop: '20px'
                }}
                className="home-input"
              />

              {/* Input for filtering by current term */}
              <input
                type="text"
                placeholder="Filter by term"
                value={currentTerm}
                onChange={(e) => setCurrentTerm(e.target.value)} // Update term filter
                style={{
                  padding: 10,
                  borderRadius: 5,
                  borderWidth: 1,
                  width: '60%',
                  marginTop: '20px'
                }}
                className="home-input"
              />
            </div>

            <table className="table table-striped mt-4">
              <thead>
                <tr>
                  <th>Serial No</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Term</th>
                  <th>Amount Paid</th>
                  <th>Debt</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment, index) => {
                  // Calculate debt based on classFees
                  let classKey;
                  const className = payment.class.toLowerCase().replace(/\s+/g, '');
                  if (['creche', 'nursery', 'prenursery'].includes(className)) {
                    classKey = className;
                  } else {
                    classKey = className.replace(/(\d+)[a-zA-Z]+$/, '$1').replace(/^[a-zA-Z]+$/, match => match);
                  }

                  const classFee = classFees && classFees.length > 0 ? classFees[0][classKey] : 0; // Access fee directly using class name
                  const amountPaid = payment.amountpaid || 0; // Ensure amountPaid is defined
                  const feeAmount = classFee !== undefined ? classFee : 0; // Get fee amount from classFees
                  const debt = amountPaid - feeAmount; // Correct debt calculation
                  const debitDisplay = debt === 0 ? 'Paid' : debt > 0 ? `₦ +${debt}` : `₦ ${debt}`;

                  return (
                    <tr key={payment.id}>
                      <td>{index + 1}</td>
                      <td>{payment.name}</td>
                      <td>{payment.class}</td>
                      <td>{payment.currentterm}</td>
                      <td>₦ {amountPaid}</td>
                      <td style={{ color: debt === 0 ? 'green' : debt < 0 ? 'red' : 'blue' }}><strong>{debitDisplay}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
      </div>
  );
}