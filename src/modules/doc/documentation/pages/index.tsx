import { ExampleCard } from '@/components/card';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import { ItemGrid } from '@/modules/doc/shared/ItemGrid';
import {
  ARCHITECTURE_DOM,
  ARCHITECTURE_FEATURE_CODE,
  ARCHITECTURE_FEATURE_ITEMS,
  ARCHITECTURE_FLOWS,
  ARCHITECTURE_NEW_FEATURE_CODE,
  ARCHITECTURE_NEW_FEATURE_STEPS,
  ARCHITECTURE_STRUCTURE_CODE,
  ARCHITECTURE_STRUCTURE_ITEMS,
} from '@/modules/doc/documentation/constants/constants';

export default function DocumentationOverview() {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={ARCHITECTURE_DOM.title} description={ARCHITECTURE_DOM.description} />

      <ExampleCard
        title={ARCHITECTURE_DOM.introduction.title}
        description={ARCHITECTURE_DOM.introduction.description}
      />

      <ExampleCard
        title={ARCHITECTURE_DOM.structure.title}
        description={ARCHITECTURE_DOM.structure.description}
        border={false}
        structure={ARCHITECTURE_STRUCTURE_CODE}
        preview={<ItemGrid items={ARCHITECTURE_STRUCTURE_ITEMS} />}
      />

      <ExampleCard
        title={ARCHITECTURE_DOM.featureStructure.title}
        description={ARCHITECTURE_DOM.featureStructure.description}
        border={false}
        structure={ARCHITECTURE_FEATURE_CODE}
        preview={<ItemGrid items={ARCHITECTURE_FEATURE_ITEMS} />}
      />

      <ExampleCard
        title={ARCHITECTURE_DOM.featureArchitecture.title}
        description={ARCHITECTURE_DOM.featureArchitecture.description}
        border={false}
        preview={
          <div className="grid w-full gap-6 pt-6 lg:grid-cols-2">
            {ARCHITECTURE_FLOWS.map((flow) => (
              <div key={flow.key} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-text-primary font-semibold">{flow.title}</h3>
                  <p className="text-text-secondary mt-1 text-sm">{flow.description}</p>
                </div>
                <ol className="bg-bg-secondary flex flex-col items-center rounded-xl p-5">
                  {flow.items.map((item, index) => (
                    <li key={item.title} className="flex w-full flex-col items-center">
                      <div className="bg-bg-surface border-border-base hover:bg-primary-500/10 hover:border-border-primary w-full rounded-xl border p-4 text-center">
                        <p className="text-text-primary font-mono font-semibold">{item.title}</p>
                        <p className="text-text-secondary mt-1 text-sm leading-5">
                          {item.description}
                        </p>
                      </div>
                      {index < flow.items.length - 1 && (
                        <span aria-hidden="true" className="text-text-secondary py-2 text-lg">
                          ↓
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        }
      />

      <ExampleCard
        title={ARCHITECTURE_DOM.newFeature.title}
        description={ARCHITECTURE_DOM.newFeature.description}
        border={false}
        structure={ARCHITECTURE_NEW_FEATURE_CODE}
        preview={
          <ol className="w-full space-y-3">
            {ARCHITECTURE_NEW_FEATURE_STEPS.map((step, index) => (
              <li
                key={step}
                className="border-border-base hover:bg-primary-500/10 hover:border-border-primary flex w-full items-center gap-2 rounded-xl border p-4 font-mono transition-all"
              >
                <span className="bg-primary-500 text-bg-surface flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                  {index + 1}
                </span>
                <span className="text-sm">{step}</span>
              </li>
            ))}
          </ol>
        }
      />
    </div>
  );
}
