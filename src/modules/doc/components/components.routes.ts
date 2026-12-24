import { docSection } from '@/modules/doc/shared/docSection';

export const componentsRoutes = docSection({
  path: 'components',
  title: 'Components',
  icon: 'hugeicons--block-game',
  overview: () => import('./pages/ComponentsOverview'),
  pages: [
    { path: 'accordion', title: 'Accordion', load: () => import('./accordion/AccordionDoc') },
    {
      path: 'image-viewer',
      title: 'Image Viewer',
      load: () => import('./image-viewer/ImageViewerDoc'),
    },
    {
      path: 'confirm-switch',
      title: 'Confirm Switch',
      load: () => import('./confirm-switch/ConfirmSwitchDoc'),
    },
    { path: 'avatar', title: 'Avatar', load: () => import('./avatar/AvatarDoc') },
    { path: 'button', title: 'Button', load: () => import('./button/ButtonDoc') },
    { path: 'toaster', title: 'Toaster', load: () => import('./toaster/ToasterDoc') },
    { path: 'table', title: 'Table', load: () => import('./table/TableDoc') },
    { path: 'dialog', title: 'Dialog', load: () => import('./dialog/DialogDoc') },
    {
      path: 'dropdown-menu',
      title: 'Drop-down',
      load: () => import('./dropdown-menu/DropdownMenuDoc'),
    },
    { path: 'skeleton', title: 'Skeleton', load: () => import('./skeleton/SkeletonDoc') },
    { path: 'tooltip', title: 'Tooltip', load: () => import('./tooltip/TooltipDoc') },
    { path: 'icon', title: 'Icon', load: () => import('./icons/IconDoc') },
    {
      path: 'infinite-scroll',
      title: 'Infinite Scroll',
      load: () => import('./infinite-scroll/InfiniteScrollDoc'),
    },
  ],
});
