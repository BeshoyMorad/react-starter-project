import { RouteCards } from '@/modules/doc/shared/RouteCards';
import { formsRoutes } from '@/modules/doc/forms/forms.routes';
import { FormDocBlock } from '@/modules/doc/forms/form-doc/FormDoc';

export default function FormsOverview() {
  return (
    <div className="flex flex-col space-y-8">
      <FormDocBlock />
      <RouteCards
        section={formsRoutes}
        title="Fields"
        description="A collection of reusable UI Form Fields. Explore each component to learn how to use it, its available props."
        footer="View documentation"
      />
    </div>
  );
}
