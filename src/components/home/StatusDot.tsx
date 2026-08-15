/**
 * The "this thing is live" dot used in the instrument-panel chrome.
 * series-3 (teal) because it is the palette's only status-safe green and it
 * never collides with the violet the rest of the page is made of.
 */
export default function StatusDot({ className = "" }: { className?: string }) {
  return (
    <span className={`relative flex h-2 w-2 shrink-0 ${className}`} aria-hidden>
      <span className="absolute inset-0 animate-[pulse-ring_2.6s_ease-out_infinite] rounded-full bg-series-3 motion-reduce:animate-none" />
      <span className="relative h-2 w-2 rounded-full bg-series-3" />
    </span>
  );
}
