import { useId } from "react";

// "ZH" in the ANSI Shadow figlet font.
const ART = [
  "███████╗██╗  ██╗",
  "╚══███╔╝██║  ██║",
  "  ███╔╝ ███████║",
  " ███╔╝  ██╔══██║",
  "███████╗██║  ██║",
  "╚══════╝╚═╝  ╚═╝",
];

// One character cell, in SVG units. Terminal cells are about twice as tall as wide.
const CELL_W = 10;
const CELL_H = 20;
// Half the gap between the two strokes of a double line.
const GAP = 1.6;

const WIDTH = ART[0].length * CELL_W;
const HEIGHT = ART.length * CELL_H;

/**
 * The web font has no box-drawing glyphs, and a fallback font would draw them
 * at a different width and break the picture. So the art is traced as SVG:
 * full blocks become rectangles, double-line characters become two strokes.
 */
function trace() {
  let blocks = "";
  let lines = "";

  ART.forEach((row, rowIndex) => {
    [...row].forEach((char, column) => {
      const left = column * CELL_W;
      const top = rowIndex * CELL_H;
      const right = left + CELL_W;
      const bottom = top + CELL_H;
      const midX = left + CELL_W / 2;
      const midY = top + CELL_H / 2;

      // A corner is two nested elbows: each runs from a side edge to a top or bottom edge.
      const corner = (sideX: number, endY: number) => {
        const towardSide = sideX === left ? -1 : 1;
        const towardEnd = endY === top ? -1 : 1;
        for (const offset of [GAP, -GAP]) {
          const y = midY - towardEnd * offset;
          const x = midX - towardSide * offset;
          lines += `M${sideX} ${y}H${x}V${endY}`;
        }
      };

      switch (char) {
        case "█":
          blocks += `M${left} ${top}h${CELL_W}v${CELL_H}h${-CELL_W}z`;
          break;
        case "═":
          lines += `M${left} ${midY - GAP}H${right}M${left} ${midY + GAP}H${right}`;
          break;
        case "║":
          lines += `M${midX - GAP} ${top}V${bottom}M${midX + GAP} ${top}V${bottom}`;
          break;
        case "╗":
          corner(left, bottom);
          break;
        case "╔":
          corner(right, bottom);
          break;
        case "╝":
          corner(left, top);
          break;
        case "╚":
          corner(right, top);
          break;
      }
    });
  });

  return { blocks, lines };
}

const { blocks, lines } = trace();

/** The initials shown by neofetch, filled with a gradient of the active palette. */
export function Logo() {
  const gradient = useId();

  return (
    <svg
      className="logo"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradient}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={WIDTH}
          y2={HEIGHT}
        >
          <stop offset="0" style={{ stopColor: "var(--space-blue)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--space-magenta)" }} />
          <stop offset="1" style={{ stopColor: "var(--space-cyan)" }} />
        </linearGradient>
      </defs>
      <path d={blocks} fill={`url(#${gradient})`} shapeRendering="crispEdges" />
      <path
        d={lines}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth="1.1"
        strokeLinejoin="miter"
        opacity="0.7"
      />
    </svg>
  );
}
