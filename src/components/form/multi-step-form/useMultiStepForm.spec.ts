import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useMultiStepForm } from './useMultiStepForm';
import type { MultiStepFormOptions } from '@/components/form/multi-step-form/types';
import * as yup from 'yup';

describe('useMultiStepForm', () => {
  const getOptions = (): MultiStepFormOptions => ({
    steps: [
      {
        title: 'Step 1',
        fields: ['field1'],
        schema: yup.object({
          field1: yup.string().required('Field 1 is required'),
        }),
      },
      {
        title: 'Step 2',
        fields: ['field2'],
        schema: yup.object({
          field2: yup.string().required('Field 2 is required'),
        }),
      },
      {
        title: 'Step 3',
        fields: ['field3'],
        schema: yup.object({
          field3: yup.string().required('Field 3 is required'),
        }),
      },
    ],
    initialValues: {
      field1: '',
      field2: '',
      field3: '',
    },
  });

  it('initializes step state correctly', () => {
    const { result } = renderHook(() => useMultiStepForm(getOptions()));
    expect(result.current.currentStep).toBe(0);
    expect(result.current.totalSteps).toBe(3);
    expect(result.current.isFirstStep).toBe(true);
    expect(result.current.isLastStep).toBe(false);
    expect(result.current.progress).toBe(33);
    expect(result.current.completedSteps.size).toBe(0);
  });

  it('navigates next only when current step is valid', async () => {
    const { result } = renderHook(() => useMultiStepForm(getOptions()));

    // Initially invalid field1 (empty), so next() should fail
    const nextSuccess1 = await act(() => result.current.next());
    expect(nextSuccess1).toBe(false);
    expect(result.current.currentStep).toBe(0);
    expect(result.current.completedSteps.has(0)).toBe(false);

    // Set field1 to valid value
    act(() => {
      result.current.form.setValue('field1', 'valid value');
    });

    const nextSuccess2 = await act(() => result.current.next());
    expect(nextSuccess2).toBe(true);
    expect(result.current.currentStep).toBe(1);
    expect(result.current.completedSteps.has(0)).toBe(true);
  });

  it('navigates back without validation', async () => {
    const { result } = renderHook(() => useMultiStepForm(getOptions()));
    act(() => {
      result.current.form.setValue('field1', 'valid value');
    });
    await act(() => result.current.next());
    expect(result.current.currentStep).toBe(1);

    act(() => result.current.back());
    expect(result.current.currentStep).toBe(0);
  });

  it('goTo checks previous steps and stops at the first invalid step', async () => {
    const { result } = renderHook(() => useMultiStepForm(getOptions()));

    // Trying to jump from Step 1 to Step 3 directly while Step 1 is invalid
    await act(() => result.current.goTo(2));
    expect(result.current.currentStep).toBe(0); // stays at 0 because 0 is invalid
    expect(result.current.completedSteps.has(0)).toBe(false);

    // Make Step 1 valid, but Step 2 remains invalid
    act(() => {
      result.current.form.setValue('field1', 'valid value');
    });

    // Try jumping to Step 3 again
    await act(() => result.current.goTo(2));
    expect(result.current.currentStep).toBe(1); // goes to 1 because 1 is the first invalid step
    expect(result.current.completedSteps.has(0)).toBe(true);
    expect(result.current.completedSteps.has(1)).toBe(false);

    // Make Step 2 valid as well
    act(() => {
      result.current.form.setValue('field2', 'another valid value');
    });

    // Try jumping to Step 3
    await act(() => result.current.goTo(2));
    expect(result.current.currentStep).toBe(2); // successfully moved to 2
    expect(result.current.completedSteps.has(0)).toBe(true);
    expect(result.current.completedSteps.has(1)).toBe(true);
  });

  it('goTo goes backward without validation and manages completedSteps', async () => {
    const { result } = renderHook(() => useMultiStepForm(getOptions()));
    act(() => {
      result.current.form.setValue('field1', 'val1');
    });
    act(() => {
      result.current.form.setValue('field2', 'val2');
    });

    // Go to step 3 (index 2)
    await act(() => result.current.goTo(2));
    expect(result.current.currentStep).toBe(2);
    expect(result.current.completedSteps.has(0)).toBe(true);
    expect(result.current.completedSteps.has(1)).toBe(true);

    // Go backward to step 1 (index 0) - should not do validation, just jump
    await act(() => result.current.goTo(0));
    expect(result.current.currentStep).toBe(0);

    // If step 0 becomes invalid, and we try to jump to step 3 again
    act(() => {
      result.current.form.setValue('field1', '');
    }); // invalid again

    await act(() => result.current.goTo(2));
    expect(result.current.currentStep).toBe(0); // blocked at 0
    expect(result.current.completedSteps.has(0)).toBe(false);
    expect(result.current.completedSteps.has(1)).toBe(false);
  });

  describe('persistence', () => {
    const STORAGE_KEY = 'test-form-storage';

    beforeEach(() => {
      sessionStorage.clear();
      localStorage.clear();
    });

    it('saves form values and step to sessionStorage on change', async () => {
      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: STORAGE_KEY,
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      act(() => {
        result.current.form.setValue('field1', 'persisted value');
      });

      const storedRaw = sessionStorage.getItem(STORAGE_KEY);
      expect(storedRaw).not.toBeNull();
      const stored = JSON.parse(storedRaw ?? '{}');
      expect(stored.values.field1).toBe('persisted value');
      expect(stored.step).toBe(0);
    });

    it('restores initial values and step index from sessionStorage', () => {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          values: { field1: 'restored1', field2: 'restored2' },
          step: 1,
        })
      );

      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: STORAGE_KEY,
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      expect(result.current.form.getValues('field1')).toBe('restored1');
      expect(result.current.form.getValues('field2')).toBe('restored2');
      expect(result.current.currentStep).toBe(1);
      expect(result.current.completedSteps.has(0)).toBe(true);
    });

    it('respects excludeFields config', async () => {
      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: {
          key: STORAGE_KEY,
          excludeFields: ['field2'],
        },
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      act(() => {
        result.current.form.setValue('field1', 'allowed');
      });
      act(() => {
        result.current.form.setValue('field2', 'secret-password');
      });

      const raw = sessionStorage.getItem(STORAGE_KEY);
      expect(raw).not.toBeNull();
      const stored = JSON.parse(raw ?? '{}');
      expect(stored.values.field1).toBe('allowed');
      expect(stored.values.field2).toBeUndefined();
    });

    it('clears storage automatically on successful submit', async () => {
      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: STORAGE_KEY,
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      act(() => {
        result.current.form.setValue('field1', 'val1');
      });
      act(() => {
        result.current.form.setValue('field2', 'val2');
      });
      act(() => {
        result.current.form.setValue('field3', 'val3');
      });

      expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();

      let submitted = false;
      await act(() =>
        result.current.submit(() => {
          submitted = true;
        })
      );

      expect(submitted).toBe(true);
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('allows clearing storage manually via clearStorage()', async () => {
      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: STORAGE_KEY,
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      act(() => {
        result.current.form.setValue('field1', 'val1');
      });

      expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();

      result.current.clearStorage();
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('supports localStorage when configured', async () => {
      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: {
          key: STORAGE_KEY,
          storage: 'local',
        },
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      act(() => {
        result.current.form.setValue('field1', 'local value');
      });

      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
      const raw = localStorage.getItem(STORAGE_KEY);
      expect(raw).not.toBeNull();
      const localStored = JSON.parse(raw ?? '{}');
      expect(localStored.values.field1).toBe('local value');
    });

    it('falls back to the first invalid step on reload if an excluded field is missing', () => {
      // Step 2 was active, but step 1 (field1) was not persisted/excluded and is invalid
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          values: { field1: '', field2: 'restored2', field3: 'restored3' },
          step: 2,
        })
      );

      const options: MultiStepFormOptions = {
        ...getOptions(),
        persist: STORAGE_KEY,
      };

      const { result } = renderHook(() => useMultiStepForm(options));
      // Should fall back to step 0 because field1 is required but missing/empty
      expect(result.current.currentStep).toBe(0);
      expect(result.current.completedSteps.has(0)).toBe(false);
      expect(result.current.completedSteps.has(1)).toBe(false);
    });
  });
});
