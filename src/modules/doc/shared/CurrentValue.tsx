/** "Current value: ..." under a controlled example. */
export function CurrentValue({ value, empty = 'Empty' }: { value: unknown; empty?: string }) {
  const text = Array.isArray(value) ? value.join(', ') : String(value ?? '');
  return (
    <div className="rounded-md border p-3 text-sm">
      <span className="text-text-secondary">Current value:</span>
      <span className="text-text-primary ms-2 font-medium">{text || empty}</span>
    </div>
  );
}
