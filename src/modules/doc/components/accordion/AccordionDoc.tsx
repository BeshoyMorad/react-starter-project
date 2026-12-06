import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { ACCORDION_DOC } from './accordion.doc';

const item = (value: string, question: string, answer: string) => (
  <AccordionItem value={value}>
    <AccordionTrigger className="bg-primary-500/2">{question}</AccordionTrigger>
    <AccordionContent>{answer}</AccordionContent>
  </AccordionItem>
);

export default function AccordionDoc() {
  return (
    <ExamplesPage
      content={ACCORDION_DOC}
      previews={{
        basic: (
          <Accordion type="single" collapsible className="w-full">
            {item(
              'item-1',
              'What is React?',
              'React is a JavaScript library for building user interfaces.'
            )}
            {item(
              'item-2',
              'What are hooks?',
              'Hooks are functions that let components keep state and run effects.'
            )}
            {item(
              'item-3',
              'Does React support TypeScript?',
              'Yes. Components and hooks are fully typed.'
            )}
          </Accordion>
        ),
        multiple: (
          <Accordion type="multiple" className="w-full">
            {item(
              'item-1',
              'What is React?',
              'React is a JavaScript library for building user interfaces.'
            )}
            {item(
              'item-2',
              'What is Vite?',
              'Vite is a modern frontend build tool that provides a fast development experience.'
            )}
            {item(
              'item-3',
              'What is TypeScript?',
              'TypeScript is a typed superset of JavaScript that adds static type checking.'
            )}
          </Accordion>
        ),
        defaultOpen: (
          <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
            {item(
              'item-1',
              'Getting Started',
              'This section is opened by default when the Accordion is rendered.'
            )}
            {item(
              'item-2',
              'Installation',
              'Install the required dependencies and import the Accordion components into your application.'
            )}
          </Accordion>
        ),
      }}
    />
  );
}
