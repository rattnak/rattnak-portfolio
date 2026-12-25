// The place: a small wooden station among rice fields outside Battambang, late in the afternoon.
import * as THREE from "three";
import { wash, time, canvasTexture, sunDirection } from "./paint.js";
let seed = 9;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[Math.floor(rnd() * a.length)];
export const GROUND = -1.02;

// Each station has its own hour of the day. gain is the light on everything, glow is the lamp.
export const HOURS = {
  projects: {
    sky: ["#5E9DBB", "#86B9C8", "#B9D6CF", "#EBE3C4", "#F3DDB2"],
    tint: "#FFFFFF",
    gain: [1, 1, 1],
    fog: "#D3DDCB",
    roof: ["#6F8D8C", "#A3674B"],
    hills: 1,
    glow: 0,
  },
  competitions: {
    sky: ["#3E8DC2", "#69AED2", "#A3D0DB", "#D9E9DC", "#F1F0DA"],
    tint: "#F4FBFF",
    gain: [1.03, 1.05, 1.06],
    fog: "#CFE3DC",
    roof: ["#B8604C", "#8F4338"],
    hills: 1.3,
    glow: 0,
  },
  programs: {
    sky: ["#8486AE", "#B793AB", "#E2A898", "#F4C594", "#F9DDA8"],
    tint: "#FFD3BC",
    gain: [1.04, 0.95, 0.92],
    fog: "#E9C3A6",
    roof: ["#8D7494", "#6A5474"],
    hills: 1.1,
    glow: 9,
  },
  opensource: {
    sky: ["#74B0A6", "#9CCAB4", "#C4DEBD", "#E6ECC8", "#F4EFCB"],
    tint: "#F6FFE9",
    gain: [0.95, 1.03, 0.92],
    fog: "#C3D8B4",
    roof: ["#6C8C5C", "#8A7A4C"],
    hills: 1.2,
    glow: 0,
  },
  education: {
    sky: ["#86AEC6", "#B1CBD3", "#E1DBC9", "#F6E1BA", "#FAE9C6"],
    tint: "#FFF3DC",
    gain: [1.05, 1.0, 0.94],
    fog: "#E8DFC6",
    roof: ["#5F7F98", "#46627A"],
    hills: 2.5,
    glow: 0,
  },
  internships: {
    sky: ["#2D4270", "#4C5E90", "#8779A2", "#D6988E", "#F4BE8E"],
    tint: "#A79AC6",
    gain: [0.66, 0.69, 0.9],
    fog: "#8E86A6",
    roof: ["#58708A", "#6B5A68"],
    hills: 0.7,
    glow: 26,
    night: true,
  },
};
// The clock. A station keeps its own sky during its home quarter and shares the common one the rest of the day.
const base = HOURS.projects,
  tone = (o, dir, sun, power, hemi) => ({
    ...o,
    dir: new THREE.Vector3(...dir).normalize(),
    sun,
    power,
    hemi,
  });
