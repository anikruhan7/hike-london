'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'left' | 'right' | 'scale';
  delayMs?: number;
}

export function MotionReveal({
  children,
  className,
  direction = 'up',
  delayMs = 0,
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate-y-5 opacity-0',
    left: '-translate-x-5 opacity-0',
    right: 'translate-x-5 opacity-0',
    scale: 'scale-[0.97] opacity-0',
  }[direction];

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={cn(
        'transition-all duration-700 will-change-transform',
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenTransform,
        className
      )}
    >
      {children}
    </div>
  );
}
