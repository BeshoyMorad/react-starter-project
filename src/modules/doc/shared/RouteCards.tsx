import { Link, type RouteObject } from 'react-router';
import { sectionLinks } from '@/router/navigation';
import { DocHeader } from './DocHeader';

interface RouteCardsProps {
  /** The section's route object: one card per child shown in the sidebar. */
  section: RouteObject;
  title: string;
  description: string;
  footer: string;
}

/** The overview page of a doc section: a card linking to each of its pages. */
export function RouteCards({ section, title, description, footer }: RouteCardsProps) {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={title} description={description} />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sectionLinks(section).map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="border-border-base/50 hover:border-primary-600/40 hover:bg-surface-secondary group flex min-h-40 flex-col rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-text-primary group-hover:text-primary-600 text-sm font-semibold transition-colors">
                {link.title}
              </h2>
              <span
                aria-hidden="true"
                className="text-text-tertiary group-hover:text-primary-600 text-base transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100"
              >
                →
              </span>
            </div>
            <p className="text-text-secondary mt-3 text-sm leading-5">
              View documentation and usage examples for {link.title}.
            </p>
            <div className="text-text-tertiary mt-auto pt-5 text-xs font-medium">{footer}</div>
          </Link>
        ))}
      </section>
    </div>
  );
}
