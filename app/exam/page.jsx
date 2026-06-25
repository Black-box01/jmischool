"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

// Disable static generation - this page requires URL parameters
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Dynamically import all exam components to avoid SSR issues
const QuizComponent = dynamic(() => import('../../src/pages_components/QuizComponent'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

const CompletionExam = dynamic(() => import('../../src/pages_components/CompletionExam'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

const EssayExam = dynamic(() => import('../../src/pages_components/EssayExam'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

export default function ExamPage() {
  const [isClient, setIsClient] = useState(false);
  const [sessionType, setSessionType] = useState('objective');
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsClient(true);
    // Get session type from URL parameters
    const type = searchParams.get('sessionType') || 'objective';
    setSessionType(type);
  }, [searchParams]);

  if (!isClient) {
    return <div>Loading...</div>;
  }

  // Route to appropriate exam component based on session type
  if (sessionType === 'completion') {
    return <CompletionExam />;
  } else if (sessionType === 'essay') {
    return <EssayExam />;
  } else {
    return <QuizComponent />;
  }
}
