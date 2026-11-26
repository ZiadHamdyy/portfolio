const ROTATION = {
  up: 0,
  "up-right": 45,
  right: 90,
  down: 180,
  left: 270,
};

export type ArrowDirection = keyof typeof ROTATION;

/**
 * An arrow drawn as SVG. The web font only covers Latin text, so arrow
 * characters would come from whatever fallback font the visitor has and
 * look different on every system.
 */
export function Arrow({ direction }: { direction: ArrowDirection }) {
  return (
    <svg
      className="arrow"
      viewBox="0 0 12 12"
      style={{ transform: `rotate(${ROTATION[direction]}deg)` }}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6 10.5v-9M2.2 5.3 6 1.5l3.8 3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
