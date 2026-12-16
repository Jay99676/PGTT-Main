// GitHub Pages preview, run after `next build`: the static export writes
// prefetch data as nested folders (about/__next.X/about/__PAGE__.txt), but the
// browser requests one flat name (about/__next.X.about.__PAGE__.txt). Without a
// flat copy every prefetch is a 404 and page changes get slower.
import { copyFileSync, readdirSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
let copied = 0;
for (const rel of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!rel.isFile()) continue;
  const full = path.join(rel.parentPath, rel.name);
  const parts = path.relative(out, full).split(path.sep);
  const i = parts.findIndex((s, n) => s.startsWith("__next.") && n < parts.length - 1);
  if (i === -1) continue;
  const flat = path.join(out, ...parts.slice(0, i), parts.slice(i).join("."));
  copyFileSync(full, flat);
  copied++;
}
console.log(`Prefetch files flattened: ${copied}`);
