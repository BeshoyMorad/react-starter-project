export function ComingSoonPlaceholder({
  message = 'This tab is coming soon',
}: {
  message?: string;
}) {
  return (
    <div className="text-text-placeholder flex flex-col items-center justify-center py-16">
      <span className="mb-3 text-4xl" aria-hidden="true">
        &#x1F6A7;
      </span>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
