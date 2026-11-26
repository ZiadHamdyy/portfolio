const PAPER = "#f4efe4";
const INK = "#1e2430";
const GOLD = "#a68448";
const MUTED = "#5c5346";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function certificateId(name: string): string {
  let hash = 0;
  for (const char of name.trim().toLowerCase()) {
    hash = (Math.imul(hash, 33) + char.charCodeAt(0)) >>> 0;
  }
  return `ZH-CTF-${hash.toString(16).toUpperCase().padStart(8, "0")}`;
}

function drawCertificate(name: string, challenge: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const issued = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const id = certificateId(name);

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "600 22px Georgia, 'Times New Roman', serif";
  ctx.fillText("ZIAD HAMDY ABDELHADY", 800, 150);
  ctx.font = "italic 20px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = MUTED;
  ctx.fillText("Software Engineer", 800, 184);

  ctx.fillStyle = INK;
  ctx.font = "600 64px Georgia, 'Times New Roman', serif";
  ctx.fillText("Certificate of Achievement", 800, 300);

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(560, 330);
  ctx.lineTo(1040, 330);
  ctx.stroke();

  ctx.fillStyle = MUTED;
  ctx.font = "italic 28px Georgia, 'Times New Roman', serif";
  ctx.fillText("This is to certify that", 800, 400);

  ctx.fillStyle = INK;
  ctx.font = "italic 54px Georgia, 'Times New Roman', serif";
  ctx.fillText(name, 800, 480);

  ctx.font = "26px Georgia, 'Times New Roman', serif";
  const body = wrap(
    ctx,
    `has successfully completed ${challenge}, a capture-the-flag challenge, in the terminal of Ziad Hamdy Abdelhady.`,
    980,
  );
  body.forEach((line, index) => ctx.fillText(line, 800, 560 + index * 40));

  ctx.fillStyle = MUTED;
  ctx.font = "italic 24px Georgia, 'Times New Roman', serif";
  ctx.fillText("Awarded for curiosity, patience, and a careful reading of the shell.", 800, 700);

  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.font = "22px Georgia, 'Times New Roman', serif";
  ctx.fillText(`Issued on ${issued}`, 140, 860);
  ctx.fillText(`Certificate No. ${id}`, 140, 898);
  ctx.fillText("ziad-hamdy.vercel.app", 140, 936);

  ctx.textAlign = "center";
  ctx.font = "italic 32px Georgia, 'Times New Roman', serif";
  ctx.fillText("Ziad Hamdy Abdelhady", 1180, 860);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1020, 884);
  ctx.lineTo(1340, 884);
  ctx.stroke();
  ctx.font = "18px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = MUTED;
  ctx.fillText("Issued by", 1180, 916);

  ctx.beginPath();
  ctx.arc(1180, 760, 46, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "600 28px Georgia, 'Times New Roman', serif";
  ctx.fillText("ZH", 1180, 770);

  return canvas;
}

/** Downloads the certificate. Returns false when the name is too short to print. */
export function downloadCertificate(name: string, challenge: string): boolean {
  const printed = name.trim().replace(/\s+/g, " ");
  if (printed.length < 2) return false;

  const canvas = drawCertificate(printed, challenge);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "Ziad-Hamdy-CTF-Certificate.png";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  });
  return true;
}
