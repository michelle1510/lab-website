// The two summary bullets shown on article cards. (An article's `details` bullets are
// metadata only and intentionally not rendered.)
export default function ArticleSummary({ points }: { points: string[] }) {
  if (points.length === 0) return null;
  return (
    <ul
      aria-label="Summary"
      className="flex list-disc flex-col gap-1 pl-4 text-sm leading-6 text-foreground/80 marker:text-secondary"
    >
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}
