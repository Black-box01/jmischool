// Importing necessary libraries and modules
import React, { useEffect, useState } from 'react';
// import { NavbarComponent } from '../components/Navbar'; // Unused import removed
import { useRouter } from "next/router";
import { supabase } from '../supabaseClient';
import '../styles/settings.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Modal from 'react-bootstrap/Modal';
import { logAction } from '../api/auditLog';
import { DEV_EMAILS } from '../utils/authUtils';
// import XLSX from 'xlsx'; // Unused import removed

// Main Settings Component
function Setting() {
  // State for managing user and various settings
  const [user, setUser] = useState();
  const [teacherAuth, setTeacherAuth] = useState([]);
  const [session, setSession] = useState('');
  const [term, setTerm] = useState('');
  const [nextTermBegins, setNextTermBegins] = useState('');
  const [nextTermFees, setNextTermFees] = useState(0);
  const [classFees, setClassFees] = useState([]);
  const [schoolOpened, setSchoolOpened] = useState(0);
  const [checkResult, setCheckResult] = useState(""); // State for storing checkResult date
  const [heroContent, setHeroContent] = useState([{ image: '', heading: '', content: '' }]);
  const [aboutContent, setAboutContent] = useState({ text: '', text2: '', details: [{ heading: '', content: '' }] });
  const [newDetailHeading, setNewDetailHeading] = useState('');
const [newDetailContent, setNewDetailContent] = useState('');
  const [facilitiesContent, setFacilitiesContent] = useState([{ image: '', heading: '', content: '' }]);
  const [galleryContent, setGalleryContent] = useState([{ image: '', content: '' }]);
  const [testimonialContent, setTestimonialContent] = useState([{ text: '', image: '' }]);
  const [contactContent, setContactContent] = useState({ email: '', phone: '', address: '' });
  const [adminEmail, setAdminEmail] = useState(''); // State for admin email
  // const [image, setImage] = useState(null); // Unused state removed
  const [loading, setLoading] = useState(false); // State for tracking loading state
  const [userauth, setUserAuth] = useState([]); // State for userauth
  const [cbtPassword, setCbtPassword] = useState(''); // State for cbtPassword
  const [showPassword, setShowPassword] = useState(false); 
  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }  const [devAuth, setDevAuth] = useState([]);  const [lockResult, setLockResult] = useState(false); // Default to false

  // Developer check: DEV_EMAILS list or devauth table (same logic as FullStudent)
  const isDevUser = DEV_EMAILS.includes((user?.user_metadata?.email || '').toLowerCase()) ||
    (devAuth || []).some((auth) => (auth.email || '').toLowerCase() === (user?.user_metadata?.email || '').toLowerCase());

  // Fetch user data from Supabase
  useEffect(() => {
    const getUserData = async () => {
      const {
        data: { user },
        // error, // Unused variable removed
      } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
      }
    };

    const fetchTeacherAuth = async () => {
      try {
        const { data, error } = await supabase
          .from('jmis_teacherauth')
          .select('email');
        if (error) throw error;
        setTeacherAuth(data);
      } catch (error) {}
    };

    const fetchData = async () => {
      try {
        const { data: settings } = await supabase
        .from('jmis_settings')
        .select('*')
        .single();

      if (settings) {
        setSession(settings.session || '');
        setTerm(settings.term || '');
        setNextTermBegins(settings.nextTermBegins || '');
        setNextTermFees(settings.nextTermFees || 0);
        setSchoolOpened(settings.schoolOpened || 0);
        setCheckResult(settings.checkResult || '');
        setHeroContent(settings.heroContent || [{ image: '', heading: '', content: '' }]);
        setFacilitiesContent(settings.facilitiesContent || [{ image: '', heading: '', content: '' }]);
        setGalleryContent(settings.galleryContent || [{ image: '', content: '' }]);
        setTestimonialContent(settings.testimonialContent || [{ text: '', image: '' }]);
        // Fix the aboutContent initialization to ensure details array exists
        setAboutContent({
          text: settings.aboutContent?.text || '',
          text2: settings.aboutContent?.text2 || '',
          details: settings.aboutContent?.details || [{ heading: '', content: '' }]
        });
        setContactContent(settings.contactContent || { email: '', phone: '', address: '' });
        setAdminEmail(settings.adminEmail || ''); // Set admin email
        setCbtPassword(settings.cbtPassword || '');
        setLockResult(settings.lockResult || false); // Fetch lockResult value
      }
      
      // Fetch class-specific fees
      try {
        const { data: classFeesData, error: classFeesError } = await supabase
          .from('jmis_class_specific_fees')
          .select('*');
          
        if (classFeesError) throw classFeesError;
        
        setClassFees(Array.isArray(classFeesData) ? classFeesData.map(fee => ({
                ...fee,
                next_term_fees: fee.next_term_fees || 0
              })) : []);
      } catch (feeError) {
        console.error('Error fetching class fees:', feeError);
        toast.error('Error fetching class fees');
      }
      } catch (e) {
      console.error('Error fetching data:', e);
      }
    };

    const fetchUserAuth = async () => {
      try {
        const { data, error } = await supabase
          .from('jmis_userauth') // Assuming 'userauth' is the table name
          .select('email');
        if (error) throw error;
        setUserAuth(data); // Set userauth from Supabase
      } catch (error) {
        toast.error("Failed to fetch data. Please check your internet connection."); // Added alert for fetch failure
      }
    };

    const fetchDevAuth = async () => {
      try {
        const { data, error } = await supabase
          .from('devauth')
          .select('*');
        if (error) throw error;
        setDevAuth(data);
      } catch (error) {
        toast.error("Failed to fetch developer data. Please check your internet connection.");
      }
    };

    fetchDevAuth();
    fetchUserAuth();
    fetchTeacherAuth();
    getUserData();
    fetchData();
  }, []);

  // If user is a teacher, redirect to home
  useEffect(() => {
    const isTeacher = user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email);
    if (isTeacher) {
      if (isRouterAvailable) {
        router.push('/home');
      } else {
        // Fallback to window.location for cases where router is not available
        window.location.href = '/home';
      }
    }
  }, [user, teacherAuth]);

  // Function to upload an image to Supabase storage and return its public URL
