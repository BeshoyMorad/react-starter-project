import { RouteCards } from '@/modules/doc/shared/RouteCards';
import { componentsRoutes } from '@/modules/doc/components/components.routes';

export default function ComponentsOverview() {
  return (
    <RouteCards
      section={componentsRoutes}
      title="Components"
      description="A collection of reusable UI components. Explore each component to learn how to use it, its available variants, and its API."
      footer="View documentation"
    />
  );
}
