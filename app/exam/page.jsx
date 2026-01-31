"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

// Dynamically import the QuizComponent to avoid SSR issues
const QuizComponent = dynamic(() => import('../../src/pages_components/QuizComponent'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

export default function ExamPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div>Loading...</div>;
  }

  return <QuizComponent />;
}
