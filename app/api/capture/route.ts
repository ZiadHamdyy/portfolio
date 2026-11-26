import { readFile } from "node:fs/promises";
import path from "node:path";
import { CAPTURE_CODE } from "@/lib/capture/code";

/** The photograph. A wrong or missing code is the same answer as a missing file. */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  if (key !== CAPTURE_CODE) {
    return new Response("Not found", {
      status: 404,
      headers: { "cache-control": "no-store" },
    });
  }

  const bytes = await readFile(path.join(process.cwd(), "private/capture/portrait.jpg"));
  return new Response(bytes, {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
