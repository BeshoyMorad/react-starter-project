import { Button } from '@/components';
import { ExampleCard } from '@/components/card';
import { useDarkTheme } from '@/hooks';
import { DocHeader } from '@/modules/doc/shared/DocHeader';

const IMPORT_CODE = `import { useDarkTheme } from '@/hooks';`;
const BASIC_CODE = `const { isDark, toggleDark } = useDarkTheme();`;
const TEMPLATE_CODE = `<Button testId="theme" onClick={toggleDark}>
  {isDark ? 'Switch to Light' : 'Switch to Dark'}
</Button>`;
const PERSISTENCE_CODE = `const { isDark } = useDarkTheme();
console.log(isDark); // Current theme state`;

export default function UseDarkThemeDoc() {
  const { isDark, toggleDark } = useDarkTheme();

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader
        title="useDarkTheme"
        description="A hook for managing the application theme and switching between light and dark modes."
      />
      <ExampleCard
        title="Import"
        description="Import useDarkTheme from the shared hooks."
        code={IMPORT_CODE}
      />
      <ExampleCard
        title="What is useDarkTheme?"
        description="Use useDarkTheme when you need to read the current theme or switch between light and dark modes."
        code={BASIC_CODE}
      />
      <ExampleCard
        title="Basic Usage"
        description="Call useDarkTheme inside a component to access the current theme state and the function used to toggle it."
        howToUse="Destructure isDark to read the current theme and toggleDark to switch between light and dark modes."
        header="Usage"
        codeArr={[
          { code: BASIC_CODE, header: 'Hook' },
          { code: TEMPLATE_CODE, header: 'TSX' },
        ]}
        preview={
          <Button testId="use-dark-theme-toggle" onClick={toggleDark}>
            {isDark ? 'Switch to Light' : 'Switch to Dark'}
          </Button>
        }
      />
      <ExampleCard
        title="Theme Persistence"
        description="The selected theme is automatically stored and restored when the application is loaded again."
        code={PERSISTENCE_CODE}
      />
    </div>
  );
}
