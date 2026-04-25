import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
// import { NavbarComponent } from "../components/Navbar.jsx"; // Unused import removed
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function TermlyFees() {
    const [user, setUser] = useState();
    // const [teacherAuth, setTeacherAuth] = useState([]); // Unused variable removed
    const [classFees, setClassFees] = useState([]);
    const [editedFees, setEditedFees] = useState([]);
    const [newFee, setNewFee] = useState({ creche: '', prenursery1: '', prenursery2: '', nursery1: '', nursery2: '', year1: '', year2: '', year3: '', year4: '', year5: '', year6: '', year7: '', year8: '', year9: '', clubFee: '', prenursery1uniform: '', prenursery2uniform: '', nurseryuniform: '', yearuniform: '', partyfee: '', prenursery1textbook: '', prenursery2textbook: '', nursery1textbook: '', nursery2textbook: '', year1textbook: '', year2textbook: '', year3textbook: '', year4textbook: '', year5textbook: '', year6textbook: '', year7textbook: '', year8textbook: '', year9textbook: '', prenursery1exercisebook: '', prenursery2exercisebook: '', nurseryexercisebook: '', yearexercisebook: '', year6exercisebook: '', year7exercisebook: '', year8exercisebook: '', year9exercisebook: '', excursionfees: '', admissionForm: '', tuitionFee: '', learningResources: '', lessonFee: '', afterSchoolCare: '', busFee: '' }); // State for new fee entry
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
                const [userData, teacherData, classFeesData] = await Promise.all([
                    supabase.from('jmis_userauth').select('email'),
                    supabase.from('jmis_teacherauth').select('email'),
                    supabase.from('jmis_classfees').select('*')
                ]);
                
                // Handle user auth data
                if (userData.error) throw userData.error;
                setUserAuth(userData.data || []);
                
                // Handle teacher auth data
                if (teacherData.error) throw teacherData.error;
                // setTeacherAuth(teacherData.data || []); // Unused variable assignment removed
                
                // Handle class fees data
                if (classFeesData.error) throw classFeesData.error;
                setClassFees(classFeesData.data || []);
                setEditedFees(classFeesData.data || []);
                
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
                toast.error("Failed to fetch data. Please check your internet connection.");
            } finally {
                // Only set loading to false after all verification is complete
                setLoading(false);
            }
        };
        
        initializeData();
    }, [router]);

    // Check if the current user is a teacher
    // const isTeacher = user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email); // Unused variable removed
    
    const handleChange = (index, field) => (e) => {
        const newFees = [...editedFees];
        newFees[index][field] = e.target.value;
        setEditedFees(newFees);
    };

    const handleNewFeeChange = (field) => (e) => {
        setNewFee({ ...newFee, [field]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        for (const fee of editedFees) {
            const { error } = await supabase
                .from('jmis_classfees') // Replace with your actual table name
                .update(fee)
                .eq('id', fee.id); // Assuming 'id' is the primary key
            if (error) console.error(error);
        }
        // Optionally, refetch the class fees after updating
        const { data } = await supabase.from('jmis_classfees').select('*');
        setClassFees(data);
        toast.success("Termly fees successfully updated!!");
        // navigate('/home');
    };

    const handleAddNewFee = async (e) => {
        e.preventDefault(); // Prevent default form submission
        const { error } = await supabase
            .from('jmis_classfees') // Ensure this matches your table name
            .insert([newFee]); // Insert the new fee
        if (error) {
            console.error("Error adding new fee:", error); // Log any errors
            toast.error("Failed to add fee. Please try again."); // Alert user
        } else {
            setClassFees([...classFees, newFee]); // Update local state
            
            setNewFee({ creche: '', prenursery1: '', prenursery2: '', nursery1: '', nursery2: '', year1: '', year2: '', year3: '', year4: '', year5: '', year6: '', year7: '', year8: '', year9: '', clubFee: '', prenursery1uniform: '', prenursery2uniform: '', nurseryuniform: '', yearuniform: '', partyfee: '', prenursery1textbook: '', prenursery2textbook: '', nursery1textbook: '', nursery2textbook: '', year1textbook: '', year2textbook: '', year3textbook: '', year4textbook: '', year5textbook: '', year6textbook: '', year7textbook: '', year8textbook: '', year9textbook: '', prenursery1exercisebook: '', prenursery2exercisebook: '', nurseryexercisebook: '', yearexercisebook: '', year6exercisebook: '', year7exercisebook: '', year8exercisebook: '', year9exercisebook: '', excursionfees: '', admissionForm: '', tuitionFee: '', learningResources: '', lessonFee: '', afterSchoolCare: '', busFee: '' });
            toast.success("Termly fees successfully created!!");
            // router.push('/home');
        }
    };

    // const signOutUser = async () => { // Unused function removed
    //     const { error } = await supabase.auth.signOut();
    //     router.push("/login");
    // };

    const [userauth, setUserAuth] = useState([]); // State for userauth

    return (
        <div className="flex flex-col items-center justify-start min-h-screen py-5 w-full max-w-full">
            <div className="flex flex-col items-center justify-center w-full">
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
                ) : userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                    <div className="my-3 mx-5 w-full">
                        <div className="container-fluid shadow p-5 mt-4" style={{ borderRadius: "8px", backgroundColor: "var(--card-bg, #fff)" }}>
            {/* <h1 className="text-center mb-4" style={{ fontWeight: "bold", color: "#007bff" }}>Update Termly Payments</h1> */}
              <ToastContainer />
                            {/* <NavbarComponent /> */}
                            <h2>Update Termly Fees</h2>
                            {editedFees.length >= 1 ? (
                                <form onSubmit={handleSubmit}>
                                    {editedFees.map((fee, index) => (
                                        <div key={fee.id} className="mb-3">

                                            <label className="form-label mt-3">CRECHE SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.creche} onChange={handleChange(index, 'creche')} />

                                            <label className="form-label mt-3">PRE-NURSERY 1 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.prenursery1} onChange={handleChange(index, 'prenursery1')} />

                                            <label className="form-label mt-3">PRE-NURSERY 2 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.prenursery2} onChange={handleChange(index, 'prenursery2')} />

                                            <label className="form-label mt-3">NURSERY 1 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.nursery1} onChange={handleChange(index, 'nursery1')} />

                                            <label className="form-label mt-3">NURSERY 2 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.nursery2} onChange={handleChange(index, 'nursery2')} />

                                            <label className="form-label mt-3">YEAR 1 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year1} onChange={handleChange(index, 'year1')} />

                                            <label className="form-label mt-3">YEAR 2 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year2} onChange={handleChange(index, 'year2')} />

                                            <label className="form-label mt-3">YEAR 3 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year3} onChange={handleChange(index, 'year3')} />

                                            <label className="form-label mt-3">YEAR 4 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year4} onChange={handleChange(index, 'year4')} />

                                            <label className="form-label mt-3">YEAR 5 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year5} onChange={handleChange(index, 'year5')} />

                                            <label className="form-label mt-3">YEAR 6 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year6} onChange={handleChange(index, 'year6')} />

                                            <label className="form-label mt-3">YEAR 7 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year7} onChange={handleChange(index, 'year7')} />

                                            <label className="form-label mt-3">YEAR 8 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year8} onChange={handleChange(index, 'year8')} />

                                            <label className="form-label mt-3">YEAR 9 SCHOOL FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.year9} onChange={handleChange(index, 'year9')} />

                                            <label className="form-label mt-3">CLUB FEE</label>
                                            <input type="number" className="form-control elegant-input shadow" value={fee.clubFee} onChange={handleChange(index, 'clubFee')} />

                                            <label className="form-label mt-3">Pre-Nursery 1 Uniform:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery1uniform} onChange={handleChange(index, 'prenursery1uniform')} />

                                            <label className="form-label mt-3">Pre-Nursery 2 Uniform:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery2uniform} onChange={handleChange(index, 'prenursery2uniform')} />

                                            <label className="form-label mt-3">Nursery Uniform:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.nurseryuniform} onChange={handleChange(index, 'nurseryuniform')} />

                                            <label className="form-label mt-3">YEAR Uniform:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.yearuniform} onChange={handleChange(index, 'yearuniform')} />

                                            <label className="form-label mt-3">Party Fee:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.partyfee} onChange={handleChange(index, 'partyfee')} />

                                            <label className="form-label mt-3">Pre-Nursery 1 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery1textbook} onChange={handleChange(index, 'prenursery1textbook')} />

                                            <label className="form-label mt-3">Pre-Nursery 2 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery2textbook} onChange={handleChange(index, 'prenursery2textbook')} />

                                            <label className="form-label mt-3">Nursery 1 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.nursery1textbook} onChange={handleChange(index, 'nursery1textbook')} />

                                            <label className="form-label mt-3">Nursery 2 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.nursery2textbook} onChange={handleChange(index, 'nursery2textbook')} />

                                            <label className="form-label mt-3">Year 1 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year1textbook} onChange={handleChange(index, 'year1textbook')} />

                                            <label className="form-label mt-3">Year 2 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year2textbook} onChange={handleChange(index, 'year2textbook')} />

                                            <label className="form-label mt-3">Year 3 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year3textbook} onChange={handleChange(index, 'year3textbook')} />

                                            <label className="form-label mt-3">Year 4 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year4textbook} onChange={handleChange(index, 'year4textbook')} />

                                            <label className="form-label mt-3">Year 5 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year5textbook} onChange={handleChange(index, 'year5textbook')} />

                                            <label className="form-label mt-3">Year 6 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year6textbook} onChange={handleChange(index, 'year6textbook')} />

                                            <label className="form-label mt-3">Year 7 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year7textbook} onChange={handleChange(index, 'year7textbook')} />

                                            <label className="form-label mt-3">Year 8 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year8textbook} onChange={handleChange(index, 'year8textbook')} />

                                            <label className="form-label mt-3">Year 9 Textbook:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year9textbook} onChange={handleChange(index, 'year9textbook')} />

                                            <label className="form-label mt-3">Pre-Nursery 1 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery1exercisebook} onChange={handleChange(index, 'prenursery1exercisebook')} />

                                            <label className="form-label mt-3">Pre-Nursery 2 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.prenursery2exercisebook} onChange={handleChange(index, 'prenursery2exercisebook')} />

                                            <label className="form-label mt-3">Nursery Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.nurseryexercisebook} onChange={handleChange(index, 'nurseryexercisebook')} />

                                            <label className="form-label mt-3">Year Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.yearexercisebook} onChange={handleChange(index, 'yearexercisebook')} />

                                            <label className="form-label mt-3">Year 6 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year6exercisebook} onChange={handleChange(index, 'year6exercisebook')} />

                                            <label className="form-label mt-3">Year 7 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year7exercisebook} onChange={handleChange(index, 'year7exercisebook')} />

                                            <label className="form-label mt-3">Year 8 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year8exercisebook} onChange={handleChange(index, 'year8exercisebook')} />

                                            <label className="form-label mt-3">Year 9 Exercise Book:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.year9exercisebook} onChange={handleChange(index, 'year9exercisebook')} />

                                            <label className="form-label mt-3">Excursion Fees:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.excursionfees} onChange={handleChange(index, 'excursionfees')} />

                                            <label className="form-label mt-3">Club Fee:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.clubFee} onChange={handleChange(index, 'clubFee')} />

                                            <label className="form-label mt-3">Admission Form:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.admissionForm} onChange={handleChange(index, 'admissionForm')} />

                                            <label className="form-label mt-3">Tuition Fee:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.tuitionFee} onChange={handleChange(index, 'tuitionFee')} />

                                            <label className="form-label mt-3">Learning Resources:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.learningResources} onChange={handleChange(index, 'learningResources')} />

                                            <label className="form-label mt-3">Lesson Fee:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.lessonFee} onChange={handleChange(index, 'lessonFee')} />

                                            <label className="form-label mt-3">After School Care:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.afterSchoolCare} onChange={handleChange(index, 'afterSchoolCare')} />

                                            <label className="form-label mt-3">Bus Fee:</label>
                                            <input type="text" className="form-control elegant-input shadow" value={fee.busFee} onChange={handleChange(index, 'busFee')} />
                                        </div>
                                    ))}
                                    {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                                        <button type="submit" className="btn btn-success">Update Fees</button>
                                    ) : (
                                        <button className="btn" disabled>Only For Admins</button>
                                    )}
                                </form>
                            ) : (
                                <form onSubmit={handleAddNewFee}>
                                    <div className="mb-3">
                                        <label className="form-label mt-3">CRECHE SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.creche} onChange={handleNewFeeChange('creche')} />

                                        <label className="form-label mt-3">PRE-NURSERY 1 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.prenursery1} onChange={handleNewFeeChange('prenursery1')} />

                                        <label className="form-label mt-3">PRE-NURSERY 2 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.prenursery2} onChange={handleNewFeeChange('prenursery2')} />

                                        <label className="form-label mt-3">NURSERY 1 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.nursery1} onChange={handleNewFeeChange('nursery1')} />

                                        <label className="form-label mt-3">NURSERY 2 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.nursery2} onChange={handleNewFeeChange('nursery2')} />

                                        <label className="form-label mt-3">YEAR 1 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year1} onChange={handleNewFeeChange('year1')} />

                                        <label className="form-label mt-3">YEAR 2 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year2} onChange={handleNewFeeChange('year2')} />

                                        <label className="form-label mt-3">YEAR 3 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year3} onChange={handleNewFeeChange('year3')} />

                                        <label className="form-label mt-3">YEAR 4 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year4} onChange={handleNewFeeChange('year4')} />

                                        <label className="form-label mt-3">YEAR 5 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year5} onChange={handleNewFeeChange('year5')} />

                                        <label className="form-label mt-3">YEAR 6 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year6} onChange={handleNewFeeChange('year6')} />

                                        <label className="form-label mt-3">YEAR 7 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year7} onChange={handleNewFeeChange('year7')} />

                                        <label className="form-label mt-3">YEAR 8 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year8} onChange={handleNewFeeChange('year8')} />

                                        <label className="form-label mt-3">YEAR 9 SCHOOL FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.year9} onChange={handleNewFeeChange('year9')} />

                                        <label className="form-label mt-3">CLUB FEE</label>
                                        <input type="number" className="form-control elegant-input shadow" value={newFee.clubFee} onChange={handleNewFeeChange('clubFee')} />

                                        <label className="form-label mt-3">Pre-Nursery 1 Uniform:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery1uniform} onChange={handleNewFeeChange('prenursery1uniform')} />

                                        <label className="form-label mt-3">Pre-Nursery 2 Uniform:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery2uniform} onChange={handleNewFeeChange('prenursery2uniform')} />

                                        <label className="form-label mt-3">Nursery Uniform:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.nurseryuniform} onChange={handleNewFeeChange('nurseryuniform')} />

                                        <label className="form-label mt-3">YEAR Uniform:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.yearuniform} onChange={handleNewFeeChange('yearuniform')} />

                                        <label className="form-label mt-3">Party Fee:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.partyfee} onChange={handleNewFeeChange('partyfee')} />

                                        <label className="form-label mt-3">Pre-Nursery 1 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery1textbook} onChange={handleNewFeeChange('prenursery1textbook')} />

                                        <label className="form-label mt-3">Pre-Nursery 2 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery2textbook} onChange={handleNewFeeChange('prenursery2textbook')} />

                                        <label className="form-label mt-3">Nursery 1 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.nursery1textbook} onChange={handleNewFeeChange('nursery1textbook')} />

                                        <label className="form-label mt-3">Nursery 2 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.nursery2textbook} onChange={handleNewFeeChange('nursery2textbook')} />

                                        <label className="form-label mt-3">Year 1 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year1textbook} onChange={handleNewFeeChange('year1textbook')} />

                                        <label className="form-label mt-3">Year 2 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year2textbook} onChange={handleNewFeeChange('year2textbook')} />

                                        <label className="form-label mt-3">Year 3 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year3textbook} onChange={handleNewFeeChange('year3textbook')} />

                                        <label className="form-label mt-3">Year 4 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year4textbook} onChange={handleNewFeeChange('year4textbook')} />

                                        <label className="form-label mt-3">Year 5 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year5textbook} onChange={handleNewFeeChange('year5textbook')} />

                                        <label className="form-label mt-3">Year 6 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year6textbook} onChange={handleNewFeeChange('year6textbook')} />

                                        <label className="form-label mt-3">Year 7 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year7textbook} onChange={handleNewFeeChange('year7textbook')} />

                                        <label className="form-label mt-3">Year 8 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year8textbook} onChange={handleNewFeeChange('year8textbook')} />

                                        <label className="form-label mt-3">Year 9 Textbook:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year9textbook} onChange={handleNewFeeChange('year9textbook')} />

                                        <label className="form-label mt-3">Pre-Nursery 1 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery1exercisebook} onChange={handleNewFeeChange('prenursery1exercisebook')} />

                                        <label className="form-label mt-3">Pre-Nursery 2 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.prenursery2exercisebook} onChange={handleNewFeeChange('prenursery2exercisebook')} />

                                        <label className="form-label mt-3">Nursery Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.nurseryexercisebook} onChange={handleNewFeeChange('nurseryexercisebook')} />

                                        <label className="form-label mt-3">Year Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.yearexercisebook} onChange={handleNewFeeChange('yearexercisebook')} />

                                        <label className="form-label mt-3">Year 6 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year6exercisebook} onChange={handleNewFeeChange('year6exercisebook')} />

                                        <label className="form-label mt-3">Year 7 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year7exercisebook} onChange={handleNewFeeChange('year7exercisebook')} />

                                        <label className="form-label mt-3">Year 8 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year8exercisebook} onChange={handleNewFeeChange('year8exercisebook')} />

                                        <label className="form-label mt-3">Year 9 Exercise Book:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.year9exercisebook} onChange={handleNewFeeChange('year9exercisebook')} />

                                        <label className="form-label mt-3">Excursion Fees:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.excursionfees} onChange={handleNewFeeChange('excursionfees')} />

                                        <label className="form-label mt-3">Club Fee:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.clubFee} onChange={handleNewFeeChange('clubFee')} />

                                        <label className="form-label mt-3">Admission Form:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.admissionForm} onChange={handleNewFeeChange('admissionForm')} />

                                        <label className="form-label mt-3">Tuition Fee:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.tuitionFee} onChange={handleNewFeeChange('tuitionFee')} />

                                        <label className="form-label mt-3">Learning Resources:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.learningResources} onChange={handleNewFeeChange('learningResources')} />

                                        <label className="form-label mt-3">Lesson Fee:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.lessonFee} onChange={handleNewFeeChange('lessonFee')} />

                                        <label className="form-label mt-3">After School Care:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.afterSchoolCare} onChange={handleNewFeeChange('afterSchoolCare')} />

                                        <label className="form-label mt-3">Bus Fee:</label>
                                        <input type="text" className="form-control elegant-input shadow" value={newFee.busFee} onChange={handleNewFeeChange('busFee')} />
                                    </div>
                                    {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
                                        <button type="submit" className="btn btn-success">Add Fee</button>
                                    ) : (
                                        <button className="btn" disabled>Only For Admins</button>
                                    )}
                                </form>
                            )}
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
    )
}