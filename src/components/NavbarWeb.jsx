// Import necessary libraries and components
import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/NavbarWeb.css"; // Importing custom CSS for styling
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";
import { supabase } from "../supabaseClient.js";
import { useRouter } from "next/router"; // Importing useRouter for navigation
// Using logo from public directory
const logo = '/logo.jpg';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const NavbarWeb = () => {
  const [showModal, setShowModal] = useState(false); // State for showing/hiding the modal
  const [pin, setPin] = useState(""); // State for storing PIN input
  const [showPin, setShowPin] = useState(false); // State for toggling PIN visibility
  const [studentName, setStudentName] = useState(""); // State for storing student name input
  const [selectedTerm, setSelectedTerm] = useState(""); // State for storing student name input
  let router;
  let isRouterReady = false;
  
  // Safely initialize router if available
  try {
    router = useRouter();
    isRouterReady = router && typeof router.push === 'function';
  } catch (e) {
    // Router not available, will use fallback
    console.warn('NextRouter not available, using fallback navigation');
  }
  
  const [settings, setSettings] = useState([]);
  const [lock, setLock] = useState(false);

  useEffect(() => {
    const fetchLockStatus = async () => {
      try {
        const { data, error } = await supabase
          .from('jmis_settings')
          .select('resultLock');
          
        if (error) {
          throw error;
        }
        
        // Use the first row if data exists, otherwise default to false
        setLock(data && data.length > 0 ? data[0]?.resultLock || false : false);
      } catch (err) {
        console.error('Error fetching lock status:', err.message);
      }
    };

    fetchLockStatus();
  }, []);

  // Handles scrolling to a specific section of the page
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" }); // Smooth scroll to the section
    }
  };

  useEffect(() => {
    const fetchSettingsTable = async () => {
      try {
        // Query the 'settings' table
        const { data, error } = await supabase.from('jmis_settings').select('*');

        // Handle errors if any occur
        if (error) {
          throw error;
        }

        // Update state with the fetched data
        setSettings(data);

      } catch (err) {
        console.error('Error fetching settings table');
      }
    };
    fetchSettingsTable()
  }, [])

  const checkDate = () => {
    // Check if settings data is loaded
    if (!settings || settings.length === 0) {
      toast.error("Unable to check result availability. Please try again.");
      return;
    }
    
    const specificDate = settings[0]?.checkResult;
    
    // Check if checkResult date is set in settings
    if (!specificDate) {
      toast.error("Result checking date not configured. Please contact administrator.");
      return;
    }
    
    const currentDate = new Date();
    const resultDate = new Date(specificDate);
    
    // Compare dates properly
    if (currentDate >= resultDate) {
      setShowModal(true);
    } else {
      const formattedDate = resultDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      toast.warn(`Checking of Student's result starts on ${formattedDate}`);
    }
  };

  // Handles the form submission for entering PIN and studentName
  const handlePinSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!studentName.trim()) {
      toast.error("Please enter your student name.");
      return;
    }
    
    if (!pin.trim()) {
      toast.error("Please enter your access PIN.");
      return;
    }
    
    if (!selectedTerm) {
      toast.error("Select a term result you wish to see.");
      return;
    }

    try {
      // Show loading state
      toast.info("Verifying credentials...");
      
      // Check if the studentName and PIN matches in the result table
      const { data, error } = await supabase
        .from("jmis_result")
        .select("*")
        .eq("studentName", studentName)
        .eq("token", pin)
        .single(); // Expect a single match for the studentName and token
      
      const { data: pic, error: picError } = await supabase
        .from("jmis_student")
        .select("*")
        .eq("name", studentName)
        .eq("token", pin)
        .single(); // Expect a single match for the studentName and token

      if (error || picError) {
        if ((error && error.code === "PGRST116") || (picError && picError.code === "PGRST116")) {
          // No match for studentName and token
          toast.error("Invalid Credentials: Student Result does not exist. Please ensure the student name and token are correct.");
        } else {
          throw error || picError;
        }
      } else if (data) {
        // Check if token count is available and greater than 0
        if (data.tokenCount === undefined || data.tokenCount <= 0) {
          toast.error("Your result access token has expired. Please contact the school administrator.");
          return;
        }
        
        setShowModal(false); // Close the modal
        
        // Show success message
        toast.success("Credentials verified successfully!");
        
        // If a match is found, navigate to the ResultCardComponent
        if (isRouterReady) {
          router.push({
            pathname: "/resultCardComponent",
            query: { studentData: JSON.stringify(data), passport: JSON.stringify(pic), selectedTerm }
          }); // Passing the matched data as state
        } else {
          // Fallback for when router is not available
          window.location.href = `/resultCardComponent?studentData=${encodeURIComponent(JSON.stringify(data))}&passport=${encodeURIComponent(JSON.stringify(pic))}&selectedTerm=${encodeURIComponent(selectedTerm)}`;
        }
      }
    } catch (error) {
      console.error("Error verifying student credentials:", error.message);
      toast.error("An error occurred while verifying the credentials. Please try again.");
    }
  };

  return (
    <>
      {/* Responsive navbar for different screen sizes */}
      {["md"].map((expand) => (
        <Navbar
          key={expand}
          expand={expand}
          className="navbar-custom shadow-lg mb-3"
          fixed="top"
        >
          <>
            <Navbar.Brand href="#" className="navbar-brand-custom">
              <img
                src="/logo.png"
                alt="School Logo"
                className="img-fluid"
                style={{ width: '50px', height: '50px', objectFit: 'contain' }}
              />
            </Navbar.Brand>
            <Navbar.Toggle aria-controls={`offcanvasNavbar-expand-${expand}`} />
            <Navbar.Offcanvas
              id={`offcanvasNavbar-expand-${expand}`}
              aria-labelledby={`offcanvasNavbarLabel-expand-${expand}`}
              placement="end"
            >
              <Offcanvas.Header closeButton>
                <Offcanvas.Title id={`offcanvasNavbarLabel-expand-${expand}`}>
                  Menu
                </Offcanvas.Title>
              </Offcanvas.Header>

              <Offcanvas.Body>
                <Nav className="me-auto">
                  {/* Customized navigation links with scroll functionality */}
                  <Nav.Link
                    onClick={() => scrollToSection("hero")}
                    className="nav-link-custom"
                  >
                    Home
                  </Nav.Link>
                  <Nav.Link
                    onClick={() => scrollToSection("about")}
                    className="nav-link-custom"
                  >
                    About
                  </Nav.Link>
                  <Nav.Link
                    onClick={() => scrollToSection("facilities")}
                    className="nav-link-custom"
                  >
                    Facilities
                  </Nav.Link>
                  <Nav.Link
                    onClick={() => scrollToSection("testimonials")}
                    className="nav-link-custom"
                  >
                    Testimonials
                  </Nav.Link>
                  <Nav.Link
                    onClick={() => scrollToSection("contact")}
                    className="nav-link-custom"
                  >
                    Contact
                  </Nav.Link>
                  <ToastContainer />
                </Nav>
                <Nav>
                  <Nav.Link
                    href="/paystack"
                    className="navbar-button hover-effect bg-success pt-2 px-3 text-center me-2"
                  >
                    Payments
                  </Nav.Link>
                  <Nav.Link
                    href="/home"
                    className="navbar-button hover-effect bg-danger pt-2 px-3 text-center me-2"
                  >
                    Admin
                  </Nav.Link>
                  <Nav.Link
                    href="/quiz"
                    className="navbar-button hover-effect pt-2 px-3 text-center me-2"
                    style={{backgroundColor: 'rgba(229, 159, 7, 0.96)'}}
                  >
                    CBT Exam
                  </Nav.Link>
                  <Button
                    className="navbar-button hover-effect ms-2"
                    onClick={() => checkDate()} // Open the modal
                  >
                    Result
                  </Button>
                
                </Nav>
              </Offcanvas.Body>
            </Navbar.Offcanvas>
          </>
        </Navbar>
      ))}

      {/* Modal for studentName and PIN input */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)} // Close modal on hide
        centered
      >
        {lock ? <div>
          <Modal.Header closeButton>
            <Modal.Title>Contact RHEMA EXPERT SOLUTION to ratify your result</Modal.Title>
          </Modal.Header>
        </div> :
          <div>
            <Modal.Header closeButton>
              <Modal.Title>Enter Student Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form onSubmit={handlePinSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Student Name (Case Sensitive, names must be capitalize)</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter Student Name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)} // Update studentName state
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Access PIN</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPin ? "text" : "password"}
                      placeholder="Enter PIN"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)} // Update PIN state
                      required
                      className="pe-5" // Add padding to the right to accommodate the eye icon
                    />
                    <span 
                      className="position-absolute end-0 top-50 translate-middle-y pe-3 cursor-pointer"
                      onClick={() => setShowPin(!showPin)}
                      style={{ cursor: 'pointer', zIndex: 2 }}
                    >
                      {showPin ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye" viewBox="0 0 16 16">
                          <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
                          <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-slash" viewBox="0 0 16 16">
                          <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7.028 7.028 0 0 0-2.79.588l.77.771A5.944 5.944 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.134 13.134 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755-.165.165-.337.328-.517.486l.708.709z"/>
                          <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829l.822.822zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829z"/>
                          <path d="M3.35 5.47c-.18.16-.353.322-.518.487A13.134 13.134 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7.029 7.029 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12-.708.708z"/>
                        </svg>
                      )}
                    </span>
                  </div>
                  <Form.Text className="text-muted">
                    Please enter the details provided by the school administrator.
                  </Form.Text>
                </Form.Group>
                <div style={{ margin: "18px 0" }}>
  <label style={{ fontWeight: 700, color: "#4e73df" }}>Select Term Result to View</label>
  <div
    style={{
      marginTop: 8,
      width: "100%",
      borderRadius: 10,
      border: "1.5px solid #e3e9f7",
      background: "#fff",
      boxShadow: "0 2px 8px rgba(44,62,80,0.07)",
      padding: "10px 14px",
      fontSize: 16,
      color: "#222",
      cursor: "pointer",
    }}
  >
    <select
      value={selectedTerm}
      onChange={e => setSelectedTerm(e.target.value)}
      style={{
        border: "none",
        outline: "none",
        background: "transparent",
        width: "100%",
        fontSize: 16,
        color: selectedTerm ? "#222" : "#888",
      }}
    >
      <option value="" disabled>
        -- Select Term --
      </option>
      <option value="1st term">1st Term</option>
      <option value="2nd term">2nd Term</option>
      <option value="3rd term">3rd Term</option>
    </select>
  </div>
</div>
                <Button variant="primary" type="submit" className="w-100" disabled={lock}>
                  Submit
                </Button>
              </Form>
            </Modal.Body>
          </div>
        }
      </Modal>
    </>
  );
};