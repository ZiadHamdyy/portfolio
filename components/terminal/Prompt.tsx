import type { ReactNode } from "react";
import { BRANCH, displayPath, isInsideRepo, USER } from "@/lib/shell/fs";

/** The powerline branch glyph, drawn so visitors do not need a patched font. */
function BranchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="0.85em"
      height="0.85em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="4" cy="3" r="1.7" />
      <circle cx="4" cy="13" r="1.7" />
      <circle cx="12" cy="5" r="1.7" />
      <path d="M4 4.7v6.6M12 6.7c0 3-3.2 3.3-8 3.6" />
    </svg>
  );
}

/**
 * The pixegami-agnoster prompt, read off the real one:
 *
 *    [~/portfolio]
 *   ziadhamdy > branch >  <children>
 *
 * The path sits on its own line. The user segment is blue, the git segment
 * is green and only shows inside a repository, and a failed command puts a
 * red cross in front.
 */
export function Prompt({
  cwd,
  status,
  children,
}: {
  cwd: string;
  status: number;
  children: ReactNode;
}) {
  const failed = status !== 0;
  const inRepo = isInsideRepo(cwd);

  return (
    <div className="prompt">
      <div className="prompt-path" aria-hidden="true">
        [{displayPath(cwd)}]
      </div>
      <div className="prompt-line">
        <span className="prompt-segs" aria-hidden="true">
          {failed && <span className="seg-fail">✘</span>}
          <span className="seg seg-user" data-after-fail={failed ? "" : undefined}>
            {USER}
          </span>
          {inRepo && (
            <span className="seg seg-git">
              <BranchIcon />
              {BRANCH}
            </span>
          )}
        </span>
        <div className="prompt-input">{children}</div>
      </div>
    </div>
  );
}
