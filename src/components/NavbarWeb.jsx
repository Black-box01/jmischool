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
                  <Form.Control
                    type="password"
                    placeholder="Enter PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)} // Update PIN state
                    required
                  />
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