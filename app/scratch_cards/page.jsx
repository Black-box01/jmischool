"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

// Dynamically import the ScratchCards component to avoid SSR issues
const ScratchCards = dynamic(() => import('../../src/pages_components/ScratchCards'), {
  ssr: false,
  loading: () => <div>Loading...</div>
});

export default function ScratchCardsPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div>Loading...</div>;
  }

  return <ScratchCards />;
}