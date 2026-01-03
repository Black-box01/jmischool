"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

// Dynamically import the MidtermResult component to avoid SSR issues
const MidtermResult = dynamic(() => import('../../src/pages_components/MidtermResult'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

export default function MidtermResultPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div>Loading...</div>;
  }

  return <MidtermResult />;
}