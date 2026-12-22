// The map: the whole portfolio from above, with sections as stations and categories as lines.
import * as THREE from "three";
import { wash, time, canvasTexture, sunDirection } from "./paint.js";
import { HOURS, rnd, pick, cloudAt } from "./scenery.js";

// Stations and tracks for a wide screen and for a tall one. Lines run side by side where they share stations.
const G = 0.46;
export const PLANS = {
  wide: {
    size: [27.5, 14.6],
    look: [0.4, 1.1],
    at: {
      programs: [-9.6, -1.4],
      competitions: [-2.6, -1.4],
      projects: [4.4, -1.4],
      opensource: [10.5, -3.6],
      education: [-6.6, 6.6],
      internships: [0.6, 6.6],
    },
    start: [[0.9, -1.4], { projects: [], competitions: [] }],
    roads: {
      "programs-competitions": [],
      "competitions-projects": [],
      "projects-opensource": [[7.2, -1.4]],
      "education-internships": [],
      "internships-projects": [[3.2, 6.6]],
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
      story: [
        [-6.6, 6.6],
        [2.6, 6.6],
        [4.4, 4.6],
        [4.4, -1.4 + G],
      ],
    },
  },
  tall: {
    size: [13.4, 26.5],
    look: [0, 0.9],
    at: {
      programs: [-5.5, -9.4],
      competitions: [-5.5, -3],
      projects: [-5.5, 3.4],
      opensource: [1.3, -2.2],
      education: [1.3, 11.4],
      internships: [-5.5, 11.4],
    },
    start: [
      [1.3, 5],
      {
        projects: [
          [1.3, 7.2],
          [-5.5 + G, 7.2],
        ],
        opensource: [],
      },
    ],
    roads: {
      "programs-competitions": [],
      "competitions-projects": [],
      "projects-opensource": [
        [-5.5 + G, 7.2],
        [1.3, 7.2],
      ],
      "education-internships": [],
      "internships-projects": [],
    },
    lines: {
      develop: [
        [-5.5 + G, -9.4],
        [-5.5 + G, 7.2],
        [1.3, 7.2],
        [1.3, -2.2],
      ],
      design: [
        [-5.5, -9.4],
        [-5.5, 3.4],
      ],
      leadership: [
        [-5.5 - G, -9.4],
        [-5.5 - G, 3.4],
      ],
      story: [
        [1.3, 11.4],
        [-5.5, 11.4],
        [-5.5, 3.4],
      ],
    },
  },
};
export const LINE_COLORS = { develop: "#2F6F86", design: "#D9982F", leadership: "#B5483F", story: "#6E5A48" };

function smooth(points, r = 1.3) {
  // round the corners
  const P = points.map((p) => new THREE.Vector2(...p)),
    out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i].clone().sub(P[i - 1]),
      b = P[i + 1].clone().sub(P[i]),
      q = Math.min(r, a.length() / 2, b.length() / 2),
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
// The way from one station to another. The tracks form a tree, so there is only ever one.
export function route(plan, from, to) {
  const next = {};
  for (const [k, via] of Object.entries(plan.roads)) {
    const [a, b] = k.split("-");
    (next[a] ??= []).push([b, via]);
    (next[b] ??= []).push([a, [...via].reverse()]);
  }
  const walk = (at, prev) => {
    if (at === to) return [];
    for (const [n, via] of next[at] ?? [])
      if (n !== prev) {
        const rest = walk(n, at);
        if (rest) return [...via, plan.at[n], ...rest];
      }
    return null;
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
            [8, 2.3],
            [11, 5.4],
            [W / 2 + 2, 7.4],
          ]
        : [
            [-W / 2 - 2, -14.5],
            [-2, -13.4],
            [0.3, -9],
            [-0.2, -4],
            [-0.1, 1],
            [2.2, 4.6],
            [8, 5.4],
            [W / 2 + 2, 4],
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
  const ground = add(new THREE.PlaneGeometry(W, H), land);
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;

  // Lines: a cream edge with the color on top, laid over dark sleepers
  const lines = {},
    curves = Object.fromEntries(Object.entries(plan.lines).map(([k, v]) => [k, smooth(v)]));
  let i = 0;
  for (const [k, pts] of Object.entries(curves)) {
    const edge = add(
        ribbon(pts, 0.5, 0.05 + i * 0.004),
        new THREE.MeshBasicMaterial({ color: "#F6EDD4", side: THREE.DoubleSide }),
      ),
      m = new THREE.MeshBasicMaterial({ color: LINE_COLORS[k], side: THREE.DoubleSide }),
      band = add(ribbon(pts, 0.34, 0.08 + i * 0.004), m);
    edge.castShadow = band.castShadow = false;
    lines[k] = { m, edge: edge.material, base: new THREE.Color(LINE_COLORS[k]) };
    i++;
  }
  // Little stations, each with its own roof
  const wood = wash("#B08C69", "#8A694C", { scale: 1.4 }),
    dark = wash("#8A6950", "#6B5140", { scale: 1.4 }),
    spines = ["#B25B4A", "#D3A65E", "#5C7A90", "#6F8F80", "#8B7190", "#F1E6CC", "#C28A66"].map((c) =>
      wash(c, c),
    ),
    cream = new THREE.MeshBasicMaterial({ color: "#FFF8E6" }),
    rim = new THREE.MeshBasicMaterial({ color: "#3E3832" });
  for (const [id, [x, z]] of Object.entries(plan.at)) {
    const hut = new THREE.Group();
    hut.position.set(x + (tall ? 2.75 : 0), 0, z - (tall ? 0.35 : 2.05));
    if (tall) hut.scale.setScalar(0.92);
    scene.add(hut);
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
      ...Object.values(plan.at).flatMap(([x, z]) =>
        tall
          ? [
              [x + 2.7, z - 0.4, 2.6],
              [x + 2.7, z + 1.8, 2.3],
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
      z = (rnd() - 0.5) * (tall ? 32 : 25),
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
    light(l) {
      sun.position.copy(l.dir).multiplyScalar(40);
      sun.color.copy(l.sun);
      sun.intensity = l.power;
      fill.intensity = l.hemi * 0.9;
      clouds.forEach(([m]) =>
        m.material.color.setRGB(1 - 0.62 * l.night, 1 - 0.58 * l.night, 1 - 0.42 * l.night),
      );
      lamps.forEach((p) => {
        p.intensity = l.glow * 1.3;
      });
    },
    highlight(k) {
      for (const [id, l] of Object.entries(lines)) {
        const off = k && k !== id;
        l.m.color.copy(l.base).lerp(new THREE.Color("#C6BD93"), off ? 0.82 : 0);
        l.edge.color.set(off ? "#C9C297" : "#F6EDD4");
      }
    },
    update(t) {
      for (const [m, p] of sway) m.rotation.z = Math.sin(t * 0.8 + p) * 0.02;
      for (const [m, x, s] of clouds) m.position.x = x + Math.sin(t * s + x) * 0.7;
    },
  };
}