export const QUARTERS = {
  morning: tone(
    {
      sky: ["#86B6CF", "#B3D3D8", "#DFE2CF", "#F8E2BB", "#FCE7C0"],
      tint: "#FFF4E0",
      gain: [1.04, 1.01, 0.96],
      fog: "#E6E2CC",
      glow: 0,
    },
    [0.8, 0.42, 0.55],
    "#FFE2B4",
    3,
    2.25,
  ),
  afternoon: tone(
    { sky: base.sky, tint: base.tint, gain: base.gain, fog: base.fog, glow: 0 },
    [-0.72, 0.6, 0.5],
    "#FFE3B0",
    3.1,
    2.25,
  ),
  evening: tone(
    {
      sky: HOURS.programs.sky,
      tint: HOURS.programs.tint,
      gain: [1.03, 0.93, 0.9],
      fog: HOURS.programs.fog,
      glow: 9,
    },
    [-0.9, 0.3, 0.5],
    "#FFB27E",
    3,
    2.0,
  ),
  night: tone(
    {
      sky: ["#1D2B57", "#2B3E70", "#42568C", "#6476A4", "#8693B6"],
      tint: "#7E8EC0",
      gain: [0.5, 0.58, 0.88],
      fog: "#55678F",
      glow: 30,
      night: true,
    },
    [0.55, 0.72, 0.45],
    "#C3D2FF",
    1.7,
    1.55,
  ),
};
export const HOME = {
  projects: "afternoon",
  competitions: "afternoon",
  programs: "evening",
  opensource: "morning",
  education: "morning",
  internships: "evening",
};
export function lookAt(id, quarter) {
  const q = QUARTERS[quarter],
    own = id && HOME[id] === quarter ? HOURS[id] : null,
    o = own
      ? { ...q, sky: own.sky, tint: own.tint, gain: own.gain, fog: own.fog, glow: own.glow, night: own.night }
      : { ...q };
  o.key = own ? id : quarter;
  return o;
}
function paintSky(g, w, h, hour) {
  const f = g.createLinearGradient(0, 0, 0, h);
  for (const [p, c] of hour.sky.map((c, i) => [[0, 0.3, 0.58, 0.78, 1][i], c])) f.addColorStop(p, c);
  g.fillStyle = f;
  g.fillRect(0, 0, w, h);
  const strokes = (n, colors, y0, y1, a) => {
    for (let i = 0; i < n; i++) {
      g.globalAlpha = a * rnd();
      g.fillStyle = pick(colors);
      g.beginPath();
      g.ellipse(
        rnd() * w,
        y0 + rnd() * (y1 - y0),
        60 + rnd() * 190,
        4 + rnd() * 9,
        rnd() * 0.08 - 0.04,
        0,
        7,
      );
      g.fill();
    }
    g.globalAlpha = 1;
  };
  strokes(260, [hour.sky[0], hour.sky[1], hour.sky[1]], 0, h * 0.45, 0.35);
  strokes(160, [hour.sky[3], hour.sky[2], hour.sky[4]], h * 0.5, h * 0.95, 0.4);
  // Clouds: heaps of soft lobes, each lit from the upper left and cool underneath
  const cloud = (cx, base, wide, tall, puffs) => cloudAt(g, w, h, cx, base, wide, tall, puffs, hour.tint);
  cloud(w * 0.21, h * 0.78, w * 0.13, h * 0.17, 80);
  cloud(w * 0.8, h * 0.78, w * 0.15, h * 0.22, 90);
  cloud(w * 0.49, h * 0.8, w * 0.17, h * 0.43, 190);
  cloud(w * 0.36, h * 0.82, w * 0.12, h * 0.18, 70);
  cloud(w * 0.63, h * 0.82, w * 0.13, h * 0.22, 80);
}
export function cloudAt(g, w, h, cx, base, wide, tall, puffs, tint = "#FFFFFF") {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const k = c.getContext("2d"),
    b = [];
  for (let i = 0; i < puffs; i++) {
    const u = (rnd() + rnd() - 1) * 1.05,
      peak = Math.max(0.04, (1 - Math.abs(u) ** 1.7) * (0.72 + 0.28 * Math.sin(u * 7 + cx))),
      v = rnd() ** 0.62 * peak;
    b.push([
      cx + u * wide,
      base - v * tall,
      wide * (0.09 + 0.17 * rnd() ** 1.6) * (1.1 - v * 0.35),
      v / peak,
    ]);
  }
  b.sort((p, q) => p[1] - q[1] + (q[2] - p[2]) * 0.9);
  for (const [x, y, r, v] of b) {
    const lift = Math.min(1, ((base - y) / tall) * 1.5),
      g1 = k.createRadialGradient(x - r * 0.38, y - r * 0.46, r * 0.08, x, y, r),
      hi = lift > 0.5 ? "#FFF9EA" : "#F8EEDA",
      mid = lift > 0.5 ? "#F1EBDD" : "#DCDDD8",
      lo = lift > 0.5 ? "#C6D1D6" : "#A9BBC8";
    g1.addColorStop(0, hi);
    g1.addColorStop(0.55, hi);
    g1.addColorStop(0.8, mid);
    g1.addColorStop(0.97, lo);
    g1.addColorStop(1, lo + "00");
    k.fillStyle = g1;
    k.beginPath();
    k.ellipse(x, y, r * (1 + 0.25 * rnd()), r * (0.82 + 0.2 * rnd()), 0, 0, 7);
    k.fill();
  }
  k.globalCompositeOperation = "source-atop";
  for (let i = 0; i < puffs * 2; i++) {
    const u = rnd() * 2 - 1,
      v = rnd();
    k.globalAlpha = 0.16;
    k.fillStyle = v > 0.5 ? "#FFF6E2" : "#9FB4C4";
    k.beginPath();
    k.ellipse(
      cx + u * wide - (v > 0.5 ? wide * 0.05 : 0),
      base - v * tall * 0.9,
      wide * (0.03 + 0.06 * rnd()),
      wide * 0.018,
      -0.3 + rnd() * 0.6,
      0,
      7,
    );
    k.fill();
  }
  k.globalAlpha = 1;
  k.globalCompositeOperation = "source-atop";
  k.globalAlpha = 1;
  k.save();
  k.globalCompositeOperation = "multiply";
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const mk = mask.getContext("2d");
  mk.drawImage(c, 0, 0);
  mk.globalCompositeOperation = "source-in";
  mk.fillStyle = tint;
  mk.fillRect(0, 0, w, h);
  k.drawImage(mask, 0, 0);
  k.restore();
  k.globalCompositeOperation = "destination-out";
  const e = k.createLinearGradient(0, base - tall * 0.16, 0, base + wide * 0.1);
  e.addColorStop(0, "rgba(0,0,0,0)");
  e.addColorStop(1, "rgba(0,0,0,1)");
  k.fillStyle = e;
  k.fillRect(0, base - tall * 0.16, w, h);
  g.drawImage(c, 0, 0);
}
export function paintPalm(g, w, h) {
  const cx = w / 2,
    cy = w * 0.47,
    R = w * 0.24;
  g.lineCap = "round";
  for (const [c, lw, dx] of [
    ["#5B4A3E", 17, 0],
    ["#8A715B", 8, -4],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(cx + 14 + dx, h);
    g.quadraticCurveTo(cx - 12 + dx, h * 0.6, cx + dx, cy);
    g.stroke();
  }
  g.strokeStyle = "#4A3C33";
  g.lineWidth = 2;
  for (let y = cy + R * 1.4; y < h; y += 15) {
    g.beginPath();
    g.moveTo(cx - 8, y);
    g.lineTo(cx + 9, y + 3);
    g.stroke();
  }
  // A round head of stiff fans, darker at the back and sunlit at the upper left
  const fan = (x, y, a, len, color) => {
    g.fillStyle = color;
    for (let j = 0; j < 13; j++) {
      const b = a - 1.2 + j * 0.2,
        l = len * (0.8 + 0.2 * Math.sin(j * 0.26) + rnd() * 0.12),
        q = 0.05;
      g.beginPath();
      g.moveTo(x + Math.cos(b - 1.57) * len * q, y + Math.sin(b - 1.57) * len * q);
      g.quadraticCurveTo(
        x + Math.cos(b - 0.1) * l * 0.6,
        y + Math.sin(b - 0.1) * l * 0.6,
        x + Math.cos(b) * l,
        y + Math.sin(b) * l + l * 0.05,
      );
      g.quadraticCurveTo(
        x + Math.cos(b + 0.1) * l * 0.6,
        y + Math.sin(b + 0.1) * l * 0.6,
        x + Math.cos(b + 1.57) * len * q,
        y + Math.sin(b + 1.57) * len * q,
      );
      g.fill();
    }
  };
  g.fillStyle = "#33503B";
  g.beginPath();
  g.arc(cx, cy, R * 0.95, 0, 7);
  g.fill();
  for (const [n, spread, len, cs] of [
    [34, 1.0, 0.72, ["#36543D", "#3E5F42"]],
    [30, 0.82, 0.62, ["#4B6E46", "#557A49"]],
    [24, 0.62, 0.52, ["#66884B", "#5B7F49"]],
    [13, 0.5, 0.42, ["#92A65A", "#A7B366", "#829A53"]],
  ])
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283,
        d = Math.sqrt(rnd()) * spread * R,
        lit = spread === 0.5 ? 0.42 * R : 0,
        x = cx + Math.cos(a) * d - lit,
        y = cy + Math.sin(a) * d * 0.95 - lit;
      fan(x, y, Math.atan2(y - cy, x - cx) + rnd() * 0.8 - 0.4, R * len, pick(cs));
    }
}
export function paintLeaves(g, w, h) {
  const blobs = Array.from({ length: 26 }, () => {
    const a = rnd() * 6.283,
      r = Math.sqrt(rnd()) * 0.33;
    return [w / 2 + Math.cos(a) * r * w, h / 2 + Math.sin(a) * r * h * 0.86, w * (0.09 + rnd() * 0.07)];
  }).sort((a, b) => a[1] - b[1]);
  const leaf = (x, y, s, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, s, s * 0.45, rnd() * 3.14, 0, 7);
    g.fill();
  };
  for (const [x, y, r] of blobs) {
    g.fillStyle = "#36513C";
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    for (let i = 0; i < 40; i++) {
      const a = rnd() * 6.283;
      leaf(x + Math.cos(a) * r, y + Math.sin(a) * r, w * 0.016, "#36513C");
    }
  }
  for (const [x, y, r] of blobs)
    for (const [n, c, dx, dy, s] of [
      [90, ["#46663F", "#3F5E40"], 0, 0, 1],
      [80, ["#5F8048", "#6B8A4C"], -0.18, -0.24, 0.8],
      [44, ["#93A65A", "#A9B466"], -0.36, -0.46, 0.56],
    ])
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.283,
          q = Math.sqrt(rnd()) * r * s;
        leaf(x + dx * r + Math.cos(a) * q, y + dy * r + Math.sin(a) * q, w * (0.01 + rnd() * 0.008), pick(c));
      }
}

