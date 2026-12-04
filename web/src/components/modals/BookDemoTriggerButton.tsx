'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useBookDemo } from '@/components/modals/BookDemoContext';

export function BookDemoTriggerButton({
  interest,
  label = 'Book a demo',
}: {
  interest?: string;
  label?: string;
}) {
  const { openDemoModal } = useBookDemo();
  return <Button onClick={() => openDemoModal(interest)}>{label}</Button>;
}
