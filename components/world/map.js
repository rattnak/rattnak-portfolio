// The map: the whole portfolio from above, with sections as stations and categories as lines.
import * as THREE from "three";
import { wash, time, canvasTexture, sunDirection } from "./paint.js";
import { HOURS, rnd, pick, cloudAt } from "./scenery.js";

// Stations and tracks for a wide screen and for a tall one. Lines run side by side where they share stations.
const G = 0.46;
// The brown track runs down from Projects and parts at the bottom row with a small curve each way: left to
// Work experience, right to the house. A third number is how widely the track bends at that point.
const back = (points) => [...points].reverse(),
  TO_HOUSE = [
    [4.5, 8.5, 2.3],
    [7, 9.5, 3],
  ],
  TO_WORK = [
    [4.5, 8.7, 2.3],
  ],
  WORK_TO_HOUSE = [
    // up to where the tracks part, then down the other one
    [4.5, 8.7, 2.3],
    [4.49, 6.2, 0.1],
    [4.5, 8.5, 2.3],
    [7, 9.5, 3],
  ],
  // the same three, turned for the tall map
  TALL_TO_HOUSE = [
    [1.5, -6.7, 2.3],
    [2, -10, 5],
  ],
  TALL_TO_WORK = [
    [1.3, -6.7, 2.3],
  ],
  TALL_WORK_TO_HOUSE = [
    [1.3, -6.7, 2.3],
    [-1.2, -6.69, 0.1],
    [1.5, -6.7, 2.3],
    [2, -10, 5],
  ];
// The tall map is the wide one seen from its west side: north is on the left, so the open source booth is
// at the top left and the house at the top right.
export const PLANS = {
  wide: {
    size: [27.5, 14.6],
    look: [0.4, 0.3],
    at: {
      programs: [-9.6, -1.4],
      competitions: [-2.6, -1.4],
      projects: [4.4, -1.4],
      opensource: [10.5, -3.6],
      home: [9.1, 9.4],
      education: [-9.6, 8.7],
      internships: [-2.6, 8.7],
    },
    // around the split: the book sign, the boards that filter, and the mailbox by the house
    post: [1.15, 8.1],
    boards: [2.3, 6.2],
    mail: [5.75, 7.3],
    start: [[0.9, -1.4], { projects: [], competitions: [] }],
    roads: {
      "programs-competitions": [],
      "competitions-projects": [],
      "projects-opensource": [[7.2, -1.4]],
      "projects-home": TO_HOUSE,
      "projects-internships": TO_WORK,
      "internships-home": WORK_TO_HOUSE,
      "internships-education": [],
    },
    lines: {
      develop: [
        [-9.6, -1.4 - G],
        [7.0, -1.4 - G],
        [10.5, -3.6],
      ],
      design: [
        [-9.6, -1.4],
        [4.4, -1.4],
      ],
      leadership: [
        [-9.6, -1.4 + G],
        [4.4, -1.4 + G],
      ],
      story: [[-9.6, 8.7], ...back(TO_WORK), [4.4, -1.4 + G]],
      house: [[9.1, 9.4], ...back(TO_HOUSE), [4.4, -1.4 + G]],
    },
  },
  tall: {
    size: [13.4, 31],
    look: [0, -3],
    at: {
      programs: [-6.2, 11.3],
      competitions: [-6.2, 3.7],
      projects: [-6.2, -6.7],
      opensource: [-6.2, -17],
      home: [1.3, -17],
      education: [1.3, 11.3],
      internships: [1.3, 3.7],
    },
    post: [3.6, -2.8],
    boards: [4.3, -5.6],
    mail: [0.2, -9.3],
    start: [[-6.2, -1.9], { projects: [], competitions: [] }],
    roads: {
      "programs-competitions": [],
      "competitions-projects": [],
      "projects-opensource": [],
      "projects-home": TALL_TO_HOUSE,
      "projects-internships": TALL_TO_WORK,
      "internships-home": TALL_WORK_TO_HOUSE,
      "internships-education": [],
    },
    lines: {
      develop: [
        [-6.2 - G, 11.3],
        [-6.2 - G, -8.4],
        [-6.2, -11],
        [-6.2, -17],
      ],
      design: [
        [-6.2, 11.3],
        [-6.2, -6.7],
      ],
      leadership: [
        [-6.2 + G, 11.3],
        [-6.2 + G, -6.7],
      ],
      story: [[1.3, 11.3], ...back(TALL_TO_WORK), [-6.2 + G, -6.7]],
      house: [[1.3, -17], ...back(TALL_TO_HOUSE), [-6.2 + G, -6.7]],
    },
  },
};
// On the tall map each booth stands to the right of its stop. The left tracks are three wide and lean in
// toward the booths near the bottom, so theirs stand further off.
export const aside = (x) => (x < 0 ? 3.45 : 2.75);
// How far behind its stop a booth stands. The house has a stair in front, so it stands further back.
export const setBack = (id, tall) => (tall ? 0.35 : id === "home" ? 2.3 : 2.05);
// the tracks, and the filter signs painted to match them
export const LINE_COLORS = { develop: "#3F6F86", design: "#C9973F", leadership: "#A9503F", story: "#6E5A48" };
const trackColor = (k) => LINE_COLORS[k] ?? LINE_COLORS.story; // the branches of the brown track share its color

