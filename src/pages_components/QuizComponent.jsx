'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { supabase } from "../supabaseClient.js";
import { sendEmailNotification } from '../api/emailNotificationService';
import '../styles/QuizComponent.css';
import { FaCheck, FaTrophy, FaEye, FaEyeSlash } from 'react-icons/fa';

// Using logo from public directory
const logo = '/logo.jpg';

const schoolSubjects = {
  creche: [
    "Literacy",
    "Numeracy",
    "General Subjects",
    "Pre-writing",
    "Christian Religious Knowledge",
    "Diction"
  ],
  "pre-nursery1": [
    "Literacy",
    "Numeracy",
    "General Subjects",
    "Pre-writing",
    "Christian Religious Knowledge",
    "Diction"
  ],
  "pre-nursery2": [
    "Literacy",
    "Numeracy",
    "General Subjects",
    "Pre-writing",
    "Christian Religious Knowledge",
    "Diction"
  ],
  nursery: [
    "Literacy",
    "Numeracy",
    "General Subjects",
    "Pre-writing",
    "Christian Religious Knowledge",
    "Arts and Craft",
    "Diction"
  ],
  year1: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year2: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year3: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year4: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year5: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year6: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Pre-Vocational",
    "Numeracy",
    "P. S. H. E",
    "Critical Thinking",
    "Literacy",
    "Diction",
    "Cultural and creative arts",
    "Geography",
    "Christian Religious Knowledge",
    "Music",
    "Handwriting"
  ],
  year7: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Home Economics",
    "Numeracy",
    "Basic Technology",
    "History",
    "Literacy / Literature",
    "Diction",
    "Cultural and creative arts",
    "Biology",
    "Business Studies",
    "Christian Religious Knowledge",
    "Music",
    "Civic Education",
    "Social Studies",
    "Agriculture Studies",
    "Physics",
    "Chemistry",
    "Handwriting"
  ],
  year8: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Home Economics",
    "Numeracy",
    "Basic Technology",
    "History",
    "Literacy / Literature",
    "Diction",
    "Cultural and creative arts",
    "Biology",
    "Business Studies",
    "Christian Religious Knowledge",
    "Music",
    "Civic Education",
    "Social Studies",
    "Agriculture Studies",
    "Physics",
    "Chemistry",
    "Handwriting"
  ],
  year9: [
    "Basic Science",
    "Physical and Health Education",
    "Information & Computer Technology",
    "Home Economics",
    "Numeracy",
    "Basic Technology",
    "History",
    "Literacy / Literature",
    "Diction",
    "Cultural and creative arts",
    "Biology",
    "Business Studies",
    "Christian Religious Knowledge",
    "Music",
    "Civic Education",
    "Social Studies",
    "Agriculture Studies",
    "Physics",
    "Chemistry",
    "Handwriting"
  ]
};

