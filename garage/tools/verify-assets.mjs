import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFile(path.join(root, p));
const html = (await read("index.html")).toString("utf8");
const map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1];
const hash = crypto.createHash("sha256").update(map).digest("base64");
assert(html.includes(`sha256-${hash}`), "CSP importmap hash differs");
assert(!html.includes("'unsafe-eval'"), "Unexpected general eval permission");
const cfg = JSON.parse(map);
for (const value of Object.values(cfg.imports)) {
  if (value.endsWith(".js")) await read(value);
}
for (const q of ["mobile", "balanced", "ultra"]) {
  const f = await read(`models/gtr-${q}.glb`);
  assert.equal(f.readUInt32LE(0), 0x46546c67);
  assert.equal(f.readUInt32LE(4), 2);
  assert.equal(f.readUInt32LE(8), f.length);
  const g = JSON.parse(
    f.subarray(20, 20 + f.readUInt32LE(12)).toString("utf8"),
  );
  assert(g.extensionsUsed.includes("EXT_meshopt_compression"));
  for (const name of ["Doors", "Hood", "Trunk"])
    assert(
      g.nodes.some((n) => n.name === name),
      `Missing ${name} in ${q}`,
    );
  let tri = 0;
  for (const m of g.meshes)
    for (const p of m.primitives)
      tri += g.accessors[p.indices ?? p.attributes.POSITION].count / 3;
  console.log(`${q}: ${f.length} bytes, ${Math.round(tri)} triangles`);
}
for (const p of [
  "models/studio-poster.webp",
  "models/studio-poster-mobile.webp",
  "textures/studio-small-08.hdr",
  "textures/leather-normalgl.webp",
  "textures/leather-normalgl-512.webp",
  "textures/leather-color.webp",
  "textures/leather-color-512.webp",
  "textures/leather-roughness.webp",
  "textures/leather-roughness-512.webp",
  "stancebound_garage_hd.glb",
  "vendor/build/three.module.js",
  "vendor/LICENSE.txt",
  "vendor/MESHOPT-LICENSE.txt",
  "studio.css",
  "studio-entry.js",
  "studio.js",
  "cabin.js",
  "flat-tour.js",
  "tour-data.js",
  ...[
    "front",
    "side",
    "rear",
    "driver",
    "cabin",
    "engine",
    "boot",
    "paint",
    "wheel",
    "lamp",
  ].map((v) => `models/flat-${v}.webp`),
])
  assert((await read(p)).length > 0, `Missing ${p}`);
const studio = (await read("studio.js")).toString();
assert(
  !/fetch\(\s*['"]https?:\/\//.test(studio),
  "Unexpected runtime remote fetch",
);
console.log(
  "Asset manifest, model pivots, CSP and local-server dependencies verified.",
);
