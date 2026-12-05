// news-image-20261204 — "The World in One Day"
// Copies the entry image (entry.png, in this repository) to the output
// directory as entry.png, and warns on stderr when the picture is past
// any gate limit (1 MiB, 1024x1024 px). Node 22, standard library only.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576;
const MAX_DIM = 1024;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = new URL("./entry.png", import.meta.url);

const data = readFileSync(src);
if (data.length > MAX_BYTES) {
  console.error(
    `warning: entry.png is ${data.length} bytes, over the 1 MiB limit (${MAX_BYTES})`,
  );
}

// PNG dimensions live in the IHDR chunk: 8-byte signature, 4-byte length,
// 4-byte "IHDR", then width and height as big-endian uint32.
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (data.length >= 24 && data.subarray(0, 8).equals(pngSignature)) {
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width > MAX_DIM || height > MAX_DIM) {
    console.error(
      `warning: entry.png is ${width}x${height}, over the ${MAX_DIM}x${MAX_DIM} limit`,
    );
  }
} else {
  console.error("warning: entry.png does not start with a PNG signature");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, "entry.png"));

