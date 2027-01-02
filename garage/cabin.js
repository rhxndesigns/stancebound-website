import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const mat = (color, metalness = 0, roughness = 0.6, extra = {}) =>
  new T.MeshPhysicalMaterial({ color, metalness, roughness, ...extra });
function tex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function grain() {
  let seed = 37;
  return tex(256, 256, (c, w, h) => {
    const d = c.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = 122 + (seed >>> 27);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
    for (let y = 4; y < h; y += 12)
      for (let x = 4; x < w; x += 12) {
        c.fillStyle = "#393939";
        c.beginPath();
        c.arc(x + (y % 24 === 4 ? 4 : 0), y, 1.25, 0, Math.PI * 2);
        c.fill();
      }
  });
}
function carbon() {
  return tex(128, 128, (c, w, h) => {
    c.fillStyle = "#15171a";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8)
      for (let x = 0; x < w; x += 8) {
        c.fillStyle = (x / 8 + y / 8) % 2 ? "#252930" : "#101113";
        c.fillRect(x, y, 8, 8);
        c.strokeStyle = (x / 8 + y / 8) % 2 ? "#383f47" : "#20242a";
        for (let j = 1; j < 8; j += 2) {
          c.beginPath();
          if ((x / 8 + y / 8) % 2) {
            c.moveTo(x + j, y);
            c.lineTo(x + j, y + 8);
          } else {
            c.moveTo(x, y + j);
            c.lineTo(x + 8, y + j);
          }
          c.stroke();
        }
      }
  });
}
function dialTexture() {
  return tex(1024, 384, (c, w, h) => {
    c.fillStyle = "#07090c";
    c.fillRect(0, 0, w, h);
    const dial = (x, y, r, label, max, div) => {
      c.strokeStyle = "#83888d";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i <= div; i++) {
        const a = Math.PI * 0.76 + (Math.PI * 1.48 * i) / div;
        const v = i % 2 === 0;
        c.strokeStyle = i > div * 0.84 ? "#e44a47" : "#e7ecf0";
        c.lineWidth = v ? 3 : 1;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * r * 0.87, y + Math.sin(a) * r * 0.87);
        c.lineTo(
          x + Math.cos(a) * r * (v ? 0.68 : 0.78),
          y + Math.sin(a) * r * (v ? 0.68 : 0.78),
        );
        c.stroke();
        if (v) {
          c.font = "18px Arial";
          c.fillStyle = "#e3e7ee";
          c.textAlign = "center";
          c.fillText(
            Math.round((max * i) / div),
            x + Math.cos(a) * r * 0.54,
            y + Math.sin(a) * r * 0.54 + 6,
          );
        }
      }
      c.strokeStyle = "#ff4050";
      c.lineWidth = 5;
      const a = Math.PI * 0.95;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
      c.stroke();
      c.fillStyle = "#d5d7db";
      c.font = "15px Arial";
      c.textAlign = "center";
      c.fillText(label, x, y + 45);
      c.fillStyle = "#92979f";
      c.beginPath();
      c.arc(x, y, 7, 0, 7);
      c.fill();
    };
    dial(220, 183, 145, "km/h", 340, 16);
    dial(512, 184, 161, "x1000 rpm", 9, 18);
    dial(812, 183, 139, "TEMP / FUEL", 120, 12);
    c.font = "18px Arial";
    c.textAlign = "center";
    c.fillStyle = "#edcab4";
    c.fillText("P     0 km/h      21°C", 512, 362);
  });
}
function screenTexture() {
  return tex(512, 320, (c, w, h) => {
    c.fillStyle = "#101b24";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#27343e";
    for (let i = 0; i < 5; i++) c.fillRect(0, i * 57 + 8, w, 1);
    c.fillStyle = "#d7e9f5";
    c.font = "bold 23px Arial";
    c.fillText("GT-R  |  VEHICLE", 23, 33);
    c.font = "18px Arial";
    c.fillStyle = "#9fafbe";
    c.fillText("Boost pressure", 23, 77);
    c.fillText("Oil temperature", 23, 135);
    c.fillText("Coolant temperature", 23, 193);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#283b49";
      c.fillRect(23, 90 + 58 * i, 440, 13);
      c.fillStyle = i === 0 ? "#d64656" : "#6999ad";
      c.fillRect(23, 90 + 58 * i, [135, 235, 205][i], 13);
    }
    c.fillStyle = "#d7e9f5";
    c.font = "16px Arial";
    c.fillText("Illustrative studio display", 23, 294);
  });
}
export function makeDetails(quality, textures) {
  const cabin = new T.Group(),
    engine = new T.Group(),
    boot = new T.Group();
  const bump = grain();
  bump.colorSpace = T.NoColorSpace;
  const tw = carbon();
  tw.wrapS = tw.wrapT = T.RepeatWrapping;
  tw.repeat.set(3, 3);
  const [leatherColor, leatherNormal, leatherRough] = textures;
  const perforated = tex(
    quality === "ultra" ? 1024 : 512,
    quality === "ultra" ? 1024 : 512,
    (c, w, h) => {
      c.drawImage(leatherColor.image, 0, 0, w, h);
      const gap = w / 55;
      for (let y = gap; y < h; y += gap)
        for (let x = gap; x < w; x += gap) {
          const xx = x + (Math.round(y / gap) % 2 ? gap * 0.5 : 0);
          c.fillStyle = "#57545488";
          c.beginPath();
          c.arc(xx, y, gap * 0.16, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#0b0b0c";
          c.beginPath();
          c.arc(xx, y, gap * 0.11, 0, Math.PI * 2);
          c.fill();
        }
    },
  );
  perforated.wrapS = perforated.wrapT = T.RepeatWrapping;
  const carpet = tex(512, 512, (c, w, h) => {
    const d = c.createImageData(w, h);
    let s = 19;
    for (let i = 0; i < d.data.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = 16 + (s >>> 28) * 2;
      d.data[i] = v;
      d.data[i + 1] = v;
      d.data[i + 2] = v + 2;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
    for (let j = 0; j < 1700; j++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const x = s % 512,
        y = (s >>> 12) % 512;
      c.fillStyle = "#85868a44";
      c.fillRect(x, y, 1 + (s >>> 31), 2 + (s >>> 30));
    }
  });
  const leatherProps = {
    map: leatherColor,
    normalMap: leatherNormal,
    roughnessMap: leatherRough,
    normalScale: new T.Vector2(0.27, 0.27),
    envMapIntensity: 0.22,
    clearcoat: 0,
  };
  const leather = mat(0xececec, 0, 0.94, { ...leatherProps });
  const bolster = mat(0xd5d5d5, 0, 0.94, { ...leatherProps });
  const insert = mat(0xe7e7e7, 0, 0.95, { ...leatherProps, map: perforated });
  const rubber = mat(0x17191c, 0, 0.85),
    dash = mat(0xe5e5e5, 0, 0.9, {
      ...leatherProps,
      normalScale: new T.Vector2(0.2, 0.2),
      envMapIntensity: 0.25,
      side: T.DoubleSide,
    });
  const silver = mat(0x7a7d83, 0.87, 0.36),
    darkMetal = mat(0x292c31, 0.7, 0.45),
    fabric = mat(0xd2d2d2, 0, 0.95, {
      map: carpet,
      bumpMap: bump,
      bumpScale: 0.003,
      envMapIntensity: 0.18,
    });
  const black = mat(0x0e1013, 0, 0.65),
    red = mat(0x7e1e25, 0.1, 0.55),
    carbonMat = mat(0x93979d, 0.35, 0.3, {
      map: tw,
      clearcoat: 0.25,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.38,
    }),
    stitch = mat(0x76272d, 0, 0.88),
    rubberHose = mat(0x202427, 0, 0.7),
    engineMetal = mat(0x727981, 0.8, 0.38),
    enginePlastic = mat(0x222426, 0.1, 0.56);
  const box = (p, w, h, d, x, y, z, m, r = 0.025) => {
    const o = new T.Mesh(
      new RoundedBoxGeometry(
        w,
        h,
        d,
        quality === "mobile" ? 2 : 4,
        Math.min(r, w / 2, h / 2, d / 2),
      ),
      m,
    );
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    p.add(o);
    return o;
  };
  function cyl(p, rt, rb, h, x, y, z, m, axis = "y", n = 28) {
    const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, n), m);
    o.position.set(x, y, z);
    if (axis === "x") o.rotation.z = Math.PI / 2;
    else if (axis === "z") o.rotation.x = Math.PI / 2;
    o.castShadow = true;
    o.receiveShadow = true;
    p.add(o);
    return o;
  }
  function line(p, coords, m, r = 0.006) {
    const points = coords.map((a) => new T.Vector3(...a));
    const o = new T.Mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        quality === "mobile" ? 12 : 24,
        r,
        quality === "mobile" ? 5 : 8,
        false,
      ),
      m,
    );
    p.add(o);
    if (r > 0.024) {
      for (const pt of [points[0], points[points.length - 1]]) {
        const cap = new T.Mesh(
          new T.SphereGeometry(
            r,
            quality === "mobile" ? 8 : 16,
            quality === "mobile" ? 5 : 10,
          ),
          m,
        );
        cap.position.copy(pt);
        p.add(cap);
      }
    }
    return o;
  }
  function disk(p, rad, x, y, z, m, th = 0.02) {
    return cyl(p, rad, rad, th, x, y, z, m, "z", 48);
  }
  function screen(p, w, h, x, y, z, texture, angle = 0) {
    const rim = box(p, w + 0.03, h + 0.03, 0.045, x, y, z, black, 0.014);
    rim.rotation.x = angle;
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: texture,
        toneMapped: false,
        side: T.DoubleSide,
      }),
    );
    o.position.set(x, y, z - 0.024);
    o.rotation.set(angle, Math.PI, 0);
    p.add(o);
    return o;
  }
  // Floor and rear cabin structure, not a mechanical simulation.
  box(cabin, 1.57, 0.1, 1.85, 0, 0.27, -0.21, fabric, 0.05);
  box(cabin, 1.46, 0.19, 1.51, 0, 0.37, -0.28, fabric, 0.06);
  box(cabin, 0.88, 0.033, 0.86, 0, 1.23, -0.31, fabric, 0.015);
  box(cabin, 1.17, 0.065, 0.44, 0, 0.96, -1.4, fabric, 0.023);
  box(cabin, 1.24, 0.5, 0.11, 0, 0.79, -1.2, leather, 0.024);
  for (const side of [-1, 1])
    box(cabin, 0.072, 0.43, 0.88, side * 0.73, 0.72, -0.82, dash, 0.028);
  box(cabin, 1.4, 0.29, 0.16, 0, 0.57, -1.2, leather, 0.055);
  function sectionLoft(parent, sections, material, axis = "y") {
    const coarse = sections;
    sections = [];
    const interp = (a, b, c, d, t) =>
      0.5 *
      (2 * b +
        (-a + c) * t +
        (2 * a - 5 * b + 4 * c - d) * t * t +
        (-a + 3 * b - 3 * c + d) * t * t * t);
    for (let j = 0; j < coarse.length - 1; j++) {
      const a = coarse[Math.max(0, j - 1)],
        b = coarse[j],
        c = coarse[j + 1],
        d = coarse[Math.min(coarse.length - 1, j + 2)];
      for (let k = 0; k < 4; k++) {
        const t = k / 4;
        sections.push([
          b[0] + (c[0] - b[0]) * t,
          Math.max(0.008, interp(a[1], b[1], c[1], d[1], t)),
          Math.max(0.006, interp(a[2], b[2], c[2], d[2], t)),
          interp(a[3], b[3], c[3], d[3], t),
        ]);
      }
    }
    sections.push(coarse.at(-1));
    const pos = [],
      uv = [],
      idx = [],
      n = quality === "mobile" ? 24 : 40;
    for (let j = 0; j < sections.length; j++) {
      const [distance, width, depth, center] = sections[j];
      for (let i = 0; i <= n; i++) {
        const a = (i * 2 * Math.PI) / n,
          xx =
            width *
            Math.sign(Math.cos(a)) *
            Math.pow(Math.abs(Math.cos(a)), 0.65),
          zz =
            depth *
              Math.sign(Math.sin(a)) *
              Math.pow(Math.abs(Math.sin(a)), 0.7) +
            center;
        pos.push(
          xx,
          axis === "y" ? distance : zz,
          axis === "y" ? zz : distance,
        );
        uv.push(i / n, j / (sections.length - 1));
      }
    }
    for (let j = 0; j < sections.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i,
          b = a + 1,
          c = a + n + 1,
          d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.material.side = T.DoubleSide;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  for (const sx of [-0.43, 0.43]) {
    let s = new T.Group();
    s.position.set(sx, 0.0, -0.42);
    cabin.add(s);
    sectionLoft(
      s,
      [
        [-0.29, 0.015, 0.015, 0.46],
        [-0.27, 0.18, 0.055, 0.46],
        [-0.17, 0.225, 0.08, 0.46],
        [0.01, 0.23, 0.084, 0.46],
        [0.18, 0.225, 0.08, 0.46],
        [0.27, 0.18, 0.062, 0.46],
        [0.3, 0.01, 0.01, 0.46],
      ],
      insert,
      "z",
    );
    for (const side of [-1, 1]) {
      const pts = [
        [side * 0.13, 0.51, -0.23],
        [side * 0.19, 0.565, -0.13],
        [side * 0.2, 0.575, 0.06],
        [side * 0.18, 0.557, 0.23],
      ];
      line(s, pts, bolster, 0.04);
      line(
        s,
        [
          [side * 0.145, 0.536, -0.23],
          [side * 0.181, 0.584, -0.13],
          [side * 0.188, 0.594, 0.06],
          [side * 0.166, 0.575, 0.23],
        ],
        stitch,
        0.002,
      );
    }
    let back = new T.Group();
    back.position.set(0, 0.52, -0.23);
    back.rotation.x = -0.14;
    s.add(back);
    sectionLoft(
      back,
      [
        [0, 0.045, 0.025, 0],
        [0.04, 0.185, 0.06, 0.005],
        [0.13, 0.218, 0.085, 0.01],
        [0.25, 0.23, 0.085, 0.013],
        [0.38, 0.19, 0.064, 0.005],
        [0.46, 0.14, 0.065, -0.015],
        [0.53, 0.145, 0.07, -0.025],
        [0.6, 0.125, 0.055, -0.035],
        [0.63, 0.025, 0.014, -0.035],
      ],
      bolster,
      "y",
    );
    sectionLoft(
      back,
      [
        [0.04, 0.015, 0.012, 0.067],
        [0.08, 0.121, 0.035, 0.067],
        [0.18, 0.14, 0.042, 0.07],
        [0.3, 0.131, 0.047, 0.07],
        [0.39, 0.107, 0.038, 0.05],
        [0.44, 0.015, 0.012, 0.04],
      ],
      insert,
      "y",
    );
    for (const side of [-1, 1]) {
      line(
        back,
        [
          [side * 0.14, 0.04, 0.043],
          [side * 0.19, 0.14, 0.079],
          [side * 0.19, 0.26, 0.087],
          [side * 0.155, 0.36, 0.069],
          [side * 0.12, 0.43, 0.04],
        ],
        bolster,
        0.039,
      );
      line(
        back,
        [
          [side * 0.135, 0.06, 0.074],
          [side * 0.159, 0.15, 0.111],
          [side * 0.16, 0.24, 0.119],
          [side * 0.136, 0.34, 0.096],
          [side * 0.108, 0.41, 0.067],
        ],
        stitch,
        0.0018,
      );
    }
    for (let j = 0; j < 4; j++) {
      let y = 0.11 + j * 0.066;
      line(
        back,
        [
          [-0.105, y, 0.103],
          [0, y + 0.005, 0.119],
          [0.105, y, 0.1],
        ],
        stitch,
        0.0016,
      );
    }
    for (let i = 0; i < 3; i++)
      line(
        s,
        [
          [-0.12, 0.544, -0.1 + i * 0.1],
          [0, 0.548, -0.095 + i * 0.1],
          [0.12, 0.544, -0.1 + i * 0.1],
        ],
        stitch,
        0.0014,
      );
    box(s, 0.045, 0.11, 0.07, sx < 0 ? 0.25 : -0.25, 0.46, -0.17, red, 0.012);
    box(s, 0.23, 0.04, 0.12, 0, 0.35, 0.16, darkMetal);
  }

  for (const x of [-0.39, 0.39]) {
    box(cabin, 0.39, 0.14, 0.37, x, 0.43, -0.92, leather, 0.055);
    box(cabin, 0.39, 0.34, 0.15, x, 0.66, -1.15, bolster, 0.05);
  }
  // Dashboard, vents, console and RHD steering wheel.
  function dashShell() {
    const xs = [-0.75, -0.68, -0.48, -0.27, 0, 0.27, 0.48, 0.68, 0.75],
      profile = [
        [0.63, 0.83],
        [0.71, 0.89],
        [0.82, 0.88],
        [0.91, 0.79],
        [0.94, 0.68],
        [0.93, 0.59],
        [0.89, 0.5],
        [0.83, 0.44],
        [0.74, 0.42],
        [0.68, 0.49],
        [0.63, 0.62],
      ],
      pos = [],
      uv = [],
      ind = [];
    for (let i = 0; i < xs.length; i++) {
      const edge = Math.pow(Math.abs(xs[i]) / 0.75, 3);
      for (let j = 0; j < profile.length; j++) {
        const [y, z] = profile[j];
        pos.push(xs[i], y - edge * 0.035, z + edge * 0.035);
        uv.push((i / (xs.length - 1)) * 2.5, j / (profile.length - 1));
      }
    }
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < profile.length; j++) {
        const a = i * profile.length + j,
          b = i * profile.length + ((j + 1) % profile.length),
          c = (i + 1) * profile.length + j,
          d = (i + 1) * profile.length + ((j + 1) % profile.length);
        ind.push(a, b, d, a, d, c);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ind);
    g.computeVertexNormals();
    const o = new T.Mesh(g, dash);
    o.castShadow = true;
    o.receiveShadow = true;
    cabin.add(o);
  }
  dashShell();
  box(cabin, 1.32, 0.055, 0.22, 0, 0.862, 0.66, dash, 0.02);
  box(cabin, 1.46, 0.36, 0.075, 0, 0.64, 0.76, black, 0.024);
  box(cabin, 1.42, 0.18, 0.15, 0, 0.66, 0.45, dash, 0.033);
  for (const side of [-1, 1]) {
    box(cabin, 0.48, 0.2, 0.14, side * 0.44, 0.58, 0.44, black, 0.035);
    box(cabin, 0.58, 0.045, 0.42, side * 0.4, 0.325, 0.38, fabric, 0.02);
    box(cabin, 0.11, 0.19, 0.98, side * 0.76, 0.45, -0.02, black, 0.035);
  }
  box(cabin, 1.37, 0.075, 0.092, 0, 0.763, 0.418, carbonMat, 0.025);
  line(
    cabin,
    [
      [-0.69, 0.823, 0.43],
      [-0.45, 0.826, 0.42],
      [0, 0.808, 0.435],
      [0.45, 0.826, 0.42],
      [0.69, 0.823, 0.43],
    ],
    stitch,
    0.0026,
  );
  for (const x of [-0.67, -0.19, 0.19, 0.67]) {
    box(cabin, 0.15, 0.075, 0.045, x, 0.87, 0.401, black, 0.015);
    for (let i = 0; i < 3; i++)
      box(
        cabin,
        0.122,
        0.006,
        0.024,
        x,
        0.849 + i * 0.018,
        0.378,
        silver,
        0.001,
      );
  }
  box(cabin, 0.355, 0.155, 0.15, -0.43, 0.982, 0.55, leather, 0.055);
  box(cabin, 0.33, 0.127, 0.055, -0.43, 0.974, 0.46, black, 0.035);
  screen(cabin, 0.3, 0.105, -0.43, 0.982, 0.424, dialTexture(), -0.09);
  box(cabin, 0.32, 0.245, 0.16, 0, 0.8, 0.47, darkMetal, 0.045);
  box(cabin, 0.286, 0.205, 0.08, 0, 0.818, 0.4, black, 0.026);
  screen(cabin, 0.242, 0.146, 0, 0.83, 0.345, screenTexture(), -0.08);
  box(cabin, 0.3, 0.04, 0.055, 0, 0.727, 0.347, carbonMat, 0.014);
  box(cabin, 0.3, 0.2, 0.13, 0, 0.61, 0.39, dash, 0.024);
  box(cabin, 0.28, 0.04, 0.13, 0, 0.53, 0.33, carbonMat, 0.012);
  for (let i = 0; i < 5; i++)
    box(
      cabin,
      0.04,
      0.021,
      0.03,
      -0.1 + i * 0.05,
      0.73,
      0.37,
      darkMetal,
      0.004,
    );
  for (const x of [-0.072, 0.072])
    disk(cabin, 0.028, x, 0.69, 0.355, silver, 0.022);
  box(cabin, 0.24, 0.27, 0.89, 0, 0.49, -0.12, black, 0.06);
  box(cabin, 0.205, 0.065, 0.74, 0, 0.648, -0.1, carbonMat, 0.027);
  box(cabin, 0.18, 0.05, 0.23, 0, 0.676, -0.34, leather, 0.02);
  box(cabin, 0.106, 0.035, 0.19, 0, 0.677, 0.14, darkMetal, 0.013);
  cyl(cabin, 0.026, 0.039, 0.1, 0, 0.735, 0.15, silver);
  box(cabin, 0.085, 0.06, 0.075, 0, 0.79, 0.15, leather, 0.025);
  for (const z of [-0.01, 0.08]) {
    cyl(cabin, 0.046, 0.046, 0.012, 0.066, 0.682, z, silver);
    cyl(cabin, 0.039, 0.039, 0.015, 0.066, 0.688, z, black);
  }
  const wheel = new T.Group();
  wheel.position.set(-0.43, 0.92, 0.29);
  wheel.rotation.x = -0.19;
  cabin.add(wheel);
  const ring = new T.Mesh(new T.TorusGeometry(0.143, 0.021, 24, 96), leather);
  wheel.add(ring);
  box(wheel, 0.12, 0.105, 0.042, 0, -0.003, -0.01, bolster, 0.035);
  for (const a of [Math.PI * 0.1, Math.PI * 0.9, Math.PI * 1.5]) {
    let o = box(
      wheel,
      0.085,
      0.027,
      0.035,
      Math.cos(a) * 0.092,
      Math.sin(a) * 0.092,
      0,
      darkMetal,
      0.013,
    );
    o.rotation.z = a;
  }
  const emblem = tex(256, 128, (c, w, h) => {
    c.fillStyle = "#191a1d";
    c.fillRect(0, 0, w, h);
    c.font = "bold 47px Arial";
    c.fillStyle = "#d8dce1";
    c.textAlign = "center";
    c.fillText("GT", 88, 76);
    c.fillStyle = "#bc2a3b";
    c.font = "bold 58px Arial";
    c.fillText("R", 168, 83);
  });
  const badge = new T.Mesh(
    new T.PlaneGeometry(0.058, 0.029),
    new T.MeshBasicMaterial({
      map: emblem,
      side: T.DoubleSide,
      toneMapped: false,
    }),
  );
  badge.rotation.y = Math.PI;
  badge.position.set(0, 0.004, -0.035);
  wheel.add(badge);
  for (const side of [-1, 1]) {
    box(wheel, 0.047, 0.032, 0.012, side * 0.095, 0.015, -0.027, black, 0.006);
    for (let i = 0; i < 2; i++)
      box(
        wheel,
        0.016,
        0.009,
        0.009,
        side * 0.095,
        0.007 + i * 0.016,
        -0.036,
        darkMetal,
        0.002,
      );
    box(wheel, 0.027, 0.087, 0.018, side * 0.112, 0.025, 0.035, silver, 0.009);
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    const st = box(
      wheel,
      0.007,
      0.002,
      0.002,
      Math.cos(a) * 0.143,
      Math.sin(a) * 0.143,
      -0.02,
      stitch,
      0.0006,
    );
    st.rotation.z = a + Math.PI / 2;
  }
  box(cabin, 0.11, 0.08, 0.24, -0.43, 0.92, 0.47, black, 0.02);
  for (let i = 0; i < 2; i++) {
    const p = box(
      cabin,
      0.06,
      0.095,
      0.025,
      -0.47 + i * 0.11,
      0.43,
      0.54,
      silver,
      0.006,
    );
    p.rotation.x = -0.27;
    for (let j = 0; j < 3; j++)
      box(
        cabin,
        0.044,
        0.009,
        0.009,
        -0.47 + i * 0.11,
        0.41 + j * 0.029,
        0.52,
        black,
        0.002,
      );
  }
  const doors = {};
  for (const side of [-1, 1]) {
    const g = new T.Group();
    g.name = "Door trim";
    const x = side * 0.8;
    box(g, 0.085, 0.51, 1.21, x, 0.56, -0.02, dash, 0.048);
    box(g, 0.06, 0.17, 0.58, x - side * 0.043, 0.42, -0.17, black, 0.035);
    box(g, 0.063, 0.03, 0.49, x - side * 0.07, 0.48, -0.17, darkMetal, 0.01);
    box(g, 0.06, 0.12, 0.94, x - side * 0.035, 0.69, -0.06, leather, 0.03);
    box(g, 0.06, 0.045, 0.6, x - side * 0.06, 0.68, -0.12, carbonMat, 0.012);
    box(g, 0.027, 0.04, 0.16, x - side * 0.1, 0.77, 0.19, silver, 0.008);
    for (let i = 0; i < 4; i++)
      box(
        g,
        0.025,
        0.016,
        0.038,
        x - side * 0.103,
        0.69,
        0.05 + i * 0.052,
        black,
        0.004,
      );
    line(
      g,
      [
        [x - side * 0.055, 0.73, -0.48],
        [x - side * 0.06, 0.72, -0.15],
        [x - side * 0.055, 0.74, 0.38],
      ],
      stitch,
      0.0025,
    );
    const sp = cyl(
      g,
      0.086,
      0.086,
      0.024,
      x - side * 0.058,
      0.47,
      0.34,
      black,
      "x",
    );
    for (let i = 0; i < 5; i++)
      box(
        g,
        0.004,
        0.005,
        0.12,
        x - side * 0.07,
        0.43 + i * 0.02,
        0.34,
        darkMetal,
        0.001,
      );
    doors[side === 1 ? "left" : "right"] = g;
  }
  // Detailed illustrative twin-intake V6 engine bay.
  box(engine, 1.43, 0.08, 1.18, 0, 0.66, 1.49, black, 0.042);
  box(engine, 1.35, 0.05, 1.16, 0, 0.72, 1.49, darkMetal, 0.024);
  for (const side of [-1, 1]) {
    box(engine, 0.25, 0.21, 0.69, side * 0.33, 0.85, 1.52, engineMetal, 0.045);
    box(engine, 0.2, 0.09, 0.66, side * 0.33, 0.99, 1.52, enginePlastic, 0.026);
    for (let i = 0; i < 7; i++)
      box(
        engine,
        0.165,
        0.025,
        0.025,
        side * 0.33,
        1.033,
        1.25 + i * 0.088,
        darkMetal,
        0.006,
      );
    box(engine, 0.32, 0.14, 0.31, side * 0.55, 0.82, 1.98, enginePlastic, 0.04);
    for (let i = 0; i < 4; i++)
      box(
        engine,
        0.29,
        0.017,
        0.025,
        side * 0.55,
        0.902,
        1.88 + i * 0.055,
        darkMetal,
        0.004,
      );
    line(
      engine,
      [
        [side * 0.54, 0.91, 1.92],
        [side * 0.51, 0.94, 1.72],
        [side * 0.44, 0.91, 1.58],
        [side * 0.35, 0.95, 1.47],
      ],
      rubberHose,
      0.064,
    );
    for (const z of [1.89, 1.61])
      cyl(engine, 0.072, 0.072, 0.018, side * 0.49, 0.92, z, silver, "z");
    cyl(engine, 0.1, 0.1, 0.045, side * 0.61, 0.85, 1.2, engineMetal);
    cyl(engine, 0.034, 0.034, 0.022, side * 0.61, 0.89, 1.2, darkMetal);
    line(
      engine,
      [
        [side * 0.68, 0.8, 1.82],
        [side * 0.66, 0.86, 1.48],
        [side * 0.6, 0.84, 1.16],
      ],
      black,
      0.018,
    );
  }
  box(engine, 0.48, 0.16, 0.52, 0, 0.98, 1.46, enginePlastic, 0.04);
  box(engine, 0.4, 0.032, 0.4, 0, 1.072, 1.46, engineMetal, 0.014);
  for (let i = 0; i < 5; i++)
    box(engine, 0.32, 0.01, 0.024, 0, 1.095, 1.32 + i * 0.068, black, 0.002);
  const engineLabel = tex(512, 128, (c, w, h) => {
    c.fillStyle = "#1e2124";
    c.fillRect(0, 0, w, h);
    c.font = "bold 49px Arial";
    c.fillStyle = "#e5e5e5";
    c.textAlign = "center";
    c.fillText("V6 TWIN TURBO", 256, 62);
    c.fillStyle = "#bd4854";
    c.font = "20px Arial";
    c.fillText("ILLUSTRATIVE ENGINE BAY", 256, 101);
  });
  const lbl = new T.Mesh(
    new T.PlaneGeometry(0.29, 0.072),
    new T.MeshBasicMaterial({ map: engineLabel }),
  );
  lbl.rotation.x = -Math.PI / 2;
  lbl.position.set(0, 1.114, 1.46);
  engine.add(lbl);
  box(engine, 0.95, 0.09, 0.15, 0, 0.87, 2.02, darkMetal, 0.02);
  for (let i = 0; i < 12; i++)
    box(engine, 0.06, 0.05, 0.13, -0.44 + i * 0.08, 0.93, 2.02, black, 0.004);
  box(
    engine,
    0.19,
    0.14,
    0.19,
    0.54,
    0.84,
    1.32,
    mat(0xa3a796, 0.0, 0.72),
    0.04,
  );
  cyl(engine, 0.038, 0.038, 0.025, 0.54, 0.93, 1.32, black);
  box(engine, 0.2, 0.15, 0.18, -0.54, 0.85, 1.32, black, 0.018);
  box(engine, 0.04, 0.04, 0.04, -0.6, 0.94, 1.36, red, 0.002);
  for (let i = 0; i < 4; i++)
    line(
      engine,
      [
        [-0.51, 0.79, 1.35 + i * 0.08],
        [-0.35, 0.85, 1.32 + i * 0.08],
        [-0.22, 0.83, 1.3 + i * 0.08],
      ],
      black,
      0.012,
    );
  // Boot carpet, side trim, recessed load floor.
  box(boot, 1.0, 0.075, 0.58, 0, 0.69, -1.92, fabric, 0.04);
  box(boot, 1.04, 0.21, 0.07, 0, 0.82, -1.64, black, 0.02);
  box(boot, 0.82, 0.08, 0.06, 0, 0.73, -2.07, black, 0.019);
  for (const s of [-1, 1])
    box(boot, 0.09, 0.16, 0.39, s * 0.43, 0.73, -1.86, fabric, 0.035);
  box(boot, 0.38, 0.009, 0.28, 0, 0.737, -1.93, mat(0x222428, 0, 0.93), 0.02);
  box(boot, 0.12, 0.012, 0.035, 0, 0.749, -2.04, darkMetal, 0.004);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      cyl(
        engine,
        0.012,
        0.012,
        0.012,
        side * 0.32,
        1.048,
        1.28 + j * 0.11,
        silver,
        "y",
        6,
      );
      cyl(
        engine,
        0.009,
        0.009,
        0.008,
        side * 0.59,
        0.86,
        1.4 + j * 0.1,
        silver,
        "y",
        6,
      );
    }
    line(
      engine,
      [
        [side * 0.61, 0.82, 1.3],
        [side * 0.5, 0.85, 1.48],
        [side * 0.45, 0.84, 1.7],
        [side * 0.4, 0.79, 1.9],
      ],
      rubberHose,
      0.013,
    );
    for (let j = 0; j < 4; j++) {
      box(
        engine,
        0.014,
        0.035,
        0.03,
        side * 0.27,
        0.93,
        1.28 + j * 0.11,
        red,
        0.005,
      );
      line(
        engine,
        [
          [side * 0.27, 0.946, 1.28 + j * 0.11],
          [side * 0.15, 0.91, 1.28 + j * 0.11],
          [side * 0.09, 0.86, 1.34 + j * 0.11],
        ],
        black,
        0.006,
      );
    }
  }
  engine.scale.set(0.89, 0.69, 0.84);
  engine.position.set(0, 0.12, 0.2);
  return { cabin, engine, boot, doors };
}
