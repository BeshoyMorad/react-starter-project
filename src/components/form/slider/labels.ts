export interface SliderLabels {
  /** Name of the only thumb of a single slider. */
  value?: string;
  /** Names of the two thumbs of a range. */
  from?: string;
  to?: string;
}

export const defaultSliderLabels = {
  from: 'Minimum',
  to: 'Maximum',
} satisfies SliderLabels;
