import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components';
import { ExampleCard } from '@/components/card';
import { Codeblock } from '@/components/codeblock';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import {
  BUTTON_IMPORT_CODE,
  BUTTON_KINDS,
  BUTTON_VARIANTS,
  buttonCode,
  type ButtonDocKind,
  type ButtonDocVariant,
} from './button.doc';

export default function ButtonDoc() {
  const { t } = useTranslation();
  const [kind, setKind] = useState<ButtonDocKind>('outline');
  const [selected, setSelected] = useState<ButtonDocVariant>('default');
  const selectedLabel = t(`button.variants.${selected}.name`);

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={t('button.title')} description={t('button.description')} />

      <ExampleCard
        title={t('button.import.title')}
        description={t('button.import.description')}
        code={BUTTON_IMPORT_CODE}
        header="TSX"
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">{t('button.variants.title')}</h2>
          <p className="text-text-secondary mt-1 text-sm">{t('button.variants.description')}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {BUTTON_VARIANTS.map(({ variant }) => (
            <ExampleCard
              key={variant}
              title={t(`button.variants.${variant}.name`)}
              description={t(`button.variants.${variant}.description`)}
              howToUse={t('button.howToUse.description')}
              usageLabel={t('button.howToUse.title')}
              code={buttonCode(variant, t(`button.variants.${variant}.name`))}
              header="TSX"
              preview={
                <div className="flex min-h-24 items-center">
                  <Button testId={`button-doc-${variant}`} variant={variant}>
                    {t(`button.variants.${variant}.name`)}
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">{t('button.kinds.title')}</h2>
          <p className="text-text-secondary mt-1 text-sm">{t('button.kinds.description')}</p>
        </div>

        <div className="border-border-base bg-surface-primary overflow-hidden rounded-xl border shadow-xs">
          <div className="flex flex-wrap items-center gap-2 px-6 py-4">
            {BUTTON_KINDS.map((item) => (
              <Button
                key={item}
                testId={`button-doc-kind-${item}`}
                size="sm"
                kind={kind === item ? 'fill' : 'outline'}
                onClick={() => setKind(item)}
              >
                {t(`button.kinds.${item}.name`)}
              </Button>
            ))}
          </div>

          <div className="space-y-3 px-6">
            <span className="text-text-disabled text-xs font-semibold tracking-wider uppercase">
              {t('button.preview')}
            </span>
            <div className="bg-surface-secondary flex min-h-24 flex-wrap items-center justify-around gap-4 rounded-lg border p-6">
              {BUTTON_VARIANTS.map(({ variant }) => (
                <Button
                  key={variant}
                  testId={`button-doc-${kind}-${variant}`}
                  variant={variant}
                  kind={kind}
                  onClick={() => setSelected(variant)}
                >
                  {t(`button.variants.${variant}.name`)}
                </Button>
              ))}
            </div>
          </div>

          <div className="p-6">
            <div className="mb-3">
              <h4 className="text-text-primary text-sm font-semibold">
                {t('button.howToUse.title')}
              </h4>
              <p className="text-text-secondary mt-1 text-xs">{t('button.howToUse.description')}</p>
            </div>
            <Codeblock code={buttonCode(selected, selectedLabel, kind)} header="TSX" />
          </div>
        </div>
      </section>
    </div>
  );
}