const uploadImage = async (file, fileName) => {
  try {
    const { /* data, */ error } = await supabase.storage.from("setting").upload(fileName, file);
    if (error) throw error;

    // Generate the public URL of the uploaded file
    const { publicUrl, error: urlError } = supabase.storage.from("setting").getPublicUrl(fileName);
    if (urlError) throw urlError;
    return publicUrl;
  } catch (err) {
    console.error(err);
    toast.error('Error uploading image: ' + err.message);
  }
};

// Utility function to handle uploading images for content arrays
const processImages = async (contentArray) => {
  return await Promise.all(
    contentArray.map(async (item) => {
      if (item.image && item.image.startsWith("data:")) {
        const base64Response = await fetch(item.image); // Fetch base64 image
        const blob = await base64Response.blob(); // Convert it to a Blob
        const fileExt = blob.type.split("/").pop(); // Extract file extension from Blob type
        const fileName = `${Date.now()}.${fileExt}`; // Generate a unique filename for the image
        const file = new File([blob], fileName, { type: blob.type }); // Convert Blob to File
        await uploadImage(file, fileName); // Upload and get public URL
        return { ...item, image: fileName }; // Update item with the uploaded image's filename
      }
      return item;
    })
  );
};

// Function to handle saving/updating settings, including heroContent which may contain images
  const handleSave = async () => {
    setLoading(true); // Set loading state to true
    try {
      // Process images for heroContent, facilitiesContent, galleryContent, and testimonialContent
      const updatedHeroContent = await processImages(heroContent);
      const updatedFacilitiesContent = await processImages(facilitiesContent);
      const updatedGalleryContent = await processImages(galleryContent);
      const updatedTestimonialContent = await processImages(testimonialContent);

      // Prepare data to save in the database
      const settingsData = {
        session,
        term,
        nextTermBegins,
        nextTermFees,
        schoolOpened,
        aboutContent,
        checkResult, 
        heroContent: updatedHeroContent,
        facilitiesContent: updatedFacilitiesContent,
        galleryContent: updatedGalleryContent,
        testimonialContent: updatedTestimonialContent,
        contactContent,
        adminEmail,
        cbtPassword,
        use_class_specific_fees: true, // Enable class-specific fees
        user_id: user.id,
      };
    // Check if settings for the user already exist
    const { data: existingSettingsData, error: fetchError } = await supabase.from('jmis_settings').select('*').eq('user_id', user.id);
    
    if (fetchError) {
      console.error('Error fetching existing settings:', fetchError);
      throw fetchError;
    }
    
    // Use the first row if data exists, otherwise null
    const existingSettings = existingSettingsData && existingSettingsData.length > 0 ? existingSettingsData[0] : null;
    
    const query = existingSettings
      ? supabase.from('jmis_settings').update(settingsData).eq('user_id', user.id) // Update existing settings
      : supabase.from('jmis_settings').insert([settingsData]); // Insert new settings if none exist

          const { error: saveError } = await query;
      if (saveError) {
        console.error('Error saving settings:', saveError);
        throw saveError;
      }
      
      // Save class-specific fees
      for (const fee of classFees) {
        const { error: feeError } = await supabase
          .from('jmis_class_specific_fees')
          .update({ next_term_fees: fee.next_term_fees })
          .eq('class_name', fee.class_name);
          
        if (feeError) {
          console.error('Error saving class fee:', feeError);
          toast.error(`Error saving fee for ${fee.class_name}`);
        }
      }

    toast.success('Settings saved successfully!');
    
    // Audit: settings saved
    logAction(supabase, {
      email: user?.user_metadata?.email,
      role: 'admin',
      action: 'settings_save',
      targetTable: 'jmis_settings',
      details: { session, term },
    });
  } catch (e) {
    console.error('Error saving settings:', e);
    toast.error('Failed to save settings. Please try again.');
  } finally {
      setLoading(false); // Set loading state to false
  }
};

