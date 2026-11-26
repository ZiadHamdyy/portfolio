import { captureImageUrl } from "@/lib/capture/code";

/** The photograph. The name for the certificate is collected on the progress rail. */
export function Capture() {
  return (
    <div className="capture">
      <p>The vault opened.</p>
      <img
        src={captureImageUrl()}
        alt="Ziad Hamdy Abdelhady, standing in a courtyard. This is the captured photograph."
        className="capture-photo"
      />
    </div>
  );
}
