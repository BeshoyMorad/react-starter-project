export const BUTTON_IMPORT_CODE = `import { Button } from '@/components';`;

export const BUTTON_VARIANTS = [
  { variant: 'default', label: 'Default' },
  { variant: 'danger', label: 'Danger' },
  { variant: 'success', label: 'Success' },
  { variant: 'warning', label: 'Warning' },
  { variant: 'ghost', label: 'Ghost' },
  { variant: 'link', label: 'Link' },
] as const;

export type ButtonDocVariant = (typeof BUTTON_VARIANTS)[number]['variant'];

/** The sample for one variant, with the outline switch applied when asked. */
export const buttonCode = (variant: ButtonDocVariant, label: string, outline = false) =>
  `<Button${outline ? ' outline' : ''} variant="${variant}">\n  ${label}\n</Button>`;
