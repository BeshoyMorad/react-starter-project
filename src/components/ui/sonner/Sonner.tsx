import type { CSSProperties } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { Icon } from '@/components/icon';
import { TEST_IDS } from '@/constants/testIds';

// The colors of each variant. Edit them here, or point them at your own tokens.
const TOAST_COLORS = {
  '--success-bg': 'linear-gradient(135deg, #15803d, #112c2c)',
  '--success-text': '#ffffff',
  '--success-border': '#15803d',

  '--error-bg': 'linear-gradient(135deg, #b91c1c, #330a12)',
  '--error-text': '#ffffff',
  '--error-border': '#b91c1c',

  '--warning-bg': 'linear-gradient(135deg, #b45309, #f59e0b)',
  '--warning-text': '#ffffff',
  '--warning-border': '#d97706',

  '--info-bg': 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
  '--info-text': '#ffffff',
  '--info-border': '#1e3a8a',
} as CSSProperties;

export interface ToasterOwnProps {
  /** Where toasts appear. */
  position?: ToasterProps['position'];
  /** How long toasts stay when a message gives no duration of its own. */
  duration?: number;
}

export function Toaster({ position = 'top-right', duration = 5000 }: ToasterOwnProps) {
  return (
    <Sonner
      position={position}
      duration={duration}
      closeButton
      richColors
      style={TOAST_COLORS}
      icons={{
        close: (
          <Icon icon="hugeicons--cancel-01" testId={TEST_IDS.toast.close} className="size-4" />
        ),
      }}
    />
  );
}
