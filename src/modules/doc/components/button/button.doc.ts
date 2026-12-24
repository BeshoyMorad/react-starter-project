export const BUTTON_IMPORT_CODE = `import { Button } from '@/components';`;

export const BUTTON_VARIANTS = [
  { variant: 'default', label: 'Default' },
  { variant: 'danger', label: 'Danger' },
  { variant: 'success', label: 'Success' },
  { variant: 'warning', label: 'Warning' },
] as const;

export const BUTTON_KINDS = ['fill', 'outline', 'ghost', 'link'] as const;

export type ButtonDocVariant = (typeof BUTTON_VARIANTS)[number]['variant'];
export type ButtonDocKind = (typeof BUTTON_KINDS)[number];

/** The sample for one colour, in the chosen kind. */
export const buttonCode = (
  variant: ButtonDocVariant,
  label: string,
  kind: ButtonDocKind = 'fill'
) => `<Button variant="${variant}" kind="${kind}">\n  ${label}\n</Button>`;
