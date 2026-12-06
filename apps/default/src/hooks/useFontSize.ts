import { useEffect } from 'react';
import type { FontSize } from '@/types/settings';

// Maps setting → root font-size. Browser default is 16px.
const SCALE: Record<FontSize, string> = {
  sm: '13px',
  md: '15px',
  lg: '17px',
  xl: '19px',
};

export function useFontSize(size: FontSize) {
  useEffect(() => {
    document.documentElement.style.fontSize = SCALE[size] ?? SCALE.md;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [size]);
}