function smooth(points, r = 1.3) {
  // round the corners
  const P = points.map((p) => new THREE.Vector2(...p)),
    out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i].clone().sub(P[i - 1]),
      b = P[i + 1].clone().sub(P[i]),
      q = Math.min(points[i][2] ?? r, a.length() / 2, b.length() / 2),
      s = P[i].clone().sub(a.setLength(q)),
      e = P[i].clone().add(b.setLength(q));
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      out.push(
        new THREE.Vector2(
          (1 - t) ** 2 * s.x + 2 * t * (1 - t) * P[i].x + t * t * e.x,
          (1 - t) ** 2 * s.y + 2 * t * (1 - t) * P[i].y + t * t * e.y,
        ),
      );
    }
  }
  out.push(P.at(-1));
  return out;
}
function ribbon(points, width, y) {
  const p = [],
    ix = [];
  points.forEach((q, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      d = b.clone().sub(a).normalize();
    p.push(
      q.x - (d.y * width) / 2,
      y,
      q.y + (d.x * width) / 2,
      q.x + (d.y * width) / 2,
      y,
      q.y - (d.x * width) / 2,
    );
    if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
// The way from one station to another with the fewest stops between.
export function route(plan, from, to) {
  const next = {};
  for (const [k, via] of Object.entries(plan.roads)) {
    const [a, b] = k.split("-");
    (next[a] ??= []).push([b, via]);
    (next[b] ??= []).push([a, back(via)]);
  }
  const walk = (start) => {
    const seen = new Set([start]),
      queue = [[start, []]];
    for (const [at, path] of queue) {
      if (at === to) return path;
      for (const [n, via] of next[at] ?? [])
        if (!seen.has(n)) {
          seen.add(n);
          queue.push([n, [...path, ...via, plan.at[n]]]);
        }
    }
  };
  if (from) return smooth([plan.at[from], ...walk(from)], 1.1);
  const ways = Object.entries(plan.start[1]).map(([id, via]) =>
      smooth([plan.start[0], ...via, plan.at[id], ...walk(id)], 1.1),
    ),
    long = (w) => w.reduce((n, p, i) => n + (i ? p.distanceTo(w[i - 1]) : 0), 0);
  return ways.sort((a, b) => long(a) - long(b))[0];
}

const FIELDS = ["#9DB25F", "#8AA654", "#B6BD68", "#7D9C50", "#C9BE72", "#A9B862", "#94AD66"];
function paintLand(plan, w, h, W, H) {
  // the patchwork of rice fields, with a river through it
  return canvasTexture(w, h, (g) => {
    const X = (x) => (x / W + 0.5) * w,
      Y = (z) => (z / H + 0.5) * h,
      u = w / W;
    g.fillStyle = "#8FA657";
    g.fillRect(0, 0, w, h);
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      poly = (q) => {
        g.beginPath();
        q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
        g.closePath();
      };
    const split = (q, n) => {
      const wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]),
        high = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
      if (n > 0 && Math.max(wide, high) > u * 2.6) {
        const s = 0.36 + rnd() * 0.28,
          t = s + rnd() * 0.14 - 0.07;
        if (wide > high * 0.9) {
          const a = lerp(q[0], q[1], s),
            b = lerp(q[3], q[2], t);
          split([q[0], a, b, q[3]], n - 1);
          split([a, q[1], q[2], b], n - 1);
        } else {
          const a = lerp(q[0], q[3], s),
            b = lerp(q[1], q[2], t);
          split([q[0], q[1], b, a], n - 1);
          split([a, b, q[2], q[3]], n - 1);
        }
        return;
      }
      const wet = rnd() < 0.13;
      g.fillStyle = wet ? "#A9CBC6" : pick(FIELDS);
      poly(q);
      g.fill();
      g.save();
      g.clip();
      const rows = Math.max(4, Math.round(high / (u * 0.26)));
      g.lineWidth = u * 0.07;
      for (let i = 0; i <= rows; i++) {
        const a = lerp(q[0], q[3], i / rows),
          b = lerp(q[1], q[2], i / rows);
        g.globalAlpha = wet ? 0.35 : 0.22 + rnd() * 0.18;
        g.strokeStyle = wet ? "#E6EFE0" : i % 2 ? "#5F7F42" : "#CFCB7E";
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.stroke();
      }
      g.restore();
      g.globalAlpha = 1;
      g.strokeStyle = "#6E7F43";
      g.lineWidth = u * 0.16;
      poly(q);
      g.stroke();
      g.strokeStyle = "#BFC27A";
      g.lineWidth = u * 0.05;
      g.stroke();
    };
    split(
      [
        [-40, -40],
        [w + 40, -10],
        [w + 20, h + 40],
        [-20, h + 20],
      ],
      9,
    );
    const river =
      plan.size[0] > plan.size[1]
        ? [
            [-W / 2 - 2, 3.6],
            [-11.5, 2.2],
            [-6, 1.7],
            [-1, 2.5],
            [3, 1.4],
            [9.8, 2],
            [13.4, 5.4],
            [W / 2 + 2, 7.6],
          ]
        : [
            [-0.4, H / 2 + 2],
            [-0.7, 14],
            [0.1, 8],
            [-0.5, 2],
            [-0.6, -3],
            [-1, -9.5],
            [1.5, -14],
            [7, -14.6],
            [W / 2 + 2, -17],
          ];
    const pts = new THREE.CatmullRomCurve3(river.map(([x, z]) => new THREE.Vector3(X(x), Y(z), 0))).getPoints(
        80,
      ),
      stroke = (c, lw, dy = 0, a = 1) => {
        g.globalAlpha = a;
        g.strokeStyle = c;
        g.lineWidth = lw * u;
        g.lineCap = g.lineJoin = "round";
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y + dy * u) : g.moveTo(p.x, p.y + dy * u)));
        g.stroke();
        g.globalAlpha = 1;
      };
    stroke("#C9B97E", 1.75);
    stroke("#7FB0B8", 1.36);
    stroke("#9CC6C6", 1.0, -0.08);
    stroke("#C8DFD6", 0.42, -0.2, 0.75);
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const p = pick(pts);
      g.globalAlpha = 0.6;
      g.strokeStyle = "#F1F5E6";
      g.lineWidth = u * 0.04;
      const y = p.y + (rnd() - 0.5) * u * 0.9;
      g.beginPath();
      g.moveTo(p.x, y);
      g.lineTo(p.x + u * (0.3 + rnd() * 0.6), y);
      g.stroke();
    }
    g.globalAlpha = 1;
    const paint = plan.lines;
    for (const line of Object.values(paint)) {
      g.strokeStyle = "#B9A878";
      g.lineWidth = u * 0.95;
      g.lineCap = g.lineJoin = "round";
      g.globalAlpha = 0.8;
      g.beginPath();
      smooth(line).forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y))));
      g.stroke();
    }
    g.globalAlpha = 1;
    plan.riverPoints = pts.map((p) => [(p.x / w - 0.5) * W, (p.y / h - 0.5) * H]);
  });
}

