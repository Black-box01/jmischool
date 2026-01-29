-- SQL Documentation: CBT Score Storage in jmis_result
-- This file documents how CBT exam scores are stored in the database

-- The jmis_result table stores subjects as JSONB arrays (term1Subjects, term2Subjects, term3Subjects)
-- Each subject object in the array should have these fields:
-- {
--   "subjectName": "Mathematics",
--   "note": "",
--   "homework": "",
--   "ca1": "",       -- For mid-term test scores (CBT midterm)
--   "exam": "",      -- For final exam scores (CBT exam)
--   "remark": ""
-- }

-- This is handled at the application level in QuizComponent.jsx
-- When a student submits a CBT test, the score is stored in the appropriate field:
-- - purpose='practice' -> NOT SAVED (practice only, no database write)
-- - purpose='midterm' -> stores in 'ca1' field
-- - purpose='exam' -> stores in 'exam' field

-- No database schema changes needed as ca1 and exam fields already exist
-- This file is for documentation purposes only
