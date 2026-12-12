// Small, static eye-tracking scanpath used as a corner accent behind homepage
// sections. Echoes the hero's GazeTrail: circles are fixations (bigger = longer
// look), lines are the saccades between them.
// The parent must be `relative isolate` so `-z-10` stays above its background.

type Fixation = { x: number; y: number; r: number };

// Coordinates are in a 300 × 200 viewBox.
const SHAPES: Record<'a' | 'b', Fixation[]> = {
  a: [
    { x: 40, y: 150, r: 6 },
    { x: 110, y: 95, r: 14 },
    { x: 170, y: 120, r: 5 },
    { x: 230, y: 50, r: 18 },
    { x: 275, y: 90, r: 8 },
  ],
  b: [
    { x: 260, y: 160, r: 9 },
    { x: 190, y: 70, r: 16 },
    { x: 120, y: 105, r: 6 },
    { x: 60, y: 40, r: 12 },
  ],
};

const POSITIONS = {
  'top-right': 'top-6 right-4 sm:right-10 lg:right-20',
  'bottom-left': 'bottom-6 left-4 sm:left-10 lg:left-20',
} as const;

type Props = {
  shape?: keyof typeof SHAPES;
  position?: keyof typeof POSITIONS;
};

export default function ScanpathAccent({ shape = 'a', position = 'top-right' }: Props) {
  const fixations = SHAPES[shape];
  const path = fixations.map((f, i) => `${i === 0 ? 'M' : 'L'}${f.x} ${f.y}`).join(' ');

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 w-40 opacity-30 sm:w-56 lg:w-72 ${POSITIONS[position]}`}
      viewBox="0 0 300 200"
    >
      <path
        d={path}
        fill="none"
        stroke="var(--secondary)"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {fixations.map((f, i) => (
        <g key={i}>
          <circle cx={f.x} cy={f.y} r={f.r * 2.2} fill="var(--accent)" opacity={0.5} />
          <circle cx={f.x} cy={f.y} r={f.r} fill="none" stroke="var(--secondary)" strokeWidth={1.25} />
          <circle cx={f.x} cy={f.y} r={2.5} fill="var(--secondary)" />
        </g>
      ))}
    </svg>
  );
}
