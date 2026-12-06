import { useTranslation } from 'react-i18next';
import { Tooltip } from '@/components';
import { ExampleCard } from '@/components/card';
import { DocHeader } from '@/modules/doc/shared/DocHeader';

const IMPORT_CODE = `import { Tooltip } from '@/components';`;

const BASIC_CODE = `<Tooltip trigger={<p>tooltip</p>}>
  <div>data here</div>
</Tooltip>`;

export default function TooltipDoc() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={t('tooltip.title')} description={t('tooltip.description')} />

      <ExampleCard
        title={t('tooltip.import.title')}
        description={t('tooltip.import.description')}
        code={IMPORT_CODE}
        header="Import"
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">{t('tooltip.examples.title')}</h2>
          <p className="text-text-secondary mt-1 text-sm">{t('tooltip.examples.description')}</p>
        </div>

        <ExampleCard
          title={t('tooltip.examples.basic.name')}
          description={t('tooltip.examples.basic.description')}
          howToUse={t('tooltip.howToUse.description')}
          usageLabel={t('tooltip.howToUse.title')}
          code={BASIC_CODE}
          header="TSX"
          preview={
            <Tooltip
              trigger={<p className="cursor-pointer">{t('tooltip.examples.basic.trigger')}</p>}
            >
              <div>{t('tooltip.examples.basic.content')}</div>
            </Tooltip>
          }
        />
      </section>
    </div>
  );
}
