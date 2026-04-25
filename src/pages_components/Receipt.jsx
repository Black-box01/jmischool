import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import { Card, Col, Container, Row } from "react-bootstrap";
import { useRouter } from "next/router";
import { v4 as uuid } from "uuid";
import { NavbarComponent } from "../components/Navbar.jsx";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CBTCdnUrl = 'https://btnatydmfunhwgoeguus.supabase.co/storage/v1/object/public/cbt/';
const SHARED_FOLDER = '59426b4b-18cc-48d4-aac5-400c4276e688';

export default function Receipt() {
    const [user, setUser] = useState();
    const [teacherAuth, setTeacherAuth] = useState([]);
    const [loading, setLoading] = useState(true); // Single loading state
    // Safely initialize router
    let router;
    let isRouterAvailable = false;
    
    try {
        router = useRouter();
        isRouterAvailable = router && router.push;
    } catch (error) {
        console.warn('NextRouter not available in this context');
    }
    const [images, setImages] = useState([]);
    const [userauth, setUserAuth] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [allUsersImages, setAllUsersImages] = useState([]);
    const [paymentInfo, setPaymentInfo] = useState({});

    // Function to view receipt in full window
    const viewReceipt = (imageUrl) => {
        if (imageUrl) {
            window.open(imageUrl, '_blank'); // Opens receipt in a new tab
        } else {
            toast.error("Failed to load receipt URL");
        }
    }

    // Function to download receipt
    const downloadReceipt = async (imageUrl, imageName) => {
        try {
            if (imageUrl && imageName) {
                // Fetch the image as a Blob
                const response = await fetch(imageUrl, { mode: "cors" }); // Ensures cross-origin access
                if (!response.ok) {
                    throw new Error("Failed to fetch image for download.");
                }

                const blob = await response.blob(); // Converts the response into a Blob format

                // Create a temporary URL for the Blob
                const blobUrl = window.URL.createObjectURL(blob);

                // Create a download link element
                const link = document.createElement("a");
                link.href = blobUrl;
                link.download = imageName; // Sets the desired filename for the download
                document.body.appendChild(link); // Add the link element to the DOM
                link.click(); // Programmatically click on the link to trigger the download
                document.body.removeChild(link); // Remove the link element after the download is triggered

                // Revoke the Blob URL to free memory
                window.URL.revokeObjectURL(blobUrl);
            } else {
                throw new Error("Invalid URL or file name provided.");
            }
        } catch (error) {
            console.error("Error downloading receipt:", error.message); // Logs error for debugging
            toast.error("Failed to download receipt. Please try again later."); // Alerts the user
        }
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
                
                // Check if current user is admin (based on email match now)
                const isAdminUser = userData.data.some(auth => auth.email === currentUser?.user_metadata?.email);
                setIsAdmin(isAdminUser);
                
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
                
                // Fetch images after user data is loaded
                await fetchImages(currentUser);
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

    const fetchImages = async (currentUser) => {
        if (!currentUser?.id) return;
        
        try {
            // Fetch payment information for the user
            const { data: paymentData, error: paymentError } = await supabase
                .from('jmis_paymentsinfo')
                .select('*');
            
            if (!paymentError && paymentData) {
                // Create a map of payment info by image name for easy lookup
                const paymentMap = {};
                paymentData.forEach(payment => {
                    if (payment.receiptimage) {
                        // Extract the image name from the URL
                        const imageName = payment.receiptimage.split('/').pop();
                        paymentMap[imageName] = payment;
                    }
                });
                setPaymentInfo(paymentMap);
            }
            
            // Fetch all images from the shared CBT folder for everyone
            try {
                const { data: cbtData, error: cbtError } = await supabase
                    .storage
                    .from('cbt')
                    .list(SHARED_FOLDER + '/', { limit: 1000 });
                
                if (!cbtError && cbtData) {
                    const cbtImages = cbtData.map(img => ({
                        name: img.name,
                        userId: SHARED_FOLDER,
                        paymentInfo: paymentInfo[img.name] || null,
                        isCbtImage: true
                    }));
                    
                    if (isAdmin) {
                        setAllUsersImages(cbtImages);
                    } else {
                        setImages(cbtImages);
                    }
                }
            } catch (error) {
                console.log('Could not fetch CBT images:', error);
                toast.error("Failed to fetch receipts. Please try again.");
            }
        } catch (error) {
            console.error('Error fetching images:', error);
            toast.error("Failed to fetch receipts. Please try again.");
        }
    };

    const handleUpload = async (file) => {
        if (file) {
            // Generate a unique filename with extension
            const fileExt = file.name.split('.').pop();
            const fileName = `${uuid()}.${fileExt}`;
            // Upload to the shared folder in CBT bucket for everyone
            const filePath = `${SHARED_FOLDER}/${fileName}`;

            const { data, error } = await supabase
                .storage
                .from('cbt')
                .upload(filePath, file);

            if (error) {
                console.error('Upload error:', error);
                toast.error("Upload failed: " + error.message);
            } else {
                await fetchImages(user); // Refresh images after upload
                toast.success('Receipt uploaded successfully');
            }
        }
    };

    const handleDelete = async (imageName, userId = null) => {
        // Everyone deletes from the same shared folder
        if (imageName) {
            const { error } = await supabase
                .storage
                .from('cbt')
                .remove([`${SHARED_FOLDER}/${imageName}`]);

            if (error) {
                console.error('Delete error:', error);
                toast.error("Delete failed: " + error.message);
            } else {
                await fetchImages(user); // Refresh images after delete
                toast.success('Receipt deleted successfully');
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen pt-5">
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
                ) : userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                    <div>
                              <ToastContainer />
                        {/* <NavbarComponent /> */}
                        <div className="mx-5 my-4">
                            <h2>Receipts</h2>
                            <p>Use the Choose File button below to upload a receipt to your database</p>
                            <div className="d-flex gap-3">
                                <Form.Group className='' style={{ maxWidth: '500px' }}>
                                    <Form.Control id='fileInput' type='file' accept='image/png, image/jpeg' />
                                </Form.Group>
                                <button onClick={() => {
                                    const fileInput = document.getElementById('fileInput');
                                    if (fileInput.files[0]) {
                                        handleUpload(fileInput.files[0]);
                                    }
                                }} className="btn btn-primary">Upload Image</button>
                            </div>
                            <hr />
                            <Container>
                                <h2>{isAdmin ? "All Users' Receipts" : "Your Receipts"}</h2>
                                <Row xs={1} md={3} className="g-4">
                                    {(isAdmin ? allUsersImages : images).map((image) => {
                                        // Get payment info for this image
                                        const payment = image.paymentInfo || paymentInfo[image.name];
                                        
                                        return (
                                            <Col key={`${image.userId}-${image.name}`} md={4} className="mb-4 d-flex justify-content-center">
                                                <Card className="text-center" style={{ width: '18rem', margin: '10px' }}>
                                                    <Card.Img
                                                        src={CBTCdnUrl + image.userId + "/" + image.name}
                                                        alt={image.name}
                                                        variant='top'
                                                        style={{ aspectRatio: '4 / 3', objectFit: 'cover' }}
                                                    />
                                                    <Card.Body>
                                                        {/* Display payment information if available */}
                                                        {payment && (
                                                            <div className="mb-2">
                                                                <small>
                                                                    <strong>{payment.description}</strong><br />
                                                                    Amount: ₦{payment.amountpaid}<br />
                                                                    Date: {payment.date}<br />
                                                                    Term: {payment.currentterm}
                                                                </small>
                                                            </div>
                                                        )}
                                                        
                                                        {isAdmin ? (
                                                            <div>
                                                                <div className="mb-2">
                                                                    <small>User: {image.userId}</small>
                                                                </div>
                                                                <div className="d-flex flex-row gap-2">
                                                                    <button
                                                                        className="btn btn-success"
                                                                        onClick={() => viewReceipt(CBTCdnUrl + image.userId + "/" + image.name)}
                                                                    >
                                                                        View
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-primary"
                                                                        onClick={() =>
                                                                            downloadReceipt(CBTCdnUrl + image.userId + "/" + image.name, image.name)
                                                                        }
                                                                    >
                                                                        Download
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="d-flex flex-row gap-2">
                                                                <button
                                                                    className="btn btn-success"
                                                                    onClick={() => viewReceipt(CBTCdnUrl + image.userId + "/" + image.name)}
                                                                >
                                                                    View
                                                                </button>
                                                                <button
                                                                    className="btn btn-primary"
                                                                    onClick={() =>
                                                                        downloadReceipt(CBTCdnUrl + image.userId + "/" + image.name, image.name)
                                                                    }
                                                                >
                                                                    Download
                                                                </button>
                                                            </div>
                                                        )}
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        );
                                    })}
                                </Row>
                            </Container>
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