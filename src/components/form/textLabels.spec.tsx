import { describe, it, expect } from 'vitest';
import { render, screen, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { MediaValue } from '@/types/media';
import { validateFile, displayName } from './shared';
import { BaseFileUpload } from './file-upload/BaseFileUpload';
import { BaseImageUpload } from './image-upload/BaseImageUpload';
import { ImageCropperDialog } from './image-upload/ImageCropperDialog';
import { BasePhoneInput } from './phone/BasePhoneInput';
import { StepIndicator } from './multi-step-form/StepIndicator';
import { ColorPopoverContent } from './input-color/ColorPopoverContent';
import { defaultInputColorLabels } from './input-color/labels';

// Every component that shows text by itself takes it through props, with English defaults.

const file = (name: string, size: number, type = 'image/png') =>
  Object.defineProperty(new File(['x'], name, { type }), 'size', { value: size });

/** Renders, reads the text, and cleans up, so several renders can be compared in one test. */
const textOf = (ui: ReactElement) => {
  const view: RenderResult = render(ui);
  const text = document.body.textContent ?? '';
  view.unmount();
  return text;
};

const noop = () => {};

describe('validateFile messages', () => {
  const options = { maxSizeMb: 1, allowedTypes: ['image/png'] };

  it('returns the English defaults', () => {
    expect(validateFile(file('a<b.png', 1), options)).toContain('invalid characters');
    expect(validateFile(file('big.png', 2 * 1024 * 1024), options)).toBe(
      'File "big.png" exceeds the 1MB limit.'
    );
    expect(validateFile(file('a.txt', 1, 'text/plain'), options)).toBe(
      'File "a.txt" has an invalid file type.'
    );
    expect(validateFile(file('a.png', 1), options)).toBeNull();
  });

  it('uses the given messages with their placeholders', () => {
    const messages = {
      invalidName: 'اسم',
      tooLarge: '{name} أكبر من {max}',
      invalidType: 'نوع {name}',
    };
    expect(validateFile(file('a<b.png', 1), { ...options, messages })).toBe('اسم');
    expect(validateFile(file('big.png', 2 * 1024 * 1024), { ...options, messages })).toBe(
      'big.png أكبر من 1'
    );
    expect(validateFile(file('a.txt', 1, 'text/plain'), { ...options, messages })).toBe(
      'نوع a.txt'
    );
  });
});

describe('upload hints', () => {
  const types = ['image/png', 'image/jpeg'];

  it('BaseFileUpload', () => {
    const base = {
      testId: 'fu',
      allowedTypes: types,
      maxSizeMb: 3,
      value: [],
      onValueChange: noop,
    };
    expect(textOf(<BaseFileUpload {...base} />)).toContain(
      'Allowed file types: png, and jpeg. Max 3MB per file.'
    );
    const labels = { allowedTypes: 'الأنواع {others} و{last}', maxSizePerFile: 'حتى {max}' };
    expect(textOf(<BaseFileUpload {...base} labels={labels} />)).toContain(
      'الأنواع png وjpeg حتى 3'
    );
  });

  it('BaseImageUpload', () => {
    const base = {
      testId: 'iu',
      allowedTypes: types,
      maxSizeMb: 3,
      value: null,
      onValueChange: noop,
    };
    expect(textOf(<BaseImageUpload {...base} />)).toContain(
      'Allowed file types: png, and jpeg. Max 3MB.'
    );
    const labels = { allowedTypes: 'الأنواع {others} و{last}', maxSize: 'حتى {max}' };
    expect(textOf(<BaseImageUpload {...base} labels={labels} />)).toContain(
      'الأنواع png وjpeg حتى 3'
    );
    expect(
      textOf(
        <BaseImageUpload
          {...base}
          allowedTypes={['image/png']}
          labels={{ allowedType: 'نوع {type}' }}
        />
      )
    ).toContain('نوع png');
  });
});

describe('BasePhoneInput labels', () => {
  const base = { testId: 'p', value: '+15551234567', onValueChange: noop, showClear: true };

  it('labels the clear button', () => {
    const { unmount } = render(<BasePhoneInput {...base} />);
    expect(screen.getByTestId('p-clear')).toHaveAttribute('aria-label', 'Clear phone number');
    unmount();
    render(<BasePhoneInput {...base} labels={{ clear: 'مسح' }} />);
    expect(screen.getByTestId('p-clear')).toHaveAttribute('aria-label', 'مسح');
  });
});

describe('StepIndicator step label', () => {
  const props = {
    testId: 's',
    steps: [{ title: 'Account' }],
    currentStep: 0,
    completedSteps: new Set<number>(),
    onGoTo: noop,
  };

  it('defaults to English and accepts a template', () => {
    const { unmount } = render(<StepIndicator {...props} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Step 1: Account');
    unmount();
    render(<StepIndicator {...props} stepLabel="الخطوة {number}: {title}" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'الخطوة 1: Account');
  });
});

describe('image upload and color popover text', () => {
  it('BaseImageUpload shows the upload button label', () => {
    const base = { testId: 'iu', value: null, onValueChange: noop };
    expect(textOf(<BaseImageUpload {...base} />)).toContain('Upload Photo');
    expect(textOf(<BaseImageUpload {...base} labels={{ upload: 'رفع صورة' }} />)).toContain(
      'رفع صورة'
    );
  });

  it('ImageCropperDialog buttons', () => {
    const props = { open: true, onOpenChange: noop, image: null, onCrop: noop, onCancel: noop };
    expect(textOf(<ImageCropperDialog {...props} />)).toContain('Apply Crop');
    const text = textOf(
      <ImageCropperDialog {...props} cancelLabel="إلغاء" applyLabel="تطبيق القص" />
    );
    expect(text).toContain('إلغاء');
    expect(text).toContain('تطبيق القص');
  });

  it('ColorPopoverContent presets heading', () => {
    const props = {
      color: '#ff0000',
      rgbDisplay: 'rgb(255, 0, 0)',
      presets: ['#ff0000'],
      testId: 'c',
      isCopied: false,
      onSelectPreset: noop,
      onCopyColor: noop,
      onOpenEyeDropper: noop,
    };
    expect(textOf(<ColorPopoverContent {...props} labels={defaultInputColorLabels} />)).toContain(
      'Presets'
    );
    expect(
      textOf(
        <ColorPopoverContent {...props} labels={{ ...defaultInputColorLabels, presets: 'ألوان' }} />
      )
    ).toContain('ألوان');
  });
});

describe('nameless files', () => {
  const nameless: MediaValue = {
    file: null,
    tempUrl: '',
    mediaId: null,
    initialUrl: null,
    isChanged: false,
    wasRemoved: false,
  };

  it('displayName returns the fallback it is given', () => {
    expect(displayName(nameless, 'File')).toBe('File');
    expect(displayName(nameless, 'ملف')).toBe('ملف');
    expect(displayName({ ...nameless, fileName: 'a.png' }, 'ملف')).toBe('a.png');
  });

  it('BaseFileUpload shows the fallbackName label', () => {
    const props = { testId: 'fu', value: [nameless], onValueChange: noop };
    const { unmount } = render(<BaseFileUpload {...props} />);
    expect(screen.getByTestId('fu-item-0')).toHaveTextContent('File');
    unmount();
    render(<BaseFileUpload {...props} labels={{ fallbackName: 'ملف' }} />);
    expect(screen.getByTestId('fu-item-0')).toHaveTextContent('ملف');
  });
});
