'use client';

import React, { createContext, useContext, useState } from 'react';
import { BookDemoModal } from './BookDemoModal';

interface BookDemoContextValue {
  openDemoModal: (defaultInterest?: string) => void;
}

const BookDemoContext = createContext<BookDemoContextValue>({
  openDemoModal: () => {},
});

export function BookDemoProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [defaultInterest, setDefaultInterest] = useState('Only E-commerce');

  const openDemoModal = (interest?: string) => {
    setDefaultInterest(interest || 'Only E-commerce');
    setOpen(true);
  };

  return (
    <BookDemoContext.Provider value={{ openDemoModal }}>
      {children}
      <BookDemoModal
        open={open}
        onOpenChange={setOpen}
        defaultInterest={defaultInterest}
      />
    </BookDemoContext.Provider>
  );
}

export function useBookDemo() {
  return useContext(BookDemoContext);
}
