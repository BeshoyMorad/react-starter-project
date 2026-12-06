import { RouteCards } from '@/modules/doc/shared/RouteCards';
import { hooksRoutes } from '@/modules/doc/hooks/hooks.routes';

export default function HooksOverview() {
  return (
    <RouteCards
      section={hooksRoutes}
      title="Hooks"
      description="A collection of reusable hooks. Explore each hook to learn how to use it, its options, and what it returns."
      footer="View documentation"
    />
  );
}
