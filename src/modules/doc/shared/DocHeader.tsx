/** The title and lead paragraph of a doc page. */
export function DocHeader({ title, description }: { title: string; description: string }) {
  return (
    <section className="space-y-2">
      <h1 className="text-text-primary heading-font text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-text-secondary max-w-3xl text-sm leading-6">{description}</p>
    </section>
  );
}
