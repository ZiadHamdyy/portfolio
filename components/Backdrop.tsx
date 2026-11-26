import { TechDrift } from "./backdrop/TechDrift";

/** What the terminal window floats over: nebula color and a drifting star field. */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="aurora aurora-c" />
      <div className="stars stars-far" />
      <div className="stars stars-mid" />
      <div className="stars stars-near" />
      <div className="floater floater-planet">
        <span className="planet" />
      </div>
      <div className="floater floater-moon">
        <span className="moon" />
      </div>
      <div className="floater floater-asteroid">
        <span className="asteroid" />
      </div>
      <div className="floater floater-shard">
        <span className="shard" />
      </div>
      <div className="floater floater-spark">
        <span className="spark" />
      </div>
      <div className="floater floater-comet">
        <span className="comet" />
      </div>
      <div className="floater floater-comet-b">
        <span className="comet-b" />
      </div>
      <TechDrift />
    </div>
  );
}
