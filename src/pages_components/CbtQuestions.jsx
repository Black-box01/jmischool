import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../supabaseClient';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import { sendEmailNotification } from '../api/emailNotificationService';
import { schoolSubjects } from '../utils/subjectUtils';
// import * as mammoth from 'mammoth';
// Mammoth removed for browser compatibility
// Reference to the template file in the public directory
const cbtTemplate = '/CBT_Question.docx';
// import emailjs from '@emailjs/browser'; // Unused
// import { sendEmailNotification as sendEmailNotificationClient, getAdminEmail } from '../api/emailClient';
// EMAIL FUNCTIONALITY COMMENTED OUT FOR VERCEL DEPLOYMENT

const allSubjects = Array.from(new Set(
  Object.values(schoolSubjects).flat()
)).sort();

// testing

const CbtQuestions = () => {
  const [user, setUser] = useState();
  const [teacherAuth, setTeacherAuth] = useState([]);
  const [userAuth, setUserAuth] = useState([]);
  const [devAuth, setDevAuth] = useState([]);
  const [cbtQuestions, setCbtQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentQuestionId, setCurrentQuestionId] = useState(null);
  const [questionsData, setQuestionsData] = useState([]);
  const [newSubject, setNewSubject] = useState('');
  const [newClass, setNewClass] = useState(''); // New state for class
  const [newDuration, setNewDuration] = useState('');
  const [newPurpose, setNewPurpose] = useState('practice'); // New purpose field
  const [newImage, setNewImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageFileName, setImageFileName] = useState(null);
  const [buttonText, setButtonText] = useState('Save Changes');
  const [showCustomAlert, setShowCustomAlert] = useState(false); // State for custom alert modal
  const [loading, setLoading] = useState(true); // Add loading state
  const [templateFormat, setTemplateFormat] = useState('docx'); // State for template format selection
  const [purposeFilter, setPurposeFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [newTerm, setNewTerm] = useState(''); // New state for term
  const [sessionType, setSessionType] = useState('objective'); // Session type: objective, completion, essay
  const [sessionTypeFilter, setSessionTypeFilter] = useState(''); // Filter by session type
  const [showArchived, setShowArchived] = useState(false); // Toggle archived items
  // const [adminEmail, setAdminEmail] = useState(''); // State for admin email - Unused

  // Get current user's email for audit trail
  const getCurrentUserEmail = () => {
    return user?.user_metadata?.email || 'Unknown User';
  };

  // Safely initialize router
  let router;
  let isRouterAvailable = false;
  
  try {
    router = useRouter();
    isRouterAvailable = router && router.push;
  } catch (error) {
    console.warn('NextRouter not available in this context');
  }

  const fetchCbtQuestions = async () => {
    try {
      // Fetch from all three session type tables
      const [objectiveData, completionData, essayData] = await Promise.all([
        supabase.from('jmis_cbtQuestions').select('*').order('created_at', { ascending: false }),
        supabase.from('jmis_cbt_completion').select('*').order('created_at', { ascending: false }),
        supabase.from('jmis_cbt_essay').select('*').order('created_at', { ascending: false })
      ]);

      if (objectiveData.error) throw objectiveData.error;
      if (completionData.error) throw completionData.error;
      if (essayData.error) throw essayData.error;

      // Add sessionType field to each record
      const objectiveWithSession = (objectiveData.data || []).map(q => ({ ...q, sessionType: 'objective' }));
      const completionWithSession = (completionData.data || []).map(q => ({ ...q, sessionType: 'completion' }));
      const essayWithSession = (essayData.data || []).map(q => ({ ...q, sessionType: 'essay' }));

      // Combine all questions
      const allQuestions = [
        ...objectiveWithSession,
        ...completionWithSession,
        ...essayWithSession
      ];

      setCbtQuestions(allQuestions);
    } catch (error) {
      console.error('Error fetching CBT questions:', error);
      toast.error("Failed to fetch CBT questions. Please try again.");
    }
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
        const [teacherData, userData, devData] = await Promise.all([
          supabase.from('jmis_teacherauth').select('email'),
          supabase.from('jmis_userauth').select('email'),
          supabase.from('devauth').select('email')
        ]);
        
        // Handle teacher auth data
        if (teacherData.error) throw teacherData.error;
        setTeacherAuth(teacherData.data || []);
        
        // Handle user auth data
        if (userData.error) throw userData.error;
        setUserAuth(userData.data || []);
        
        // Handle dev auth data
        if (devData.error) throw devData.error;
        setDevAuth(devData.data || []);
        
        // If user is authorized (teacher, admin, or dev), fetch CBT questions
        const isTeacher = teacherData.data && teacherData.data.some(auth => auth.email === currentUser?.user_metadata?.email);
        const isAdmin = userData.data && userData.data.some(auth => auth.email === currentUser?.user_metadata?.email);
        const isDev = devData.data && devData.data.some(auth => auth.email === currentUser?.user_metadata?.email);
        
        if (isTeacher || isAdmin || isDev) {
          await fetchCbtQuestions();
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
  }, []);

  // Scroll to top when cbtQuestions changes
  useEffect(() => {
    if (cbtQuestions.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [cbtQuestions]);

  // Check if the current user is a teacher
  // const isTeacher = user && teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email); // Unused

  const uploadImage = async (file) => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error } = await supabase.storage
        .from("cbt")
        .upload(fileName, file);

      if (error) {
        throw error;
      } else {
        setImageFileName(fileName);
        return fileName;
      }
    } catch (error) {
      console.error(error);
      toast.error("Error uploading image: " + error.message);
    }
  };

  const handleExportDoc = (questionSet) => {
    try {
      const lines = [];
      questionSet.questions.forEach((q, index) => {
        lines.push(`${index + 1}. ${q.questionText}`);
        const options = q.answerOptions || [];
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        let correctLetter = null;
        options.forEach((opt, optIndex) => {
          const letter = letters[optIndex] || String.fromCharCode(65 + optIndex);
          lines.push(`${letter}. ${opt.answerText}`);
          if (opt.isCorrect && !correctLetter) {
            correctLetter = letter.toLowerCase();
          }
        });
        if (correctLetter) {
          lines.push(`Answer: ${correctLetter}`);
        }
        lines.push('');
      });
      const content = lines.join('\n');
      const blob = new Blob([content], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeSubject = questionSet.subject || 'CBT_Questions';
      const safeClass = questionSet.class || 'All';
      link.href = url;
      link.download = `${safeSubject}_${safeClass}.doc`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('CBT questions exported as MS Word document');
    } catch (error) {
      toast.error('Failed to export questions as MS Word document');
    }
  };

  // const parseWordDocument = (content) => {
  //   const lines = content.split("\n").filter((line) => line.trim() !== ""); // Split content into lines and remove empty lines
  //   const questions = [];
  //   let currentQuestion = null;
  //
  //   lines.forEach((line) => {
  //     if (line.startsWith("Q:")) {
  //       // Start of a new question
  //       if (currentQuestion) {
  //         questions.push(currentQuestion);
  //       }
  //       currentQuestion = {
  //         questionText: line.replace("Q:", "").trim(),
  //         answerOptions: [],
  //       };
  //     } else if (/^[A-D]\./.test(line)) {
  //       // Option (e.g., "A. Option text")
  //       if (currentQuestion) {
  //         currentQuestion.answerOptions.push({
  //           answerText: line.substring(2).trim(), // Extract text after "A.", "B.", etc.
  //           isCorrect: false,
  //         });
  //       }
  //     } else if (line.startsWith("Correct Answer:")) {
  //       // Correct answer (e.g., "Correct Answer: A")
  //       if (currentQuestion) {
  //         const correctOption = line.replace("Correct Answer:", "").trim();
  //         currentQuestion.answerOptions.forEach((option, index) => {
  //           const optionLetter = String.fromCharCode(65 + index); // Convert index to letter (A, B, C, D)
  //           option.isCorrect = optionLetter === correctOption;
  //         });
  //       }
  //     }
  //   });
  //
  //   // Add the last question
  //   if (currentQuestion) {
  //     questions.push(currentQuestion);
  //   }
  //
  //   return questions;
  // }; // Unused

  const handleAddQuestion = () => {
    setShowCustomAlert(true); // Show the custom alert modal
  };

  const handleManualEntry = () => {
    setShowCustomAlert(false); // Close the custom alert modal
    setIsEditing(false);
    setCurrentQuestionId(null);
    setQuestionsData([{ questionText: '', answerOptions: [{ answerText: '', isCorrect: false }] }]);
    setNewSubject('');
    setNewClass('');
    setNewTerm(''); // Reset term state
    setNewDuration('');
    setNewPurpose('practice'); // Reset purpose state
    setNewImage(null);
    setImageFile(null);
    setShowModal(true); // Open the main modal for manual entry
  };
  
  const handleDocumentUpload = () => {
    setShowCustomAlert(false); // Close the custom alert modal
    
    // Only run in browser environment
    if (typeof window === 'undefined') {
      return;
    }
    
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json, .docx"; // Accept JSON and DOCX files
    fileInput.onchange = async (event) => {
      const file = event.target.files[0];
      if (file) {
        try {
          if (file.type === "application/json") {
            // Handle JSON file
            const fileContent = await file.text();
            const parsedData = JSON.parse(fileContent);

            // Validate the structure of the uploaded file
            if (!Array.isArray(parsedData)) {
              throw new Error("Invalid file format. The file should contain an array of questions.");
            }

            // Format questions based on session type
            let formattedQuestions;
            
            if (sessionType === 'objective') {
              // Objective: Multiple choice format
              formattedQuestions = parsedData.map((item) => ({
                questionText: item.question,
                answerOptions: (item.options || []).map((option) => ({
                  answerText: option,
                  isCorrect: option === item.correctAnswer,
                })),
              }));
            } else if (sessionType === 'completion') {
              // Completion: Fill-in-the-blank format
              formattedQuestions = parsedData.map((item) => ({
                questionText: item.questionText || item.question,
                expectedAnswers: item.expectedAnswers || [],
                acceptableSynonyms: item.acceptableSynonyms || [],
                requiredKeywords: item.requiredKeywords || [],
                points: item.points || 1,
              }));
            } else if (sessionType === 'essay') {
              // Essay: Free text format
              formattedQuestions = parsedData.map((item) => ({
                questionText: item.questionText || item.question,
                expectedAnswer: item.expectedAnswer || '',
                requiredKeywords: item.requiredKeywords || [],
                acceptableSynonyms: item.acceptableSynonyms || [],
                minWords: item.minWords || 50,
                points: item.points || 10,
              }));
            }

            setQuestionsData(formattedQuestions);
          } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            // Handle DOCX file - simple text extraction
            toast.info("Processing DOCX file...");
            const arrayBuffer = await file.arrayBuffer();
            const result = await window.mammoth.extractRawText({ arrayBuffer });
            const text = result.value;
            
            // Parse the text content - Updated to handle flexible formats
            const lines = text.split('\n').map(line => line.trim()).filter(line => line !== '');
            const questions = [];
            let currentQuestion = null;
            
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i];
              
              // Check for question (starts with number followed by period or dot)
              if (/^\d+\./.test(line)) {
                // Save previous question if exists
                if (currentQuestion && currentQuestion.answerOptions.length > 0) {
                  questions.push(currentQuestion);
                }
                
                // Start new question
                currentQuestion = {
                  questionText: line.replace(/^\d+\.\s*/, '').trim(),
                  answerOptions: [],
                  correctAnswer: null
                };
              }
              // Check for answer option (A., B., C., D. or A), B), C), D) or (A) (B) (C) (D))
              else if (/^[A-D][.)\.]\s|\([A-D]\)\s/i.test(line) && currentQuestion) {
                // Extract option letter and text
                let optionLetter = '';
                let optionText = '';
                
                if (/^[A-D][.)\.]\s/i.test(line)) {
                  optionLetter = line.charAt(0).toLowerCase();
                  optionText = line.replace(/^[A-D][.)\.]\s*/i, '').trim();
                } else if (/\([A-D]\)\s/i.test(line)) {
                  optionLetter = line.charAt(1).toLowerCase();
                  optionText = line.replace(/\([A-D]\)\s*/i, '').trim();
                }
                
                if (optionText) {
                  currentQuestion.answerOptions.push({
                    answerText: optionText,
                    isCorrect: false,
                    optionLetter: optionLetter
                  });
                }
              }
              // Check for correct answer - Answer: a or Answer a (with/without colon)
              else if (/^answer:?\s*[a-d]/i.test(line) && currentQuestion) {
                const match = line.match(/^answer:?\s*([a-d])/i);
                if (match) {
                  const correctLetter = match[1].toLowerCase();
                  
                  // Mark the correct answer
                  currentQuestion.answerOptions.forEach((opt) => {
                    opt.isCorrect = opt.optionLetter === correctLetter;
                  });
                }
              }
            }
            
            // Add the last question
            if (currentQuestion && currentQuestion.answerOptions.length > 0) {
              questions.push(currentQuestion);
            }
            
            // Process questions - remove temporary optionLetter property and handle missing answers
            const processedQuestions = questions.map(question => {
              // Remove temporary optionLetter property
              question.answerOptions.forEach((opt) => {
                delete opt.optionLetter;
              });
              
              // If no correct answer is marked, leave all as false (to be filled later)
              const hasCorrectAnswer = question.answerOptions.some(opt => opt.isCorrect);
              
              return question;
            });
            
            // Validate questions - at least need a question and options
            const validQuestions = processedQuestions.filter(q => {
              const hasQuestion = q.questionText && q.questionText.length > 0;
              const hasOptions = q.answerOptions && q.answerOptions.length >= 2;
              return hasQuestion && hasOptions;
            });
            
            if (validQuestions.length === 0) {
              throw new Error("No valid questions found in the document. Please check the format.");
            }
            
            setQuestionsData(validQuestions);
            toast.success(`Loaded ${validQuestions.length} questions from DOCX`);
            
            // Show warning if some questions have unmarked answers
            const questionsWithoutAnswers = validQuestions.filter(q => !q.answerOptions.some(opt => opt.isCorrect));
            if (questionsWithoutAnswers.length > 0) {
              toast.warn(`${questionsWithoutAnswers.length} question(s) have unmarked answers. You can edit them to set the correct answer.`);
            }
          } else {
            throw new Error("Unsupported file type. Please upload a .json or .docx file.");
          }

          setIsEditing(false);
          setCurrentQuestionId(null);
          setNewSubject('');
          setNewClass('');
          setNewDuration('');
          setNewImage(null);
          setImageFile(null);
          setShowModal(true); // Open the main modal with parsed questions
        } catch (error) {
          toast.error("Error processing the uploaded file: " + error.message);
        }
      }
    };
    fileInput.click();
  };

  const handleEditQuestion = (question) => {
    setIsEditing(true);
    setCurrentQuestionId(question.id);
    setQuestionsData(question.questions);
    setNewSubject(question.subject);
    setNewClass(question.class);
    setNewTerm(question.term || '');
    setNewDuration(question.duration);
    setNewPurpose(question.purpose || 'practice');
    setNewImage(question.image);
    setSessionType(question.sessionType || 'objective'); // Set session type
    setShowModal(true);
  };

  const handleDeleteQuestion = async (questionId) => {
  try {
    // Find the question in state to get its session type
    const questionToDelete = cbtQuestions.find(q => q.id === questionId);
    if (!questionToDelete) {
      toast.error("Question not found.");
      return;
    }
    
    // Determine table based on session type
    const targetTable = questionToDelete.sessionType === 'objective' 
      ? 'jmis_cbtQuestions' 
      : questionToDelete.sessionType === 'completion' 
        ? 'jmis_cbt_completion' 
        : 'jmis_cbt_essay';
    
    // First, get the question details before deleting
    const { data: questionData, error: fetchError } = await supabase
      .from(targetTable)
      .select('subject, class')
      .eq('id', questionId)
      .single();

    if (fetchError) {
      console.error('Error fetching question data:', fetchError);
      toast.error("Failed to fetch question details.");
      return;
    }

    const { error } = await supabase
      .from(targetTable)
      .delete()
      .eq('id', questionId);

    if (error) {
      throw error;
    }

    // Update the state to remove the deleted question
    setCbtQuestions(cbtQuestions.filter((question) => question.id !== questionId));
    toast.success("Question deleted successfully!");
    
    // Send email notification with subject and class instead of ID
    try {
      const emailSubject = 'CBT Question Deleted';
      const currentUserEmail = getCurrentUserEmail();
      const emailMessage = `A CBT question has been deleted by ${currentUserEmail}:

Subject: ${questionData.subject}
Class: ${questionData.class}`;
      
      console.log('📧 [CBT Delete] Sending email notification...');
      const emailResult = await sendEmailNotification(supabase, emailSubject, emailMessage);
      
      if (emailResult.success) {
        console.log('✅ [CBT Delete] Email sent successfully');
      } else {
        console.error('❌ [CBT Delete] Email failed:', emailResult.error);
        toast.warn('Question deleted but email notification failed: ' + emailResult.error);
      }
    } catch (emailError) {
      console.error('❌ [CBT Delete] Email error:', emailError);
      toast.warn('Question deleted but email notification failed');
    }
    
    // Refresh the list of questions
    await fetchCbtQuestions();
  } catch (error) {
    console.error('Error deleting question:', error);
    toast.error("Failed to delete question. Please try again.");
  }
};

  const handleSaveEditQuestion = async () => {
    try {
      setButtonText('Loading...');
      let imageUrl = newImage;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const updateData = {
        questions: questionsData,
        subject: newSubject,
        class: newClass, // Include class in update data
        term: newTerm, // Include term in update data
        duration: newDuration,
        purpose: newPurpose, // Include purpose in update data
        image: imageUrl,
      };

      const { data, error } = await supabase
        .from('jmis_cbtQuestions')
        .update(updateData)
        .eq('id', currentQuestionId);
      if (error) throw error;
      
      // Check if data exists and has at least one element before accessing data[0]
      if (data && data.length > 0) {
        setCbtQuestions(cbtQuestions.map(q => (q.id === currentQuestionId ? data[0] : q)));
      } else {
        // If no data returned, refresh the questions list
        await fetchCbtQuestions();
      }
      setShowModal(false);
      setIsEditing(false);
      setCurrentQuestionId(null);
      setQuestionsData([]);
      setNewSubject('');
      setNewClass(''); // Reset class state
      setNewDuration('');
      setNewImage(null);
      setImageFile(null);
      toast.success("Question updated successfully!");
      
      // Send email notification
      try {
        const emailSubject = 'CBT Question Updated';
        const currentUserEmail = getCurrentUserEmail();
        
        // Build detailed questions list
        const questionsList = questionsData.map((q, index) => {
          let questionDetail = `\nQuestion ${index + 1}: ${q.questionText || q.question || 'No question text'}\n`;
          
          // Handle both formats: answerOptions array OR individual option fields
          if (q.answerOptions && Array.isArray(q.answerOptions)) {
            // New format: answerOptions array
            const labels = ['A', 'B', 'C', 'D'];
            q.answerOptions.forEach((opt, optIndex) => {
              const label = labels[optIndex] || String.fromCharCode(65 + optIndex);
              questionDetail += `  ${label}) ${opt.answerText || 'N/A'}${opt.isCorrect ? ' ✓' : ''}\n`;
            });
            // Find correct answer
            const correctOpt = q.answerOptions.find(opt => opt.isCorrect);
            const correctIndex = q.answerOptions.indexOf(correctOpt);
            const correctLabel = correctIndex >= 0 ? String.fromCharCode(65 + correctIndex) : 'Not specified';
            questionDetail += `  ✓ Correct Answer: ${correctLabel}\n`;
          } else {
            // Old format: individual option fields
            questionDetail += `  A) ${q.optionA || q.a || 'N/A'}\n`;
            questionDetail += `  B) ${q.optionB || q.b || 'N/A'}\n`;
            questionDetail += `  C) ${q.optionC || q.c || 'N/A'}\n`;
            questionDetail += `  D) ${q.optionD || q.d || 'N/A'}\n`;
            questionDetail += `  ✓ Correct Answer: ${q.correctAnswer || q.answer || 'Not specified'}\n`;
          }
          
          return questionDetail;
        }).join('\n');
        
        const emailMessage = `A CBT question has been updated by ${currentUserEmail}:

Subject: ${newSubject}
Class: ${newClass}
Term: ${newTerm || 'Not specified'}
Duration: ${newDuration} minutes
Purpose: ${newPurpose || 'Practice'}
Number of Questions: ${questionsData.length}

--- QUESTIONS DETAILS ---
${questionsList}`;
        
        console.log('📧 [CBT Update] Sending email notification...');
        const emailResult = await sendEmailNotification(supabase, emailSubject, emailMessage);
        
        if (emailResult.success) {
          console.log('✅ [CBT Update] Email sent successfully');
        } else {
          console.error('❌ [CBT Update] Email failed:', emailResult.error);
          toast.warn('Question updated but email notification failed: ' + emailResult.error);
        }
      } catch (emailError) {
        console.error('❌ [CBT Update] Email error:', emailError);
        toast.warn('Question updated but email notification failed');
      }
      
      // Refresh the list of questions
      await fetchCbtQuestions();
    } catch (error) {
      console.error("Error updating question:", error);
      toast.error("Failed to update question: " + (error.message || "Unknown error"));
    } finally {
      setButtonText('Save Changes');
    }
  };

  const handleSaveQuestion = async () => {
    try {
      setButtonText('Saving...');
      
      // Determine target table based on session type
      const targetTable = sessionType === 'objective' 
        ? 'jmis_cbtQuestions' 
        : sessionType === 'completion' 
          ? 'jmis_cbt_completion' 
          : 'jmis_cbt_essay';
      
      const newQuestionData = {
        subject: newSubject,
        class: newClass,
        term: newTerm,
        duration: newDuration,
        purpose: newPurpose,
        image: newImage ? await uploadImage(imageFile) : null,
        questions: questionsData,
      };

      const { data, error } = await supabase
        .from(targetTable)
        .insert([newQuestionData]);

      if (error) {
        throw error;
      }

      // Check if data exists and is an array before spreading
      if (data && Array.isArray(data)) {
        setCbtQuestions([...cbtQuestions, ...data]); // Add the new question to the state
      } else if (data && data[0]) {
        // If data is not an array but has a first element, treat it as a single record
        setCbtQuestions([...cbtQuestions, data[0]]);
      } else {
        // If no data returned, refresh the questions list
        await fetchCbtQuestions();
      }
      toast.success("Question added successfully!");
      
      // Send email notification
      try {
        const emailSubject = `New CBT ${sessionType.charAt(0).toUpperCase() + sessionType.slice(1)} Question Added`;
        const currentUserEmail = getCurrentUserEmail();
        
        // Build detailed questions list based on session type
        let questionsList = '';
        
        if (sessionType === 'objective') {
          questionsList = questionsData.map((q, index) => {
            let questionDetail = `\nQuestion ${index + 1}: ${q.questionText || q.question || 'No question text'}\n`;
            
            if (q.answerOptions && Array.isArray(q.answerOptions)) {
              const labels = ['A', 'B', 'C', 'D'];
              q.answerOptions.forEach((opt, optIndex) => {
                const label = labels[optIndex] || String.fromCharCode(65 + optIndex);
                questionDetail += `  ${label}) ${opt.answerText || 'N/A'}${opt.isCorrect ? ' ✓' : ''}\n`;
              });
              const correctOpt = q.answerOptions.find(opt => opt.isCorrect);
              const correctIndex = q.answerOptions.indexOf(correctOpt);
              const correctLabel = correctIndex >= 0 ? String.fromCharCode(65 + correctIndex) : 'Not specified';
              questionDetail += `  ✓ Correct Answer: ${correctLabel}\n`;
            }
            
            return questionDetail;
          }).join('\n');
        } else if (sessionType === 'completion') {
          questionsList = questionsData.map((q, index) => {
            let questionDetail = `\nQuestion ${index + 1}: ${q.questionText || 'No question text'}\n`;
            questionDetail += `  Expected Answers: ${(q.expectedAnswers || []).join(', ')}\n`;
            questionDetail += `  Synonyms: ${(q.acceptableSynonyms || []).join(', ')}\n`;
            questionDetail += `  Points: ${q.points || 1}\n`;
            return questionDetail;
          }).join('\n');
        } else {
          // Essay
          questionsList = questionsData.map((q, index) => {
            let questionDetail = `\nQuestion ${index + 1}: ${q.questionText || 'No question text'}\n`;
            questionDetail += `  Expected Answer: ${q.expectedAnswer || 'Not specified'}\n`;
            questionDetail += `  Keywords: ${(q.requiredKeywords || []).join(', ')}\n`;
            questionDetail += `  Min Words: ${q.minWords || 0}\n`;
            questionDetail += `  Points: ${q.points || 10}\n`;
            return questionDetail;
          }).join('\n');
        }
        
        const emailMessage = `A new CBT ${sessionType} question has been added by ${currentUserEmail}:

Session Type: ${sessionType.charAt(0).toUpperCase() + sessionType.slice(1)}
Subject: ${newSubject}
Class: ${newClass}
Term: ${newTerm || 'Not specified'}
Duration: ${newDuration} minutes
Purpose: ${newPurpose || 'Practice'}
Number of Questions: ${questionsData.length}

--- QUESTIONS DETAILS ---
${questionsList}`;
        
        console.log('📧 [CBT Create] Sending email notification...');
        const emailResult = await sendEmailNotification(supabase, emailSubject, emailMessage);
        
        if (emailResult.success) {
          console.log('✅ [CBT Create] Email sent successfully');
        } else {
          console.error('❌ [CBT Create] Email failed:', emailResult.error);
          toast.warn('Question added but email notification failed: ' + emailResult.error);
        }
      } catch (emailError) {
        console.error('❌ [CBT Create] Email error:', emailError);
        toast.warn('Question added but email notification failed');
      }
      
      setShowModal(false); // Close the modal
      // Refresh the list of questions
      await fetchCbtQuestions();
    } catch (error) {
      console.error("Error saving question:", error);
      toast.error("Failed to add question: " + (error.message || "Unknown error"));
    } finally {
      setButtonText('Save Changes');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questionsData];
    updatedQuestions[index][field] = value;
    setQuestionsData(updatedQuestions);
  };

  const handleOptionChange = (questionIndex, optionIndex, field, value) => {
    const updatedQuestions = [...questionsData];
    if (field === 'isCorrect' && value === true) {
      updatedQuestions[questionIndex].answerOptions.forEach((option, index) => {
        option.isCorrect = index === optionIndex;
      });
    } else {
      updatedQuestions[questionIndex].answerOptions[optionIndex][field] = value;
    }
    setQuestionsData(updatedQuestions);
  };

  const addNewQuestion = () => {
    let newQuestion;
    
    if (sessionType === 'objective') {
      // Objective: Multiple choice
      newQuestion = {
        questionText: '',
        answerOptions: [{ answerText: '', isCorrect: false }]
      };
    } else if (sessionType === 'completion') {
      // Completion: Fill-in-the-blank
      newQuestion = {
        questionText: '',
        expectedAnswers: [],
        acceptableSynonyms: [],
        requiredKeywords: [],
        points: 1
      };
    } else if (sessionType === 'essay') {
      // Essay: Free text
      newQuestion = {
        questionText: '',
        expectedAnswer: '',
        requiredKeywords: [],
        acceptableSynonyms: [],
        minWords: 50,
        points: 10
      };
    }
    
    setQuestionsData([...questionsData, newQuestion]);
  };

  const addNewOption = (questionIndex) => {
    const updatedQuestions = [...questionsData];
    updatedQuestions[questionIndex].answerOptions.push({ answerText: '', isCorrect: false });
    setQuestionsData(updatedQuestions);
  };

  const deleteQuestion = (questionIndex) => {
    const updatedQuestions = [...questionsData];
    updatedQuestions.splice(questionIndex, 1);
    setQuestionsData(updatedQuestions);
  };

  const deleteOption = (questionIndex, optionIndex) => {
    const updatedQuestions = [...questionsData];
    updatedQuestions[questionIndex].answerOptions.splice(optionIndex, 1);
    setQuestionsData(updatedQuestions);
  };

  const subjectImage = 'https://btnatydmfunhwgoeguus.supabase.co/storage/v1/object/public/cbt//';

  const formatDuration = (duration) => {
    if (duration < 60) {
      return `${duration} minutes`;
    } else {
      const hours = Math.floor(duration / 60);
      const minutes = duration % 60;
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes > 0 ? `${minutes} minutes` : ''}`;
    }
  };

  // const handleShowModal = () => {
  //   setIsEditing(false);
  //   setCurrentQuestionId(null);
  //   setQuestionsData([{ questionText: '', answerOptions: [{ answerText: '', isCorrect: false }] }]);
  //   setNewSubject('');
  //   setNewClass(''); // Reset class state
  //   setNewDuration('');
  //   setNewImage(null);
  //   setImageFile(null);
  //   setShowModal(true);
  // }; // Unused



  return (
    <div className="flex flex-col items-center justify-center" style={{ minHeight: '100vh', height: 'auto' }}>
      <div className="flex flex-col items-center justify-center" style={{ width: '100%' }}>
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
        ) : (teacherAuth && teacherAuth.some && teacherAuth.some(auth => auth.email === user?.user_metadata?.email)) ||
            (userAuth && userAuth.some && userAuth.some(auth => auth.email === user?.user_metadata?.email)) ||
            (devAuth && devAuth.some && devAuth.some(auth => auth.email === user?.user_metadata?.email)) ? (
          <div>
            {/* <NavbarComponent /> */
}
            <ToastContainer />
            <div className="container md:pt-75 sm:pt-75 pt-75">
              <div className="row">
              <div className="col-12 text-center">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {/* Session Type Selector for Templates */}
        <Form.Select
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value)}
          style={{ width: '220px', fontWeight: '600' }}
        >
          <option value="objective">📝 Objective (Multiple Choice)</option>
          <option value="completion">✍️ Completion (Fill-in-Blank)</option>
          <option value="essay">📄 Essay (Free Text)</option>
        </Form.Select>
        
        {/* Download Template Button */}
        <Button
          variant="info"
          href={sessionType === 'objective' ? '/cbtTemplate.json' : sessionType === 'completion' ? '/completionTemplate.json' : '/essayTemplate.json'}
          download={sessionType === 'objective' ? 'cbtTemplate.json' : sessionType === 'completion' ? 'completionTemplate.json' : 'essayTemplate.json'}
          style={{ fontWeight: "600" }}
        >
          Download {sessionType === 'objective' ? 'Objective' : sessionType === 'completion' ? 'Completion' : 'Essay'} Template
        </Button>
        
        {/* DOCX Template (only for objective) */}
        {sessionType === 'objective' && (
          <Button
            variant="secondary"
            href="/CBT_Question.docx"
            download="CBT_Question_Template.docx"
            style={{ fontWeight: "600" }}
          >
            Download DOCX Template
          </Button>
        )}
      </div>
    </div>
                <div onClick={handleAddQuestion} style={{ cursor: 'pointer', marginBottom: '20px', padding: '10px', position: 'relative', zIndex: 1 }}>
                  <div className="card-body d-flex justify-content-center align-items-center itemInput py-0" style={{borderRadius: '20px', minHeight: '100px'}}>
                    <h1 className="text-primary" style={{fontSize: '80px', fontWeight: '700'}} >+</h1>
                  </div>
                </div>
                <div className="col-12 mb-4">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <Form.Select
                      value={purposeFilter}
                      onChange={(e) => setPurposeFilter(e.target.value)}
                      style={{ width: '180px', fontWeight: '600' }}
                    >
                      <option value="">All Purposes</option>
                      <option value="midterm">Midterm</option>
                      <option value="exam">Exam</option>
                      <option value="practice">Practice</option>
                    </Form.Select>
                    <Form.Select
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                      style={{ width: '180px', fontWeight: '600' }}
                    >
                      <option value="">All Classes</option>
                      <option value="Creche">Creche</option>
                      <option value="PreNursery1">Pre-Nursery 1</option>
                      <option value="PreNursery2">Pre-Nursery 2</option>
                      <option value="Nursery1">Nursery 1</option>
                      <option value="Nursery2">Nursery 2</option>
                      <option value="Year 1">Year 1</option>
                      <option value="Year 2">Year 2</option>
                      <option value="Year 3">Year 3</option>
                      <option value="Year 4">Year 4</option>
                      <option value="Year 5">Year 5</option>
                      <option value="Year 6">Year 6</option>
                      <option value="Year 7">Year 7</option>
                      <option value="Year 8">Year 8</option>
                      <option value="Year 9">Year 9</option>
                    </Form.Select>
                    <Form.Control
                      type="text"
                      placeholder="Filter by subject"
                      value={subjectFilter}
                      onChange={(e) => setSubjectFilter(e.target.value)}
                      style={{ width: '220px', fontWeight: '600' }}
                    />
                    <Form.Select
                      value={termFilter}
                      onChange={(e) => setTermFilter(e.target.value)}
                      style={{ width: '180px', fontWeight: '600' }}
                    >
                      <option value="">All Terms</option>
                      <option value="First Term">First Term</option>
                      <option value="Second Term">Second Term</option>
                      <option value="Third Term">Third Term</option>
                    </Form.Select>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setPurposeFilter('');
                        setClassFilter('');
                        setSubjectFilter('');
                        setTermFilter('');
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
                
                {/* Archive toggle and count - Admin only */}
                {devAuth && devAuth.some && devAuth.some(auth => auth.email === user?.user_metadata?.email) && (() => {
                  const archivedCount = cbtQuestions.filter(q => {
                    const updatedDate = new Date(q.updated_at || q.created_at);
                    const twoMonthsAgo = new Date();
                    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
                    return updatedDate < twoMonthsAgo;
                  }).length;
                  
                  return (
                    <div className="col-12 mb-3" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div style={{ fontSize: '14px', color: '#666' }}>
                        Total: <strong>{cbtQuestions.length}</strong> question sets | 
                        Showing: <strong>{cbtQuestions.filter(q => {
                          const updatedDate = new Date(q.updated_at || q.created_at);
                          const twoMonthsAgo = new Date();
                          twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
                          return showArchived ? updatedDate < twoMonthsAgo : updatedDate >= twoMonthsAgo;
                        }).length}</strong> {showArchived ? '(Archived)' : '(Current)'}
                      </div>
                      <Button 
                        variant={showArchived ? 'primary' : 'outline-secondary'} 
                        size="sm"
                        onClick={() => setShowArchived(!showArchived)}
                        style={{ fontWeight: '600' }}
                      >
                        {showArchived ? '📂 Show Current' : `📦 Show Archive (${archivedCount})`}
                      </Button>
                    </div>
                  );
                })()}
                
                {devAuth && devAuth.some && devAuth.some(auth => auth.email === user?.user_metadata?.email) && (
                  <div className="col-12 mb-3">
                    <Button
                      variant="danger"
                      onClick={async () => {
                        const confirmed = window.confirm('This will delete all CBT questions in the system. Continue?');
                        if (!confirmed) {
                          return;
                        }
                        try {
                          const { error } = await supabase
                            .from('jmis_cbtQuestions')
                            .delete()
                            .not('id', 'is', null);
                          if (error) {
                            throw error;
                          }
                          setCbtQuestions([]);
                          const emailSubject = 'All CBT Questions Deleted';
                          const currentUserEmail = getCurrentUserEmail();
                          const emailMessage = `All CBT questions have been deleted by ${currentUserEmail}.`;
                          await sendEmailNotification(supabase, emailSubject, emailMessage);
                          toast.success('All CBT questions deleted successfully');
                        } catch (error) {
                          toast.error('Failed to delete all CBT questions');
                        }
                      }}
                    >
                      Delete All CBT Questions
                    </Button>
                  </div>
                )}
                {cbtQuestions
                  ?.filter((q) => {
                    if (purposeFilter && q.purpose !== purposeFilter) return false;
                    if (classFilter && q.class !== classFilter) return false;
                    if (subjectFilter && !q.subject?.toLowerCase().includes(subjectFilter.toLowerCase())) return false;
                    if (termFilter && q.term !== termFilter) return false;
                    
                    // Calculate if question set is archived (older than 2 months) - using updated_at
                    const updatedDate = new Date(q.updated_at || q.created_at);
                    const twoMonthsAgo = new Date();
                    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
                    const isArchived = updatedDate < twoMonthsAgo;
                    
                    // Show/hide based on archive toggle
                    if (showArchived) {
                      return isArchived;
                    } else {
                      return !isArchived;
                    }
                  })
                  .map((question, index) => {
                    // Check if archived for badge display
                    const updatedDate = new Date(question.updated_at || question.created_at);
                    const twoMonthsAgo = new Date();
                    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
                    const isArchived = updatedDate < twoMonthsAgo;
                    
                    return (
                    <div className="col-md-4 mb-4" key={index}>
                      <div className="card itemInput" style={{ position: 'relative' }}>
                        {/* Archive badge */}
                        {isArchived && showArchived && (
                          <div style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            backgroundColor: '#6c757d',
                            color: 'white',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            zIndex: 10
                          }}>
                            📦 Archived
                          </div>
                        )}
                        <img src={`${subjectImage}${question.image}`} className="card-img-top" alt={question.name} />
                      <div className="card-body">
                        <h5 className="card-title">{question.subject}</h5>
                        <p className="card-text"><span className='text-primary' style={{ fontWeight: '600' }}>Class: </span>{question.class}</p>
                        <p className="card-text"><span className='text-primary' style={{ fontWeight: '600' }}>Purpose: </span>{question.purpose || 'practice'}</p>
                        <p className="card-text"><span className='text-primary' style={{ fontWeight: '600' }}>Duration: </span>{formatDuration(question.duration)}</p>
                        <p className="card-text"><span className='text-primary' style={{ fontWeight: '600' }}>Questions: </span>{question.questions.length} question (s)</p>
                        <Button variant="primary" onClick={() => handleEditQuestion(question)}>Edit</Button>
                        <Button variant="secondary" onClick={() => handleExportDoc(question)} style={{ marginLeft: '10px' }}>Export as DOC</Button>
                        <Button variant="danger" onClick={() => handleDeleteQuestion(question.id)} style={{ marginLeft: '10px' }}>Delete</Button>
                      </div>
                    </div>
                  </div>
                    );
                  })}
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

      {/* Add/Edit Question Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title style={{color: 'green', fontWeight: '700'}}>{isEditing ? 'Edit Question' : 'Add New Question'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <div>
            <Form.Group controlId="formSessionType">
              <Form.Label className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)'}}>Session Type:</Form.Label>
              <Form.Select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value)}
                className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              >
                <option value="objective">Objective (Multiple Choice)</option>
                <option value="completion">Completion (Fill-in-the-Blank)</option>
                <option value="essay">Essay (Free Text)</option>
              </Form.Select>
              {sessionType === 'completion' && (
                <small className="text-muted" style={{display: 'block', marginTop: '8px'}}>
                  💡 Completion questions use fill-in-the-blank format. Upload a JSON file with expected answers and synonyms.
                </small>
              )}
              {sessionType === 'essay' && (
                <small className="text-muted" style={{display: 'block', marginTop: '8px'}}>
                  💡 Essay questions use free-text format. Upload a JSON file with keywords and scoring criteria.
                </small>
              )}
            </Form.Group>
            <Form.Group controlId="formSubject">
              <Form.Label className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)'}}>Subject:</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter subject"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
                list="subjectOptions"
              />
              <datalist id="subjectOptions">
                {allSubjects.map((subject, index) => (
                  <option key={index} value={subject} />
                ))}
              </datalist>
            </Form.Group>
            <Form.Group controlId="formClass">
              <Form.Label  className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)', marginTop: '13px'}}>Class:</Form.Label>
              <Form.Select
                value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              >
                <option value="">Select class</option>
                <option value="Creche">Creche</option>
                <option value="PreNursery1">Pre-Nursery 1</option>
                <option value="PreNursery2">Pre-Nursery 2</option>
                <option value="Nursery1">Nursery 1</option>
                <option value="Nursery2">Nursery 2</option>
                <option value="Year 1">Year 1</option>
                <option value="Year 2">Year 2</option>
                <option value="Year 3">Year 3</option>
                <option value="Year 4">Year 4</option>
                <option value="Year 5">Year 5</option>
                <option value="Year 6">Year 6</option>
                <option value="Year 7">Year 7</option>
                <option value="Year 8">Year 8</option>
                <option value="Year 9">Year 9</option>
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="formTerm">
              <Form.Label  className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)', marginTop: '13px'}}>Term:</Form.Label>
              <Form.Select
                value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value)}
                    className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              >
                <option value="">Select term</option>
                <option value="First Term">First Term</option>
                <option value="Second Term">Second Term</option>
                <option value="Third Term">Third Term</option>
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="formDuration">
              <Form.Label  className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)', marginTop: '13px'}}>Duration (in minutes):</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter duration"
                value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              />
            </Form.Group>
            <Form.Group controlId="formPurpose">
              <Form.Label  className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)', marginTop: '13px'}}>Purpose:</Form.Label>
              <Form.Select
                value={newPurpose}
                onChange={(e) => setNewPurpose(e.target.value)}
                className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              >
                <option value="practice">Practice</option>
                <option value="midterm">Midterm</option>
                <option value="exam">Exam</option>
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="formImage">
              <Form.Label  className="form-label elegant-label" style={{fontSize: '17px', color: 'rgba(11, 131, 244, 0.84)', marginTop: '13px'}}>Image:</Form.Label>
              <Form.Control
                type="file"
                    onChange={handleImageChange}
                    className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
              />
              {newImage && <img src={newImage} alt="" style={{ marginTop: '10px', maxHeight: '200px' }} />}
            </Form.Group>
            </div>
                <div style={{border: '1px solid #ccc', borderRadius: '10px', padding: '10px', marginTop: '20px'}} className='itemInput'>
                  <p style={{fontWeight: '600', color: 'rgba(11, 131, 244, 0.84)', fontSize: '15px'}}>Questions Session:</p>
            {questionsData.map((question, questionIndex) => (
              <div key={questionIndex}>
                <Form.Group controlId={`formQuestion${questionIndex}`}>
                  <Form.Label style={{ fontWeight: '600' }}>Question {questionIndex + 1}:</Form.Label>
                  <div style={{display: 'flex', justifyContent: 'space-between', flexDirection: 'row', gap: '10px', marginBottom: '30px'}}>
                  <Form.Control
                    type="text"
                    placeholder="Enter question"
                    value={question.questionText}
                    onChange={(e) => handleQuestionChange(questionIndex, 'questionText', e.target.value)}
                    className="form-control elegant-input shadow-input"
                style={{fontSize: '15px'}}
                  />
                  <Button variant="danger" onClick={() => deleteQuestion(questionIndex)}>
                    Delete Question
                    </Button>
                    </div>
                </Form.Group>
                
                {/* Render different fields based on session type */}
                {sessionType === 'objective' && question.answerOptions && (
                  <>
                    {question.answerOptions.map((option, optionIndex) => (
                      <Form.Group controlId={`formOption${questionIndex}-${optionIndex}`} key={optionIndex}>
                        <Form.Label style={{ color: 'green', fontWeight: '600' }}>Option {optionIndex + 1}:</Form.Label>
                        <div style={{justifyContent: 'center', alignItems: 'center', display: 'flex', flexDirection: 'column', gap: '10px'}}>
                        <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: '10px'}}>
                        <Form.Control
                          type="text"
                          placeholder={`Enter option ${optionIndex + 1}`}
                          value={option.answerText}
                          onChange={(e) => handleOptionChange(questionIndex, optionIndex, 'answerText', e.target.value)}
                          className='form-control elegant-input shadow-input'
                        />
                        <Button variant="warning" onClick={() => deleteOption(questionIndex, optionIndex)}>
                          Delete Option
                        </Button>
                        </div>
                        <Form.Check
                          type="radio"
                          label="  Correct Answer"
                          name={`correctAnswer${questionIndex}`}
                          checked={option.isCorrect}
                          onChange={() => handleOptionChange(questionIndex, optionIndex, 'isCorrect', true)}
                        />
                        </div>
                      </Form.Group>
                    ))}
                    <Button variant="primary" onClick={() => addNewOption(questionIndex)} style={{marginBottom: '30px'}}>
                      Add Option
                    </Button>
                  </>
                )}
                
                {sessionType === 'completion' && (
                  <>
                    <Form.Group controlId={`formExpectedAnswers${questionIndex}`}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Expected Answers (comma-separated):</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., Paris, paris, PARIS"
                        value={(question.expectedAnswers || []).join(', ')}
                        onChange={(e) => handleQuestionChange(questionIndex, 'expectedAnswers', e.target.value.split(',').map(s => s.trim()))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">All acceptable exact answers</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formSynonyms${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Acceptable Synonyms (comma-separated):</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., city, capital, place"
                        value={(question.acceptableSynonyms || []).join(', ')}
                        onChange={(e) => handleQuestionChange(questionIndex, 'acceptableSynonyms', e.target.value.split(',').map(s => s.trim()))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">Related words that should be accepted</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formKeywords${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Required Keywords (comma-separated):</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., france, europe, eiffel"
                        value={(question.requiredKeywords || []).join(', ')}
                        onChange={(e) => handleQuestionChange(questionIndex, 'requiredKeywords', e.target.value.split(',').map(s => s.trim()))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">Keywords that must appear in the answer</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formPoints${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Points:</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="1"
                        value={question.points || 1}
                        onChange={(e) => handleQuestionChange(questionIndex, 'points', parseInt(e.target.value))}
                        className='form-control elegant-input shadow-input'
                      />
                    </Form.Group>
                  </>
                )}
                
                {sessionType === 'essay' && (
                  <>
                    <Form.Group controlId={`formExpectedAnswer${questionIndex}`}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Expected Answer (model answer):</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Enter the ideal/model answer..."
                        value={question.expectedAnswer || ''}
                        onChange={(e) => handleQuestionChange(questionIndex, 'expectedAnswer', e.target.value)}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">The ideal answer for comparison</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formKeywords${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Required Keywords (comma-separated):</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., photosynthesis, chlorophyll, sunlight, glucose"
                        value={(question.requiredKeywords || []).join(', ')}
                        onChange={(e) => handleQuestionChange(questionIndex, 'requiredKeywords', e.target.value.split(',').map(s => s.trim()))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">Important concepts that should be mentioned</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formSynonyms${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Acceptable Synonyms (comma-separated):</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., energy, power, fuel"
                        value={(question.acceptableSynonyms || []).join(', ')}
                        onChange={(e) => handleQuestionChange(questionIndex, 'acceptableSynonyms', e.target.value.split(',').map(s => s.trim()))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">Alternative terms that are acceptable</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formMinWords${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Minimum Word Count:</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="50"
                        value={question.minWords || 50}
                        onChange={(e) => handleQuestionChange(questionIndex, 'minWords', parseInt(e.target.value))}
                        className='form-control elegant-input shadow-input'
                      />
                      <small className="text-muted">Minimum words required in student's answer</small>
                    </Form.Group>
                    
                    <Form.Group controlId={`formPoints${questionIndex}`} style={{marginTop: '15px'}}>
                      <Form.Label style={{ color: 'green', fontWeight: '600' }}>Points:</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="10"
                        value={question.points || 10}
                        onChange={(e) => handleQuestionChange(questionIndex, 'points', parseInt(e.target.value))}
                        className='form-control elegant-input shadow-input'
                      />
                    </Form.Group>
                  </>
                )}
              </div>
            ))}
              <Button variant="info" onClick={addNewQuestion} style={{ marginTop: '20px' }}>
                  Add Question
                </Button>
                </div>
            </Form>
          </Modal.Body>
          <Modal.Footer style={{ paddingBottom: '120px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={isEditing ? handleSaveEditQuestion : handleSaveQuestion}>
              {buttonText}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Custom Alert Modal */}
        <Modal show={showCustomAlert} onHide={() => setShowCustomAlert(false)} centered>
  <Modal.Header closeButton>
    <Modal.Title style={{ color: 'green', fontWeight: '700' }}>Select Question Entry Method</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {sessionType === 'objective' ? (
      <>
        <p style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
          How would you like to add objective questions?
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
          <Button variant="primary" onClick={handleManualEntry} style={{ width: '45%' }}>
            Insert Questions Manually
          </Button>
          <Button variant="success" onClick={handleDocumentUpload} style={{ width: '45%' }}>
            Upload from File
          </Button>
        </div>
      </>
    ) : (
      <>
        <p style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
          How would you like to add {sessionType} questions?
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
          <Button variant="primary" onClick={handleManualEntry} style={{ width: '45%' }}>
            Add Manually
          </Button>
          <Button variant="success" onClick={handleDocumentUpload} style={{ width: '45%' }}>
            Upload JSON File
          </Button>
        </div>
        <small className="text-muted" style={{display: 'block', marginTop: '15px', textAlign: 'center'}}>
          {sessionType === 'completion'
            ? '💡 Manual: Enter question, expected answers, synonyms, and keywords'
            : '💡 Manual: Enter question, expected answer, keywords, and minimum words'
          }
        </small>
      </>
    )}
  </Modal.Body>
</Modal>
    </div>
  );
};

export default CbtQuestions;
