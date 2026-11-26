/** macOS traffic lights. Icons stay hidden until the cluster is hovered or focused. */

function CloseIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.15 3.15 L8.85 8.85 M8.85 3.15 L3.15 8.85" />
    </svg>
  );
}

function MinimizeIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.6 6 H9.4" />
    </svg>
  );
}

/** Two triangles. Outward enters full screen; inward leaves it. */
function ZoomIcon({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      {full ? (
        <>
          <path d="M6.35 0.7 L6.35 5.65 L1.4 5.65 Z" />
          <path d="M5.65 11.3 L5.65 6.35 L10.6 6.35 Z" />
        </>
      ) : (
        <>
          <path d="M0.7 0.7 H6.15 L0.7 6.15 Z" />
          <path d="M11.3 11.3 H5.85 L11.3 5.85 Z" />
        </>
      )}
    </svg>
  );
}

export function WindowControls({
  full,
  onMinimize,
  onToggleFull,
  onClose,
  closeLabel = "Close and open the plain résumé",
}: {
  full: boolean;
  onMinimize: () => void;
  onToggleFull: () => void;
  /** When set, the red button runs this instead of opening the plain résumé. */
  onClose?: () => void;
  closeLabel?: string;
}) {
  return (
    <div className="traffic">
      {onClose ? (
        <button type="button" className="traffic-btn traffic-close" onClick={onClose}>
          <CloseIcon />
          <span className="sr-only">{closeLabel}</span>
        </button>
      ) : (
        <a className="traffic-btn traffic-close" href="#plain">
          <CloseIcon />
          <span className="sr-only">{closeLabel}</span>
        </a>
      )}
      <button type="button" className="traffic-btn traffic-min" onClick={onMinimize}>
        <MinimizeIcon />
        <span className="sr-only">Minimize to the Dock</span>
      </button>
      <button
        type="button"
        className="traffic-btn traffic-zoom"
        aria-pressed={full}
        onClick={onToggleFull}
      >
        <ZoomIcon full={full} />
        <span className="sr-only">{full ? "Leave full screen" : "Enter full screen"}</span>
      </button>
    </div>
  );
}

function FlagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3.5v17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 4.5h11.5L14 8.5l3.5 4H6z" fill="currentColor" />
    </svg>
  );
}

/** The minimized window, sitting in a Dock at the bottom of the screen. */
export function Dock({
  ctfRunning,
  onRestore,
  onOpenCtf,
}: {
  ctfRunning: boolean;
  onRestore: () => void;
  onOpenCtf: () => void;
}) {
  return (
    <div className="dock" role="region" aria-label="Dock">
      <button type="button" className="dock-item" onClick={onRestore}>
        <span className="dock-tooltip" aria-hidden="true">
          Terminal
        </span>
        <span className="dock-icon" aria-hidden="true">
          &gt;_
        </span>
        <span className="dock-dot" aria-hidden="true" />
        <span className="sr-only">Restore the terminal</span>
      </button>
      <button type="button" className="dock-item" onClick={onOpenCtf}>
        <span className="dock-tooltip" aria-hidden="true">
          Capture the Flag
        </span>
        <span className="dock-icon dock-icon-ctf" aria-hidden="true">
          <FlagIcon />
        </span>
        <span className={ctfRunning ? "dock-dot" : "dock-dot is-hidden"} aria-hidden="true" />
        <span className="sr-only">Open Capture the Flag</span>
      </button>
    </div>
  );
}
