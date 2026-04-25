import * as XLSX from "xlsx";
import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/router";
import { NavbarComponent } from "../components/Navbar.jsx";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import emailjs from '@emailjs/browser';
import { sendEmailNotification } from '../api/emailNotificationService';
// import { sendEmailNotification } from '../api/emailClient';
// EMAIL FUNCTIONALITY COMMENTED OUT FOR VERCEL DEPLOYMENT

export default function FullStudent() {
  const [user, setUser] = useState();
  const [teacherAuth, setTeacherAuth] = useState([]);
  const [students, setStudents] = useState([]); // {{ edit_1 }}
  const [editingStudent, setEditingStudent] = useState(null); // {{ edit_2 }}
  const [updatedData, setUpdatedData] = useState({}); // {{ edit_3 }}
  const [filter, setFilter] = useState(""); // {{ edit_1 }}
  const [enlargedImage, setEnlargedImage] = useState(null); // State for enlarged image view
  const [loading, setLoading] = useState(true); // Add loading state
  const [userauth, setUserAuth] = useState([]); // State for userauth
  const [devAuth, setDevAuth] = useState([]); // State for devauth
  const [studentResults, setStudentResults] = useState([]); // State for student results tokens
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
        const results = await Promise.allSettled([
          supabase.from('jmis_userauth').select('email'),
          supabase.from('jmis_teacherauth').select('email'),
          supabase.from('devauth').select('email'),
          supabase.from('jmis_student').select('*'),
          supabase.from('jmis_result').select('studentId, token, tokenCount')
        ]);
        
        const [userData, teacherData, devData, studentData, resultData] = results.map(r => r.status === 'fulfilled' ? r.value : { error: r.reason });

        // Handle user auth data
        if (userData.error) {
          console.error('User Auth Error:', userData.error);
        } else {
          setUserAuth(userData.data || []);
        }

        // Handle dev auth data
        if (devData.error) {
          console.error('Dev Auth Error:', devData.error);
        } else {
          console.log('Dev Auth Data:', devData.data);
          setDevAuth(devData.data || []);
        }
        
        // Handle teacher auth data
        if (teacherData.error) {
          console.error('Teacher Auth Error:', teacherData.error);
        } else {
          setTeacherAuth(teacherData.data || []);
        }
        
        // Handle student data
        if (studentData.error) {
          console.error('Student Data Error:', studentData.error);
          throw studentData.error; // Critical
        } else {
          setStudents(studentData.data || []);
        }

        // Handle result data
        if (resultData.error) {
          console.error('Result Data Error (jmis_result):', resultData.error);
        } else {
          setStudentResults(resultData.data || []);
        }
        
        // Check if user is a teacher and redirect if needed
        const currentTeacherData = teacherData.data || [];
        const isTeacher = currentTeacherData.some(auth => auth.email === currentUser?.user_metadata?.email);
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
        toast.error("Failed to fetch data. Please check your internet connection.");
      } finally {
        // Only set loading to false after all verification is complete
        setLoading(false);
      }
    };
    
    initializeData();
  }, [router]);

  const handleEditClick = (student) => { // {{ edit_5 }}
    setEditingStudent(student);
    const studentResult = studentResults.find(r => String(r.studentId) === String(student.id)) || {};
    setUpdatedData({ 
      id: student.id, 
      name: student.name, 
      class: student.class, 
      sex: student.sex, 
      parentcontact: student.parentcontact,
      token: student.token || studentResult.token || "",
      tokenCount: studentResult.tokenCount || 0
    });
  };

  const handleSaveClick = async () => { 
    try {
      // Update jmis_student (only token)
      const { error: studentError } = await supabase
        .from('jmis_student')
        .update({ 
          name: updatedData.name, 
          class: updatedData.class, 
          sex: updatedData.sex, 
          parentcontact: updatedData.parentcontact,
          token: updatedData.token 
        })
        .eq('id', updatedData.id);

      if (studentError) throw studentError;

      // Update jmis_result (both token and tokenCount)
      const { error: resultError } = await supabase
        .from('jmis_result')
        .update({ 
          token: updatedData.token, 
          tokenCount: updatedData.tokenCount 
        })
        .eq('studentId', updatedData.id);

      if (resultError) throw resultError;

      // Send email notification for student info update
      try {
        const currentUserEmail = user?.user_metadata?.email || 'Unknown User';
        
        const subject = 'Student Information Updated';
        const message = `Student information has been updated by ${currentUserEmail}:

Student Name: ${updatedData.name}
Class: ${updatedData.class}
Gender: ${updatedData.sex}
Parent Contact: ${updatedData.parentcontact}
Token: ${updatedData.token || 'N/A'}
Token Count: ${updatedData.tokenCount || 0}`;

        await sendEmailNotification(supabase, subject, message);
      } catch (error) {
        console.error('Error sending email notification:', error);
      }

      setEditingStudent(null);
      // Re-fetch data to get updated values
      const [newStudentData, newResultData] = await Promise.all([
        supabase.from('jmis_student').select('*'),
        supabase.from('jmis_result').select('studentId, token, tokenCount')
      ]);
      
      setStudents(newStudentData.data || []);
      setStudentResults(newResultData.data || []);
      toast.success('Student Info Edited Successfully');
    } catch (error) {
      console.error('Error saving student info:', error);
      toast.error('Failed to update student info');
    }
  };

  const handleDeleteClick = async (id) => { // {{ edit_7 }}
    // First, get the student details before deleting
    const { data: studentData, error: fetchError } = await supabase
      .from('jmis_student')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      console.error('Error fetching student data:', fetchError);
      toast.error('Error fetching student data');
      return;
    }

    // Delete associated results first
    const { error: resultError } = await supabase
      .from('jmis_result')
      .delete()
      .eq('studentId', id);

    if (resultError) {
      console.error('Error deleting student results:', resultError);
      toast.error('Error deleting student results');
      return;
    }

    // Then delete the student
    const { error: studentError } = await supabase
      .from('jmis_student')
      .delete()
      .eq('id', id);

    if (studentError) {
      console.error(studentError);
      toast.error('Error deleting student');
    } else {
      // Send email notification
      try {
        // Get current user's email for audit trail
        const currentUserEmail = user?.user_metadata?.email || 'Unknown User';
        
        const subject = 'Student Deleted';
        const message = `A student has been deleted by ${currentUserEmail}:

Student Name: ${studentData.name}
Student Class: ${studentData.class}`;
        
        // Send email using our new Gmail service
        await sendEmailNotification(supabase, subject, message);
      } catch (error) {
        console.error('Error sending email notification:', error);
      }

      // Re-fetch students to get updated data
      const { data } = await supabase.from('jmis_student').select('*');
      setStudents(data);
      toast.success('Student and associated results deleted successfully');
    }
  };

  const exportToExcel = () => { // {{ edit_2 }}
    const ws = XLSX.utils.json_to_sheet(students); // Convert students data to a worksheet
    const wb = XLSX.utils.book_new(); // Create a new workbook
    XLSX.utils.book_append_sheet(wb, ws, "Students"); // Append the worksheet to the workbook
    XLSX.writeFile(wb, "students_data.xlsx"); // Export the workbook as an Excel file
  };

  const passportUrl = 'https://btnatydmfunhwgoeguus.supabase.co/storage/v1/object/public/passport/'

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
              <h2>All Student Information</h2>
              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                <button onClick={exportToExcel} className="btn btn-success mt-3">Export to Excel</button> 
                ) : (
                                <button className="btn" disabled>Only For Admins</button>
                              )}
                <div className="table-responsive"> 
                  <br />
                  <input // {{ edit_2 }}
                    type="text"
                    placeholder="Filter by name or class"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    style={{
                      padding: 10,
                      borderRadius: 5,
                      borderWidth: 1,
                      width: '60%',
                      marginLeft: '20%',
                    }}
                    className="home-input"
                  />
                  <table className="table table-striped mt-4">
                    <thead>
                      <tr>
                        <th>Serial No</th>
                        <th>Passport</th>
                        <th>Name</th>
                        <th>Class</th>
                        <th>Gender</th>
                        <th>Parent Contact</th>
                        {(() => {
                          const isDev = devAuth && devAuth.some(auth => 
                            auth.email === user?.email || 
                            auth.email === user?.user_metadata?.email
                          );
                          console.log('Is Dev User:', isDev);
                          if (isDev) {
                            return (
                              <>
                                <th>Token</th>
                                <th>Token Count</th>
                              </>
                            );
                          }
                          return null;
                        })()}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students
                        .filter(student => 
                          student.name.toLowerCase().includes(filter.toLowerCase()) || // Filter by name
                          student.class.toLowerCase().includes(filter.toLowerCase()) // Filter by class
                        )
                        .map((student, index) => ( // {{ edit_8 }}
                          <tr key={student.id}>
                            <td>{index + 1}</td>
                            <td>
        <img
          src={`${passportUrl}${student.passport}`}
          alt={`${student.name}'s passport`}
          style={{ width: '70px', height: '50px', borderRadius: '50%', cursor: 'pointer' }}
          onClick={() => setEnlargedImage(`${passportUrl}${student.passport}`)}
        />
      </td>
                            <td>
                              {editingStudent?.id === student.id ? (
                                <input
                                  type="text"
                                  value={updatedData.name}
                                  onChange={(e) => setUpdatedData({ ...updatedData, name: e.target.value })}
                                />
                              ) : (
                                student.name
                              )}
                            </td>
                            <td>
                              {editingStudent?.id === student.id ? (
                                <input
                                  type="text"
                                  value={updatedData.class}
                                  onChange={(e) => setUpdatedData({ ...updatedData, class: e.target.value })}
                                />
                              ) : (
                                student.class
                              )}
                            </td>
                            <td>
                              {editingStudent?.id === student.id ? (
                                <input
                                  type="text"
                                  value={updatedData.sex}
                                  onChange={(e) => setUpdatedData({ ...updatedData, sex: e.target.value })}
                                />
                              ) : (
                                student.sex
                              )}
                            </td>
                            <td>
                              {editingStudent?.id === student.id ? (
                                <input
                                  type="text"
                                  value={updatedData.parentcontact}
                                  onChange={(e) => setUpdatedData({ ...updatedData, parentcontact: e.target.value })}
                                />
                              ) : (
                                student.parentcontact
                              )}
                            </td>
                            {(() => {
                              const isDev = devAuth && devAuth.some(auth => 
                                auth.email === user?.email || 
                                auth.email === user?.user_metadata?.email
                              );
                              if (isDev) {
                                return (
                                  <>
                                    <td>
                                      {editingStudent?.id === student.id ? (
                                        <input
                                          type="text"
                                          value={updatedData.token}
                                          onChange={(e) => setUpdatedData({ ...updatedData, token: e.target.value })}
                                        />
                                      ) : (() => {
                                        const studentResult = studentResults.find(r => String(r.studentId) === String(student.id));
                                        return student.token || studentResult?.token || "N/A";
                                      })()}
                                    </td>
                                    <td>
                                      {editingStudent?.id === student.id ? (
                                        <input
                                          type="number"
                                          value={updatedData.tokenCount}
                                          onChange={(e) => setUpdatedData({ ...updatedData, tokenCount: parseInt(e.target.value) || 0 })}
                                        />
                                      ) : (() => {
                                        const studentResult = studentResults.find(r => String(r.studentId) === String(student.id));
                                        console.log(`Matching student ${student.id}:`, studentResult);
                                        const count = studentResult ? studentResult.tokenCount : 0;
                                        return count !== null && count !== undefined ? count : 0;
                                      })()}
                                    </td>
                                  </>
                                );
                              }
                              return null;
                            })()}
                            <td>
                              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                                editingStudent?.id === student.id ? (
                                  <div className="d-flex gap-2">
                                    <button onClick={handleSaveClick} className="btn btn-success">Save</button>
                                    <button onClick={() => setEditingStudent(null)} className="btn btn-secondary">Cancel</button>
                                  </div>
                                ) : (
                                  <div className="d-flex gap-2">
                                    <button onClick={() => handleEditClick(student)} className="btn btn-primary">Edit</button>
                                    <button onClick={() => handleDeleteClick(student.id)} className="btn btn-danger">Delete</button>
                                  </div>
                                )
                              ) : (
                                <button className="btn" disabled>Only For Admins</button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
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
      
      {/* Add the enlarged image modal component */}
      {enlargedImage && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
          onClick={() => setEnlargedImage(null)} // Close when clicking outside
        >
          <div 
            style={{
              position: 'relative',
              maxWidth: '90%',
              maxHeight: '90%',
            }}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image
          >
            <img
              src={enlargedImage}
              alt="Enlarged student passport"
              style={{
                maxWidth: '550px',
                maxHeight: '550px',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
            <button
              onClick={() => setEnlargedImage(null)}
              style={{
                position: 'absolute',
                top: '-20px',
                right: '0',
                background: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: 'bold',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  )
}