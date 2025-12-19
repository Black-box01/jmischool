"use client";

import React, { Suspense } from "react";
import ResultCardComponent from "../../src/pages_components/ResultCardComponent";
import { useSearchParams } from 'next/navigation';

function ResultCardComponentContent() {
  const searchParams = useSearchParams();
  
  // Get data from URL parameters
  const studentDataParam = searchParams.get('studentData');
  const passportParam = searchParams.get('passport');
  const selectedTermParam = searchParams.get('selectedTerm');
  
  // Parse the data
  const studentData = studentDataParam ? JSON.parse(decodeURIComponent(studentDataParam)) : undefined;
  const passport = passportParam ? JSON.parse(decodeURIComponent(passportParam)) : undefined;
  const selectedTerm = selectedTermParam ? decodeURIComponent(selectedTermParam) : undefined;
  
  // Pass data as props to the component
  return <ResultCardComponent studentData={studentData} passport={passport} selectedTerm={selectedTerm} />;
}

export default function ResultCardComponentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResultCardComponentContent />
    </Suspense>
  );
}