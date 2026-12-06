import { useEffect, useRef, type CSSProperties } from 'react';
import { BulletLegend, type BulletLegendItemInterface } from '@unovis/ts';
import { VisBulletLegend } from '@unovis/react';
import { cn } from '@/utils';
import { buttonVariants } from '@/components/ui/button';
import { toggleLegendItems } from './legend';

export interface ChartLegendProps {
  items?: BulletLegendItemInterface[];
  /** The items after a click: the clicked series isolated, or every series shown again. */
  onItemsChange?: (items: BulletLegendItemInterface[]) => void;
  onLegendItemClick?: (item: BulletLegendItemInterface, index: number) => void;
  className?: string;
}

/** Clickable series names: a click shows only that series, a second click shows them all. */
export function ChartLegend({
  items = [],
  onItemsChange,
  onLegendItemClick,
  className,
}: ChartLegendProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Unovis draws the items itself; give them the ghost-button look once they are in the page.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const classes = buttonVariants({ variant: 'ghost', size: 'sm' }).split(' ');
      ref.current
        ?.querySelectorAll(`.${BulletLegend.selectors.item}`)
        .forEach((el) => el.classList.add(...classes, '!inline-flex', '!me-2'));
    });
    return () => cancelAnimationFrame(frame);
  }, [items]);

  const onClick = (item: BulletLegendItemInterface, index: number) => {
    onLegendItemClick?.(item, index);
    onItemsChange?.(toggleLegendItems(items, index));
  };

  return (
    <div
      ref={ref}
      className={cn('w-max', className)}
      style={{ '--vis-legend-bullet-size': '16px' } as CSSProperties}
    >
      <VisBulletLegend items={items} onLegendItemClick={onClick} />
    </div>
  );
}