const QuizComponent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const name = searchParams.get('name')?.trim();
  const newClass = searchParams.get('newClass')?.trim();
  const currentTerm = searchParams.get('currentTerm')?.trim();
  const newSex = searchParams.get('newSex');
  const subject = searchParams.get('subject')?.trim();
  const duration = searchParams.get('duration');
  const purpose = searchParams.get('purpose')?.trim();

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(duration * 60); // Convert duration from minutes to seconds
  const [answers, setAnswers] = useState({}); // Store user answers
  const [adminPassword, setAdminPassword] = useState(null); // State to store admin password, init to null
  const [isLocked, setIsLocked] = useState(true); // State to manage lock screen visibility, default to true
  const [passwordInput, setPasswordInput] = useState(""); // State to manage password input visibility
  const [showPassword, setShowPassword] = useState(false); // State to manage password visibility
  const [isSubmitted, setIsSubmitted] = useState(false); // State to manage submission status

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        let query = supabase
          .from('jmis_cbtQuestions')
          .select('questions');

        if (subject) {
          query = query.ilike('subject', `%${subject.trim()}%`);
        }

        if (newClass) {
          query = query.ilike('class', `%${newClass.trim()}%`);
        }

        if (purpose) {
          const trimmedPurpose = purpose.trim().toLowerCase();
          // Allow 'test' to match 'midterm' as well, since they are often used interchangeably in result processing
          if (trimmedPurpose === 'test') {
            query = query.or(`purpose.ilike.%test%,purpose.ilike.%midterm%`);
          } else {
            query = query.ilike('purpose', `%${trimmedPurpose}%`);
          }
        }

        const { data, error } = await query;
        
        if (error) throw error;
        // Use the first row if data exists, otherwise default to empty array
        if (!data || data.length === 0) {
           console.log("No questions found for:", { subject, newClass, purpose });
           // Fallback attempt: try looser matching if strict match fails?
           // For now, just report empty.
        }
        setQuestions(data && data.length > 0 ? data[0].questions || [] : []);
      } catch (error) {
        toast.error('Error fetching questions: ' + error.message);
      }
    };
    fetchQuestions();
  }, [subject, newClass, purpose]);

  useEffect(() => {
    const fetchAdminPassword = async () => {
      try {
        const { data, error } = await supabase
          .from('jmis_settings')
          .select('cbtPassword');
        if (error) throw error;
        // Use the first row if data exists, otherwise default to empty string
        setAdminPassword(data && data.length > 0 ? data[0].cbtPassword : "");
      } catch (error) {
        toast.error('Error fetching admin password: ' + error.message);
        setAdminPassword(""); // Fallback
      }
    };
    fetchAdminPassword();
  }, []);

  useEffect(() => {
    if (isLocked) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          setShowScore(true);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      const password = prompt("Enter admin password to continue the exam:");
      if (password !== adminPassword) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [adminPassword]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsLocked(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleUnlock = () => {
    if (adminPassword === null) {
      toast.info("Please wait, loading system configuration...");
      return;
    }
    if (passwordInput === adminPassword) {
      setIsLocked(false);
      setPasswordInput("");
    } else {
      toast.error("Incorrect admin password.");
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const secs = seconds % 60;
    return `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleAnswerOptionClick = (index) => {
    setAnswers({ ...answers, [currentQuestion]: index });
    if (questions[currentQuestion].answerOptions[index].isCorrect) {
      setScore(score + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleSubmitExam = async () => {
    await uploadResults();
    setShowScore(true);
    setIsSubmitted(true);
  };

  const getCongratulationMessage = (percentage) => {
    if (percentage >= 70) {
      return <span style={{ color: 'green' }}>Excellent! You did a great job!</span>;
    } else if (percentage >= 50) {
      return <span style={{ color: 'orange' }}>Good job! Keep it up!</span>;
    } else if (percentage >= 30) {
      return <span style={{ color: 'red' }}>You passed! But there's room for improvement.</span>;
    } else {
      return <span style={{ color: 'red' }}>You didn't pass. Better luck next time!</span>;
    }
  };

  const percentageScore = (score / questions.length) * 100;

  const fetchStudentId = async (studentName, studentClass) => {
    try {
      const { data, error } = await supabase
        .from("jmis_student")
        .select("id")
        .eq("name", studentName)
        .eq("class", studentClass)
        .single();

      if (error) {
        throw error;
      }

      return data?.id || null;
    } catch (error) {
      console.error("Error fetching student ID: ", error.message);
      return null;
    }
  };

  const calculateMidtermGrade = (score) => {
    if (score >= 29) return "A+";
    if (score >= 26) return "A";
    if (score >= 24) return "B+";
    if (score >= 21) return "B";
    if (score >= 20) return "C+";
    if (score >= 17) return "C";
    if (score >= 14) return "D";
    return "E";
  };

  const uploadResults = async () => {
    // Don't save practice scores
    if (purpose === 'practice') {
      toast.success("Practice test completed! Results not saved.");
      return;
    }

    const studentId = await fetchStudentId(name, newClass);
    if (!studentId) {
      toast.error("Error: Unable to fetch student ID.");
      return;
    }

    const isMidterm = purpose && (purpose.toLowerCase() === 'midterm' || purpose.toLowerCase() === 'test');
    
    // Always use the standard term subjects columns
    const termKey = currentTerm === "1st Term"
        ? "term1Subjects"
        : currentTerm === "2nd Term"
          ? "term2Subjects"
          : "term3Subjects";
    
    // Determine the field to update based on purpose
    // midterm/test -> ca1 (test), exam -> exam
    const scoreField = (purpose === 'midterm' || purpose === 'test') ? 'ca1' : 'exam';

    try {
      // Define select query based on whether we need to update midterm columns too
      let selectQuery = termKey;
      let midtermKey = null;
      let overallMidtermKey = null;

      if (isMidterm) {
        midtermKey = currentTerm === "1st Term"
          ? "term1midtermsubjects"
          : currentTerm === "2nd Term"
            ? "term2midtermsubjects"
            : "term3midtermsubjects";
            
        overallMidtermKey = currentTerm === "1st Term" 
          ? "overall1midterm" 
          : currentTerm === "2nd Term" 
            ? "overall2midterm" 
            : "overall3midterm";

        selectQuery = `${termKey}, ${midtermKey}, ${overallMidtermKey}`;
      }

      const { data: existingResultData, error: fetchError } = await supabase
        .from("jmis_result")
        .select(selectQuery)
        .eq("studentId", studentId)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      let termSubjects = existingResultData ? existingResultData[termKey] || [] : [];
      let midtermSubjects = (isMidterm && existingResultData) ? existingResultData[midtermKey] || [] : [];
      
      // Calculate score for the subject
      
      const subjectIndex = termSubjects.findIndex((item) => item.subjectName.toLowerCase() === subject.toLowerCase());

      if (subjectIndex !== -1) {
        // Update existing subject entry in termSubjects
        const subjectEntry = termSubjects[subjectIndex];
        
        if (scoreField === 'ca1') {
          subjectEntry.test = score.toString();
        } else if (scoreField === 'exam') {
          subjectEntry.examination = score.toString();
        }
        
        // Ensure other fields exist if they don't
        if (!subjectEntry.grade) subjectEntry.grade = "";
        if (!subjectEntry.remark) subjectEntry.remark = "";
        if (!subjectEntry.project) subjectEntry.project = "";
        
        // Update total
        const testScore = parseFloat(subjectEntry.test || 0);
        const examScore = parseFloat(subjectEntry.examination || 0);
        const projectScore = parseFloat(subjectEntry.project || 0);
        subjectEntry.total = testScore + examScore + projectScore;
        
      } else {
        // Add new subject entry to termSubjects
        const normalizedClassKey = newClass.toLowerCase().replace(/\s+/g, '');
        const availableSubjects = schoolSubjects[normalizedClassKey] || [];
        const canonicalSubject = availableSubjects.find(s => s.toLowerCase() === subject.toLowerCase()) || subject;

        termSubjects.push({
          subjectName: canonicalSubject,
          test: scoreField === 'ca1' ? score.toString() : "",
          grade: "",
          total: score,
          remark: "",
          project: "",
          examination: scoreField === 'exam' ? score.toString() : "",
        });
      }

      // Handle Midterm Specific Updates
      if (isMidterm) {
        const normalizedClassKey = newClass.toLowerCase().replace(/\s+/g, '');
        const availableSubjects = schoolSubjects[normalizedClassKey] || [];
        const canonicalSubject = availableSubjects.find(s => s.toLowerCase() === subject.toLowerCase()) || subject;

        const midtermIndex = midtermSubjects.findIndex((item) => item.subjectName.toLowerCase() === subject.toLowerCase());
        
        const midtermEntry = {
          subjectName: canonicalSubject,
          test: score.toString(),
          grade: calculateMidtermGrade(score),
          total: score,
          remark: ""
        };

        if (midtermIndex !== -1) {
           midtermSubjects[midtermIndex] = midtermEntry;
        } else {
           midtermSubjects.push(midtermEntry);
        }
      }

      const formatClassName = (cls) => {
        // Assuming cls format is like "Year 1", "JSS 1", etc.
        // If it comes as "Year1" or "year 1", we standardize it.
        // User requested "YEAR 1" format.
        if (!cls) return "";
        return cls.toUpperCase();
      };

      const formattedClass = formatClassName(newClass);

      let updatedResultData = {
        studentId,
        studentName: name,
        studentClass: formattedClass,
        [termKey]: termSubjects,
      };

      if (isMidterm) {
        updatedResultData[midtermKey] = midtermSubjects;
        
        // Calculate Overall for Midterm
        const totalScore = midtermSubjects.reduce((acc, curr) => acc + (parseFloat(curr.total) || 0), 0);
        const averageScore = midtermSubjects.length > 0 ? totalScore / midtermSubjects.length : 0;
        
        const overallData = {
            overallTotal: totalScore,
            overallGrade: calculateMidtermGrade(Math.round(averageScore)),
            overallRemark: "", 
        };
        updatedResultData[overallMidtermKey] = overallData;
      }

      const createResultData = {
        studentId,
        studentName: name,
        studentClass: formattedClass,
        [termKey]: schoolSubjects[newClass.toLowerCase().replace(/\s+/g, '')].map((subj) => ({
              subjectName: subj,
              test: subj.toLowerCase() === subject.toLowerCase() && scoreField === 'ca1' ? score.toString() : "",
              grade: "", 
              total: subj.toLowerCase() === subject.toLowerCase() && scoreField === 'ca1' ? score : (subj.toLowerCase() === subject.toLowerCase() && scoreField === 'exam' ? score : 0),
              remark: "", 
              project: "", 
              examination: subj.toLowerCase() === subject.toLowerCase() && scoreField === 'exam' ? score.toString() : "",
          })),
      };

      if (isMidterm) {
         createResultData[midtermKey] = schoolSubjects[newClass.toLowerCase().replace(/\s+/g, '')].map((subj) => ({
              subjectName: subj,
              test: subj.toLowerCase() === subject.toLowerCase() ? score.toString() : "",
              grade: subj.toLowerCase() === subject.toLowerCase() ? calculateMidtermGrade(score) : "",
              total: subj.toLowerCase() === subject.toLowerCase() ? score : 0,
              remark: ""
          }));
          
          const overallData = {
              overallTotal: score,
              overallGrade: calculateMidtermGrade(score),
              overallRemark: "",
          };
          createResultData[overallMidtermKey] = overallData;
      }

      try {
        if (existingResultData) {
          // Update record
          const { data, error } = await supabase
            .from("jmis_result")
            .update(updatedResultData)
            .eq("studentId", studentId);

          if (error) {
            throw error;
          }

          // Send email notification for updated results
          const emailSubject = `CBT ${(purpose === 'midterm' || purpose === 'test') ? 'Mid-term Test' : 'Exam'} Result Updated`;
          const emailMessage = `A CBT result has been updated:

Student Name: ${name}
Class: ${newClass}
Subject: ${subject}
Type: ${(purpose === 'midterm' || purpose === 'test') ? 'Mid-term Test' : 'Exam'}
Score: ${Math.round((score / questions.length) * 100)}%`;
          await sendEmailNotification(supabase, emailSubject, emailMessage);

          toast.success("Results updated successfully!");
        } else {
          // Create new record
          const { data, error } = await supabase
            .from("jmis_result")
            .insert([createResultData]);

          if (error) {
            throw error;
          }

          // Send email notification for new results
          const emailSubject = `New CBT ${(purpose === 'midterm' || purpose === 'test') ? 'Mid-term Test' : 'Exam'} Result Uploaded`;
          const emailMessage = `A new CBT result has been uploaded:

Student Name: ${name}
Class: ${newClass}
Subject: ${subject}
Type: ${(purpose === 'midterm' || purpose === 'test') ? 'Mid-term Test' : 'Exam'}
Score: ${Math.round((score / questions.length) * 100)}%`;
          await sendEmailNotification(supabase, emailSubject, emailMessage);

          toast.success("Results uploaded successfully!");
        }
      } catch (err) {
        toast.error("Error uploading results: " + err.message);
      }
    } catch (err) {
      toast.error("Error uploading results: " + err.message);
    }
  };

  return (
    <div className="container m-5 p-5">
      <ToastContainer />
      <nav className="navbar navbar-light bg-light cbtNavbar">
        <div className="navbar-brand" style={{display: 'flex', gap: '20px', alignItems: 'center'}}>
          <img src={logo} width="60" height="60" className="d-inline-block align-top" alt="" />
          <p style={{marginBottom: '0px', fontWeight: '600', wordWrap: 'break-word', textWrap: 'balance'}} className='headingText'>Jeshurun Montessori International School</p>
        </div>
        <span className={`navbar-text ${timeLeft <= 600 ? 'text-danger' : 'text-primary'}`} style={{fontSize: '1rem', fontWeight: '700'}}>
          {timeLeft === 0 ? 'TIME UP!' : `Time Left: ${formatTime(timeLeft)}`}
        </span>
      </nav>
      <div className="quiz-info">
        <div className="info-item"><strong>Subject:</strong> {subject}</div>
        <div className="info-item"><strong>Class:</strong> {newClass}</div>
        <div className="info-item"><strong>Term:</strong> {currentTerm}</div>
        <div className="info-item"><strong>Gender:</strong> {newSex}</div>
        <div className="info-item"><strong>Student Name:</strong> <span className='text-primary'>{name}</span></div>
      </div>

      {isLocked ? (
        <div className="lock-screen">
          <div className="lock-screen-content">
            <h2>Exam Locked</h2>
            <p>Please enter the admin password to continue the exam.</p>
            <div style={{display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center'}}>
            <input
              type={showPassword ? "text" : "password"}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin password"
              className="form-control"
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="btn btn-secondary mt-2"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
              </div>
            <button onClick={handleUnlock} className="btn btn-primary mt-3">Unlock</button>
          </div>
        </div>
      ) : (
        <>
          <div className="preview-section" style={{marginBottom: '30px'}}>
            {questions.map((_, index) => (
              <div key={index} className={`preview-item ${answers[index] !== undefined ? 'answered' : ''}`}>
                {answers[index] !== undefined ? <FaCheck /> : index + 1}
              </div>
            ))}
          </div>

          <div className="quiz">
            {showScore ? (
              <div className="score-modal">
                <div className="score-content">
                  <FaTrophy className="score-icon" />
                  <h2>Congratulations!</h2>
                  <p>Your {purpose === 'midterm' ? 'mid-term test' : purpose === 'exam' ? 'exam' : 'practice test'} has been submitted successfully.</p>
                  {/* <p>{getCongratulationMessage(percentageScore)}</p> */}
                  {/* <p><strong>Subject:</strong> {subject}</p> */}
                  {/* <p><strong>Score:</strong> {score} out of {questions.length} ({percentageScore.toFixed(2)}%)</p> */}
                  <button onClick={handleSubmitExam} className="btn btn-primary mt-3">
                    {isSubmitted ? "Exam Submitted Successfully" : "Submit Exam"}
                  </button>
                  <button onClick={() => {
                    router.push('/quiz');
                  }} className="btn btn-secondary mt-3">Finish</button>
                </div>
              </div>
            ) : (
              questions.length > 0 ? (
                <>
                  <div className="question-section">
                    <div className="question-count text-primary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div><span>Question {currentQuestion + 1}</span>/{questions.length}</div>
                      <button onClick={handleSubmitExam} className="btn btn-danger">
                        Submit Exam
                      </button>
                    </div>
                    <div className="question-text">{currentQuestion + 1}. {questions[currentQuestion].questionText}</div>
                  </div>
                  <div className="answer-section">
                    {questions[currentQuestion].answerOptions.map((answerOption, index) => (
                      <button
                        key={index}
                        onClick={() => { handleAnswerOptionClick(index); handleNextQuestion(); }}
                        className={answers[currentQuestion] === index ? 'selected' : ''}
                      >
                        {String.fromCharCode(65 + index)}. {answerOption.answerText}
                      </button>
                    ))}
                  </div>
                  <div className="navigation-buttons">
                    <button onClick={handlePreviousQuestion} disabled={currentQuestion === 0} className="btn btn-secondary">
                      Previous
                    </button>
                    <button onClick={handleNextQuestion} disabled={currentQuestion === questions.length - 1} className="btn btn-primary">
                      Next
                    </button>
                  </div>
                </>
              ) : (
                <div className="no-questions">
                  No questions available for Subject: {subject}, Class: {newClass}, Purpose: {purpose || 'Any'}.
                </div>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default QuizComponent;