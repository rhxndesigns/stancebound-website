import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup,
  prune,
  weld,
  simplify,
  meshopt,
  textureCompress,
} from "@gltf-transform/functions";
import {
  MeshoptDecoder,
  MeshoptEncoder,
  MeshoptSimplifier,
} from "meshoptimizer";
import sharp from "sharp";
import fs from "node:fs";
await Promise.all([
  MeshoptDecoder.ready,
  MeshoptEncoder.ready,
  MeshoptSimplifier.ready,
]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
const base = process.argv[2];
for (const [name, ratio, error, res] of [
  ["ultra", 1, 0, 2048],
  ["balanced", 0.75, 0.0008, 1024],
  ["mobile", 0.45, 0.002, 512],
]) {
  const d = await io.read(base + "/gtr_ultra.glb");
  const transforms = [dedup(), prune(), weld()];
  if (ratio < 1)
    transforms.push(
      simplify({
        simplifier: MeshoptSimplifier,
        ratio,
        error,
        lockBorder: true,
      }),
    );
  transforms.push(
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [res, res],
      quality: 88,
    }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
  );
  await d.transform(...transforms);
  const out = base + "/models/gtr-" + name + ".glb";
  await io.write(out, d);
  console.log(
    name,
    fs.statSync(out).size,
    d
      .getRoot()
      .listMeshes()
      .flatMap((m) => m.listPrimitives())
      .reduce(
        (a, p) =>
          a +
          (p.getIndices()?.getCount() ??
            p.getAttribute("POSITION").getCount()) /
            3,
        0,
      ),
  );
}
