"use client";

import React from "react";
import ResultCardComponent from "../../src/pages_components/ResultCardComponent";
import { useSearchParams } from 'next/navigation';

export default function ResultCardComponentPage() {
  const searchParams = useSearchParams();
  
  // Get data from URL parameters
  const studentDataParam = searchParams.get('studentData');
  const passportParam = searchParams.get('passport');
  const selectedTermParam = searchParams.get('selectedTerm');
  
  // Parse the data
  const studentData = studentDataParam ? JSON.parse(decodeURIComponent(studentDataParam)) : null;
  const passport = passportParam ? JSON.parse(decodeURIComponent(passportParam)) : null;
  const selectedTerm = selectedTermParam ? decodeURIComponent(selectedTermParam) : null;
  
  // Pass data as props to the component
  return <ResultCardComponent studentData={studentData} passport={passport} selectedTerm={selectedTerm} />;
}