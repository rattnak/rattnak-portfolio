// The shiba, drawn: smooth shapes, two tones, an ink line, and eyes that follow you.
import * as THREE from "three";
import { drawn, ink, canvasTexture } from "./paint.js";
const lerp = (a, b, t) => a + (b - a) * t,
  soft = (t) => t * t * (3 - 2 * t),
  clamp = (v) => Math.max(-1, Math.min(1, v || 0)), // never "not a number": the head would vanish for good
  ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const CREAM = "const vec3 cream = vec3(.925,.795,.60), pink = vec3(.78,.47,.38);";
const REGION = {
  head: `vec3 q = op + vec3(0., 1.5, 0.); float x = abs(q.x); ${"vec3 cream = vec3(.925,.795,.60), pink = vec3(.72,.40,.31);"}
    float line = 1.90 - .17*exp(-pow(x/.17, 2.)) + .025*sin(x*22.); c = mix(c, cream, edge(q.y - line, .012)*step(-.12, q.z)); c = mix(c, cream, edge(length(vec2((x - .3)*.8 + (q.y - 2.37)*.25, q.y - 2.37)) - .066, .008)*step(.3, q.z));
    vec2 a = vec2(.53,2.56), b = vec2(.68,2.86); float k = clamp(dot(vec2(x, q.y) - a, b - a)/dot(b - a, b - a), 0., 1.); c = mix(c, pink, edge(length(vec2(x, q.y) - mix(a, b, k)) - mix(.135, .02, k), .01)*step(.45, n.z)*step(2.5, q.y));
    c = mix(c, vec3(.86,.44,.30), .28*smoothstep(.13, .05, length(vec2((x - .60)*.8, q.y - 1.83)))*step(.2, q.z)); ao = smoothstep(1.32, 1.56, q.y);`,
  body: `float x = abs(op.x); vec3 cream = vec3(.925,.795,.60); c = mix(c, cream, edge(x - (.27 + .16*op.y + .02*sin(op.y*20.)), .012)*step(.12, op.z)); c = mix(c, cream, edge(op.y - .26, .012)*step(.62, op.z)); ao = smoothstep(1.55, 1.2, op.y);`,
  arm: `c = mix(c, vec3(.925,.795,.60), edge(op.y + .60 + .02*sin(op.x*30.), .012));`,
  tail: `c = mix(c, vec3(.925,.795,.60), edge(length(op.xy - vec2(0., .98)) - .60, .02));`,
};
export function createShiba(model) {
  const dog = new THREE.Group(),
    bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
  const add = (p, geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  };
  const FUR = "#D0824A",
    line = ink(0.022, "#6A4029"),
    thin = ink(0.012, "#4A342A");
  function part(name, parent) {
    const d = model[name],
      g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        Float32Array.from(new Int16Array(bytes(d.p)), (v) => v / 8000),
        3,
      ),
    );
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bytes(d.n)), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)), 1));
    add(parent, g, drawn(FUR, { regions: REGION[name] }));
    add(parent, g, line);
  }
  part("body", dog);
  const tail = new THREE.Group();
  tail.position.set(0.58, 0.32, -0.6);
  dog.add(tail);
  part("tail", tail);
  const arms = [-1, 1].map((k) => {
    const a = new THREE.Group();
    a.rotation.order = "ZYX";
    a.position.set(k * 0.34, 1.1, 0.42);
    dog.add(a);
    part("arm", a);
    return a;
  });
  const head = new THREE.Group();
  head.position.y = 1.5;
  dog.add(head);
  part("head", head);

  // Face: small calm eyes, a quiet mouth
  const flat = (c) => new THREE.MeshBasicMaterial({ color: c }),
    dark = flat("#33211A");
  const eyes = [-1, 1].map((k) => {
    const g = new THREE.Group();
    g.position.set(k * 0.345, 0.575, 0.725);
    g.rotation.y = k * 0.2;
    head.add(g);
    const open = new THREE.Group();
    g.add(open);
    const e = add(open, new THREE.SphereGeometry(1, 26, 20), dark);
    e.scale.set(0.098, 0.125, 0.05);
    const brown = add(open, new THREE.SphereGeometry(1, 22, 16), flat("#7B4A2A"), 0, -0.03, 0.012);
    brown.scale.set(0.074, 0.076, 0.046);
    const pupil = add(open, new THREE.SphereGeometry(1, 18, 14), flat("#24140E"), 0, 0.002, 0.02);
    pupil.scale.set(0.048, 0.06, 0.046);
    add(open, new THREE.SphereGeometry(0.024, 10, 8), flat("#FFF8EA"), -0.032, 0.052, 0.056);
    const shut = add(g, new THREE.TorusGeometry(0.085, 0.013, 8, 20, Math.PI), dark, 0, 0, 0.045);
    shut.rotation.z = Math.PI;
    return { g, open, shut, k };
  });
  const nose = add(
    head,
    new THREE.SphereGeometry(1, 22, 16),
    drawn("#3A2A28", { tint: [0.7, 0.65, 0.75] }),
    0,
    0.385,
    0.985,
  );
  nose.scale.set(0.105, 0.075, 0.07);
  const tube = (p, pts, r, m) =>
    add(
      p,
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 22, r, 7),
      m,
    );
  tube(
    head,
    [
      [0, 0.32, 1.058],
      [0, 0.2, 1.066],
    ],
    0.011,
    dark,
  );
  const calmMouth = [-1, 1].map((k) =>
    tube(
      head,
      [
        [0, 0.2, 1.066],
        [k * 0.08, 0.15, 1.02],
        [k * 0.17, 0.148, 0.955],
        [k * 0.235, 0.19, 0.9],
      ],
      0.0115,
      dark,
    ),
  );
  // The smile it gives when someone says hello
  const grin = new THREE.Group();
  head.add(grin);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.17, 0);
    s.quadraticCurveTo(0, -0.05, 0.17, 0);
    s.quadraticCurveTo(0.12, -0.2, 0, -0.2);
    s.quadraticCurveTo(-0.12, -0.2, -0.17, 0);
    add(grin, new THREE.ShapeGeometry(s), flat("#6E2F2A"), 0, 0.2, 1.075).rotation.x = 0.12;
    add(grin, new THREE.CircleGeometry(0.07, 20), flat("#E08A7A"), 0, 0.065, 1.07).scale.y = 0.62;
    for (const k of [-1, 1])
      tube(
        grin,
        [
          [k * 0.16, 0.2, 1.07],
          [k * 0.23, 0.225, 1.02],
          [k * 0.27, 0.27, 0.97],
        ],
        0.012,
        dark,
      );
  }

  // Glasses: soft square, thin black rim heavier at the outer corner, metal bridge
  const black = drawn("#26242A", { tint: [0.8, 0.8, 0.9] }),
    silver = drawn("#A39C99");
  for (const k of [-1, 1]) {
    const ring = (grow) =>
      Array.from({ length: 64 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a),
          out = Math.exp(-(((((a - 0.62 + Math.PI) % (Math.PI * 2)) - Math.PI) / 0.42) ** 2)),
          t = grow * (0.013 + 0.009 * Math.max(0, s) + 0.04 * out);
        return new THREE.Vector2(
          k * Math.sign(c) * Math.abs(c) ** 0.66 * (0.268 - 0.032 * Math.max(0, -s)) + k * c * t,
          Math.sign(s) * Math.abs(s) ** 0.72 * 0.218 + s * t,
        );
      });
    const s = new THREE.Shape(ring(1));
    s.holes.push(new THREE.Path(ring(0)));
    const g = new THREE.Group();
    g.position.set(k * 0.348, 0.585, 0.9);
    g.rotation.y = k * 0.12;
    head.add(g);
    add(g, new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), black);
    add(
      g,
      new THREE.ShapeGeometry(new THREE.Shape(ring(0))),
      new THREE.MeshBasicMaterial({ color: "#FFF9EA", transparent: true, opacity: 0.13, depthWrite: false }),
      0,
      0,
      0.01,
    );
    const glint = add(
      g,
      new THREE.PlaneGeometry(0.03, 0.2),
      new THREE.MeshBasicMaterial({ color: "#FFFDF2", transparent: true, opacity: 0.5, depthWrite: false }),
      -0.15,
      0.05,
      0.02,
    );
    glint.rotation.z = -0.5;
    tube(
      head,
      [
        [k * 0.63, 0.69, 0.875],
        [k * 0.72, 0.69, 0.78],
      ],
      0.015,
      silver,
    );
    tube(
      head,
      [
        [k * 0.71, 0.69, 0.79],
        [k * 0.86, 0.68, 0.5],
        [k * 0.93, 0.65, 0.08],
      ],
      0.018,
      black,
    );
  }
  tube(
    head,
    [
      [-0.09, 0.64, 0.93],
      [-0.045, 0.672, 0.95],
      [0.045, 0.672, 0.95],
      [0.09, 0.64, 0.93],
    ],
    0.013,
    silver,
  );

  // Krama
  const check = (g, w, h, n) => {
    const s = w / n;
    g.fillStyle = "#F3E6CF";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(164,54,46,.62)";
    for (let i = 0; i < n; i += 2) g.fillRect(i * s, 0, s, h);
    for (let y = 0; y < h; y += s * 2) g.fillRect(0, y, w, s);
  };
  const weave = canvasTexture(128, 128, (g, w, h) => check(g, w, h, 4));
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  const cloth = drawn("#fff", { map: weave }),
    ring = (rx, rz, y, dip) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return new THREE.Vector3(
            Math.cos(a) * rx,
            y - Math.sin(a) * dip + Math.sin(a * 3) * 0.012,
            Math.sin(a) * rz + 0.08,
          );
        }),
        true,
      );
  for (const [c, r] of [
    [ring(0.7, 0.68, 1.42, 0.12), 0.155],
    [ring(0.65, 0.64, 1.27, 0.14), 0.115],
  ]) {
    const g = new THREE.TubeGeometry(c, 72, r, 12, true),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 10, uv.getY(i) * 2);
    add(dog, g, cloth);
    add(dog, g, thin);
  }
  const KNOT = new THREE.Vector3(-0.46, 1.2, 0.7),
    k1 = new THREE.SphereGeometry(0.125, 16, 12),
    knot = add(
      dog,
      k1,
      drawn("#fff", { map: canvasTexture(64, 64, (g, w, h) => check(g, w, h, 6)) }),
      KNOT.x,
      KNOT.y,
      KNOT.z,
    );
  add(knot, k1, thin);
  const endMap = canvasTexture(128, 512, (g, w) => {
    check(g, w, 440, 8);
    g.fillStyle = "#9A3B34";
    for (const y of [396, 412, 428]) g.fillRect(0, y, w, 7);
    g.fillStyle = "#F3E6CF";
    for (let x = 2; x < w; x += 11) g.fillRect(x, 440, 5, 50 + ((x * 7) % 14));
  });
  const SEG = 16,
    ends = [
      [0.98, 0.33, 0],
      [0.76, 0.3, 1.4],
    ].map(([len, wide, phase]) => {
      const m = add(
        dog,
        new THREE.PlaneGeometry(1, 1, 3, SEG),
        drawn("#fff", { map: endMap, side: THREE.DoubleSide, alphaTest: 0.5 }),
      );
      m.frustumCulled = false;
      return { m, len, wide, phase };
    });
  function breeze(t) {
    const g = 0.5 + 0.5 * Math.sin(t * 0.9 + 1);
    for (const { m, len, wide, phase } of ends) {
      const p = m.geometry.attributes.position;
      let x = KNOT.x,
        y = KNOT.y,
        z = KNOT.z + 0.06;
      for (let j = 0; j <= SEG; j++) {
        const u = j / SEG,
          a = 1.5 - 0.16 * phase - u * (0.25 + 0.4 * g) + 0.13 * Math.sin(t * 2.2 - u * 3.4 + phase),
          dx = -Math.cos(a),
          dy = -Math.sin(a),
          w = wide * (0.45 + 0.55 * Math.min(1, u * 2.4));
        for (let i = 0; i < 4; i++) {
          const s = (i / 3 - 0.5) * w;
          p.setXYZ(
            j * 4 + i,
            x - dy * s,
            y + dx * s,
            z + u * 0.12 + Math.sin(t * 2 - u * 4 + phase + i * 0.6) * 0.025 * u,
          );
        }
        x += (dx * len) / SEG;
        y += (dy * len) / SEG;
      }
      p.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
  }

  // The book it holds, only while someone reads one. It takes the color of the book from the shelf.
  const book = new THREE.Group(),
    blue = drawn("#5F7F86"),
    covers = {};
  dog.add(book);
  const coverMap = (k, color = "#5F7F86") =>
    canvasTexture(256, 320, (g, w, h) => {
      g.fillStyle = color;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        g.globalAlpha = 0.12;
        g.fillStyle = i % 2 ? "#FFF3DA" : "#20130C";
        g.fillRect(Math.random() * w, Math.random() * h, 60, 5);
      }
      g.globalAlpha = 1;
      g.strokeStyle = "#E0C27E";
      g.lineWidth = 6;
      g.strokeRect(20, 20, w - 40, h - 40);
      if (k > 0) {
        g.fillStyle = "#E0C27E";
        g.beginPath();
        g.arc(128, 150, 40, 0, 7);
        g.fill();
      }
    });
  for (const k of [-1, 1]) {
    const half = new THREE.Group();
    half.rotation.y = k > 0 ? 0.3 : Math.PI - 0.3;
    book.add(half);
    const g = new THREE.BoxGeometry(0.6, 0.78, 0.025).translate(0.3, 0, 0);
    covers[k] = drawn("#fff", { map: coverMap(k) });
    add(
      half,
      g,
      [0, 1, 2, 3, 4, 5].map((i) => (i === (k > 0 ? 4 : 5) ? covers[k] : blue)),
    );
    add(half, g, thin);
    add(
      half,
      new THREE.BoxGeometry(0.56, 0.72, 0.06).translate(0.28, 0, 0),
      drawn("#F1E6CC"),
      0,
      0,
      k > 0 ? -0.045 : 0.045,
    );
  }
  const flip = add(
    book,
    new THREE.PlaneGeometry(0.56, 0.72).translate(0.28, 0, 0),
    drawn("#F1E6CC", { side: THREE.DoubleSide }),
    0,
    0.01,
    -0.08,
  );

  const gaze = new THREE.Vector2(),
    turn = new THREE.Vector2(),
    v = new THREE.Vector3();
  let clock = 0,
    nextBlink = 3,
    blink = 0,
    up = 1,
    hello = 0,
    held = 0;
  return {
    dog,
    head,
    hold(color) {
      blue.uniforms.color.value.set(color);
      for (const k of [-1, 1]) {
        covers[k].uniforms.map.value.dispose();
        covers[k].uniforms.map.value = coverMap(k, color);
      }
    },
    update(dt, { target, still, camera, W, H, reading = false, happy = false }) {
      clock += dt;
      const t = still ? 0 : clock;
      const watching = +(!reading || !!target);
      up = still ? watching : ease(up, watching, 3.2, dt);
      held = still ? +reading : ease(held, +reading, 7, dt);
      // With reduced motion it smiles and keeps its paws in its lap.
      hello = still ? 0 : ease(hello, +(happy && !reading), 9, dt);
      const r = 1 - soft(up);
      const breath = Math.sin(t * 1.5);
      dog.scale.set(1 + breath * 0.006, 1 - breath * 0.007, 1 + breath * 0.008);
      tail.rotation.z = Math.sin(t * 1.7) * 0.035;
      breeze(t);
      arms.forEach((a, i) => {
        const side = i ? 1 : -1,
          up1 = i ? 0 : hello;
        a.rotation.set(
          lerp(lerp(-0.42, -0.35, up1), lerp(-0.78, -0.92, r), held),
          lerp(0, side * 0.13, held),
          lerp(lerp(-side * 0.34, -2.35 + Math.sin(t * 7) * 0.16, up1), 0, held),
        );
        a.position.set(lerp(side * 0.34, -0.5, up1), lerp(1.1, 1.18, up1), lerp(0.42, 0.5, up1));
      });
      book.visible = held > 0.04;
      book.scale.setScalar(lerp(0.55, 1, held));
      book.position.set(0, lerp(0.68, 0.82, r), lerp(1.36, 1.38, r));
      book.rotation.x = lerp(0.05, 0.3, r);
      const page = Math.max(0, (t % 9) - 8.1) / 0.9;
      flip.rotation.y = lerp(0.4, Math.PI - 0.4, soft(page));
      flip.visible = page > 0 && r > 0.9;
      let gx = still ? 0 : reading ? (((t * 0.28) % 1) - 0.5) * 0.4 : Math.sin(t * 0.35) * 0.25,
        gy = reading ? 0.9 : 0.12;
      if (target) {
        head.getWorldPosition(v);
        v.y += 0.55;
        v.project(camera);
        gx = clamp((target.x - ((v.x + 1) / 2) * W) / (W * 0.32));
        gy = clamp((target.y - ((1 - v.y) / 2) * H) / (H * 0.42));
      }
      const q = still ? 99 : 5.5;
      gaze.set(ease(gaze.x, gx, q, dt), ease(gaze.y, gy, q, dt));
      turn.set(ease(turn.x, gx, q * 0.42, dt), ease(turn.y, gy, q * 0.42, dt));
      head.rotation.set(turn.y * 0.26, turn.x * 0.5, -turn.x * 0.06 + Math.sin(t * 0.7) * 0.012);
      if (clock > nextBlink) {
        blink = 1;
        nextBlink = clock + 3 + Math.random() * 4;
      }
      blink = Math.max(0, blink - dt * 5.5);
      const lid = Math.max(Math.sin(blink * Math.PI), r * 0.34);
      grin.visible = happy;
      calmMouth.forEach((m) => {
        m.visible = !happy;
      });
      for (const e of eyes) {
        e.open.position.set(gaze.x * 0.052, -gaze.y * 0.04, 0);
        e.open.scale.y = Math.max(0.08, 1 - lid);
        e.open.visible = lid < 0.8 && !happy;
        // closed in a blink they curve down; closed in a smile they curve up
        e.shut.rotation.z = happy ? 0 : Math.PI;
        e.shut.scale.setScalar(happy ? 1.15 : 1);
        e.shut.visible = !e.open.visible;
      }
    },
  };
}
