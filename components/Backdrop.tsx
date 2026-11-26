/** What the terminal window floats over: three slow blobs of palette color and a dot grid. */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="aurora aurora-c" />
      <div className="dot-grid" />
    </div>
  );
}