export function buildMap({ palmMaps, leafMaps, small }, plan) {
  const scene = new THREE.Scene(),
    tall = plan.size[1] > plan.size[0],
    W = tall ? 44 : 64,
    H = tall ? 60 : 48;
  const sun = new THREE.DirectionalLight("#FFE3B0", 3);
  sun.position.copy(sunDirection).multiplyScalar(40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 90 });
  const fill = new THREE.HemisphereLight("#CBDBE6", "#C2AE80", 2),
    lamps = [];
  scene.add(sun, fill);
  const add = (geo, m, x = 0, y = 0, z = 0, p = scene) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      p.add(o);
      return o;
    },
    box = (m, w, h, d, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p),
    sway = [];
  const land = wash("#FFFFFF", "#DDE6C4", { scale: 0.3, clouds: true, amount: 0.5 });
  land.map = paintLand(
    plan,
    small ? 1536 : 2560,
    small ? Math.round((1536 * H) / W) : Math.round((2560 * H) / W),
    W,
    H,
  );
  // The fields go on, mirrored, past every side of the painting, so no window is wide enough to see an edge.
  land.map.wrapS = land.map.wrapT = THREE.MirroredRepeatWrapping;
  land.map.repeat.set(3, 3);
  land.map.offset.set(-1, -1);
  const ground = add(new THREE.PlaneGeometry(W * 3, H * 3), land);
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;

  // Lines: a cream edge with the color on top, laid over dark sleepers
  const lines = {},
    curves = Object.fromEntries(Object.entries(plan.lines).map(([k, v]) => [k, smooth(v)]));
  let i = 0;
  for (const [k, pts] of Object.entries(curves)) {
    const edge = add(
        ribbon(pts, 0.5, 0.03 + i * 0.002),
        new THREE.MeshBasicMaterial({ color: "#F6EDD4", side: THREE.DoubleSide }),
      ),
      m = new THREE.MeshBasicMaterial({ color: trackColor(k), side: THREE.DoubleSide }),
      band = add(ribbon(pts, 0.34, 0.08 + i * 0.004), m);
    edge.castShadow = band.castShadow = false;
    lines[k] = { m, edge: edge.material, base: new THREE.Color(trackColor(k)) };
    i++;
  }
  // Little stations, each with its own roof
  const wood = wash("#B08C69", "#8A694C", { scale: 1.4 }),
    dark = wash("#8A6950", "#6B5140", { scale: 1.4 }),
    spines = ["#B25B4A", "#D3A65E", "#5C7A90", "#6F8F80", "#8B7190", "#F1E6CC", "#C28A66"].map((c) =>
      wash(c, c),
    ),
    cream = new THREE.MeshBasicMaterial({ color: "#FFF8E6" }),
    rim = new THREE.MeshBasicMaterial({ color: "#3E3832" }),
    glow = new THREE.MeshBasicMaterial({ color: "#FFE3A0" }),
    huts = {};
  // Home: a small wooden house on stilts, with a stair, a porch and a warm window
  function house(hut) {
    const wall = wash("#C9A077", "#A47C58", { scale: 1.6, grain: [3, 0.6, 3] }),
      tile = wash("#C06A4C", "#96493A", { scale: 1.6 }),
      pot = wash("#C27A52", "#9E5A3C"),
      leaf = wash("#6F9150", "#50743F");
    for (const px of [-1.25, 0, 1.25]) for (const q of [-0.6, 0.6]) box(dark, 0.15, 0.8, 0.15, px, 0.4, q, hut);
    box(wood, 3.1, 0.16, 1.9, 0, 0.84, 0.08, hut);
    box(wall, 2.5, 1.35, 1.25, 0, 1.58, -0.2, hut);
    box(dark, 0.52, 0.95, 0.06, -0.55, 1.4, 0.45, hut);
    box(dark, 0.74, 0.62, 0.05, 0.55, 1.62, 0.44, hut);
    box(glow, 0.6, 0.48, 0.05, 0.55, 1.62, 0.47, hut);
    box(dark, 0.05, 0.5, 0.06, 0.55, 1.62, 0.5, hut);
    const gable = new THREE.Shape([
      new THREE.Vector2(-1.75, 0),
      new THREE.Vector2(1.75, 0),
      new THREE.Vector2(0, 1.25),
    ]);
    add(new THREE.ExtrudeGeometry(gable, { depth: 1.35, bevelEnabled: false }), wall, 0, 2.2, -0.9, hut).scale.set(
      0.8,
      0.8,
      1,
    );
    for (const k of [-1, 1]) box(tile, 2.35, 0.12, 2.2, k * 0.83, 2.78, -0.15, hut).rotation.z = -k * 0.62;
    for (let i = 0; i < 4; i++) box(wood, 0.6, 0.07, 0.24, -0.55, 0.7 - i * 0.2, 1.1 + i * 0.13, hut);
    for (const px of [-1.35, 1.3]) {
      add(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 10), pot, px, 1.04, 0.8, hut);
      add(new THREE.IcosahedronGeometry(0.24, 1), leaf, px, 1.32, 0.8, hut);
    }
    const lamp = new THREE.PointLight("#FFB45E", 0, 6.5, 1.5);
    lamp.position.set(0.55, 1.7, 1.2);
    hut.add(lamp);
    lamps.push(lamp);
  }
  for (const [id, [x, z]] of Object.entries(plan.at)) {
    const hut = new THREE.Group();
    hut.position.set(x + (tall ? aside(x) : 0), 0, z - setBack(id, tall));
    if (tall) hut.scale.setScalar(0.92);
    scene.add(hut);
    huts[id] = { group: hut, base: hut.scale.x, on: 0 };
    if (id === "home") {
      house(hut);
      for (const [r, m, y] of [
        [0.5, rim, 0.11],
        [0.37, cream, 0.125],
      ]) {
        const o = add(new THREE.CircleGeometry(r, 30), m, x, y, z);
        o.rotation.x = -Math.PI / 2;
        o.castShadow = false;
      }
      continue;
    }
    const roof = wash(...HOURS[id].roof, { scale: 1 });
    box(wood, 3.3, 0.3, 1.7, 0, 0.15, 0, hut);
    box(dark, 3, 2, 0.12, 0, 1.3, -0.62, hut);
    for (const k of [-1.45, 1.45])
      for (const q of [-0.6, 0.65]) box(dark, 0.13, 2.2, 0.13, k, 1.35, q > 0 ? 0.42 : q, hut);
    for (const y of [0.42, 1.24]) box(wood, 2.6, 0.07, 0.45, 0, y, -0.36, hut);
    const lamp = new THREE.PointLight("#FFB45E", 0, 6.5, 1.5);
    lamp.position.set(0, 1.75, 0.75);
    hut.add(lamp);
    lamps.push(lamp);
    for (let r = 0; r < 2; r++)
      for (let n = 0; n < 9; n++) {
        const h = 0.5 + rnd() * 0.16;
        box(pick(spines), 0.2, h, 0.3, -1.04 + n * 0.26, (r ? 1.28 : 0.45) + h / 2, -0.34, hut);
      }
    const top = new THREE.Group();
    top.position.set(0, 2.5, -0.25);
    top.rotation.x = 0.16;
    hut.add(top);
    box(roof, 3.9, 0.1, 1.7, 0, 0, 0, top);
    for (let n = 0; n <= 15; n++) {
      const c = add(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), roof, -1.88 + n * 0.25, 0.06, 0, top);
      c.rotation.x = Math.PI / 2;
    }
    const lone = tall
        ? ["opensource", "education", "internships"].includes(id)
        : id === "opensource" || id === "education" || id === "internships",
      sx = lone ? 1 : tall ? 2.05 : 1,
      sz = lone ? 1 : tall ? 1 : 2.05;
    const disc = (r, m, y) => {
      const s = new THREE.Shape(),
        a = sx > 1 ? r + 0.32 : r,
        b = sz > 1 ? r + 0.46 : r;
      if (a === b) s.absarc(0, 0, r, 0, Math.PI * 2);
      else if (a > b) {
        s.absarc(a - b, 0, b, -1.5708, 1.5708);
        s.absarc(b - a, 0, b, 1.5708, 4.7124);
      } else {
        s.absarc(0, b - a, a, 0, 3.1416);
        s.absarc(0, a - b, a, 3.1416, 6.2832);
      }
      const o = add(new THREE.ShapeGeometry(s, 24), m, x, y, z);
      o.rotation.x = -Math.PI / 2;
      o.castShadow = false;
    };
    disc(0.5, rim, 0.11);
    disc(0.37, cream, 0.125);
  }
  // The chosen booth: a thick white edge around its outline, drawn after the land and before the booth
  // itself so only the outside of it shows, and a lit lamp under the roof.
  const chalk = new THREE.MeshBasicMaterial({ color: "#FFFDF4", depthWrite: false });
  for (const [id, h] of Object.entries(huts)) {
    h.edge = [];
    const parts = [];
    h.group.traverse((o) => o.isMesh && parts.push(o));
    for (const o of parts) {
      o.renderOrder = 2;
      const p = o.geometry.type === "BoxGeometry" && o.geometry.parameters;
      if (!p) continue;
      const shell = new THREE.Mesh(new THREE.BoxGeometry(p.width + 0.26, p.height + 0.26, p.depth + 0.26), chalk);
      shell.renderOrder = 1;
      shell.visible = false;
      o.add(shell);
      h.edge.push(shell);
    }
    h.lamp = lamps[Object.keys(huts).indexOf(id)];
    h.bulb = add(
      new THREE.SphereGeometry(0.15, 14, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFE9B0").multiplyScalar(1.6) }),
      id === "home" ? -0.55 : 0,
      id === "home" ? 2.05 : 2.05,
      id === "home" ? 0.62 : 0.6,
      h.group,
    );
    h.bulb.renderOrder = 3;
    h.bulb.castShadow = h.bulb.visible = false;
  }
  let night = 0,
    chosen = null;
  const glowing = () =>
    Object.values(huts).forEach((h) => {
      h.lamp.intensity = night * 1.3 + h.on * 16;
    });
  function lift(h) {
    h.group.position.y = h.on * 0.2;
    h.group.scale.setScalar(h.base * (1 + h.on * 0.04));
    h.bulb.visible = h.on > 0.3;
    h.edge.forEach((s) => {
      s.visible = h.on > 0.05;
    });
  }
  const post = new THREE.Group(),
    boards = new THREE.Group(),
    mail = new THREE.Group(),
    seek = new THREE.Group(); // the pole of the search sign; start.js finds its place
  box(dark, 0.13, 1, 0.13, 0, 0.5, 0, seek);
  scene.add(post, boards, mail, seek);
  {
    // The signpost; its words are real text laid over the board
    box(dark, 0.14, 1.9, 0.14, 0, 0.95, 0, post);
    post.position.set(plan.post[0], 0, plan.post[1]);
    post.rotation.z = 0.07; // an old sign that has started to lean
  }
  // The pole for the three boards, and the post of the mailbox
  if (plan.boards) {
    boards.position.set(plan.boards[0], 0, plan.boards[1]);
    box(dark, 0.2, 3.2, 0.2, 0, 1.6, 0, boards);
    box(wood, 0.6, 0.14, 0.5, 0, 0.07, 0, boards);
  }
  // A light bulb on top of that pole, switched on in the evening
  const lantern = new THREE.Group(),
    glass = new THREE.MeshBasicMaterial({ color: "#EFE8D2" }),
    halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: canvasTexture(128, 128, (g) => {
          const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
          r.addColorStop(0, "rgb(255 226 150 / 1)");
          r.addColorStop(0.35, "rgb(255 205 115 / 0.5)");
          r.addColorStop(1, "rgb(255 180 80 / 0)");
          g.fillStyle = r;
          g.fillRect(0, 0, 128, 128);
        }),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
    shine = new THREE.PointLight("#FFC67A", 0, 11, 1.2);
  lantern.position.y = 3.2;
  boards.add(lantern);
  box(dark, 0.17, 0.16, 0.17, 0, 0.06, 0, lantern);
  add(new THREE.SphereGeometry(0.21, 16, 12), glass, 0, 0.31, 0, lantern).castShadow = false;
  halo.position.set(0, 0.31, 0.3);
  halo.scale.setScalar(6.4);
  shine.position.set(0, 0.3, 1.1);
  lantern.add(halo, shine);
  const lantern0 = new THREE.Color("#EFE8D2"),
    lantern1 = new THREE.Color("#FFE3A0").multiplyScalar(2.1);
  {
    const [x, z] = plan.mail;
    mail.position.set(x, 0, z);
    mail.rotation.x = -0.35; // leaning back like the trees, so its front shows from above
    box(dark, 0.16, 1.05, 0.16, 0, 0.52, 0, mail);
    box(wood, 0.5, 0.1, 0.4, 0, 0.05, 0, mail);
  }
  // Trees, kept clear of the stations, the lines and the river
  const cut = (map, x, z, w, h) => {
    const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0),
      m = add(geo, new THREE.MeshBasicMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide }), x, 0, z);
    m.rotation.x = -0.45;
    m.receiveShadow = false;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map,
      alphaTest: 0.4,
    });
    sway.push([m, rnd() * 6]);
  };
  const walls = [
      ...Object.values(curves).flatMap((c) => {
        const o = [];
        for (let i = 1; i < c.length; i++)
          for (let t = 0; t < 1; t += 0.1)
            o.push([c[i - 1].x + (c[i].x - c[i - 1].x) * t, c[i - 1].y + (c[i].y - c[i - 1].y) * t, 1.15]);
        return o;
      }),
      ...plan.riverPoints.map(([x, z]) => [x, z, 1.35]),
      [plan.post[0], plan.post[1] - 0.6, 2.6],
      [plan.post[0], plan.post[1] + 1.6, 2.2],
      ...[plan.boards, plan.mail].filter(Boolean).flatMap(([x, z]) => [
        [x, z - 1.2, 2.4],
        [x, z + 1.4, 2.2],
      ]),
      ...Object.values(plan.at).flatMap(([x, z]) =>
        tall
          ? [
              [x + aside(x), z - 0.4, 2.6],
              [x + aside(x), z + 1.8, 2.3],
            ]
          : [
              [x, z - 2, 2.7],
              [x, z + 0.9, 2.5],
              [x, z + 2, 2.2],
            ],
      ),
    ],
    put = [];
  for (let tries = 0; tries < 900 && put.length < (tall ? 34 : 52); tries++) {
    const x = (rnd() - 0.5) * (plan.size[0] + 5),
      z = (rnd() - 0.5) * (tall ? 40 : 28),
      palm = rnd() < 0.4;
    if (
      walls.some(
        ([a, b, r]) =>
          Math.hypot(x - a, z - b) < r ||
          (r === 1.15 && Math.abs(x - a) < 1.1 && z > b && z - b < (palm ? 4.2 : 1.9)),
      ) ||
      put.some(([a, b]) => Math.hypot(x - a, z - b) < 1.3)
    )
      continue;
    put.push([x, z]);
    if (palm) {
      const h = 2.7 + rnd() * 0.9;
      cut(pick(palmMaps), x, z, h / 2, h);
    } else {
      const s = 1.1 + rnd() * 1;
      cut(pick(leafMaps), x, z - 0.2, s * 1.2, s);
      if (rnd() < 0.5) cut(pick(leafMaps), x + 0.7, z + 0.15, s * 0.8, s * 0.65);
    }
  }
  // Clouds drift past just under us
  const cloudMap = canvasTexture(1024, 512, (g, w, h) => {
      cloudAt(g, w, h, w * 0.5, h * 0.86, w * 0.4, h * 0.62, 70);
    }),
    clouds = [];
  const bank = (x, y, z, w, speed, o = 1) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w / 2),
      new THREE.MeshBasicMaterial({ map: cloudMap, transparent: true, depthWrite: false, opacity: o }),
    );
    m.position.set(x, y, z);
    m.renderOrder = 5;
    scene.add(m);
    clouds.push([m, x, speed]);
  };
  return {
    scene,
    plan,
    lines,
    bank,
    clouds,
    post,
    boards,
    lantern,
    mail,
    seek,
    choose(id, now) {
      chosen = id;
      if (!now) return;
      for (const [k, h] of Object.entries(huts)) {
        h.on = +(k === id);
        lift(h);
      }
      glowing();
    },
    light(l) {
      sun.position.copy(l.dir).multiplyScalar(40);
      sun.color.copy(l.sun);
      sun.intensity = l.power;
      fill.intensity = l.hemi * 0.9;
      clouds.forEach(([m]) =>
        m.material.color.setRGB(1 - 0.62 * l.night, 1 - 0.58 * l.night, 1 - 0.42 * l.night),
      );
      night = l.glow;
      const lit = Math.min(1, l.glow / 10); // with the other lamps, from the evening on
      glass.color.lerpColors(lantern0, lantern1, lit);
      halo.material.opacity = lit;
      halo.visible = lit > 0.01;
      shine.intensity = lit * 30;
      chalk.color.set("#FFFDF4").multiplyScalar(1 + l.night * 0.9); // still white after dark
      glowing();
    },
    highlight(k) {
      for (const [id, l] of Object.entries(lines)) {
        const off = k && k !== id;
        l.m.color.copy(l.base).lerp(new THREE.Color("#C6BD93"), off ? 0.82 : 0);
        l.edge.color.set(off ? "#C9C297" : "#F6EDD4");
      }
    },
    update(t) {
      for (const [k, h] of Object.entries(huts)) {
        const to = +(k === chosen);
        if (h.on === to) continue;
        h.on = Math.abs(to - h.on) < 0.03 ? to : h.on + (to - h.on) * 0.45;
        lift(h);
        glowing();
      }
      for (const [m, p] of sway) m.rotation.z = Math.sin(t * 0.8 + p) * 0.02;
      for (const [m, x, s] of clouds) m.position.x = x + Math.sin(t * s + x) * 0.7;
    },
  };
}
