import { describe, it, expect } from 'vitest';

// Components take UI text through props with English defaults (see `src/utils/labels.ts`).
// This keeps new literal text out of JSX: text goes in a prop default or a `labels.ts` file.

const STATIC_TEXT_ATTRIBUTE = /\s(aria-label|title|alt|placeholder)="[^"]*[A-Za-z]{3,}[^"]*"/g;

// A placeholder that shows an example value, not a sentence.
const ALLOWED_ATTRIBUTES = ['placeholder="https://example.com"'];

const sources = import.meta.glob<string>('./**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const files = Object.entries(sources).filter(([name]) => !name.endsWith('.spec.tsx'));

const WORDS = /^[^<>{}=;()`'"]*[A-Za-z]{3,}[^<>{}=;()`'"]*$/;

const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** JSX text: `<p>Some words</p>` on one line, or a line of words between two tags. */
const textNodes = (source: string) => {
  const lines = withoutComments(source).split('\n');
  const inline = lines.flatMap((line) =>
    [...line.matchAll(/>([^<>{}]+)<\//g)]
      .map((match) => match[1]?.trim() ?? '')
      .filter((text) => WORDS.test(text))
  );
  const own = lines.filter((line, i) => {
    const text = line.trim();
    const before = lines[i - 1]?.trim() ?? '';
    const after = lines[i + 1]?.trim() ?? '';
    return WORDS.test(text) && before.endsWith('>') && after.startsWith('<');
  });
  return [...inline, ...own.map((line) => line.trim())];
};

const staticAttributes = (source: string) =>
  [...withoutComments(source).matchAll(STATIC_TEXT_ATTRIBUTE)]
    .map((match) => match[0].trim())
    .filter((attribute) => !ALLOWED_ATTRIBUTES.includes(attribute));

describe('components have no literal UI text in JSX', () => {
  it('has source files to check', () => {
    expect(files.length).toBeGreaterThan(80);
  });

  it.each(files)('%s has no bare text', (_name, source) => {
    expect(textNodes(source)).toEqual([]);
  });

  it.each(files)('%s has no literal aria-label, title, alt or placeholder', (_name, source) => {
    expect(staticAttributes(source)).toEqual([]);
  });
});
