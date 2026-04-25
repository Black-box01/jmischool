import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { NavbarComponent } from "../components/Navbar.jsx";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function OtherPayment() {
  const [user, setUser] = useState();
  const [payments, setPayments] = useState([]); // State to hold payment data
  const [loading, setLoading] = useState(true); // State to track loading
  const [classFilter, setClassFilter] = useState(''); // State for class filter
  const [classFees, setClassFees] = useState([]); // State to hold class fees data
  const [descriptionFilter, setDescriptionFilter] = useState(''); // State for description filter
  const [nameFilter, setNameFilter] = useState(''); // State for name filter
  const [termFilter, setTermFilter] = useState(''); // State for term filter
  const [teacherAuth, setTeacherAuth] = useState([]); // State for teacherAuth
  const [userAuth, setUserAuth] = useState([]); // State for userAuth
  // Safely initialize router
    let router;
    let isRouterAvailable = false;
    
    try {
      router = useRouter();
      isRouterAvailable = router && router.push;
    } catch (error) {
      console.warn('NextRouter not available in this context');
    }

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
        const [teacherData, userData, paymentsData, classFeesData] = await Promise.all([
          supabase.from('jmis_teacherauth').select('email'),
          supabase.from('jmis_userauth').select('email'),
          supabase.from('jmis_paymentsinfo').select('*'),
          supabase.from('jmis_classfees').select('*')
        ]);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
        
        // Handle user auth data
        if (userData.error) throw userData.error;
        setUserAuth(userData.data || []);
        
        // Handle payments data
        if (paymentsData.error) throw paymentsData.error;
        // Filter payments to show only those with description other than "School Fees"
        const filteredPayments = paymentsData.data.filter(payment => payment.description !== 'School Fees');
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

  const filteredPayments = payments.filter(payment =>
    payment.class.toLowerCase().includes(classFilter.toLowerCase()) &&
    payment.description.toLowerCase().includes(descriptionFilter.toLowerCase()) &&
    payment.name.toLowerCase().includes(nameFilter.toLowerCase())&&
    payment.currentterm.includes(termFilter.toLowerCase()) // Filter by term
  );

  const totalAmount = filteredPayments.reduce((total, payment) => {
    const amountPaid = Number(payment.amountpaid) || 0; // Convert to number
    return total + amountPaid; // Sum up the amount paid
  }, 0);

  const signOutUser = async () => {
    const { error } = await supabase.auth.signOut();
    if (isRouterAvailable) {
      router.push("/login");
    } else {
      // Fallback to window.location for cases where router is not available
      window.location.href = "/login";
    }
  };

 const printFilteredPayments = () => {
    const printWindow = window.open('', '_blank'); // Open a new window
    printWindow.document.write('<html><head><title>Print</title>');
    printWindow.document.write('<link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css">'); // Include Bootstrap for styling
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Class School Fees Payments</h1>');
    printWindow.document.write('<table class="table table-striped">');
    printWindow.document.write('<thead><tr><th>Serial No</th><th>Name</th><th>Class</th><th>Term</th><th>Amount Paid</th><th>Debit</th></tr></thead><tbody>');

    filteredPayments.forEach((payment, index) => {
      const amountPaid = Number(payment.amountpaid) || 0; // Convert to number
      const descriptionKey = payment.description.toLowerCase().replace(/\s+/g, ''); // Remove spaces
      const feeAmount = classFees[0][descriptionKey] || 0; // Access fee dynamically using description
      const debit = amountPaid - feeAmount; // Calculate debit
      const debitDisplay = debit === 0 ? `<span style="color: green">Paid</span>` : debit > 0 ? `<span style="color: blue;">₦ +${debit}</span>` : `<span style="color: red;">₦ ${debit}</span>`; 

      printWindow.document.write(`<tr>
        <td>${index + 1}</td>
        <td>${payment.name}</td>
        <td>${payment.class}</td>
        <td>${payment.currentterm}</td>
        <td style={{color: 'green'}}>₦ ${amountPaid}</td>
        <td>${debitDisplay}</td> <!-- Display debit -->
      </tr>`);
    });

    printWindow.document.write('</tbody></table>');
    printWindow.document.write('</body></html>');
    printWindow.document.close(); // Close the document
    printWindow.print(); // Trigger the print dialog
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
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
            <div className="mx-5 mt-4">
              <h1>Other School Payment</h1>
              <button onClick={printFilteredPayments} className="btn btn-success my-3">Print Filtered Payments</button>
              <br />

              <div className="d-flex flex gap-4">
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

                <input
                  type="text"
                  placeholder="Filter by description"
                  value={descriptionFilter}
                  onChange={(e) => setDescriptionFilter(e.target.value)} // Update description filter
                  style={{
                    padding: 10,
                    borderRadius: 5,
                    borderWidth: 1,
                    width: '60%',
                    marginTop: '20px'
                  }}
                  className="home-input"
                />

                <input
                  type="text"
                  placeholder="Filter by name"
                  value={nameFilter}
                  onChange={(e) => setNameFilter(e.target.value)} // Update name filter
                  style={{
                    padding: 10,
                    borderRadius: 5,
                    borderWidth: 1,
                    width: '60%',
                    marginTop: '20px'
                  }}
                  className="home-input"
                />

                {/* Input for filtering by term */}
                <input
                  type="text"
                  placeholder="Filter by term"
                  value={termFilter}
                  onChange={(e) => setTermFilter(e.target.value)} // Update term filter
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
                    <th>Description</th>
                    <th>Term</th>
                    <th>Amount Paid</th>
                    <th>Date</th>
                    <th>Invoice No</th>
                    <th>Payment Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment, index) => (
                    <tr key={payment.id}>
                      <td>{index + 1}</td>
                      <td>{payment.name}</td>
                      <td>{payment.class}</td>
                      <td>{payment.description}</td>
                      <td>{payment.currentterm}</td>
                      <td>₦ {payment.amountpaid}</td>
                      <td>{payment.date}</td>
                      <td>{payment.invoiceno}</td>
                      <td>{payment.paymentdescription}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3">
                <h5>Total Amount Paid: ₦ {totalAmount.toFixed(2)}</h5>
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