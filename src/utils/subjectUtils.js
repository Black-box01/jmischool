// Utility functions for subject abbreviations and standardized remarks

// Subject abbreviation mapping
const SUBJECT_ABBREVIATIONS = {
  'Physical and Health Education': 'P H E',
  'Information & Computer Technology': 'I C T', 
  'Cultural and creative arts': 'C C A',
  'Christian Religious Knowledge': 'C R S',
  'Basic Science': 'Basic Science',
  'English Studies': 'English Studies',
  'Mathematics': 'Mathematics',
  'Social Studies': 'Social Studies',
  'Fine Art': 'Fine Art',
  'French': 'French',
  'Business Studies': 'Business Studies',
  'Home Economics': 'Home Economics',
  'Agricultural Science': 'Agric Science',
  'Literature': 'Literature',
  'Government': 'Government',
  'Commerce': 'Commerce',
  'Economics': 'Economics',
  'Geography': 'Geography',
  'History': 'History',
  'Accounting': 'Accounting',
  'Further Mathematics': 'Further Math',
  'Chemistry': 'Chemistry',
  'Physics': 'Physics',
  'Biology': 'Biology'
};

// Reverse mapping for expanding abbreviations back to full names
const ABBREVIATION_TO_FULL = Object.fromEntries(
  Object.entries(SUBJECT_ABBREVIATIONS).map(([full, abbr]) => [abbr, full])
);

// Function to abbreviate subject names
export function abbreviateSubject(subjectName) {
  // First check if it's already an abbreviation
  if (ABBREVIATION_TO_FULL[subjectName]) {
    return subjectName; // Already abbreviated
  }
  
  // Check if we have a direct mapping
  if (SUBJECT_ABBREVIATIONS[subjectName]) {
    return SUBJECT_ABBREVIATIONS[subjectName];
  }
  
  // For compound subjects like "English Language & Literature"
  // Try to find partial matches
  for (const [full, abbr] of Object.entries(SUBJECT_ABBREVIATIONS)) {
    if (subjectName.includes(full)) {
      return abbr;
    }
  }
  
  // If no mapping found, return original name
  return subjectName;
}

// Function to expand abbreviated subject names
export function expandSubjectAbbreviation(abbr) {
  return ABBREVIATION_TO_FULL[abbr] || abbr;
}

// Standardized remarks for student performance
export const STANDARD_REMARKS = [
  'Excellent',
  'Very good', 
  'Good',
  'Fair',
  'Poor',
  'Outstanding',
  'Satisfactory',
  'More effort',
  'Great effort',
  'Needs improvement',
  'Satisfactory progress',
  'Outstanding performance'
];

// Grade-based remarks mapping
export const GRADE_REMARKS = {
  'A+': ['Excellent', 'Outstanding', 'Exceptional'],
  'A': ['Very good', 'Outstanding', 'Superior'],
  'B+': ['Good', 'Satisfactory', 'Above average'],
  'B': ['Good', 'Satisfactory', 'Competent'],
  'C+': ['Fair', 'Average', 'Acceptable'],
  'C': ['Fair', 'Average', 'Basic'],
  'D': ['Poor', 'Below average', 'Needs improvement'],
  'E': ['Poor', 'Unsatisfactory', 'Requires more effort']
};

// Function to get standard remarks for a grade
export function getStandardRemarks(grade) {
  return GRADE_REMARKS[grade] || ['Needs improvement'];
}

// Function to check if a remark is standard
export function isStandardRemark(remark) {
  return STANDARD_REMARKS.includes(remark);
}

// Export the mappings for direct access
export { SUBJECT_ABBREVIATIONS, ABBREVIATION_TO_FULL };

export const schoolSubjects = {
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