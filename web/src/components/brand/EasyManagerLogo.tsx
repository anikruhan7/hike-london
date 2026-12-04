import React from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'default' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 sm:h-9',
  md: 'h-9 sm:h-11',
  lg: 'h-11 sm:h-12',
};

/**
 * Official Hike London Brand Logo using tightly cropped true-transparent PNG assets:
 * - default: Royal Navy + Emerald Teal artwork for light and frosted-white surfaces
 * - light: Crisp White + Luminous Emerald artwork for dark obsidian and navy surfaces (zero white patch)
 */
export function HikeLondonLogo({
  variant = 'default',
  size = 'md',
  className,
}: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className={cn('inline-flex items-center select-none shrink-0', className)}>
      <img
        src={isLight ? '/brand/hike-london-logo-light.png' : '/brand/hike-london-logo.png'}
        alt="Hike London | Smart Technology, Stronger Business"
        className={cn(
          SIZE_CLASSES[size],
          'w-auto object-contain transition-transform duration-300 hover:scale-[1.02]'
        )}
      />
    </span>
  );
}

export const EasyManagerLogo = HikeLondonLogo;