export function buildScenery({ small }) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#D3DDCB", 30, 95);
  const sun = new THREE.DirectionalLight("#FFE3B0", 3.1);
  sun.position.copy(sunDirection).multiplyScalar(30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 14, bottom: -12, far: 70 });
  const fill = new THREE.HemisphereLight("#C6D6E2", "#C2AE80", 2.25);
  scene.add(sun, fill);
  const lamp = new THREE.PointLight("#FFB45E", 0, 13, 1.6);
  let into = scene;
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = into) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const cube = (mat, w, h, d, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent),
    post = (mat, r, h, x, y, z, parent) =>
      add(new THREE.CylinderGeometry(r * 0.93, r, h, 12), mat, x, y, z, parent);

  const sky = add(new THREE.PlaneGeometry(150, 75), new THREE.MeshBasicMaterial({ fog: false }), 4, 20, -80);
  const skies = {},
    hills = [],
    veilSky = add(
      new THREE.PlaneGeometry(150, 75),
      new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, opacity: 0 }),
      4,
      20,
      -79.5,
    );
  veilSky.castShadow = veilSky.receiveShadow = false;
  veilSky.renderOrder = -1;
  sky.castShadow = sky.receiveShadow = false;
  for (const [z, color, amp, base, f] of [
    [-74, "#A9C0C4", 5, 0.6, 0.075],
    [-68, "#93B0A8", 3.2, 0.2, 0.11],
    [-60, "#83A083", 1.7, 0.1, 0.17],
  ]) {
    const s = new THREE.Shape();
    s.moveTo(-90, -6);
    for (let x = -90; x <= 90; x += 1.2)
      s.lineTo(
        x,
        base +
          amp * Math.max(0, Math.sin(x * f + z) * 0.55 + Math.sin(x * f * 2.7 + z * 2) * 0.25 + 0.3) +
          Math.sin(x * 1.9) * 0.09,
      );
    s.lineTo(90, -6);
    const hill = add(
      new THREE.ShapeGeometry(s),
      new THREE.MeshBasicMaterial({ color, fog: false }),
      0,
      -0.6,
      z,
    );
    hill.castShadow = false;
    hill.userData.color = new THREE.Color(color);
    hills.push(hill);
  }

  // Fields, low banks, and a flooded paddy that holds the sky
  const field = add(
    new THREE.PlaneGeometry(220, 136), // reaches under the camera, so tall windows never see its edge
    wash("#8FA657", "#6F9150", { scale: 0.22, grain: [0.5, 1, 1.7], clouds: true }),
    0,
    GROUND,
    -19,
  );
  field.rotation.x = -Math.PI / 2;
  field.castShadow = false;
  const waterMap = canvasTexture(512, 256, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h);
    f.addColorStop(0, "#F1E2BE");
    f.addColorStop(0.5, "#C5D8CF");
    f.addColorStop(1, "#8FB8C2");
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.5 * rnd();
      g.fillStyle = pick(["#FFF8E6", "#A9C6C6", "#7FA08A"]);
      g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 90, 1 + rnd() * 3);
    }
  });
  for (const [x, z, w, d] of [
    [-9.5, -15, 11, 5],
    [1, -21, 15, 5],
    [-15, -27, 16, 6],
    [15, -29, 14, 5],
  ]) {
    const m = add(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: waterMap }),
      x,
      GROUND + 0.03,
      z,
    );
    m.rotation.x = -Math.PI / 2;
    m.castShadow = false;
    const bank = wash("#7D7F4A", "#8F9A56", { scale: 1.2 });
    cube(bank, w + 0.8, 0.3, 0.35, x, GROUND + 0.1, z + d / 2);
    cube(bank, w + 0.8, 0.3, 0.35, x, GROUND + 0.1, z - d / 2);
    for (const k of [-1, 1]) cube(bank, 0.35, 0.3, d, x + k * (w / 2 + 0.2), GROUND + 0.1, z);
  }

  // Palms and trees are painted cutouts that sway a little
  const palmMaps = [0, 1].map(() => canvasTexture(512, 1024, paintPalm)),
    leafMaps = [0, 1].map(() => canvasTexture(512, 512, paintLeaves)),
    sway = [];
  const cutout = (map, x, y, z, w, h, k = 1, tint = "#fff") => {
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h / 2, 0);
    const m = add(
      geo,
      new THREE.MeshBasicMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, color: tint }),
      x,
      y,
      z,
    );
    m.castShadow = z > -12;
    m.receiveShadow = false;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map,
      alphaTest: 0.4,
    });
    sway.push([m, k, rnd() * 6]);
    return m;
  };
  for (const [x, z, h, i] of [
    [-7.7, -7.5, 6.4, 0],
    [-11.6, -14, 8.2, 1],
    [-5.6, -26, 7.2, 1],
    [-9.6, -36, 7.6, 0],
    [-0.6, -40, 7.8, 1],
    [-19, -30, 9.5, 0],
    [14.5, -20, 10, 1],
    [18, -30, 9.5, 0],
  ])
    cutout(palmMaps[i], x, GROUND, z, h / 2, h, 0.6);
  for (let x = -44; x < 46; x += 2.3) {
    const s = 3 + rnd() * 2.6;
    cutout(pick(leafMaps), x + rnd(), GROUND - s * 0.28, -48 - rnd() * 6, s * 1.5, s, 0, "#B4C6B4");
  }
  const bark = wash("#6B5444", "#4F4038", { scale: 1.5, grain: [2, 0.4, 2] });
  const trunk = post(bark, 0.42, 6, 11.6, 1.4, -8);
  trunk.rotation.z = -0.05;
  for (const [x, y, z, s] of [
    [10.4, 1.7, -7.8, 4.2],
    [12.6, 1.8, -7.6, 5],
    [11.4, 3.2, -8.1, 4.4],
    [14, 0.6, -7, 4.2],
  ])
    cutout(pick(leafMaps), x, y, z, s * 1.1, s, 0.5);
  for (const [x, z, s] of [
    [-6.2, -3.6, 1.7],
    [-7.5, -2.9, 1.2],
    [9.9, -3.2, 2.1],
    [10.9, -1.9, 1.5],
    [-0.7, -5.4, 1.8],
  ])
    cutout(pick(leafMaps), x, GROUND - s * 0.22, z, s * 1.35, s, 0.25);
  // Poles and wires
  for (const x of [-17.6, -6.6, 4.4, 15.4]) {
    post(bark, 0.09, 7.6, x, 2.8, -9.5);
    cube(bark, 1.3, 0.1, 0.1, x, 6.1, -9.5);
  }
  for (const dx of [-0.5, 0.5])
    for (const x of [-17.6, -6.6, 4.4]) {
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x + dx, 6.2, -9.5),
        new THREE.Vector3(x + 5.5 + dx, 5.1, -9.5),
        new THREE.Vector3(x + 11 + dx, 6.2, -9.5),
      );
      add(
        new THREE.TubeGeometry(c, 20, 0.018, 4),
        new THREE.MeshBasicMaterial({ color: "#5B5550" }),
      ).castShadow = false;
    }

  // Track. On an upright phone it runs through the field in front, where the norry has room.
  const track = new THREE.Group();
  scene.add(track);
  const gravel = add(
    new THREE.PlaneGeometry(90, 3.7),
    wash("#A59A82", "#857E6C", { scale: 2.6 }),
    0,
    0.035,
    0,
    track,
  );
  gravel.rotation.x = -Math.PI / 2;
  gravel.castShadow = false;
  const old = wash("#7A5E49", "#5F4A3D", { scale: 1.4, grain: [0.6, 3, 4] }),
    iron = wash("#77675C", "#96705A", { scale: 1.8, grain: [0.5, 1, 1] });
  for (let x = -20; x < 24; x += 0.86) {
    const t = cube(old, 0.3, 0.12, 2.7, x, 0.07, 0, track);
    t.rotation.y = rnd() * 0.06 - 0.03;
  }
  for (const z of [-0.95, 0.95]) cube(iron, 90, 0.1, 0.09, 0, 0.17, z, track);
  track.position.y = GROUND;

  // The station
  const station = (into = new THREE.Group());
  scene.add(station);
  const plank = wash("#C7A177", "#A57F5B", { scale: 1.1, grain: [0.5, 4, 4] }),
    beam = wash("#957259", "#765A47", { scale: 1.2, grain: [3, 0.6, 3] }),
    panel = wash("#B08C69", "#93714F", { scale: 1, grain: [4, 0.5, 4] }),
    tin = wash("#6F8D8C", "#A3674B", { scale: 0.8, grain: [1.2, 1, 0.5], amount: 0.85 }),
    clay = wash("#D08A5E", "#B26A48", { scale: 2 });
  for (let i = 0; i < 7; i++) cube(plank, 9.2, 0.14, 0.47, 4.7, -0.42, -2.1 - i * 0.49);
  cube(beam, 9.2, 0.42, 0.14, 4.7, -0.72, -1.95);
  for (const x of [0.4, 2.6, 4.7, 6.8, 9]) for (const z of [-1.98, -4.9]) post(beam, 0.15, 6.4, x, -3.7, z);
  for (const x of [0.45, 8.95]) for (const z of [-2.1, -4.95]) cube(beam, 0.24, 5.9, 0.24, x, 2.45, z);
  cube(beam, 9.3, 0.24, 0.22, 4.7, 5.15, -2.1);
  cube(beam, 9.3, 0.24, 0.22, 4.7, 5.45, -4.95);
  for (const [x, k] of [
    [0.45, 1],
    [8.95, -1],
  ]) {
    const b = cube(beam, 0.14, 1.3, 0.14, x + k * 0.42, 4.7, -2.1);
    b.rotation.z = -k * 0.78;
  }
  const roof = new THREE.Group();
  roof.position.set(4.7, 5.62, -3.3);
  roof.rotation.x = 0.12;
  station.add(roof);
  cube(tin, 10.6, 0.08, 4.9, 0, 0, 0, roof);
  for (let x = -5.2; x <= 5.25; x += 0.26) {
    const c = add(new THREE.CylinderGeometry(0.085, 0.085, 4.95, 8), tin, x, 0.05, 0, roof);
    c.rotation.x = Math.PI / 2;
  }
  cube(beam, 10.6, 0.2, 0.08, 0, -0.08, 2.45, roof);
  for (let i = 0; i < 12; i++) cube(panel, 0.7, 5.4, 0.08, 0.85 + i * 0.7, 2.3, -4.9);
  // Shelf
  cube(panel, 7.3, 4.62, 0.1, 4.7, 1.96, -4.5);
  for (const x of [1.0, 8.4]) cube(plank, 0.18, 4.7, 1.15, x, 2, -4.05);
  const stock = []; // what stands on the bottom shelf, one group for each booth
  const shelves = [-0.1, 1.98, 4.3].map((y) => cube(plank, 7.5, 0.16, 1.2, 4.7, y, -4.02));
  into = scene;
  // The way back to the map: a wooden arrow on a pole, behind the rails and everything that waits there.
  const planks = canvasTexture(1024, 256, (g, w, h) => {
      const tones = ["#E9B26C", "#CC8F4B", "#DEA45E"],
        rand = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
      tones.forEach((tone, i) => {
        const y0 = (i * h) / 3,
          ph = h / 3,
          kx = [0.77, 0.3, 0.9][i] * w, // a knot, which the grain bends around
          ky = y0 + ph * [0.45, 0.6, 0.5][i];
        g.fillStyle = tone;
        g.fillRect(0, y0, w, ph);
        for (let j = 0; j < 11; j++) {
          const gy = y0 + ((j + rand(j + i * 31)) / 11) * ph,
            push = (gy < ky ? -1 : 1) * 11 * Math.max(0, 1 - Math.abs(gy - ky) / 30);
          g.strokeStyle = j % 4 === 1 ? "rgb(255 226 170 / 0.5)" : `rgb(92 52 20 / ${0.35 + 0.45 * rand(j * 3 + i)})`;
          g.lineWidth = 2 + 4 * rand(j * 7 + i);
          g.beginPath();
          for (let x = 0; x <= w; x += 16) {
            const y = gy + Math.sin(x / 95 + j * 0.5 + i * 2) * 2.5 + push * Math.exp(-(((x - kx) / 48) ** 2));
            x ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.stroke();
        }
        g.fillStyle = "#6B3F1C";
        g.beginPath();
        g.ellipse(kx, ky, 15, 8, 0.1, 0, 7);
        g.fill();
        // the gap between two planks, with light on the edge below it
        g.fillStyle = "#4E2F17";
        if (i) g.fillRect(0, y0 - 6, w, 11);
        g.fillStyle = "rgb(255 232 184 / 0.55)";
        g.fillRect(0, y0 + 5, w, 5);
        // the nails into the pole
        g.fillStyle = "#3D2A1C";
        for (const x of i === 1 ? [] : [0.5, 0.55]) {
          g.beginPath();
          g.arc(x * w, y0 + ph * 0.24, 5, 0, 7);
          g.fill();
        }
      });
    }),
    back = new THREE.Group(),
    arrow = new THREE.Shape(
      // three planks, none sawn to quite the same length
      [[-1.25, 0], [-0.95, 0.31], [1.12, 0.3], [1.13, 0.1], [1.18, 0.1], [1.17, -0.1], [1.1, -0.1], [1.12, -0.31], [-0.95, -0.31]].map((q) => new THREE.Vector2(...q)),
    ),
    aged = new THREE.MeshLambertMaterial({ map: planks }),
    backBoard = add(new THREE.ExtrudeGeometry(arrow, { depth: 0.09, bevelEnabled: false }), aged, 0, 0, 0, back);
  // the drawing covers the board once, from its point to its tail
  planks.repeat.set(1 / 2.43, 1 / 0.62);
  planks.offset.set(1.25 / 2.43, 0.5);
  scene.add(back);
  add(new THREE.ExtrudeGeometry(arrow, { depth: 0.05, bevelEnabled: false }), wash("#5E4A38", "#4E3D2F"), 0, 0, -0.03, backBoard).scale.set(1.045, 1.17, 1);
  cube(wash("#8A6F50", "#6F573F", { scale: 1.6 }), 0.17, 7, 0.17, 0.05, -3.4, -0.14, back);
  // Lived-in things: a water jar, a lamp, a stool, flowers in tins
  // What waits beside the platform, and what hangs from the roof, is different at every station
  const beside = new THREE.Group(),
    sets = Object.fromEntries(
      Object.keys(HOURS).map((k) => {
        const g = { ground: new THREE.Group(), roof: new THREE.Group() };
        beside.add(g.ground);
        station.add(g.roof);
        return [k, g];
      }),
    );
  scene.add(beside);
  const cone = (m, r0, r1, h, x, y, z, p, n = 18) =>
      add(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z, p),
    ball = (m, r, x, y, z, p) => add(new THREE.SphereGeometry(r, 18, 14), m, x, y, z, p),
    rope = (pts, r, m, p) =>
      add(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 40, r, 6),
        m,
        0,
        0,
        0,
        p,
      ),
    flatten = (color, more = {}) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, ...more });
  {
    into = sets.projects.ground;
    const jar = add(
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.32, 0],
          [0.5, 0.22],
          [0.56, 0.5],
          [0.47, 0.8],
          [0.3, 0.95],
          [0.34, 1.03],
          [0.3, 1.05],
        ].map((p) => new THREE.Vector2(...p)),
        26,
      ),
      clay,
      -0.5,
      GROUND,
      -2.5,
    );
    jar.scale.setScalar(1.05);
  }
  {
    // Competitions: a podium with a cup, bunting along the roof, kites in the wind
    into = sets.competitions.ground;
    const white = wash("#EFE3C6", "#D8C49C", { scale: 1.6 }),
      gold = wash("#E8B64C", "#C48A2E", { scale: 3 });
    cube(white, 0.62, 1.15, 0.7, -0.55, GROUND + 0.57, -2.4);
    cube(white, 0.55, 0.75, 0.7, -1.13, GROUND + 0.37, -2.4);
    cube(white, 0.5, 0.5, 0.7, -0.03, GROUND + 0.25, -2.4);
    const cup = add(
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.2, 0],
          [0.2, 0.08],
          [0.05, 0.14],
          [0.05, 0.3],
          [0.2, 0.42],
          [0.29, 0.64],
          [0.31, 0.86],
          [0.27, 0.86],
          [0.2, 0.5],
          [0, 0.42],
        ].map((p) => new THREE.Vector2(...p)),
        24,
      ),
      gold,
      -0.55,
      GROUND + 1.15,
      -2.4,
    );
    for (const k of [-1, 1]) add(new THREE.TorusGeometry(0.13, 0.028, 8, 18), gold, k * 0.33, 0.66, 0, cup);
    into = sets.competitions.roof;
    const sag = (x) => 5.28 - 0.42 * Math.sin((((x + 0.3) % 3.4) / 3.4) * Math.PI);
    rope(
      Array.from({ length: 60 }, (_, i) => [-0.3 + i * 0.17, sag(-0.3 + i * 0.17), -0.92]),
      0.014,
      old,
    );
    const flags = ["#B5483F", "#E3B25A", "#5C7A90", "#F1E6CC", "#6F8F80"];
    for (let i = 0; i < 27; i++) {
      const x = -0.12 + i * 0.37,
        f = new THREE.Shape([
          new THREE.Vector2(-0.13, 0),
          new THREE.Vector2(0.13, 0),
          new THREE.Vector2(0, -0.34),
        ]);
      add(
        new THREE.ShapeGeometry(f),
        wash(flags[i % 5], flags[i % 5], { side: THREE.DoubleSide }),
        x,
        sag(x),
        -0.91,
      );
    }
    into = sets.competitions.ground;
    for (const [x, y, z, s, c, d] of [
      [-13.1, 7.6, -22, 1.05, "#B5483F", "#F1E6CC"],
      [-1.9, 6.4, -22, 0.8, "#E3B25A", "#5C7A90"],
    ]) {
      const k = new THREE.Group();
      k.position.set(x, y, z);
      k.rotation.z = -0.35;
      k.scale.setScalar(s);
      into.add(k);
      const wing = new THREE.Shape(
        [
          [0, 1],
          [0.75, 0.25],
          [0, -0.9],
          [-0.75, 0.25],
        ].map((p) => new THREE.Vector2(...p)),
      );
      add(new THREE.ShapeGeometry(wing), flatten(c, { fog: false }), 0, 0, 0, k);
      const half = new THREE.Shape(
        [
          [0, 1],
          [0.75, 0.25],
          [0, -0.9],
        ].map((p) => new THREE.Vector2(...p)),
      );
      add(new THREE.ShapeGeometry(half), flatten(d, { fog: false }), 0, 0, 0.01, k);
      rope(
        [
          [0, -0.9, 0],
          [0.3, -1.6, 0],
          [-0.1, -2.2, 0],
          [0.25, -3, 0],
        ],
        0.035,
        flatten(c, { fog: false }),
        k,
      );
      k.traverse((o) => (o.castShadow = false));
      sway.push([k, 7, x]);
    }
  }
  {
    // Programs: suitcases packed for the next trip, paper lanterns at sunset
    into = sets.programs.ground;
    const brass = wash("#D9B25C", "#B98C3C", { scale: 3 });
    let y = GROUND;
    for (const [w, h, d, c, e, dx, t] of [
      [1.45, 0.62, 0.7, "#8A5F43", "#6E4933", 0, 0],
      [1.2, 0.52, 0.62, "#5C7A80", "#486269", 0.06, 0.1],
      [0.92, 0.44, 0.52, "#B25B4A", "#90463A", -0.08, -0.12],
    ]) {
      const g = new THREE.Group();
      g.position.set(-0.62 + dx, y + h / 2, -2.35);
      g.rotation.y = t;
      into.add(g);
      cube(wash(c, e, { scale: 2 }), w, h, d, 0, 0, 0, g);
      for (const k of [-1, 1]) {
        cube(brass, 0.09, h + 0.03, d + 0.03, k * w * 0.3, 0, 0, g);
      }
      cube(brass, 0.22, 0.07, 0.06, 0, h * 0.12, d / 2 + 0.03, g);
      y += h;
    }
    into = sets.programs.roof;
    const shades = ["#F0A45C", "#E8785A", "#F3C871"];
    [
      [-0.2, 0.75],
      [1.75, 0.95],
      [2.75, 0.6],
      [6.65, 0.65],
      [7.65, 1],
      [9.5, 0.75],
    ].forEach(([x, len], i) => {
      cone(old, 0.012, 0.012, len, x, 5.45 - len / 2, -1.05);
      const l = ball(
        flatten(new THREE.Color(shades[i % 3]).multiplyScalar(1.5)),
        0.3,
        x,
        5.45 - len - 0.27,
        -1.05,
      );
      l.scale.y = 1.12;
      l.castShadow = false;
      for (const k of [-1, 1]) cone(old, 0.12, 0.12, 0.06, x, 5.45 - len - 0.27 + k * 0.33, -1.05);
      for (const k of [-0.16, 0, 0.16])
        add(
          new THREE.TorusGeometry(Math.sqrt(0.09 - k * k) + 0.004, 0.008, 5, 26),
          wash("#A8553C"),
          x,
          5.45 - len - 0.27 + k * 1.12,
          -1.05,
        ).rotation.x = Math.PI / 2;
    });
  }
  {
    // Open source: a garden everyone tends, with seed boxes, a basket of mangoes and a watering can
    into = sets.opensource.ground;
    const soil = wash("#6B4A35", "#4F3628", { scale: 3 }),
      weave2 = wash("#C79A5B", "#A2763E", { scale: 5, grain: [1, 6, 1] }),
      mango = wash("#EDB34A", "#DE8A3C", { scale: 2.5 }),
      can = wash("#6E8E93", "#54747A", { scale: 2 });
    cube(plank, 1.7, 0.42, 0.8, -0.75, GROUND + 0.21, -2.2);
    cube(soil, 1.56, 0.06, 0.66, -0.75, GROUND + 0.42, -2.2);
    for (let i = 0; i < 4; i++)
      cutout(
        leafMaps[i % 2],
        -1.35 + i * 0.4,
        GROUND + 0.3,
        -2.15 + (i % 2) * 0.12,
        0.62,
        0.72 + (i % 2) * 0.2,
        0.4,
      );
    const b = new THREE.Group();
    b.position.set(9.95, GROUND, -1.3);
    into.add(b);
    cone(weave2, 0.48, 0.34, 0.5, 0, 0.25, 0, b);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = i < 6 ? 0.28 : 0.1;
      ball(mango, 0.17, Math.cos(a) * q, i < 6 ? 0.55 : 0.74, Math.sin(a) * q, b).scale.set(1, 0.85, 1.15);
    }
    const w = new THREE.Group();
    w.position.set(0.45, GROUND, -1.45);
    into.add(w);
    cone(can, 0.2, 0.24, 0.42, 0, 0.21, 0, w);
    const sp = cone(can, 0.035, 0.06, 0.5, 0.36, 0.33, 0, w);
    sp.rotation.z = -0.85;
    add(new THREE.TorusGeometry(0.17, 0.024, 7, 18, Math.PI), can, 0, 0.4, 0, w);
    for (const [x, z, s] of [
      [-6.8, -8, 5.2],
      [-3.4, -11, 4.6],
      [-9.4, -10, 5.8],
      [-0.6, -13, 4.2],
    ]) {
      post(bark, 0.2, s * 0.75, x, GROUND + s * 0.35, z - 0.1);
      cutout(leafMaps[Math.abs(Math.round(x)) % 2], x, GROUND + s * 0.35, z, s * 1.05, s * 0.95, 0.4);
    }
    into = sets.opensource.roof;
    for (let i = 0; i < 9; i++) {
      const x = -0.35 + i * 1.26;
      if (x > 3 && x < 6.4) continue;
      const v = cutout(leafMaps[i % 2], x, 4.62 - (i % 3) * 0.16, -0.98, 0.95, 0.85 + (i % 3) * 0.16, 0.5);
      v.castShadow = false;
    }
  }
  {
    // Education: a blackboard, a stack of books and a globe in the first light, a bell under the roof
    into = sets.education.ground;
    const slate = canvasTexture(512, 360, (g, w, h) => {
      g.fillStyle = "#3F5A50";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        g.globalAlpha = 0.08;
        g.fillStyle = "#DDE8DC";
        g.fillRect(rnd() * w, rnd() * h, 120, 8);
      }
      g.globalAlpha = 0.92;
      g.strokeStyle = g.fillStyle = "#F0EDDC";
      g.lineWidth = 6;
      g.lineCap = "round";
      const node = (x, y) => {
          g.beginPath();
          g.arc(x, y, 24, 0, 7);
          g.stroke();
        },
        line = (a, b, c, d) => {
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(c, d);
          g.stroke();
        };
      node(256, 64);
      node(150, 170);
      node(362, 170);
      node(90, 284);
      node(210, 284);
      node(362, 284);
      line(238, 82, 168, 150);
      line(274, 82, 344, 150);
      line(138, 192, 102, 262);
      line(162, 192, 198, 262);
      line(362, 196, 362, 258);
    });
    const e = new THREE.Group();
    e.position.set(-0.72, GROUND, -2.55);
    e.rotation.x = -0.08;
    into.add(e);
    for (const k of [-1, 1]) {
      const l = cube(beam, 0.09, 2.5, 0.09, k * 0.5, 1.22, 0, e);
      l.rotation.z = -k * 0.1;
    }
    const boardM = add(
      new THREE.BoxGeometry(1.65, 1.16, 0.07),
      [beam, beam, beam, beam, new THREE.MeshLambertMaterial({ map: slate }), beam],
      0,
      1.6,
      0.1,
      e,
    );
    boardM.castShadow = true;
    cube(beam, 1.78, 0.09, 0.16, 0, 0.98, 0.13, e);
    const g2 = new THREE.Group();
    g2.position.set(9.95, GROUND, -1.35);
    into.add(g2);
    let y = 0;
    for (const [w, c] of [
      [0.95, "#B25B4A"],
      [0.82, "#D3A65E"],
      [0.88, "#5C7A90"],
    ]) {
      cube(wash(c, c, { scale: 2 }), w, 0.17, 0.62, 0, y + 0.085, 0, g2).rotation.y = y * 1.2;
      y += 0.17;
    }
    cone(old, 0.2, 0.24, 0.07, 0, y + 0.04, 0, g2);
    ball(wash("#7FAFB6", "#8FA65E", { scale: 3, amount: 1 }), 0.34, 0, y + 0.5, 0, g2);
    const ring = add(new THREE.TorusGeometry(0.4, 0.022, 7, 30, Math.PI * 1.15), beam, 0, y + 0.5, 0, g2);
    ring.rotation.z = -1.9;
    into = sets.education.roof;
    const bronze = wash("#C2934A", "#94682F", { scale: 3 });
    cone(old, 0.015, 0.015, 0.4, 7.9, 5.1, -1.6);
    add(
      new THREE.LatheGeometry(
        [
          [0, 0.42],
          [0.1, 0.4],
          [0.15, 0.3],
          [0.18, 0.12],
          [0.27, 0],
          [0.23, 0],
          [0.14, 0.1],
        ].map((p) => new THREE.Vector2(...p)),
        22,
      ),
      bronze,
      7.9,
      4.5,
      -1.6,
    );
    ball(old, 0.055, 7.9, 4.47, -1.6);
  }
  {
    // Internships: evening, a bicycle to ride to work, and a city far behind the fields
    into = sets.internships.ground;
    const paintM = wash("#B5584A", "#8E4338", { scale: 2 }),
      tyre = wash("#3E3A3C", "#2E2B2E"),
      b = new THREE.Group();
    b.position.set(-0.55, GROUND + 0.47, -1.75);
    b.rotation.y = -0.12;
    b.rotation.z = 0.02;
    into.add(b);
    const tube = (p, q, r = 0.03, m = paintM) => {
      const a = new THREE.Vector3(...p),
        c = new THREE.Vector3(...q),
        t = cone(m, r, r, a.distanceTo(c), 0, 0, 0, b, 8);
      t.position.copy(a).lerp(c, 0.5);
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.sub(a).normalize());
    };
    for (const x of [-0.62, 0.62]) {
      add(new THREE.TorusGeometry(0.44, 0.035, 8, 34), tyre, x, 0, 0, b);
      for (let i = 0; i < 5; i++) {
        const a = i * 0.628;
        tube(
          [x - Math.cos(a) * 0.42, -Math.sin(a) * 0.42, 0],
          [x + Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0],
          0.006,
          iron,
        );
      }
    }
    tube([-0.62, 0, 0], [-0.06, 0.0, 0]);
    tube([-0.06, 0, 0], [-0.26, 0.62, 0]);
    tube([-0.62, 0, 0], [-0.22, 0.5, 0]);
    tube([-0.06, 0, 0], [0.42, 0.56, 0]);
    tube([-0.22, 0.5, 0], [0.4, 0.62, 0]);
    tube([0.62, 0, 0], [0.38, 0.82, 0]);
    tube([0.38, 0.82, -0.2], [0.32, 0.84, 0.22], 0.022, iron);
    cube(tyre, 0.3, 0.07, 0.16, -0.29, 0.68, 0, b);
    const bk = cube(wash("#C79A5B", "#A2763E", { scale: 5 }), 0.4, 0.28, 0.34, 0.68, 0.68, 0, b);
    bk.castShadow = true;
    const town = canvasTexture(2048, 512, (g, w, h) => {
      for (const [n, c, lo, hi] of [
        [46, "#6A6E98", 0.3, 0.82],
        [40, "#565A86", 0.16, 0.56],
      ])
        for (let i = 0; i < n; i++) {
          const bw = 26 + rnd() * 52,
            bh = h * (lo + (hi - lo) * rnd() ** 1.8),
            x = rnd() * w;
          g.fillStyle = c;
          g.fillRect(x, h - bh, bw, bh);
          if (rnd() < 0.3) g.fillRect(x + bw / 2 - 2, h - bh - 34, 4, 34);
          for (let y = h - bh + 12; y < h - 30; y += 17)
            for (let q = x + 6; q < x + bw - 8; q += 12)
              if (rnd() < 0.34) {
                g.fillStyle = pick(["#FFE2A0", "#FFD07A", "#FFF0C8"]);
                g.fillRect(q, y, 8, 10);
              }
        }
    });
    const m = add(
      new THREE.PlaneGeometry(76, 13),
      new THREE.MeshBasicMaterial({
        map: town,
        alphaTest: 0.3,
        fog: false,
        color: new THREE.Color("#FFFFFF").multiplyScalar(1.25),
      }),
      -2,
      6,
      -59,
    );
    m.castShadow = m.receiveShadow = false;
  }
  {
    // The lower shelf holds decorations; every book stands on the upper one
    const Y = -0.02,
      Z = -3.95,
      profile = [
        [0, 0],
        [0.2, 0],
        [0.2, 0.08],
        [0.05, 0.14],
        [0.05, 0.3],
        [0.2, 0.42],
        [0.29, 0.64],
        [0.31, 0.86],
        [0.27, 0.86],
        [0.2, 0.5],
        [0, 0.42],
      ].map((p) => new THREE.Vector2(...p)),
      globe = (x, k, p) => {
        const g = new THREE.Group();
        g.position.set(x, Y, Z);
        g.scale.setScalar(k);
        p.add(g);
        cone(old, 0.3, 0.36, 0.1, 0, 0.05, 0, g);
        cone(old, 0.04, 0.04, 0.2, 0, 0.2, 0, g);
        ball(wash("#6FAFC2", "#A9BF6C", { scale: 2.2, amount: 0.75 }), 0.44, 0, 0.72, 0, g);
        add(new THREE.TorusGeometry(0.53, 0.03, 7, 32, Math.PI * 1.1), beam, 0, 0.72, 0, g).rotation.z =
          -1.85;
      },
      pile = (x, cs, p, w = 1.15) =>
        cs.forEach((c, i) => {
          cube(
            wash(c, c, { scale: 2 }),
            w - (i % 3) * 0.12,
            0.2,
            0.7,
            x + (i % 2) * 0.06,
            Y + 0.1 + i * 0.2,
            Z,
            p,
          ).rotation.y = ((i % 3) - 1) * 0.07;
        });
    // everything on the bottom shelf of a booth, so it can move and shrink with the shelf
    const goods = (id) => {
      const g = new THREE.Group();
      g.userData.base = [Y, Z];
      sets[id].roof.add(g);
      stock.push(g);
      return g;
    };
    let p = goods("competitions");
    [
      ["#E8B64C", "#C48A2E", 1.3, 4.7],
      ["#C9CBC6", "#9DA3A3", 1.15, 3.3],
      ["#C98A58", "#9E6439", 1.05, 6.1],
    ].forEach(([a, b, k, x]) =>
      add(new THREE.LatheGeometry(profile, 24), wash(a, b, { scale: 3 }), x, Y, Z, p).scale.setScalar(k),
    );
    for (const [x, c] of [
      [2, "#B5483F"],
      [7.4, "#5C7A90"],
    ]) {
      for (const q of [-1, 1])
        cube(wash(c, c), 0.13, 0.62, 0.03, x + q * 0.1, 1.45, Z + 0.1, p).rotation.z = q * 0.2;
      cone(wash("#E8B64C", "#C48A2E", { scale: 3 }), 0.24, 0.24, 0.06, x, 1.05, Z + 0.12, p, 26).rotation.x =
        Math.PI / 2;
    }
    p = goods("programs");
    globe(3, 0.98, p);
    const card = (x, c1, c2, c3, t) => {
      const g = new THREE.Group();
      g.position.set(x, Y + 0.5, Z);
      g.rotation.set(-0.16, 0, t);
      p.add(g);
      cube(wash("#F6EBD2", "#EADBB8"), 1.25, 0.92, 0.04, 0, 0, 0, g);
      cube(new THREE.MeshLambertMaterial({ color: c1 }), 1.09, 0.4, 0.02, 0, 0.18, 0.03, g);
      cube(new THREE.MeshLambertMaterial({ color: c2 }), 1.09, 0.36, 0.02, 0, -0.2, 0.03, g);
      add(
        new THREE.CircleGeometry(0.13, 20),
        new THREE.MeshLambertMaterial({ color: c3 }),
        0.26,
        0.2,
        0.045,
        g,
      );
    };
    card(4.9, "#E9B87E", "#C98B57", "#FFF3D0", 0.03);
    card(6.5, "#8FBAC8", "#6F9150", "#FFF3D0", -0.04);
    p = goods("education");
    pile(2.4, ["#5C7A90", "#D3A65E", "#B25B4A", "#6F8F80"], p);
    globe(4.7, 1.25, p);
    pile(7, ["#8B7190", "#C28A66", "#4C6B71"], p);
    cone(wash("#6F8F80", "#54746A"), 0.17, 0.14, 0.4, 5.9, Y + 0.2, Z, p);
    for (const [q, c] of [
      [-0.07, "#E3B25A"],
      [0.03, "#B5483F"],
      [0.1, "#F1E6CC"],
    ])
      cone(wash(c, c), 0.025, 0.025, 0.5, 5.9 + q, Y + 0.5, Z, p).rotation.z = -q * 2;
    p = goods("internships");
    cube(iron, 1.5, 0.06, 0.9, 4.7, Y + 0.03, Z + 0.1, p);
    const lid = cube(iron, 1.5, 1, 0.05, 4.7, Y + 0.55, Z - 0.3, p);
    lid.rotation.x = -0.16;
    const glow = cube(
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#CFE6E0").multiplyScalar(1.5) }),
      1.36,
      0.86,
      0.02,
      0,
      0,
      0.03,
      lid,
    );
    glow.castShadow = false;
    for (const [x, y, w, c] of [
      [-0.3, 0.24, 0.5, "#5C7A90"],
      [-0.18, 0.08, 0.74, "#C28A66"],
      [-0.36, -0.08, 0.38, "#6F8F80"],
      [-0.1, -0.24, 0.9, "#8B7190"],
    ])
      cube(new THREE.MeshBasicMaterial({ color: c }), w, 0.07, 0.01, x, y, 0.02, glow);
    cone(wash("#B25B4A", "#90463A"), 0.2, 0.17, 0.38, 6, Y + 0.19, Z + 0.1, p);
    add(new THREE.TorusGeometry(0.12, 0.03, 7, 16), wash("#B25B4A"), 6.22, Y + 0.2, Z + 0.1, p);
    pile(2.7, ["#4C6B71", "#D9C08D", "#B25B4A"], p);
    cone(clay, 0.24, 0.18, 0.36, 7.3, Y + 0.18, Z, p);
    cutout(leafMaps[0], 7.3, Y + 0.26, Z + 0.05, 1, 0.95, 0.3).removeFromParent();
    const pl = cutout(leafMaps[0], 7.3, Y + 0.26, Z + 0.05, 1, 0.95, 0.3);
    p.add(pl);
    const plant = (x, p) => {
      cone(clay, 0.24, 0.18, 0.36, x, Y + 0.18, Z, p);
      p.add(cutout(leafMaps[0], x, Y + 0.26, Z + 0.05, 1, 0.95, 0.3));
    };
    p = goods("projects");
    pile(2.3, ["#6F8F80", "#D3A65E", "#5C7A90"], p);
    globe(4.4, 0.95, p);
    plant(6, p);
    pile(7.4, ["#B25B4A", "#D9C08D"], p, 1.05);
    p = goods("opensource");
    plant(2, p);
    pile(3.7, ["#4C6B71", "#C28A66", "#748B5C", "#D9C08D"], p);
    cone(wash("#6F8F80", "#54746A"), 0.2, 0.17, 0.38, 5.5, Y + 0.19, Z + 0.1, p);
    add(new THREE.TorusGeometry(0.12, 0.03, 7, 16), wash("#6F8F80"), 5.72, Y + 0.2, Z + 0.1, p);
    globe(7.2, 1, p);
  }
  // Night sky and fireflies
  const dark = new THREE.Group(),
    flies = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.05, 1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#F6E58A").multiplyScalar(3), fog: false }),
      46,
    ),
    fly = new THREE.Object3D(),
    moon = new THREE.Group(),
    homes = Array.from({ length: 46 }, () => [
      -9 + rnd() * 21,
      GROUND + 0.5 + rnd() * 2,
      rnd() < 0.4 ? 1.8 + rnd() * 1.6 : -3 - rnd() * 9,
      rnd() * 6,
    ]);
  scene.add(dark);
  dark.add(flies);
  flies.frustumCulled = false;
  {
    const star = new THREE.InstancedMesh(
        new THREE.CircleGeometry(0.2, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF6DA").multiplyScalar(2), fog: false }),
        130,
      ),
      o = new THREE.Object3D();
    for (let i = 0; i < 130; i++) {
      o.position.set(-52 + rnd() * 112, 9 + rnd() ** 0.8 * 42, -79);
      o.scale.setScalar(0.6 + rnd() ** 3 * 0.75);
      o.updateMatrix();
      star.setMatrixAt(i, o.matrix);
    }
    dark.add(star);
    star.frustumCulled = false;
    const disc = (r, c, z, a = 1) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(r, 40),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(c).multiplyScalar(1.9),
          fog: false,
          transparent: a < 1,
          opacity: a,
          depthWrite: false,
        }),
      );
      m.position.z = z;
      moon.add(m);
    };
    dark.add(moon);
    disc(3, "#93A6D8", -78.9, 0.2);
    disc(2.2, "#C8D2EE", -78.8, 0.28);
    disc(1.5, "#FFF3D2", -78.7);
  }
  into = station;
  lamp.position.set(4.7, 4.3, -2.2);
  station.add(lamp);
  const bulb = add(
    new THREE.SphereGeometry(0.16, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFE9B0" }),
    1.5,
    4.37,
    -2.35,
  );
  into = scene;
  into = station;
  post(iron, 0.02, 0.6, 1.5, 4.85, -2.35);
  add(
    new THREE.ConeGeometry(0.3, 0.24, 18, 1, true),
    wash("#4F6A66", "#77593F", { side: THREE.DoubleSide }),
    1.5,
    4.5,
    -2.35,
  );
  add(
    new THREE.SphereGeometry(0.1, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFE9B0" }),
    1.5,
    4.4,
    -2.35,
  );
  for (const [x, z] of [
    [8.55, -2.35],
    [0.95, -2.35],
  ]) {
    post(wash("#B9B3A2", "#9E5B45", { scale: 3 }), 0.16, 0.34, x, -0.18, z);
    cutout(leafMaps[1], x, -0.12, z, 0.85, 0.8, 0.3);
  }

  into = scene;
  // Grass, in the field and along the track
  const away = { value: 0 },
    bare = { value: new THREE.Vector2(0, 1.85) }, // no grass on the track: where it is, and half its width
    blades = new THREE.InstancedBufferGeometry(),
    n = small ? 9000 : 20000,
    at = new Float32Array(n * 4),
    tone = new Float32Array(n);
  blades.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.75, 0.5, 0, 0.75, 0.5, 0, 0, 1, 0], 3),
  );
  blades.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  for (let i = 0; i < n; i++) {
    let x, z;
    do {
      const near = i % 9 < 3;
      x = -22 + rnd() * 46;
      z = near ? 2.5 + (small ? rnd() ** 1.4 * 24 : rnd() * 4.4) : -1.9 - rnd() ** 1.7 * 34;
    } while (
      (x > 0.1 && x < 9.4 && z < -1.8 && z > -5.3) ||
      Math.hypot(x + 0.5, z + 2.1) < 0.95 ||
      [
        [-9.5, -15, 11, 5],
        [1, -21, 15, 5],
        [-15, -27, 16, 6],
        [15, -29, 14, 5],
      ].some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2)
    );
    const c = Math.sin(x * 1.3 + z) * Math.sin(z * 1.1 - x * 0.6);
    at.set(
      [x, z, (z > 0 ? 0.24 + Math.min(0.2, (z - 2.5) * 0.12) : 0.5) + c * 0.13 + rnd() * 0.34, rnd() * 6.28],
      i * 4,
    );
    tone[i] = rnd() * 0.6 + (c * 0.5 + 0.5) * 0.4;
  }
  blades.setAttribute("at", new THREE.InstancedBufferAttribute(at, 4));
  blades.setAttribute("tone", new THREE.InstancedBufferAttribute(tone, 1));
  blades.instanceCount = n;
  const grass = new THREE.Mesh(
    blades,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { t: time, away, bare },
      vertexShader: `attribute vec4 at; attribute float tone; uniform float t, away; uniform vec2 bare; varying float h, k, far, sh;
    void main(){ h = position.y; k = tone; float gust = sin(t*.9 - at.x*.28 + at.y*.2); float w = gust*.15 + sin(t*2.1 + at.w)*.05 + sin(at.w)*.12; vec3 p = vec3(at.x + position.x*.034*(1. + max(0., -at.y)*.03) + w*h*h, ${GROUND.toFixed(2)} + h*at.z*step(bare.y, abs(at.y - bare.x)), at.y);
      sh = smoothstep(-.25, .35, sin(at.x*.33 - t*.10 + sin(at.y*.3))) ; vec4 v = modelViewMatrix*vec4(p, 1.); far = -v.z - away; k += gust*.12*h; gl_Position = projectionMatrix*v; }`,
      fragmentShader: `varying float h, k, far, sh;
    void main(){ vec3 lo = vec3(.10,.17,.075), mid = mix(vec3(.22,.33,.11), vec3(.33,.40,.13), k), hi = mix(vec3(.42,.49,.17), vec3(.74,.64,.27), k*k); vec3 c = h < .5 ? mix(lo, mid, h*2.) : mix(mid, hi, h*2. - 1.); c *= mix(vec3(.66,.72,.84), vec3(1.06,1.02,.95), sh); c = mix(c, vec3(.64,.72,.60), smoothstep(26., 80., far)*.85); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  grass.frustumCulled = false;
  scene.add(grass);
  const petal = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.055, 0),
      new THREE.MeshBasicMaterial(),
      180,
    ),
    o = new THREE.Object3D();
  for (let i = 0; i < 180; i++) {
    const g = Math.floor(i / 20),
      a = [
        [-7.4, 3],
        [-5.2, 4],
        [1.2, 3.4],
        [8.6, 3.1],
        [-6, -3],
        [-9, -4.6],
        [11.4, -2],
        [4.6, 4.4],
        [-0.9, -3.4],
      ][g % 9];
    o.position.set(a[0] + (rnd() - 0.5) * 2.2, GROUND + 0.42 + rnd() * 0.3, a[1] + (rnd() - 0.5) * 1.2);
    o.scale.setScalar(0.7 + rnd() * 0.8);
    o.updateMatrix();
    petal.setMatrixAt(i, o.matrix);
    petal.setColorAt(i, new THREE.Color(g % 3 === 0 ? "#F3EBD6" : g % 3 === 1 ? "#E3B25A" : "#D98E8A"));
  }
  scene.add(petal);
  // A clump of the same grass with a few flowers, to stand in front of the foot of a post
  const clump = () => {
    const g = new THREE.Group(),
      leaves = blades.clone(),
      count = 130,
      spots = new Float32Array(count * 4),
      tones = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (rnd() + rnd() - 1) * 0.75;
      spots.set([x, 0.12 + rnd() * 0.4, (0.62 - Math.abs(x) * 0.4) * (0.65 + rnd() * 0.45), rnd() * 6.28], i * 4);
      tones[i] = rnd();
    }
    leaves.setAttribute("at", new THREE.InstancedBufferAttribute(spots, 4));
    leaves.setAttribute("tone", new THREE.InstancedBufferAttribute(tones, 1));
    leaves.instanceCount = count;
    const look = grass.material.clone();
    look.uniforms = { t: time, away, bare: { value: new THREE.Vector2(0, -1) } };
    const tuft = new THREE.Mesh(leaves, look);
    tuft.frustumCulled = false;
    g.add(tuft);
    const heads = new THREE.InstancedMesh(petal.geometry, petal.material, 16);
    for (let i = 0; i < 16; i++) {
      const x = (i / 15 - 0.5) * 1.1 + (rnd() - 0.5) * 0.12;
      o.position.set(x, GROUND + 0.2 + rnd() * 0.34 * (1 - Math.abs(x)), 0.54 + rnd() * 0.06);
      o.scale.setScalar(0.6 + rnd() * 0.5);
      o.updateMatrix();
      heads.setMatrixAt(i, o.matrix);
      heads.setColorAt(i, new THREE.Color(i % 3 ? "#D98E8A" : "#F3EBD6"));
    }
    heads.frustumCulled = false;
    g.add(heads);
    return g;
  };

  // The norry, parked
  const bamboo = wash("#F0D395", "#D9B470", { scale: 1.8, grain: [2, 2, 0.4] }),
    cut = wash("#EAD7A6", "#D9C08A", { scale: 4 }),
    cart = new THREE.Group();
  scene.add(cart);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.212,
      r = 0.098 + rnd() * 0.012,
      z = 0.1 + rnd() * 0.16,
      p = add(new THREE.CylinderGeometry(r, r, 2.9, 12), bamboo, x, -0.11 + rnd() * 0.015, z, cart);
    p.rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(r * 0.98, 14), cut, x, -0.11, z + 1.453, cart);
    add(new THREE.CircleGeometry(r * 0.5, 10), beam, x, -0.11, z + 1.458, cart);
    for (const q of [-0.8, 0.4, 1.15])
      add(new THREE.TorusGeometry(r + 0.003, 0.013, 5, 14), old, x, -0.11, q + rnd() * 0.25, cart);
  }
  for (const z of [-0.95, 0.95]) cube(old, 3.3, 0.14, 0.16, 0, -0.29, z, cart);
  for (const x of [-1.12, 1.12])
    for (const z of [-0.95, 0.95]) {
      const w = new THREE.Group();
      w.position.set(x, -0.55, z);
      cart.add(w);
      add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 26), iron, 0, 0, 0, w).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 14), old, 0, 0, 0, w).rotation.x = Math.PI / 2;
    }
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const [y, r] of [
    [0.6, 0.9],
    [1.3, 0.7],
    [2.05, 0.9],
  ])
    add(new THREE.SphereGeometry(r, 14, 12), ghost, 0, y, 0, cart); // casts the shiba's shadow
  return {
    scene,
    cart,
    back,
    backBoard,
    GROUND,
    clump,
    // raise the shelf the books stand on, lower the bottom one, and shrink what stands there to fit under the filters
    part(up, down, size) {
      shelves[0].position.y = -0.1 - down;
      shelves[1].position.y = 1.98 + up;
      for (const g of stock) {
        const [y, z] = g.userData.base;
        g.scale.setScalar(size);
        g.position.set(4.7 * (1 - size), y * (1 - size) - down, z * (1 - size));
      }
    },
    // move the track toward the viewer, at the size of the norry on it
    lay(z, size) {
      track.position.z = z;
      track.scale.setScalar(size);
      bare.value.set(z, 1.85 * size);
    },
    palmMaps,
    leafMaps,
    visit(id) {
      const o = HOURS[id];
      for (const [k, g] of Object.entries(sets)) g.ground.visible = g.roof.visible = k === id;
      tin.color.set(o.roof[0]);
      tin.userData.second.set(o.roof[1]);
      hills.forEach((h, i) => {
        h.scale.y = i < 2 ? o.hills : 1;
      });
    },
    light(l) {
      // l is a blend between two hours; the new sky fades in over the old one
      const at = (o) =>
          (skies[o.key] ??= canvasTexture(2048, 1024, (g, w, h) => {
            seed = 9;
            paintSky(g, w, h, o);
          })),
        put = (m, t) => {
          if (m.map !== t) {
            m.map = t;
            m.needsUpdate = true;
          }
        };
      put(sky.material, at(l.k < 1 ? l.from : l.to));
      veilSky.visible = l.k < 1;
      if (l.k < 1) {
        put(veilSky.material, at(l.to));
        veilSky.material.opacity = l.k;
      }
      sun.position.copy(l.dir).multiplyScalar(30);
      sun.color.copy(l.sun);
      sun.intensity = l.power;
      fill.intensity = l.hemi;
      scene.fog.color.copy(l.fog);
      lamp.intensity = l.glow * 6;
      bulb.material.color.set("#FFE9B0").multiplyScalar(1 + Math.min(1.6, l.glow * 0.2));
      dark.visible = l.dark > 0.5;
      hills.forEach((h) => h.material.color.copy(h.userData.color).lerp(l.fog, 0.32));
    },
    layout(mid, moonAt, d) {
      // the moon hangs clear of the words in the header
      const far = (d + 79) / d;
      moon.position.set(mid + moonAt * far, 2.75 + 3.19 * far, 0);
      away.value = d - 22.6;
      scene.fog.near = d + 7.4;
      scene.fog.far = d + 72;
    },
    update(t) {
      if (dark.visible) {
        homes.forEach(([x, y, z, p], i) => {
          fly.position.set(x + Math.sin(t * 0.5 + p) * 0.7, y + Math.sin(t * 0.8 + p * 3) * 0.35, z);
          fly.scale.setScalar(Math.max(0.05, Math.sin(t * 1.3 + p * 5)) * 1.25);
          fly.updateMatrix();
          flies.setMatrixAt(i, fly.matrix);
        });
        flies.instanceMatrix.needsUpdate = true;
      }
      for (const [m, k, p] of sway)
        m.rotation.z = Math.sin(t * 0.8 + p) * 0.012 * k + Math.sin(t * 1.9 + p) * 0.004 * k;
    },
  };
}
