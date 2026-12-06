import { Icon } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { ICON_DOC } from './icon.doc';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

export default function IconDoc() {
  return (
    <ExamplesPage
      content={ICON_DOC}
      previews={{
        basic: <Icon icon="hugeicons--arrow-down-01" />,
        sizes: (
          <div className="flex items-center gap-6">
            {SIZES.map((size) => (
              <Icon key={size} icon="hugeicons--volleyball" size={size} />
            ))}
          </div>
        ),
        colored: (
          <div className="flex items-center gap-6">
            <Icon icon="hugeicons--arrow-down-01" colored />
            <Icon icon="hugeicons--checkmark-circle-02" colored />
            <Icon icon="hugeicons--star" colored />
          </div>
        ),
        sizeColor: (
          <div className="flex items-center gap-6">
            <Icon icon="hugeicons--arrow-down-01" size="sm" colored />
            <Icon icon="hugeicons--checkmark-circle-02" size="md" colored />
            <Icon icon="hugeicons--star" size="lg" colored />
          </div>
        ),
      }}
    />
  );
}
