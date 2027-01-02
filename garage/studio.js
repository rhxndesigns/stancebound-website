import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeDetails } from "./cabin.js";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const V = (...a) => new T.Vector3(...a);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const modes = {
  mobile: {
    ratio: 1,
    shadow: 512,
    reflection: 0,
    file: "gtr-mobile.glb",
    label: "Mobile",
  },
  balanced: {
    ratio: 1.35,
    shadow: 1024,
    reflection: 512,
    file: "gtr-balanced.glb",
    label: "Balanced",
  },
  ultra: {
    ratio: Math.min(2, Math.max(1.35, devicePixelRatio || 1)),
    shadow: 2048,
    reflection: 1024,
    file: "gtr-ultra.glb",
    label: "Ultra",
  },
};
const views = {
  front: {
    label: "Exterior / three-quarter",
    eye: [3.55, 1.62, 4.4],
    target: [-0.1, 0.71, 0.1],
  },
  side: {
    label: "Exterior / side profile",
    eye: [5.9, 1.65, 0.15],
    target: [0, 0.72, 0],
  },
  rear: {
    label: "Exterior / rear three-quarter",
    eye: [4.0, 1.8, -4.85],
    target: [0, 0.72, -0.15],
  },
  driver: {
    label: "Interior / driver’s seat",
    eye: [-0.43, 1.16, -0.32],
    target: [-0.32, 0.87, 0.7],
    inside: true,
  },
  cabin: {
    label: "Interior / cabin and seats",
    eye: [0, 1.17, 0.24],
    target: [0, 0.68, -0.95],
    inside: true,
  },
  engine: {
    label: "Engine bay / bonnet open",
    eye: [1.75, 2.6, 3.0],
    target: [0, 0.74, 1.48],
    panel: "hood",
  },
  boot: {
    label: "Boot / load area",
    eye: [1.65, 2.2, -3.25],
    target: [0, 0.75, -1.87],
    panel: "boot",
  },
  wheel: {
    label: "Exterior / alloy & tyre",
    eye: [2.3, 0.85, 1.95],
    target: [0.82, 0.4, 1.48],
  },
  lamp: {
    label: "Exterior / headlight lens",
    eye: [1.45, 1.0, 3.18],
    target: [0.65, 0.67, 1.95],
  },
  paint: {
    label: "Exterior / paint inspection",
    eye: [2.75, 1.45, 2.75],
    target: [0.2, 0.86, 1.45],
  },
  wash: {
    label: "Exterior / pre-wash",
    eye: [4.1, 1.7, -3.9],
    target: [0.2, 0.72, -0.2],
  },
};
const areas = [
  {
    title: "Exterior wash",
    category: "01 / Safe cleaning",
    pos: [-0.83, 0.78, -0.55],
    view: "wash",
    description:
      "A safe wash begins before a mitt touches the car. Loosening the road film helps reduce the risk of introducing fresh marks.",
    steps: [
      "Pre-wash and rinse to lift loose dirt.",
      "Contact wash using clean wash media.",
      "Dry the paint, glass and exterior trim carefully.",
    ],
    note: "Demonstration only: technique depends on condition and available water and power.",
    href: "/?service=clean#pricing",
    compare: "road",
  },
  {
    title: "Paintwork & swirl marks",
    category: "02 / Paint care",
    pos: [0, 0.99, 1.28],
    view: "paint",
    description:
      "Light scratches and swirl marks scatter light through the clear coat. A suitable machine polish can improve gloss when the paint is in sound condition.",
    steps: [
      "Inspect under a light and assess the paint.",
      "Decontaminate where appropriate before polishing.",
      "Test a small area, then use the least aggressive effective combination.",
    ],
    note: "Deep scratches or damaged clear coat may not be removable. Polishing is quoted separately.",
    href: "/?service=polish#pricing",
    compare: "swirls",
  },
  {
    title: "Wheels & tyres",
    category: "03 / Wheel care",
    pos: [0.97, 0.4, 1.49],
    view: "wheel",
    description:
      "Brake dust and road grime collect around the spokes, wheel barrels and tyre sidewalls. A considered clean brings the finish back without harsh treatment.",
    steps: [
      "Check the wheel finish before selecting cleaner.",
      "Agitate accessible areas with suitable brushes.",
      "Rinse and finish clean tyre sidewalls; no dressing on tread.",
    ],
    note: "Existing kerb damage and corrosion cannot be removed simply by cleaning.",
    href: "/?service=clean#pricing",
    compare: "wheels",
  },
  {
    title: "Headlight restoration",
    category: "04 / Lens clarity",
    pos: [0.7, 0.74, 1.93],
    view: "lamp",
    description:
      "UV exposure and weathering can leave plastic headlight lenses cloudy. Restoration treats external deterioration to improve clarity and appearance.",
    steps: [
      "Inspect for external oxidation or internal damage.",
      "Protect surrounding paint and use appropriate correction steps.",
      "Finish and protect the restored surface.",
    ],
    note: "Cracks, internal moisture and electrical faults require repair rather than polishing.",
    href: "/headlight-restoration/",
    compare: "lens",
  },
  {
    title: "Interior detailing",
    category: "05 / Cabin care",
    pos: [0.66, 1.05, -0.12],
    view: "driver",
    description:
      "Seats, mats, carpets, dash, switches and inner glass are cleaned according to their material and condition.",
    steps: [
      "Vacuum seats, mats and accessible crevices.",
      "Use appropriate cleaners and brushes on interior surfaces.",
      "Treat stains carefully, clean glass and finish plastics.",
    ],
    note: "The cabin model is illustrative. Actual stain removal depends on the material and damage.",
    href: "/?service=clean#pricing",
  },
  {
    title: "Boot & finishing",
    category: "06 / Final checks",
    pos: [0, 0.96, -1.93],
    view: "boot",
    description:
      "A tidy boot, clean accessible surfaces and a final inspection make the finished vehicle feel complete.",
    steps: [
      "Remove loose debris and vacuum accessible boot areas.",
      "Clean appropriate trims and check the finish.",
      "Review the result and any areas needing further work.",
    ],
    note: "Ask about your individual vehicle before booking specialist work.",
    href: "/?service=clean#pricing",
  },
];
function canvasMap(w, h, paint, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function makeGroundMap() {
  let rand = 13;
  return canvasMap(512, 512, (c, w, h) => {
    const d = c.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      rand = (1664525 * rand + 1013904223) >>> 0;
      const n = 27 + (rand >>> 28);
      d.data[i] = n;
      d.data[i + 1] = n + 1;
      d.data[i + 2] = n + 4;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
    c.strokeStyle = "#090a0c";
    c.lineWidth = 1;
    c.strokeRect(0, 0, w, h);
    c.strokeStyle = "#35373a";
    c.strokeRect(2, 2, w - 4, h - 4);
  });
}
function makeShadow() {
  return canvasMap(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 64);
    g.addColorStop(0, "rgba(0,0,0,.94)");
    g.addColorStop(0.38, "rgba(0,0,0,.65)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}
function makeFilm() {
  let seed = 37;
  return canvasMap(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = "#76736e";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const x = seed % 512;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const y = seed % 512;
        const r = 1 + (seed >>> 29);
        c.fillStyle = i % 5 ? "#b0a79c35" : "#514d4255";
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    },
    true,
  );
}
function labelMaterial() {
  return new T.MeshBasicMaterial({
    map: canvasMap(1024, 256, (c, w, h) => {
      c.fillStyle = "#131519";
      c.fillRect(0, 0, w, h);
      c.font = "600 57px Arial";
      c.letterSpacing = "14px";
      c.fillStyle = "#dedbda";
      c.textAlign = "center";
      c.fillText("STANCEBOUND", w / 2, 134);
      c.fillStyle = "#b51d31";
      c.fillRect(w / 2 - 40, 160, 80, 3);
      c.font = "16px Arial";
      c.letterSpacing = "8px";
      c.fillStyle = "#8c8d90";
      c.fillText("DETAILING STUDIO", w / 2, 198);
    }),
    toneMapped: false,
  });
}
function makeReflectionScene() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x141518);
  const p = (w, h, x, y, z, rx, ry, col) => {
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }),
    );
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, 0);
    scene.add(o);
  };
  p(14, 14, 0, -2, 0, -Math.PI / 2, 0, new T.Color(0.035, 0.035, 0.04));
  p(15, 10, 0, 4, 7, 0, Math.PI, new T.Color(0.035, 0.037, 0.043));
  p(15, 10, 0, 4, -7, 0, 0, new T.Color(0.045, 0.046, 0.05));
  for (const s of [-1, 1]) {
    p(15, 10, s * 7, 4, 0, 0, Math.PI / 2, new T.Color(0.025, 0.027, 0.032));
    p(10, 0.6, 0, 4.2, s * 4, -Math.PI / 2, 0, new T.Color(8, 8, 7.8));
    p(0.34, 3.5, s * 5, 1.8, 2.6, 0, Math.PI / 2, new T.Color(5.5, 6, 6.3));
    p(
      0.13,
      3.6,
      s * 5,
      1.8,
      -2.5,
      0,
      Math.PI / 2,
      new T.Color(2.8, 0.028, 0.04),
    );
    p(6, 0.11, 0, 4.4, s * 1.9, -Math.PI / 2, 0, new T.Color(6, 6, 6));
  }
  p(4, 2.2, 0, 3, 5, 0, Math.PI, new T.Color(2.4, 2.4, 2.4));
  p(4, 1.8, 0, 2.8, -5, 0, 0, new T.Color(1.7, 1.75, 1.8));
  return scene;
}
function disposeObject(o) {
  o.traverse((n) => {
    if (n.isMesh) n.geometry?.dispose?.();
  });
}
function makeMat(m, meshName) {
  const name = (m?.name || "").toLowerCase();
  let color = m.color?.clone() ?? new T.Color("#333");
  let v = {
    name: m.name,
    color,
    map: m.map || null,
    normalMap: m.normalMap || null,
    metalness: m.metalness ?? 0,
    roughness: m.roughness ?? 0.55,
    metalnessMap: m.metalnessMap || null,
    roughnessMap: m.roughnessMap || null,
    side: T.DoubleSide,
    envMapIntensity: 1.0,
  };
  if (name === "carpaint") {
    if (/Exhausts/i.test(meshName))
      Object.assign(v, {
        color: new T.Color(0xa5a4a2),
        metalness: 0.92,
        roughness: 0.28,
      });
    else
      Object.assign(v, {
        color: new T.Color(0x8d101e),
        metalness: 0.42,
        roughness: 0.27,
        clearcoat: 0.85,
        clearcoatRoughness: 0.2,
        envMapIntensity: 0.9,
      });
  } else if (name.startsWith("glass")) {
    if (/Headlight|Front Light|LedStrip/i.test(meshName))
      Object.assign(v, {
        color: new T.Color(0xc6d4de),
        transparent: true,
        opacity: 0.2,
        metalness: 0,
        roughness: 0.12,
        clearcoat: 1,
        depthWrite: false,
        envMapIntensity: 0.65,
      });
    else if (/Tail/i.test(meshName))
      Object.assign(v, {
        color: new T.Color(name === "glass.001" ? 0x991328 : 0xaf3442),
        opacity: name === "glass.001" ? 0.91 : 0.76,
        transparent: true,
        depthWrite: true,
        roughness: 0.21,
        metalness: 0.02,
        clearcoat: 0.9,
      });
    else
      Object.assign(v, {
        color: new T.Color(0x29343b),
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        roughness: 0.13,
        metalness: 0.08,
        clearcoat: 0.9,
        envMapIntensity: 0.66,
      });
  } else if (name === "light" || name === "light.001")
    Object.assign(v, {
      color: new T.Color(0xdde2e5),
      metalness: 0.65,
      roughness: 0.27,
    });
  else if (name === "metal" || name === "metal.001" || name === "mirror")
    Object.assign(v, {
      metalness: 0.91,
      roughness: name === "mirror" ? 0.08 : 0.32,
      envMapIntensity: 1.05,
    });
  else if (name === "reflective_plastic" || name === "reflective plastic")
    Object.assign(v, {
      color: new T.Color(0x17191d),
      metalness: 0.32,
      roughness: 0.27,
      clearcoat: 0.35,
    });
  else if (name.includes("plastic"))
    Object.assign(v, {
      color: new T.Color(0x17191d),
      roughness: /Brakes/.test(meshName) ? 0.83 : 0.63,
      metalness: 0.02,
      envMapIntensity: 0.62,
    });
  else if (name.includes("carbon"))
    Object.assign(v, {
      metalness: 0.35,
      roughness: 0.39,
      clearcoat: 0.72,
      clearcoatRoughness: 0.21,
    });
  else if (name.includes("red_light") || name.includes("red light"))
    Object.assign(v, {
      color: new T.Color(0x9e0a20),
      roughness: 0.24,
      clearcoat: 0.85,
      emissive: new T.Color(0x500309),
      emissiveIntensity: 0.15,
    });
  if (/Taillights.*Metal/i.test(meshName)) {
    Object.assign(v, {
      color: new T.Color(0xa2a7ad),
      metalness: 0.82,
      roughness: 0.3,
      envMapIntensity: 1.0,
    });
  }
  if (
    meshName
      .replace(/[^a-z0-9]/gi, "")
      .toLowerCase()
      .startsWith("brakesmetal001")
  )
    Object.assign(v, {
      color: new T.Color(0x656a73),
      metalness: 0.86,
      roughness: 0.32,
    });
  return new T.MeshPhysicalMaterial(v);
}
function bakeGeometry(src, matrix) {
  const g = new T.BufferGeometry();
  if (src.index) g.setIndex(src.index.clone());
  for (const [key, a] of Object.entries(src.attributes)) {
    const ar = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++)
      for (let j = 0; j < a.itemSize; j++)
        ar[i * a.itemSize + j] = a.getComponent(i, j);
    g.setAttribute(key, new T.BufferAttribute(ar, a.itemSize));
  }
  g.applyMatrix4(matrix);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
