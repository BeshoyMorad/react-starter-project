import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const BASIC_CODE = `<Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>What is React?</AccordionTrigger>
    <AccordionContent>
      React is a JavaScript library for building user interfaces.
    </AccordionContent>
  </AccordionItem>

  <AccordionItem value="item-2">
    <AccordionTrigger>What are hooks?</AccordionTrigger>
    <AccordionContent>
      Hooks are functions that let components keep state and run effects.
    </AccordionContent>
  </AccordionItem>
</Accordion>`;

const MULTIPLE_CODE = `<Accordion type="multiple">
  <AccordionItem value="item-1">
    <AccordionTrigger>What is React?</AccordionTrigger>
    <AccordionContent>
      React is a JavaScript library for building user interfaces.
    </AccordionContent>
  </AccordionItem>

  <AccordionItem value="item-2">
    <AccordionTrigger>What is Vite?</AccordionTrigger>
    <AccordionContent>Vite is a modern frontend build tool.</AccordionContent>
  </AccordionItem>
</Accordion>`;

const DEFAULT_OPEN_CODE = `<Accordion type="single" collapsible defaultValue="item-1">
  <AccordionItem value="item-1">
    <AccordionTrigger>Getting Started</AccordionTrigger>
    <AccordionContent>This section is opened by default.</AccordionContent>
  </AccordionItem>

  <AccordionItem value="item-2">
    <AccordionTrigger>Installation</AccordionTrigger>
    <AccordionContent>Install the required dependencies.</AccordionContent>
  </AccordionItem>
</Accordion>`;

export const ACCORDION_DOC: ExamplesPageContent = {
  title: 'Accordion',
  description:
    'A vertically stacked set of interactive headings that each reveal a section of content.',
  importCode: `import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components';`,
  importDescription: 'Import the Accordion components from the shared components entry point.',
  examplesDescription: 'Explore the different ways to configure and use the Accordion component.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Accordion',
      description: 'Use a single Accordion to allow only one item to be expanded at a time.',
      howToUse: 'Set type to "single" and add collapsible to allow the active item to be closed.',
      code: BASIC_CODE,
    },
    {
      key: 'multiple',
      title: 'Multiple Items',
      description: 'Allow multiple Accordion items to remain open at the same time.',
      howToUse: 'Set type to "multiple" to allow users to expand more than one item.',
      code: MULTIPLE_CODE,
    },
    {
      key: 'defaultOpen',
      title: 'Default Open',
      description: 'Open a specific Accordion item automatically when the component is rendered.',
      howToUse: 'Use defaultValue with the value of the AccordionItem you want to open initially.',
      code: DEFAULT_OPEN_CODE,
    },
  ],
};