// ---------- F3/F5: Start New Session (archive results + optional promotion) ----------
const CLASS_SEQUENCE = [
  'Creche', 'PreNursery1', 'PreNursery2', 'Nursery 1', 'Nursery 2',
  'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6',
  'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12',
];

const [showSessionModal, setShowSessionModal] = useState(false);
const [newSessionLabel, setNewSessionLabel] = useState('');
const [promoteStudents, setPromoteStudents] = useState(true);
const [promotionPreview, setPromotionPreview] = useState([]);
const [runningSession, setRunningSession] = useState(false);
// New sessions also hand out fresh result tokens (6 random uppercase letters) and reset Token Count to 5
const [rotateTokens, setRotateTokens] = useState(true);

const normalizeCls = (v) => (v || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const buildPromotionPreview = async () => {
  try {
    const { data, error } = await supabase.from('jmis_student').select('id, name, class');
    if (error) throw error;
    setPromotionPreview((data || []).map((s) => {
      const idx = CLASS_SEQUENCE.findIndex((c) => normalizeCls(c) === normalizeCls(s.class));
      const next = idx >= 0 && idx < CLASS_SEQUENCE.length - 1 ? CLASS_SEQUENCE[idx + 1] : null;
      return { id: s.id, name: s.name, from: s.class, to: next || s.class, held: !next };
    }));
  } catch (e) {
    console.error('Promotion preview failed:', e);
    toast.error('Failed to build promotion preview');
  }
};

// Copy all jmis_result rows into jmis_result_history (paged, raw passthrough).
// Deletes the source rows ONLY after the inserted count matches the source count.
const archiveResultsToHistory = async () => {
  let from = 0;
  let sourceCount = 0;
  let insertedOk = 0;
  for (;;) {
    const { data, error } = await supabase.from('jmis_result').select('*').range(from, from + 999);
    if (error) throw error;
    const rows = data || [];
    if (rows.length === 0) break;
    sourceCount += rows.length;
    for (let i = 0; i < rows.length; i += 500) {
      // drop id so the history table assigns fresh keys; keep every other column raw
      const chunk = rows.slice(i, i + 500).map(({ id, ...rest }) => ({ ...rest, archived_session: session }));
      const { error: insErr } = await supabase.from('jmis_result_history').insert(chunk);
      if (insErr) throw insErr;
      insertedOk += chunk.length;
    }
    if (rows.length < 1000) break;
    from += 1000;
  }
  if (insertedOk !== sourceCount) {
    throw new Error(`Archive verification failed (${insertedOk}/${sourceCount} rows copied) — nothing was deleted`);
  }
  if (sourceCount > 0) {
    const { error: delErr } = await supabase.from('jmis_result').delete().not('id', 'is', null);
    if (delErr) throw delErr;
  }
  return sourceCount;
};

// Bulk class upgrade, one query per transition, highest class first so no
// student is promoted twice in the same run. Top class (Year 12) is held back.
const promoteAllStudents = async () => {
  let moved = 0;
  for (let i = CLASS_SEQUENCE.length - 2; i >= 0; i--) {
    const fromCls = CLASS_SEQUENCE[i];
    const toCls = CLASS_SEQUENCE[i + 1];
    const { data, error } = await supabase
      .from('jmis_student')
      .update({ class: toCls })
      .eq('class', fromCls)
      .select('id');
    if (error) throw error;
    moved += (data || []).length;
  }
  return moved;
};

// Random 6-character uppercase token (letters only — unambiguous to read out
// over the phone, and matches the "uppercase six characters" requirement).
const genUpperToken = () => {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let t = '';
  for (let i = 0; i < 6; i++) t += ABC[Math.floor(Math.random() * ABC.length)];
  return t;
};

// Give every student a brand-new token and reset every result-view counter to 5.
// Runs BEFORE the archive step so jmis_result_history rows (and the fresh
// jmis_result rows created during result entry, which copy the student token)
// all line up with the new token.
const rotateStudentTokens = async () => {
  const { data: rows, error } = await supabase.from('jmis_student').select('id, name');
  if (error) throw error;
  const used = new Set();
  let count = 0;
  for (const s of rows || []) {
    let t = genUpperToken();
    while (used.has(t)) t = genUpperToken(); // keep tokens unique within this batch
    used.add(t);
    const { error: stErr } = await supabase.from('jmis_student').update({ token: t }).eq('id', s.id);
    if (stErr) throw stErr;
    // sync any existing result rows to the same new token + 5 remaining uses
    const { error: rsErr } = await supabase
      .from('jmis_result')
      .update({ token: t, tokenCount: 5 })
      .eq('studentId', s.id);
    if (rsErr) throw rsErr;
    count++;
  }
  // reset the counter on any result row whose student record no longer exists
  const { error: bulkErr } = await supabase.from('jmis_result').update({ tokenCount: 5 }).neq('tokenCount', 5);
  if (bulkErr) throw bulkErr;
  return count;
};

const handleStartNewSession = async () => {
  if (!newSessionLabel.trim()) {
    toast.warn('Enter the new session label first');
    return;
  }
  const previousSession = session;
  setRunningSession(true);
  try {
    // 1. Rotate student tokens + reset token counts (runs before the archive so
    // archived history carries the new tokens too)
    let rotated = 0;
    if (rotateTokens) {
      rotated = await rotateStudentTokens();
      logAction(supabase, {
        email: user?.user_metadata?.email,
        role: 'admin',
        action: 'student_token_rotation',
        targetTable: 'jmis_student',
        details: { previousSession, studentsRotated: rotated, tokenCountReset: 5 },
      });
    }

    // 2. Archive current results (abort-safe: delete only after verified copy)
    const archived = await archiveResultsToHistory();
    logAction(supabase, {
      email: user?.user_metadata?.email,
      role: 'admin',
      action: 'results_archive',
      targetTable: 'jmis_result_history',
      details: { previousSession, rowsArchived: archived },
    });

    // 3. Optional class promotion
    let moved = 0;
    if (promoteStudents) {
      moved = await promoteAllStudents();
      logAction(supabase, {
        email: user?.user_metadata?.email,
        role: 'admin',
        action: 'student_promotion',
        targetTable: 'jmis_student',
        details: { previousSession, studentsPromoted: moved },
      });
    }

    // 4. Update settings: new session, reset term, append session history
    const { data: cur } = await supabase.from('jmis_settings').select('session_history').eq('user_id', user.id).maybeSingle();
    const history = Array.isArray(cur?.session_history) ? cur.session_history : [];
    history.push({ session: previousSession, endedAt: new Date().toISOString(), resultsArchived: archived });
    const { error: setErr } = await supabase
      .from('jmis_settings')
      .update({ session: newSessionLabel.trim(), term: '1st Term', session_history: history })
      .eq('user_id', user.id);
    if (setErr) throw setErr;

    setSession(newSessionLabel.trim());
    setTerm('1st Term');

    toast.success(`New session started — ${rotated} student tokens rotated, ${archived} result rows archived, ${moved} students promoted`);
    setShowSessionModal(false);
    setNewSessionLabel('');
    setPromotionPreview([]);
  } catch (e) {
    console.error('New session run failed:', e);
    toast.error('New session failed: ' + e.message);
  } finally {
    setRunningSession(false);
  }
};

// Function to add a new item to the heroContent array
const addHeroItem = () => {
  setHeroContent([...heroContent, { image: '', heading: '', content: '' }]);
};

  // Function to remove a hero item
  const removeHeroItem = (index) => {
    setHeroContent(heroContent.filter((_, idx) => idx !== index));
  };

  // Funtion to add a new item to the aboutContent details array
const addDetailsItems = (newItems) => {
  setAboutContent((prevState) => ({
    ...prevState,
    details: [...prevState.details, ...newItems]
  }));
};

// const removeDetailsItems = (condition) => { // Unused function removed
//   setAboutContent((prevState) => ({
//     ...prevState,
//     details: prevState.details.filter(item => !condition(item))
//   }));
// };

const handleAddDetail = () => {
  addDetailsItems([{ heading: newDetailHeading, content: newDetailContent }]);
  setNewDetailHeading('');
  setNewDetailContent('');
};

const handleRemoveDetail = (index) => {
  const newDetails = aboutContent.details.filter((_, i) => i !== index);
  setAboutContent({ ...aboutContent, details: newDetails });
};

   // Function to add a new facilities item
  const addFacilityItem = () => {
    setFacilitiesContent([...facilitiesContent, { image: '', heading: '', content: '' }]);
  };

  // Function to remove a facility item
  const removeFacilityItem = (index) => {
    setFacilitiesContent(facilitiesContent.filter((_, idx) => idx !== index));
  };

  // Function to add a new testimonial item
  const addTestimonialItem = () => {
    setTestimonialContent([...testimonialContent, { text: '', image: '' }]);
  };

  // Function to remove a testimonial item
  const removeTestimonialItem = (index) => {
    setTestimonialContent(testimonialContent.filter((_, idx) => idx !== index));
  };

  // Function to add a new gallery item
  const addGalleryItem = () => {
    setGalleryContent([...galleryContent, { image: '', content: '' }]);
  };

  // Function to remove a gallery item
  const removeGalleryItem = (index) => {
    setGalleryContent(galleryContent.filter((_, idx) => idx !== index));
  };

  const getPublicUrl = 'https://btnatydmfunhwgoeguus.supabase.co/storage/v1/object/public/setting//'

  // Function to update class fees
  const updateClassFee = (className, newFee) => {
    setClassFees(prevFees => 
      prevFees.map(fee => 
        fee.class_name === className 
          ? { ...fee, next_term_fees: newFee === '' ? 0 : parseFloat(newFee) || 0 } 
          : fee
      )
    );
  };

  return (
    <div className="settings-container">
      <div className="settings-card">
        {(userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email)) ? (
          <div>
            {/* <NavbarComponent /> */}
                  <ToastContainer />
              <h1 className="settings-heading">Settings</h1>

              {/* General Settings Input Fields (Session, Term, Next Term Begins, Fees, School Opened) */}
              <div className="settings-section">
              <h2 className="settings-subheading">General Settings</h2>
              <div className="settings-input-group">
                  <label>Session:</label>
                  <input
                    type="text"
                    placeholder="Session"
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                  className="settings-input"
                  />
                </div>
                <div className="settings-input-group">
                  <label>Term:</label>
                  <input
                    type="text"
                    placeholder="Term"
                    value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  className="settings-input"
                  />
              </div>
                <div className="settings-input-group">
                  <label>School Opened Days:</label>
                  <input
                    type="number"
                    placeholder="School Opened"
                    value={schoolOpened}
                    onChange={(e) => setSchoolOpened(Number(e.target.value))}
                  className="settings-input"
                  />
              </div>
              <div>
                <label htmlFor="checkResult">Check Result Date:</label>
                <input
                  type="date"
                  id="checkResult"
                  value={checkResult}
                  onChange={(e) => setCheckResult(e.target.value)}
                />
              </div>
                <div className="settings-input-group">
                  <label>Next Term Begins:</label>
                  <input
                    type="text"
                    placeholder="Next Term Begins"
                    value={nextTermBegins}
                  onChange={(e) => setNextTermBegins(e.target.value)}
                  className="settings-input"
                  />
                </div>
                {/* <div className="settings-input-group">
                  <label>Next Term Fees:</label>
                  <input
                    type="number"
                    placeholder="Next Term Fees"
                    value={nextTermFees}
                    onChange={(e) => setNextTermFees(Number(e.target.value))}
                  className="settings-input"
                  />
                </div> */}
                <div className="settings-input-group">
                  <label>Admin Email:</label>
                  <input
                    type="email"
                    placeholder="Admin Email for Notifications"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="settings-input"
                  />
                </div>
               <div className="settings-input-group">
                <label>CBT Exam Password:</label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="CBT Exam Password"
                    value={cbtPassword}
                    onChange={(e) => setCbtPassword(e.target.value)}
                    className="settings-input"
                  />
                  <button
                    type="button"
                    className="toggle-password-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {devAuth && devAuth.some && devAuth.some((auth) => auth.email === user?.user_metadata?.email) && (
                <div className="settings-input-group">
                  <label>Lock Result:</label>
                  <div className="switch-container">
                    <input
                      type="checkbox"
                      id="lockResultSwitch"
                      checked={lockResult}
                      onChange={async () => {
                        try {
                          const newLockResult = !lockResult; // Toggle the value
                          setLockResult(newLockResult); // Update state

                          // Save the updated value to Supabase
                          const { error } = await supabase
                            .from('jmis_settings')
                            .update({ lockResult: newLockResult })
                            .eq('user_id', user.id);

                          if (error) throw error;

                          toast.success(`Lock Result set to ${newLockResult}`);
                        } catch (err) {
                          console.error('Error updating lock result:', err);
                          toast.error('Failed to update lock result. Please try again.');
                        }
                      }}
                    />
                    <label
                      htmlFor="lockResultSwitch"
                      className={`switch ${lockResult ? 'switch-on' : 'switch-off'}`}
                    >
                      {lockResult ? 'Lock' : ''}
                    </label>
                  </div>
                </div>
              )}

              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}
              </div>

              {/* F3/F5: Academic Session Manager — developers only */}
              {isDevUser && (
              <div className="settings-section" style={{ border: '1px solid #e0a800', borderRadius: 8, padding: 16, marginBottom: 24 }}>
                <h2 className="settings-subheading">Academic Session Manager</h2>
                <p>
                  Starting a new session copies <b>all results</b> into the result history (viewable later by
                  session &amp; term), optionally <b>promotes every student</b> to the next class
                  (Year 12 students are held back), hands out <b>fresh access tokens</b> and resets the term to
                  <b> 1st Term</b>.
                  Download a backup from Data Tools first.
                </p>
                <button className="btn btn-warning" onClick={() => { setShowSessionModal(true); buildPromotionPreview(); }}>
                  Start New Session…
                </button>

                <Modal show={showSessionModal} onHide={() => setShowSessionModal(false)} size="lg" centered>
                  <Modal.Header closeButton>
                    <Modal.Title className="fs-5">Confirm — Start New Session</Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    <div className="mb-3">
                      <label className="form-label">New Session Label</label>
                      <input
                        type="text"
                        className="settings-input"
                        style={{ width: '100%' }}
                        placeholder="e.g. 2026/2027"
                        value={newSessionLabel}
                        onChange={(e) => setNewSessionLabel(e.target.value)}
                      />
                    </div>
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input" type="checkbox" id="promoteCheck"
                        checked={promoteStudents} onChange={(e) => setPromoteStudents(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="promoteCheck">
                        Promote all students to the next class
                      </label>
                    </div>
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input" type="checkbox" id="rotateTokenCheck"
                        checked={rotateTokens} onChange={(e) => setRotateTokens(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="rotateTokenCheck">
                        Regenerate all student tokens — random 6-character uppercase, Token Count reset to 5
                      </label>
                    </div>

                    <div className="mb-2 fw-bold">This will:</div>
                    <ul className="mb-3">
                      <li>Archive all current results for session <b>{session || '(current)'}</b> into history</li>
                      {promoteStudents && <li>Upgrade every student one class (preview below)</li>}
                      {rotateTokens && <li>Give every student a <b>new random 6-character uppercase token</b> and set every <b>Token Count to 5</b></li>}
                      <li>Set session to <b>{newSessionLabel || '(new label)'}</b> and term to <b>1st Term</b></li>
                    </ul>

                    {promoteStudents && promotionPreview.length > 0 && (
                      <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid #ddd', borderRadius: 6, padding: 8, fontSize: 13 }}>
                        <div className="fw-bold mb-1">Promotion preview ({promotionPreview.length} students):</div>
                        {promotionPreview.slice(0, 50).map((p) => (
                          <div key={p.id} className="d-flex justify-content-between">
                            <span>{p.name}</span>
                            <span>{p.from} → {p.to}{p.held ? ' (held back — top class)' : ''}</span>
                          </div>
                        ))}
                        {promotionPreview.length > 50 && <div className="text-muted">…and {promotionPreview.length - 50} more</div>}
                      </div>
                    )}
                  </Modal.Body>
                  <Modal.Footer>
                    <button className="btn btn-secondary" onClick={() => setShowSessionModal(false)} disabled={runningSession}>Cancel</button>
                    <button
                      className="btn btn-warning"
                      disabled={runningSession || !newSessionLabel.trim()}
                      onClick={handleStartNewSession}
                    >
                      {runningSession ? 'Running… (do not close this page)' : 'Confirm & Start New Session'}
                    </button>
                  </Modal.Footer>
                </Modal>
              </div>
              )}
              
              {/* Class-Specific Fees Section */}
              <div className="settings-section">
                <h2 className="settings-subheading">Class-Specific Next Term Fees</h2>
                <p>Set different fees for each class level:</p>
                <div className="class-fees-container">
                  {classFees && classFees.length > 0 ? (
                    classFees.map((fee, index) => (
                      <div key={index} className="class-fee-item">
                        <label>{fee.class_name}:</label>
                        <input
                          type="number"
                          value={fee.next_term_fees || 0}
                          onChange={(e) => updateClassFee(fee.class_name, e.target.value)}
                          className="settings-input"
                          placeholder="Fee amount"
                        />
                      </div>
                    ))
                  ) : (
                    <p>No class fees configured yet.</p>
                  )}
                </div>
              </div>
              
 {/* Hero Section */}
<div className="settings-section">
              <h2 className="settings-subheading">Hero Section</h2>            
              {(heroContent && Array.isArray(heroContent) ? heroContent : []).map((item, index) => (
              <div key={index}>
                <input
                  type="file"
                  accept="image/*"
                      className="settings-input"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        setHeroContent(
                          heroContent.map((i, idx) =>
                            idx === index ? { ...i, image: reader.result } : i
                          )
                        );
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {item.image ? <img src={getPublicUrl + item.image} alt="Preview" className='preview-image' /> : null }
                <input
                  type="text"
                  placeholder="Heading"
                  value={item.heading}
                  onChange={(e) =>
                    setHeroContent(
                      heroContent.map((i, idx) =>
                        idx === index ? { ...i, heading: e.target.value } : i
                      )
                    )
                  }
                    className='settings-input'
                />
                <textarea
                  placeholder="Content"
                  value={item.content}
                    className='settings-input'
                  onChange={(e) =>
                    setHeroContent(
                      heroContent.map((i, idx) =>
                        idx === index ? { ...i, content: e.target.value } : i
                      )
                    )
                  }
                />
                <button onClick={() => removeHeroItem(index)} className='btn-remove'>Remove</button>
              </div>
              ))}
              <div style={{display: 'flex', justifyContent: 'left', gap: '10px', flexDirection: 'column'}}>
              <button onClick={addHeroItem} className='btn btn-primary'>Add Hero Item</button>
            {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}
                </div>
              </div>


              {/* About Section */}
          <div className="settings-section">
              <h2 className="settings-subheading">About Content</h2>
              <label className="settings-label">Our Mission section:</label>
           <input
            type="text"
            placeholder="Mission Note"
                    className="settings-input"
            value={aboutContent.text}
            onChange={(e) => setAboutContent({ ...aboutContent, text: e.target.value })}
          />
              <label className="settings-label">Ending note section:</label>
          <input
            type="text"
            placeholder="Ending about note"
                    className="settings-input"
            value={aboutContent.text2}
            onChange={(e) => setAboutContent({ ...aboutContent, text2: e.target.value })}
          />
              <label className="settings-label">Why Choose Us section:</label>
            <div className="details-list">
              {(aboutContent?.details && Array.isArray(aboutContent.details) ? aboutContent.details : []).map((detail, index) => (
                <div key={index} className="detail-item">
                  <input
                    type="text"
                    placeholder="Detail Heading"
                    className="settings-input"
                    value={detail.heading}
                    onChange={(e) => {
                      const newDetails = [...aboutContent.details];
                      newDetails[index].heading = e.target.value;
                      setAboutContent({ ...aboutContent, details: newDetails });
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Detail Content"
                    className="settings-input"
                    value={detail.content}
                    onChange={(e) => {
                      const newDetails = [...aboutContent.details];
                      newDetails[index].content = e.target.value;
                      setAboutContent({ ...aboutContent, details: newDetails });
                    }}
                  />
                  <button onClick={() => handleRemoveDetail(index)} className='btn-remove'>Remove</button>
                </div>
              ))}
            </div>
              <div>
              <div style={{display: 'flex', justifyContent: 'left', gap: '10px', flexDirection: 'column'}}>
              <button onClick={handleAddDetail} className='btn btn-primary'>Add Detail Item</button></div>

              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}
                                </div>
          </div>

             {/* Facilities Section */}
<div className="settings-section">
              <h2 className="settings-subheading">Facilities Section</h2>
              {(facilitiesContent && Array.isArray(facilitiesContent) ? facilitiesContent : []).map((facility, index) => (
                <div key={index} className="settings-item">
                  <input
                    type="file"
                    accept="image/*"
                    className="settings-input"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          setFacilitiesContent(
                            (facilitiesContent && Array.isArray(facilitiesContent) ? facilitiesContent : []).map((item, idx) =>
                              idx === index ? { ...item, image: reader.result } : item
                            )
                          );
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                {facility.image ? <img src={getPublicUrl + facility.image} alt="Preview" className="preview-image" /> : null }
                  <input
                    type="text"
                    placeholder="Heading"
                    value={facility.heading}
                    className="settings-input"
                    onChange={(e) =>
                      setFacilitiesContent(
                        (facilitiesContent && Array.isArray(facilitiesContent) ? facilitiesContent : []).map((item, idx) =>
                          idx === index ? { ...item, heading: e.target.value } : item
                        )
                      )
                    }
                  />
                  <textarea
                    placeholder="Content"
                    value={facility.content}
                    className="settings-input"
                    onChange={(e) =>
                      setFacilitiesContent(
                        (facilitiesContent && Array.isArray(facilitiesContent) ? facilitiesContent : []).map((item, idx) =>
                          idx === index ? { ...item, content: e.target.value } : item
                        )
                      )
                    }
                  />
                  <button
                    onClick={() => removeFacilityItem(index)}
                    className="btn-remove"
                    style={{ marginTop: '5px' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              
              <div style={{display: 'flex', justifyContent: 'left', gap: '10px', flexDirection: 'column'}}>
              <button
                onClick={addFacilityItem}
                className="btn btn-primary"
                style={{ marginTop: '10px' }}
              >
                Add Facility Item
              </button>

              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}
                </div>
              </div>

               {/* Gallery Section */}
<div className="settings-section">
              <h2 className="settings-subheading">Gallery Section</h2>
              {(galleryContent && Array.isArray(galleryContent) ? galleryContent : []).map((item, index) => (
                <div key={index} className="settings-item">
                  <input
                    type="file"
                    accept="image/*"
                    className="settings-input"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          setGalleryContent(
                            (galleryContent && Array.isArray(galleryContent) ? galleryContent : []).map((galleryItem, idx) =>
                              idx === index ? { ...galleryItem, image: reader.result } : galleryItem
                            )
                          );
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />                {item.image ? <img src={getPublicUrl + item.image} alt="Preview" className='preview-image' /> : null }
                  <textarea
                    placeholder="Content"
                    value={item.content}
                    className="settings-input"
                    onChange={(e) =>
                      setGalleryContent(
                        (galleryContent && Array.isArray(galleryContent) ? galleryContent : []).map((galleryItem, idx) =>
                          idx === index ? { ...galleryItem, content: e.target.value } : galleryItem
                        )
                      )
                    }
                  />
                  <button
                    onClick={() => removeGalleryItem(index)}
                    className="btn-remove"
                    style={{ marginTop: '5px' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              
              <div style={{display: 'flex', justifyContent: 'left', gap: '10px', flexDirection: 'column'}}>
              <button onClick={addGalleryItem} className="btn btn-primary" style={{ marginTop: '10px' }}>
                Add Gallery Item
              </button>

              {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}
            </div>
          </div>

              {/* Testimonial Section */}
<div className="settings-section">
              <h2 className="settings-subheading">Testimonials Settings</h2>
              {(testimonialContent && Array.isArray(testimonialContent) ? testimonialContent : []).map((testimonial, index) => (
                <div key={index} className="settings-item">
                  <textarea
                    placeholder="Testimonial Text"
                    value={testimonial.text}
                  className="settings-input"
                    onChange={(e) =>
                      setTestimonialContent(
                        (testimonialContent && Array.isArray(testimonialContent) ? testimonialContent : []).map((item, idx) =>
                          idx === index ? { ...item, text: e.target.value } : item
                        )
                      )
                    }
                  />
                {testimonial.image ? <img src={getPublicUrl + testimonial.image} alt="Preview" className="preview-image" /> : null }
                  <input
                    type="file"
                    accept="image/*"
                  className="settings-input"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          setTestimonialContent(
                            (testimonialContent && Array.isArray(testimonialContent) ? testimonialContent : []).map((item, idx) =>
                              idx === index ? { ...item, image: reader.result } : item
                            )
                          );
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <button
                    onClick={() => removeTestimonialItem(index)}
                    className="btn-remove"
                    style={{ marginTop: '5px' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              
              <div style={{display: 'flex', justifyContent: 'left', gap: '10px', flexDirection: 'column'}}>
              <button
                onClick={addTestimonialItem}
                className="btn btn-primary"
                style={{ marginTop: '10px' }}
              >
                Add Testimonial Item
              </button>

{userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
        {loading ? 'Loading...' : 'Save Changes'}
                  </button>
                  ) : (
                                    <button className="btn" disabled>Only For Admins</button>
                                )}         </div>
</div>
              {/* Contact Section */}
<div className="settings-section">
                <h2 className="settings-subheading">Contact Section</h2>
                <input
                type="email"
                placeholder="Email"
                value={contactContent.email}
                    className="settings-input"
                onChange={(e) =>
                  setContactContent({ ...contactContent, email: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Phone"
                value={contactContent.phone}
                    className="settings-input"
                onChange={(e) =>
                  setContactContent({ ...contactContent, phone: e.target.value })
                }
              />
              <textarea
                placeholder="Address"
                value={contactContent.address}
                className="settings-input"
                onChange={(e) =>
                  setContactContent({ ...contactContent, address: e.target.value })
                }
              />
            </div>
            {/* Save Button */}
            {userauth && userauth.some && userauth.some(auth => auth.email === user?.user_metadata?.email) ? (
              <button onClick={handleSave} className="btn-save" disabled={loading}>
                {loading ? 'Loading...' : 'Save Changes'}
              </button>
            ) : (
              <button className="btn" disabled>Only For Admins</button>
            )}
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
              // width: '60%',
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

export default Setting;