function splitMesh(geom, sign) {
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  const attrs = g.attributes,
    keep = [];
  let p = attrs.position;
  for (let i = 0; i < p.count; i += 3) {
    if (sign * (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) > 0)
      keep.push(i, i + 1, i + 2);
  }
  const out = new T.BufferGeometry();
  for (const [key, a] of Object.entries(attrs)) {
    const ar = new Float32Array(keep.length * a.itemSize);
    let n = 0;
    for (const i of keep) {
      for (let j = 0; j < a.itemSize; j++)
        ar[n++] = a.array[i * a.itemSize + j];
    }
    out.setAttribute(key, new T.BufferAttribute(ar, a.itemSize, a.normalized));
  }
  out.computeBoundingBox();
  out.computeBoundingSphere();
  g.dispose();
  return out;
}
function attachMesh(parent, geo, material, origin = null) {
  if (origin) geo.translate(-origin.x, -origin.y, -origin.z);
  const m = new T.Mesh(geo, material);
  m.castShadow = !material.transparent;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function buildVehicle(gltf, quality, textures) {
  const root = new T.Group(),
    shell = new T.Group();
  root.add(shell);
  const model = gltf.scene;
  model.rotation.y = Math.PI / 2;
  model.updateMatrixWorld(true);
  let bounds = new T.Box3().setFromObject(model);
  const scale = 4.65 / bounds.getSize(V()).z;
  model.scale.setScalar(scale);
  model.updateMatrixWorld(true);
  bounds.setFromObject(model);
  const center = bounds.getCenter(V());
  model.position.set(-center.x, -bounds.min.y, -center.z);
  model.updateMatrixWorld(true);
  const pivots = {
    left: V(0.83, 0.78, 0.56),
    right: V(-0.83, 0.78, 0.56),
    hood: V(0, 0.96, 0.72),
    boot: V(0, 0.9, -1.59),
  };
  const panels = {};
  for (const [k, v] of Object.entries(pivots)) {
    const gp = new T.Group();
    gp.position.copy(v);
    gp.name = k;
    root.add(gp);
    panels[k] = gp;
  }
  const paints = [],
    lights = [],
    lenses = [],
    alloys = [];
  let found = { left: 0, right: 0, hood: 0, boot: 0 };
  model.traverse((o) => {
    if (!o.isMesh) return;
    const geo = bakeGeometry(o.geometry, o.matrixWorld);
    const n = o.name;
    const material = makeMat(
      Array.isArray(o.material) ? o.material[0] : o.material,
      n,
    );
    let name = n.replace(/[^a-z0-9]/gi, "").toLowerCase();
    let door =
        /^doorscarpaint|^doorwindow|^doorhandle|^sidemirror|^doors003plastic/.test(
          name,
        ),
      hood = /^hoodcarpaint|^hoodvents/.test(name),
      boot = /^trunkcarpaint|^spoilercarbon|^nissanlogo/.test(name);
    const add = (group, g, pivot) => {
      const mesh = attachMesh(group, g, material, pivot);
      mesh.name = n;
      if (material.name === "CarPaint" && !/Exhausts/i.test(n))
        paints.push(material);
      if (/LedStript.*Light|Taillights.*Red/i.test(n))
        lights.push({ mat: material, tail: /Tail/i.test(n) });
      if (/^headlights.*glass/i.test(name))
        lenses.push({
          mat: material,
          original: {
            color: material.color.clone(),
            roughness: material.roughness,
            opacity: material.opacity,
            envMapIntensity: material.envMapIntensity,
          },
        });
      if (name.startsWith("brakesmetal001"))
        alloys.push({
          mat: material,
          original: {
            color: material.color.clone(),
            roughness: material.roughness,
            metalness: material.metalness,
          },
        });
    };
    if (door) {
      for (const [k, s] of [
        ["left", 1],
        ["right", -1],
      ]) {
        const half = splitMesh(geo, s);
        if (half.getAttribute("position").count) {
          add(panels[k], half, pivots[k]);
          found[k]++;
        }
      }
      geo.dispose();
    } else if (hood) {
      add(panels.hood, geo, pivots.hood);
      found.hood++;
    } else if (boot) {
      add(panels.boot, geo, pivots.boot);
      found.boot++;
    } else add(shell, geo, null);
  });
  // The inner source lenses have exposed projector backs. Fit a low-profile,
  // red translucent lens face over each measured inner lamp opening.
  const lensFace = new T.MeshPhysicalMaterial({
    color: 0x851321,
    metalness: 0.12,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.8,
  });
  const lensRing = new T.MeshPhysicalMaterial({
    color: 0xa41129,
    metalness: 0.08,
    roughness: 0.23,
    clearcoat: 0.7,
    emissive: 0x50040c,
    emissiveIntensity: 0.15,
  });
  for (const side of [-1, 1]) {
    const face = new T.Mesh(new T.SphereGeometry(0.076, 48, 24), lensFace);
    face.scale.set(1, 1, 0.18);
    face.position.set(side * 0.478, 0.845, -2.235);
    shell.add(face);
    const ring = new T.Mesh(
      new T.TorusGeometry(0.066, 0.005, 12, 64),
      lensRing,
    );
    ring.position.set(side * 0.478, 0.845, -2.248);
    shell.add(ring);
  }
  lights.push({ mat: lensRing, tail: true });
  const trimMat = new T.MeshStandardMaterial({
      color: 0x1a1c1f,
      roughness: 0.9,
      metalness: 0,
      side: T.DoubleSide,
    }),
    steelMat = new T.MeshStandardMaterial({
      color: 0x747e87,
      metalness: 0.87,
      roughness: 0.3,
    }),
    rodMat = new T.MeshStandardMaterial({
      color: 0xbfc4c8,
      metalness: 1,
      roughness: 0.18,
    }),
    blackMat = new T.MeshStandardMaterial({
      color: 0x1b1d20,
      metalness: 0.12,
      roughness: 0.68,
    });
  // Derive insulation directly from the existing bonnet/boot surfaces, so it
  // follows their curvature and never floats behind the raised lid.
  function fittedLiner(panel, predicate) {
    const outer = panel.children.find((o) => o.isMesh && predicate(o.name));
    if (!outer) {
      const fallback = new T.Group();
      panel.add(fallback);
      return fallback;
    }
    const g = outer.geometry.clone();
    g.computeBoundingBox();
    const mid = g.boundingBox.getCenter(new T.Vector3());
    g.translate(-mid.x, -mid.y, -mid.z);
    g.scale(0.88, 1, 0.87);
    g.translate(mid.x, mid.y - 0.012, mid.z);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const o = new T.Mesh(g, trimMat);
    o.receiveShadow = true;
    o.visible = false;
    panel.add(o);
    return o;
  }
  const hoodLiner = fittedLiner(panels.hood, (n) => /^hood.*carpaint/i.test(n));
  const bootLiner = fittedLiner(panels.boot, (n) =>
    /^trunk.*carpaint/i.test(n),
  );
  const ribs = { hood: [], boot: [] };
  const struts = [];
  function strut(name, start, end) {
    const lower = new T.Mesh(
        new T.CylinderGeometry(0.013, 0.013, 1, 14),
        blackMat,
      ),
      upper = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 1, 14), rodMat);
    root.add(lower, upper);
    lower.visible = upper.visible = false;
    struts.push({ name, start: V(...start), end: V(...end), lower, upper });
  }
  for (const side of [-1, 1]) {
    strut("hood", [side * 0.62, 0.71, 1.0], [side * 0.57, -0.08, 0.5]);
    strut("boot", [side * 0.44, 0.7, -1.78], [side * 0.39, 0.052, -0.3]);
  }
  const hinges = { left: [], right: [] };
  for (const k of ["left", "right"]) {
    const x = k === "left" ? 0.81 : -0.81;
    for (const y of [0.64, 0.91]) {
      const m = new T.Mesh(new T.BoxGeometry(0.06, 0.065, 0.033), steelMat);
      m.position.set(x, y, 0.55);
      root.add(m);
      m.visible = false;
      hinges[k].push(m);
    }
  }
  const detail = makeDetails(quality, textures);
  root.add(detail.cabin, detail.engine, detail.boot);
  for (const k of ["left", "right"]) {
    detail.doors[k].position.sub(pivots[k]);
    panels[k].add(detail.doors[k]);
  }
  detail.engine.visible = false;
  detail.boot.visible = false;
  return {
    root,
    panels,
    detail,
    paints: [...new Set(paints)],
    lights,
    lenses,
    alloys,
    found,
    hoodLiner,
    bootLiner,
    ribs,
    struts,
    hinges,
  };
}
export async function startStudio() {
  const viewport = $("#viewport"),
    loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const scene = new T.Scene();
  scene.background = new T.Color(0x141518);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
    alpha: false,
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.setAttribute(
    "aria-label",
    "3D GT-R model. Drag or use arrows to orbit.",
  );
  renderer.domElement.tabIndex = 0;
  viewport.appendChild(renderer.domElement);
  const camera = new T.PerspectiveCamera(44, 1, 0.025, 38);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 2.1;
  controls.maxDistance = 9;
  controls.minPolarAngle = 0.55;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.7;
  let mode =
    matchMedia("(max-width:700px)").matches || navigator.connection?.saveData
      ? "mobile"
      : "balanced";
  let current = "front",
    vehicle = null,
    flight = null,
    framePending = true,
    mirror = null,
    compare = false,
    story = -1,
    loading = false,
    inside = false,
    lastTime = performance.now();
  let panelOpen = { left: false, right: false, hood: false, boot: false },
    panelAngles = { left: 0, right: 0, hood: 0, boot: 0 };
  let markEls = [];
  let alive = true;
  let lightingOn = false;
  const pmrem = new T.PMREMGenerator(renderer);
  const room = makeReflectionScene();
  const studioEnv = pmrem.fromScene(room, 0.035, 0.1, 40);
  scene.environment = studioEnv.texture;
  let ultraEnv = null;
  room.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  const groundMap = makeGroundMap();
  groundMap.wrapS = groundMap.wrapT = T.RepeatWrapping;
  groundMap.repeat.set(8, 8);
  let floor = new T.Mesh(
    new T.PlaneGeometry(17.5, 17.5),
    new T.MeshStandardMaterial({
      color: 0x737479,
      map: groundMap,
      roughness: 0.39,
      metalness: 0.18,
      envMapIntensity: 0.48,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.position.y = -0.012;
  scene.add(floor);
  const shadowMap = makeShadow();
  const under = new T.Mesh(
    new T.PlaneGeometry(2.7, 5.3),
    new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      opacity: 0.83,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  under.rotation.x = -Math.PI / 2;
  under.position.y = 0.008;
  under.renderOrder = 2;
  scene.add(under);
  for (const x of [-0.81, 0.81])
    for (const z of [-1.49, 1.46]) {
      const s = new T.Mesh(
        new T.PlaneGeometry(0.64, 0.89),
        new T.MeshBasicMaterial({
          map: shadowMap,
          transparent: true,
          depthWrite: false,
          opacity: 0.72,
        }),
      );
      s.rotation.x = -Math.PI / 2;
      s.position.set(x, 0.012, z);
      s.renderOrder = 3;
      scene.add(s);
    }
  const hemi = new T.HemisphereLight(0xe8edf5, 0x303039, 0.45);
  scene.add(hemi);
  const key = new T.DirectionalLight(0xfff4e9, 1.45);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 0.1;
  key.shadow.camera.far = 18;
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.0003;
  scene.add(key);
  const fill = new T.DirectionalLight(0xe7efff, 0.95);
  fill.position.set(-5, 3.8, 1);
  scene.add(fill);
  const rim = new T.DirectionalLight(0xffebda, 1.05);
  rim.position.set(1, 3.8, -5);
  scene.add(rim);
  const cabinLight = new T.PointLight(0xe7e0da, 0.9, 1.7, 2);
  cabinLight.position.set(0, 1.27, -0.25);
  cabinLight.visible = false;
  scene.add(cabinLight);
  const redLamp = new T.PointLight(0xe7354c, 9, 7, 2);
  redLamp.position.set(-4.2, 1.6, -3);
  scene.add(redLamp);
  let studio,
    studioParts = [];
  const ground = await loader.loadAsync("./stancebound_garage_hd.glb");
  studio = new T.Group();
  scene.add(studio);
  ground.scene.updateMatrixWorld(true);
  const groups = new Map();
  ground.scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    const name = (m.name || "").toLowerCase();
    if (name.includes("epoxy") || name.includes("brand signage")) return;
    const g = bakeGeometry(o.geometry, o.matrixWorld);
    const bb = new T.Box3().setFromBufferAttribute(g.getAttribute("position"));
    let side =
      bb.min.x > 3.5
        ? "right"
        : bb.max.x < -3.5
          ? "left"
          : bb.min.z > 3.4
            ? "front"
            : bb.max.z < -3.4
              ? "rear"
              : "center";
    if (bb.min.y > 3.4) side = "roof";
    if (name.includes("brand signage")) {
      m.emissive = new T.Color(0x888888);
      m.emissiveIntensity = 0.25;
      m.emissiveMap = m.map;
    }
    if (name.includes("led")) {
      m.emissive = new T.Color(name.includes("red") ? 0xb6192d : 0xe6f2ff);
      m.emissiveIntensity = name.includes("red") ? 1.9 : 2.8;
    }
    m.envMapIntensity = 0.45;
    const sig =
      Object.keys(g.attributes).sort().join(",") + (g.index ? "i" : "n");
    const id = m.uuid + side + sig;
    if (!groups.has(id)) groups.set(id, { m, side, list: [] });
    groups.get(id).list.push(g);
  });
  for (const { m, side, list } of groups.values()) {
    const geom = list.length === 1 ? list[0] : mergeGeometries(list);
    if (!geom) {
      for (const g of list) {
        const mesh = new T.Mesh(g, m);
        studio.add(mesh);
        studioParts.push({ mesh, side });
      }
      continue;
    }
    const mesh = new T.Mesh(geom, m);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    studio.add(mesh);
    studioParts.push({ mesh, side });
    if (list.length > 1) list.forEach((g) => g.dispose());
  }
  // Additional illuminated brand board and dark neutral wall structure from existing studio.
  const sign = new T.Mesh(new T.PlaneGeometry(3.5, 0.875), labelMaterial());
  sign.position.set(0, 2.1, -4.49);
  scene.add(sign);
  studioParts.push({ mesh: sign, side: "rear" });
  function settings(q) {
    mode = q;
    scene.environment = studioEnv.texture;
    const m = modes[q];
    renderer.setPixelRatio(
      q === "ultra" ? m.ratio : Math.min(devicePixelRatio || 1, m.ratio),
    );
    key.shadow.mapSize.set(m.shadow, m.shadow);
    key.shadow.map?.dispose();
    key.shadow.map = null;
    if (mirror) {
      scene.remove(mirror);
      mirror.getRenderTarget().dispose();
      mirror.geometry.dispose();
      mirror.material.dispose();
      mirror = null;
    }
    if (m.reflection) {
      mirror = new Reflector(new T.PlaneGeometry(17.5, 17.5), {
        textureWidth: m.reflection,
        textureHeight: m.reflection,
        color: 0x4c4e53,
        clipBias: 0.002,
      });
      mirror.rotation.x = -Math.PI / 2;
      mirror.position.y = 0.001;
      mirror.material.transparent = true;
      mirror.material.depthWrite = false;
      mirror.material.fragmentShader = mirror.material.fragmentShader.replace(
        "vec4( blendOverlay( base.rgb, color ), 1.0 )",
        "vec4( blendOverlay( base.rgb, color ), 0.14 )",
      );
      mirror.renderOrder = 1;
      scene.add(mirror);
    }
    $("#qualityLabel").textContent = m.label;
    $("#quality").value = q;
    resize();
  }
  function layoutOffset() {
    const w = viewport.clientWidth || innerWidth,
      h = viewport.clientHeight || innerHeight;
    if (w < 651 && story >= 0)
      camera.setViewOffset(w, h, 0, Math.min(145, h * 0.17), w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    framePending = true;
  }
  function resize() {
    const w = viewport.clientWidth || innerWidth,
      h = viewport.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? (inside ? 85 : 65) : inside ? 67 : 44;
    camera.updateProjectionMatrix();
    if (!inside && camera.aspect < 0.9 && current === "front" && !flight) {
      const a = 1.18 + Math.max(0, 0.65 - camera.aspect) * 1.1;
      camera.position.set(3.55 * a, 1.85, 4.4 * a);
      controls.target.set(-0.23, 0.71, 0.19);
    }
    layoutOffset();
    framePending = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(viewport);
  const ctrlRO = new ResizeObserver(() =>
    document.documentElement.style.setProperty(
      "--controls-height",
      Math.ceil($(".controls").getBoundingClientRect().height) + "px",
    ),
  );
  ctrlRO.observe($(".controls"));
  settings(mode);
  function setProgress(msg, pct) {
    $("#loadText").textContent = msg;
    $("#loadPct").textContent = Math.round(pct) + "%";
    $("#progress").value = pct;
  }
  function setView(id, instant = false, preserve = false) {
    if (!views[id]) return;
    current = id;
    viewport.dataset.activeView = id;
    const v = views[id];
    inside = !!v.inside;
    cabinLight.visible = inside;
    controls.enableZoom = !inside;
    controls.minDistance = inside ? 0.25 : 1.7;
    controls.maxDistance = inside ? 1.65 : 9;
    controls.minPolarAngle = inside ? 0.8 : 0.5;
    controls.maxPolarAngle = inside ? 2.25 : Math.PI * 0.49;
    controls.enablePan = false;
    let eye = V(...v.eye),
      target = V(...v.target);
    if (
      !inside &&
      camera.aspect < 0.9 &&
      ["front", "rear", "side", "wash"].includes(id)
    ) {
      const fit = 1.18 + Math.max(0, 0.65 - camera.aspect) * 1.1;
      eye.x *= fit;
      eye.z *= fit;
      eye.y *= 1.12;
      if (id === "front") target.set(-0.23, 0.71, 0.19);
    }
    if (inside && camera.aspect < 0.9 && id === "driver") {
      eye.set(-0.23, 1.15, -0.39);
      target.set(-0.28, 0.86, 0.67);
    }
    if (inside && camera.aspect < 0.9 && id === "cabin") {
      eye.set(0, 1.17, 0.32);
      target.set(0, 0.72, -0.9);
    }
    if (!preserve) {
      Object.keys(panelOpen).forEach((k) => (panelOpen[k] = false));
    }
    if (v.panel) {
      panelOpen[v.panel] = true;
    }
    syncPanels();
    $("#viewName").textContent = v.label;
    $("#gestureHint").textContent = inside
      ? "Drag or use arrow keys to look around the cabin"
      : "Drag to rotate · Pinch or scroll to zoom · Arrow keys to orbit";
    $$("[data-view]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === id)),
    );
    camera.fov = inside
      ? camera.aspect < 0.9
        ? 85
        : 65
      : camera.aspect < 0.9
        ? 65
        : 44;
    camera.updateProjectionMatrix();
    if (instant || reduced.matches) {
      camera.position.copy(eye);
      controls.target.copy(target);
      camera.lookAt(target);
      controls.enabled = !inside;
      controls.update();
      flight = null;
    } else {
      flight = {
        start: performance.now(),
        from: camera.position.clone(),
        at: controls.target.clone(),
        to: eye,
        look: target,
      };
      controls.enabled = false;
    }
    framePending = true;
  }
  function syncPanels() {
    viewport.dataset.openPanels = JSON.stringify(panelOpen);
    $$("[data-panel]").forEach((b) =>
      b.setAttribute("aria-pressed", String(panelOpen[b.dataset.panel])),
    );
    framePending = true;
  }
  function updatePanels(dt) {
    if (!vehicle) return false;
    let moving = false;
    const target = {
      left: panelOpen.left ? -0.95 : 0,
      right: panelOpen.right ? 0.95 : 0,
      hood: panelOpen.hood ? -0.88 : 0,
      boot: panelOpen.boot ? 1.02 : 0,
    };
    for (const k of Object.keys(target)) {
      const old = panelAngles[k];
      panelAngles[k] = reduced.matches
        ? target[k]
        : lerp(old, target[k], Math.min(1, dt * 5.8));
      if (Math.abs(panelAngles[k] - target[k]) < 0.001)
        panelAngles[k] = target[k];
      else moving = true;
      vehicle.panels[k].rotation[k === "left" || k === "right" ? "y" : "x"] =
        panelAngles[k];
    }
    const angleState = JSON.stringify(panelAngles);
    if (viewport.dataset.panelAngles !== angleState)
      viewport.dataset.panelAngles = angleState;
    const h = Math.abs(panelAngles.hood) > 0.04,
      b = Math.abs(panelAngles.boot) > 0.04;
    vehicle.detail.engine.visible = h;
    vehicle.detail.boot.visible = b;
    vehicle.hoodLiner.visible = h;
    vehicle.bootLiner.visible = b;
    vehicle.ribs.hood.forEach((m) => (m.visible = h));
    vehicle.ribs.boot.forEach((m) => (m.visible = b));
    for (const k of ["left", "right"])
      vehicle.hinges[k].forEach(
        (m) => (m.visible = Math.abs(panelAngles[k]) > 0.08),
      );
    for (const st of vehicle.struts) {
      const open = st.name === "hood" ? h : b;
      st.lower.visible = st.upper.visible = open;
      if (!open) continue;
      vehicle.panels[st.name].updateMatrixWorld(true);
      const end = st.end
          .clone()
          .applyMatrix4(vehicle.panels[st.name].matrixWorld),
        mid = st.start.clone().lerp(end, 0.55);
      const pose = (o, a, z) => {
        o.position.copy(a).lerp(z, 0.5);
        const v = z.clone().sub(a);
        o.scale.y = v.length();
        o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
      };
      pose(st.lower, st.start, mid);
      pose(st.upper, mid, end);
    }
    return moving;
  }
  const film = makeFilm();
  film.wrapS = film.wrapT = T.RepeatWrapping;
  film.repeat.set(4, 4);
  const swirls = canvasMap(512, 512, (c, w, h) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, w, h);
    let r = 127;
    for (let j = 0; j < 190; j++) {
      r = (r * 1664525 + 1013904223) >>> 0;
      const x = r % 512,
        y = (r >>> 11) % 512,
        rad = 10 + (r >>> 26),
        a = (r % 64) / 10;
      c.strokeStyle = j % 3 ? "#73737330" : "#bdbdbd55";
      c.lineWidth = j % 7 === 0 ? 1 : 0.5;
      c.beginPath();
      c.arc(x, y, rad, a, a + 0.6 + (r % 20) / 20);
      c.stroke();
    }
  });
  swirls.wrapS = swirls.wrapT = T.RepeatWrapping;
  swirls.repeat.set(1.9, 1.9);
  const labels = {
    road: "Compare road film",
    swirls: "Compare swirl marks",
    wheels: "Compare brake dust",
    lens: "Compare lens haze",
  };
  function applyCompare(on) {
    compare = on;
    viewport.dataset.compare = String(on);
    const kind = story >= 0 ? areas[story].compare : "road";
    $("#compare").setAttribute("aria-pressed", String(on));
    $("#compare").textContent = on
      ? "Show improved finish"
      : labels[kind] || "Compare finish";
    if (vehicle) {
      for (const m of vehicle.paints) {
        const road = on && kind === "road",
          scratches = on && kind === "swirls";
        m.roughness = road ? 0.64 : scratches ? 0.43 : 0.27;
        m.clearcoat = road ? 0.17 : scratches ? 0.39 : 0.85;
        m.clearcoatRoughness = road ? 0.5 : scratches ? 0.31 : 0.2;
        m.color.set(road ? 0x7f2529 : 0x8d101e);
        m.map = road ? film : scratches ? swirls : null;
        m.needsUpdate = true;
      }
      for (const { mat: m, original: o } of vehicle.lenses) {
        const hazy = on && kind === "lens";
        m.color.copy(hazy ? new T.Color(0xd1c7a5) : o.color);
        m.opacity = hazy ? 0.82 : o.opacity;
        m.roughness = hazy ? 0.82 : o.roughness;
        m.envMapIntensity = hazy ? 0.15 : o.envMapIntensity;
        m.needsUpdate = true;
      }
      for (const { mat: m, original: o } of vehicle.alloys) {
        const dust = on && kind === "wheels";
        m.color.copy(dust ? new T.Color(0x57514a) : o.color);
        m.roughness = dust ? 0.8 : o.roughness;
        m.metalness = dust ? 0.25 : o.metalness;
        m.needsUpdate = true;
      }
      framePending = true;
    }
  }
  function setLights(on) {
    lightingOn = on;
    $("#lights").setAttribute("aria-pressed", String(on));
    $("#lights").textContent = on ? "Lights on" : "Lights off";
    if (vehicle)
      for (const { mat, tail } of vehicle.lights) {
        mat.emissive.set(tail ? 0xb01224 : 0xe5efff);
        mat.emissiveIntensity = on ? (tail ? 1.3 : 2.4) : tail ? 0.15 : 0;
        mat.needsUpdate = true;
      }
    framePending = true;
  }
  function chooseArea(i) {
    story = (i + areas.length) % areas.length;
    const a = areas[story];
    $("#story").hidden = false;
    $("#story").scrollTop = 0;
    document.body.classList.add("story-open");
    layoutOffset();
    $("#stepBadge").textContent =
      `${String(story + 1).padStart(2, "0")} / ${String(areas.length).padStart(2, "0")}`;
    $("#areaCategory").textContent = a.category;
    $("#areaTitle").textContent = a.title;
    $("#areaDescription").textContent = a.description;
    $("#areaSteps").replaceChildren(
      ...a.steps.map((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        return li;
      }),
    );
    $("#areaNote").textContent = a.note;
    $("#areaLink").href = a.href;
    $("#compare").hidden = !a.compare;
    applyCompare(false);
    setView(a.view);
    markEls.forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === story)),
    );
    $("#tour").textContent = "Detailing tour";
  }
  function closeStory() {
    story = -1;
    $("#story").hidden = true;
    document.body.classList.remove("story-open");
    layoutOffset();
    markEls.forEach((b) => b.setAttribute("aria-pressed", "false"));
    $("#tour").textContent = "Explore services";
    applyCompare(false);
  }
  areas.forEach((a, i) => {
    const b = document.createElement("button");
    b.className = "marker";
    b.textContent = String(i + 1).padStart(2, "0");
    b.title = a.title;
    b.setAttribute("aria-label", a.title);
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => chooseArea(i);
    $("#markers").append(b);
    markEls.push(b);
  });
  function positionMarkers() {
    const w = viewport.clientWidth,
      h = viewport.clientHeight;
    const cameraSide = camera.position.clone().normalize();
    const vp = new T.Vector3();
    for (let i = 0; i < areas.length; i++) {
      const b = markEls[i],
        a = areas[i];
      const co = V(...a.pos);
      const front = co.clone().setY(0.0);
      const dir = camera.position.clone().sub(co);
      const vis =
        !inside &&
        !["engine", "boot"].includes(current) &&
        (i === 1 || i === 4 || front.dot(dir) > -0.3);
      vp.copy(co).project(camera);
      b.hidden =
        !vis ||
        vp.z > 1 ||
        Math.abs(vp.x) > 0.94 ||
        Math.abs(vp.y) > 0.76 ||
        (story >= 0 && i !== story);
      if (!b.hidden) {
        b.style.left = (vp.x + 1) * 0.5 * w + "px";
        b.style.top = (1 - vp.y) * 0.5 * h + "px";
      }
    }
  }
  let cabinDrag = null;
  function cabinLook(dx, dy) {
    const dir = controls.target.clone().sub(camera.position);
    const sph = new T.Spherical().setFromVector3(dir);
    sph.theta -= dx;
    sph.phi = T.MathUtils.clamp(sph.phi - dy, 0.25, 2.8);
    controls.target
      .copy(camera.position)
      .add(new T.Vector3().setFromSpherical(sph));
    camera.lookAt(controls.target);
    framePending = true;
  }
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (inside && !flight) {
      cabinDrag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      renderer.domElement.setPointerCapture(e.pointerId);
    }
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (inside && cabinDrag?.id === e.pointerId) {
      cabinLook(
        (e.clientX - cabinDrag.x) * 0.004,
        (e.clientY - cabinDrag.y) * 0.004,
      );
      cabinDrag.x = e.clientX;
      cabinDrag.y = e.clientY;
    }
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
    renderer.domElement.addEventListener(ev, () => (cabinDrag = null));
  const moveKeys = new Set();
  renderer.domElement.addEventListener("keydown", (e) => {
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "+",
        "-",
        "=",
      ].includes(e.key)
    ) {
      e.preventDefault();
      moveKeys.add(e.key);
      framePending = true;
    }
  });
  renderer.domElement.addEventListener("keyup", (e) => moveKeys.delete(e.key));
  renderer.domElement.addEventListener("blur", () => moveKeys.clear());
  function keyboard(dt) {
    if (!moveKeys.size) return false;
    if (inside) {
      let x = 0,
        y = 0;
      for (const k of moveKeys) {
        if (k === "ArrowLeft") x -= dt;
        if (k === "ArrowRight") x += dt;
        if (k === "ArrowUp") y -= dt;
        if (k === "ArrowDown") y += dt;
      }
      cabinLook(x, y);
      return true;
    }
    const offset = camera.position.clone().sub(controls.target);
    const s = new T.Spherical().setFromVector3(offset);
    for (const k of moveKeys) {
      if (k === "ArrowLeft") s.theta += dt * 1.4;
      if (k === "ArrowRight") s.theta -= dt * 1.4;
      if (k === "ArrowUp") s.phi -= dt;
      if (k === "ArrowDown") s.phi += dt;
      if (!inside && ["+", "="].includes(k)) s.radius *= Math.pow(0.4, dt);
      if (!inside && k === "-") s.radius *= Math.pow(2.5, dt);
    }
    s.phi = T.MathUtils.clamp(
      s.phi,
      controls.minPolarAngle,
      controls.maxPolarAngle,
    );
    s.radius = T.MathUtils.clamp(
      s.radius,
      controls.minDistance,
      controls.maxDistance,
    );
    camera.position
      .copy(controls.target)
      .add(new T.Vector3().setFromSpherical(s));
    camera.lookAt(controls.target);
    controls.update();
    return true;
  }
  controls.addEventListener("change", () => {
    framePending = true;
  });
  controls.addEventListener("start", () => {
    if (flight) {
      flight = null;
      controls.enabled = true;
    }
    framePending = true;
  });
  function render(now) {
    if (!alive) return;
    requestAnimationFrame(render);
    if (document.hidden) {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.5, (now - lastTime) / 1000);
    lastTime = now;
    if (flight) {
      const t = Math.min(1, (now - flight.start) / 850),
        e = ease(t);
      camera.position.lerpVectors(flight.from, flight.to, e);
      controls.target.lerpVectors(flight.at, flight.look, e);
      camera.lookAt(controls.target);
      framePending = true;
      if (t === 1) {
        flight = null;
        controls.enabled = !inside;
        controls.update();
      }
    } else if (!inside) controls.update();
    if (keyboard(Math.min(0.05, dt))) framePending = true;
    if (updatePanels(dt)) framePending = true;
    if (!framePending) return;
    framePending = false;
    for (const { mesh, side } of studioParts) {
      mesh.visible = !(
        (side === "right" && camera.position.x > 3.5) ||
        (side === "left" && camera.position.x < -3.5) ||
        (side === "front" && camera.position.z > 3.4) ||
        (side === "rear" && camera.position.z < -3.4) ||
        (side === "roof" && camera.position.y > 3.4)
      );
    }
    positionMarkers();
    renderer.render(scene, camera);
  }
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    alive = false;
    $("#hud").hidden = true;
    $("#load").hidden = false;
    $("#loadText").textContent = "3D graphics stopped. Try Mobile mode.";
    $("#loadPct").textContent = "";
    $("#retry").hidden = false;
    $("#retry").onclick = () => location.reload();
  });
  async function loadVehicle(q, initial = false) {
    if (loading) return;
    loading = true;
    $("#quality").disabled = true;
    $("#load").hidden = false;
    $("#retry").hidden = true;
    $("#progress").hidden = false;
    setProgress("Downloading " + modes[q].label + " model…", 5);
    try {
      const g = await loader.loadAsync("./models/" + modes[q].file, (e) => {
        if (e.total)
          setProgress(
            "Downloading " + modes[q].label + " model…",
            5 + (90 * e.loaded) / e.total,
          );
      });
      setProgress("Setting materials and camera…", 96);
      const tl = new T.TextureLoader();
      const suffix = q === "ultra" ? "" : "-512";
      const leather = await Promise.all(
        ["color", "normalgl", "roughness"].map((n) =>
          tl.loadAsync("./textures/leather-" + n + suffix + ".webp"),
        ),
      );
      leather[0].colorSpace = T.SRGBColorSpace;
      for (const t of leather) {
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.anisotropy = 4;
      }
      if (q === "ultra" && !ultraEnv) {
        try {
          const hdr = await new RGBELoader().loadAsync(
            "./textures/studio-small-08.hdr",
          );
          hdr.mapping = T.EquirectangularReflectionMapping;
          const gen = new T.PMREMGenerator(renderer);
          ultraEnv = gen.fromEquirectangular(hdr);
          hdr.dispose();
          gen.dispose();
        } catch (e) {
          console.warn("HDRI unavailable; using studio lighting", e);
        }
      }
      const candidate = buildVehicle(g, q, leather);
      if (q === "ultra" && ultraEnv) {
        for (const m of candidate.paints) {
          m.envMap = ultraEnv.texture;
          m.envMapIntensity = 0.52;
          m.needsUpdate = true;
        }
      }
      if (Object.values(candidate.found).some((v) => v === 0)) {
        disposeObject(candidate.root);
        throw new Error(
          "Required model panels missing: " + JSON.stringify(candidate.found),
        );
      }
      if (vehicle) {
        scene.remove(vehicle.root);
        const mats = new Set(),
          textures = new Set();
        vehicle.root.traverse((n) => {
          if (n.isMesh) {
            n.geometry?.dispose();
            for (const m of Array.isArray(n.material)
              ? n.material
              : [n.material])
              if (m) {
                mats.add(m);
                for (const prop of [
                  "map",
                  "normalMap",
                  "bumpMap",
                  "roughnessMap",
                  "metalnessMap",
                  "emissiveMap",
                ])
                  if (m[prop] && m[prop] !== film && m[prop] !== swirls)
                    textures.add(m[prop]);
              }
          }
        });
        mats.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      }
      vehicle = candidate;
      scene.add(vehicle.root);
      settings(q);
      applyCompare(compare);
      setLights(lightingOn);
      if (initial) setView("front", true);
      syncPanels();
      updatePanels(1);
      setProgress("Ready", 100);
      $("#hud").hidden = false;
      $("#load").hidden = true;
      framePending = true;
      document.documentElement.dataset.garageStatus = "ready"; // keep only sanitized diagnostics for local tests, no network calls
      viewport.dataset.panels = JSON.stringify(candidate.found);
      viewport.dataset.quality = q;
    } catch (e) {
      console.error("Model load failed", e);
      if (vehicle) {
        $("#loadText").textContent =
          "Could not switch quality. Keeping " + modes[mode].label + ".";
        $("#loadPct").textContent = "";
        setTimeout(() => {
          $("#load").hidden = true;
        }, 1800);
        $("#quality").value = mode;
      } else {
        $("#loadText").textContent = "Unable to load the GT-R.";
        $("#loadPct").textContent = "";
        $("#retry").hidden = false;
        $("#retry").onclick = () => loadVehicle("mobile", true);
      }
    } finally {
      loading = false;
      $("#quality").disabled = false;
      framePending = true;
    }
  }
  $$("[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      closeStory();
      setView(b.dataset.view);
    }),
  );
  $$("[data-panel]").forEach((b) =>
    b.addEventListener("click", () => {
      const k = b.dataset.panel;
      panelOpen[k] = !panelOpen[k];
      syncPanels();
      if (k === "hood" && panelOpen[k]) setView("engine", false, true);
      if (k === "boot" && panelOpen[k]) setView("boot", false, true);
      if (inside && k === "right" && !panelOpen[k]) setView("front");
    }),
  );
  $("#panels").onclick = () => {
    const open = $("#panelOptions").hidden;
    $("#panelOptions").hidden = !open;
    $("#panels").setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("panel-open", open);
  };
  $("#lights").onclick = () => setLights(!lightingOn);
  $("#reset").onclick = () => {
    setLights(false);
    Object.keys(panelOpen).forEach((k) => (panelOpen[k] = false));
    syncPanels();
    closeStory();
    setView("front");
    $("#panelOptions").hidden = true;
    $("#panels").setAttribute("aria-expanded", "false");
    document.body.classList.remove("panel-open");
  };
  $("#tour").onclick = () => chooseArea(story < 0 ? 0 : story);
  $("#next").onclick = () => chooseArea(story + 1);
  $("#previous").onclick = () => chooseArea(story - 1);
  $("#closeStory").onclick = closeStory;
  $("#compare").onclick = () => applyCompare(!compare);
  $("#quality").onchange = (e) => loadVehicle(e.target.value);
  document.addEventListener("visibilitychange", () => {
    framePending = true;
  });
  setView("front", true);
  requestAnimationFrame(render);
  await loadVehicle(mode, true);
}
