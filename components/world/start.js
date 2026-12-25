import { STICKERS, stickerKind, stickerWords } from "@/lib/stickers";
import * as THREE from "three";
import { sort, NAMES } from "./sorting.js";
import { Brush, drawn, ink, time, mood, sunDirection, canvasTexture } from "./paint.js";
import { buildScenery, lookAt, HOME } from "./scenery.js";
import { createShiba } from "./shiba.js";
import { buildMap, route, aside, setBack, PLANS, LINE_COLORS } from "./map.js";

export const LINES = { develop: "Development", design: "Design", leadership: "Leadership", story: "Story" };

// Brings the painted map to life inside `root`. Resolves once the first picture is up.
// `signal` stops the drawing, removes the listeners and frees the graphics memory.
export async function start(root, { stations: STATIONS, signal, visit }) {
  const model = await fetch("/world/shiba.json", { signal }).then((r) => r.json());
  const on = (type, fn, capture = false) => window.addEventListener(type, fn, { signal, capture });
  const photo = (path, width) => `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=75`;
  const $ = (id) => root.querySelector(`#world-${id}`),
    el = (tag, props = {}, ...kids) => {
      const n = Object.assign(document.createElement(tag), props);
      n.append(...kids.filter(Boolean));
      return n;
    };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    calm = {
      // the simplified view asks for the same stillness as reduced motion
      get matches() {
        return reduced.matches || document.documentElement.hasAttribute("data-simplified");
      },
    },
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    small = innerWidth < 760;
  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
    when = (b) => (!b.date ? "" : `${b.ongoing ? "Since " : ""}${MONTHS[b.date[1] - 1]} ${b.date[0]}`),
    age = (b) => (!b.date ? 0 : b.date[0] * 1e5 + b.date[1] * 1e3 + (b.date[2] ?? 0) * 10 + (b.date[3] ?? 0));
  const newest = (a, b) => !!b.ongoing - !!a.ongoing || age(b) - age(a) || a.title.localeCompare(b.title),
    az = (a, b) => a.title.localeCompare(b.title);
  const shuffle = (list, seed) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const SEEDS = { projects: 5, competitions: 1, programs: 8, opensource: 3 },
    // Deep or pale enough that the title and the year pass 4.5:1 on every one, at night too.
    PAINTS = [
      "#475E53",
      "#8B4335",
      "#D9AB61",
      "#435B6D",
      "#67526B",
      "#D5A98D",
      "#4E5F3D",
      "#DCC18A",
      "#415E64",
      "#794E3E",
      "#A3B5BB",
      "#705340",
      "#C8B078",
      "#C0B28C",
    ];

  const renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.autoClear = false;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  await Promise.race([
    Promise.all(
      ['600 40px "Klee One"', '400 24px "Klee One"', '40px "Moul"'].map((f) =>
        document.fonts.load(f, f.includes("Moul") ? "បាត់ដំបង" : "A"),
      ),
    ),
    wait(2500),
  ]).catch(() => {});
  if (signal.aborted) return renderer.dispose();
  signal.addEventListener("abort", () => {
    renderer.setAnimationLoop(null);
    renderer.dispose();
    renderer.forceContextLoss();
  });
  const upright = () => innerWidth < innerHeight && innerWidth < 700;
  let tall = upright(), // the map drawn for phones held upright
    map;
  const place = buildScenery({ small: small || tall }),
    drawMap = () => buildMap({ ...place, small }, tall ? PLANS.tall : PLANS.wide),
    brush = new Brush(renderer),
    camera = new THREE.PerspectiveCamera(24, 1, 1, 200),
    front = new THREE.Scene();
  map = drawMap();
  const shiba = createShiba(model);
  const seat = new THREE.Group();
  front.add(seat);
  seat.add(shiba.dog);
  const rack = new THREE.Group();
  front.add(rack);
  shiba.dog.rotation.y = 0.16;
  let snug = false, // an upright phone: the shiba parks in front of the booth
    strip = false, // a phone held upright
    boards = false, // the map has room for the three filter boards beside the road
    slides = false, // a phone: the books slide along the shelf
    raised = 0, // how much higher the books stand on an upright phone, to leave the filters room
    field = null, // an upright phone at a booth: where the norry and the mailbox stand in the field in front
    left = 0,
    right = 0,
    wideNow = 0, // how much of the booth scene fits across, in its own units
    W = 0,
    H = 0,
    last = 0,
    painted = -1e9,
    clock = 0,
    margin = 28;
  const signs = {};
  let plate, board0;
  {
    // Station sign
    const g = new THREE.BoxGeometry(2.7, 0.79, 0.08),
      side = drawn("#8A6B52");
    plate = drawn("#fff", { map: canvasTexture(4, 4, () => {}), tint: [0.8, 0.76, 0.8], dim: 0.3 });
    const m = new THREE.Mesh(g, [side, side, side, side, plate, side]);
    m.position.set(4.7, 4.86, -1.92);
    m.add(new THREE.Mesh(g, ink(0.018)));
    rack.add(m);
    board0 = m;
  }
  const paintSign = (s) =>
    (signs[s.id] ??= canvasTexture(1024, 300, (g, w, h) => {
      g.fillStyle = "#EFE4C9";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        g.globalAlpha = 0.1;
        g.fillStyle = i % 2 ? "#CDBB94" : "#FFF8E4";
        g.fillRect(Math.random() * w, Math.random() * h, 160, 4);
      }
      g.globalAlpha = 1;
      g.strokeStyle = "#5E6F6A";
      g.lineWidth = 10;
      g.strokeRect(20, 20, w - 40, h - 40);
      g.fillStyle = "#3E4C4A";
      g.textAlign = "center";
      g.font = '600 112px "Klee One", cursive';
      g.fillText(s.name, w / 2, 152, w - 110);
      g.fillStyle = "#56655F";
      g.font = '50px "Moul", "Noto Serif Khmer", serif';
      g.fillText(s.khmer, w / 2, 238);
    }));
  const mailbox = new THREE.Group();
  mailbox.position.set(0.45, 1.72, -1.72);
  rack.add(mailbox);
  {
    // The red mailbox on the front post: the way to write to me
    const red = drawn("#A0503F"),
      deep = drawn("#7C3B30"),
      line = ink(0.014);
    const put = (g, m, x, y, z, edged = true) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y, z);
      if (edged) o.add(new THREE.Mesh(g, line));
      mailbox.add(o);
      return o;
    };
    // a small box with a rounded lid
    const slab = (w, from, h, d, round) => {
      const f = new THREE.Shape();
      f.moveTo(-w / 2, from);
      f.lineTo(w / 2, from);
      f.lineTo(w / 2, h - round);
      f.quadraticCurveTo(w / 2, h, w / 2 - round, h);
      f.lineTo(round - w / 2, h);
      f.quadraticCurveTo(-w / 2, h, -w / 2, h - round);
      f.lineTo(-w / 2, from);
      return new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false, curveSegments: 10 });
    };
    put(slab(0.98, 0, 0.7, 0.3, 0.3), red, 0, -0.06, -0.1);
    put(slab(1.06, 0.4, 0.74, 0.36, 0.32), deep, 0, -0.06, -0.11);
    // a letter on its way in, and the flag that says there is mail
    put(new THREE.BoxGeometry(0.34, 0.15, 0.02), drawn("#DCCFB2"), -0.05, 0.36, 0.265).rotation.z = 0.06;
    put(new THREE.BoxGeometry(0.05, 0.36, 0.05), deep, 0.56, 0.34, 0.12);
    put(new THREE.BoxGeometry(0.17, 0.12, 0.04), deep, 0.63, 0.5, 0.12);
    const words = canvasTexture(400, 112, (g, w, h) => {
      g.fillStyle = "#A0503F";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#EFE1C4";
      g.textAlign = "center";
      g.font = '600 72px "Klee One", cursive';
      g.fillText("Contact me", w / 2, 80, w - 8);
    });
    put(new THREE.PlaneGeometry(0.9, 0.252), drawn("#fff", { map: words }), 0, 0.11, 0.206, false);
  }
  // On an upright phone it stands on a post of its own, in the field
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.5, 0.13).translate(0, -0.8, 0), drawn("#8A6B52"));
  pole.add(new THREE.Mesh(pole.geometry, ink(0.014)));
  rack.add(pole);
  const clump = place.clump(); // hides the foot of the post
  rack.add(clump);
  // The same mailbox, on a post beside the house
  const mapBoxes = {};
  function furnish() {
    if (mapBoxes[tall]) return;
    const box = (mapBoxes[tall] = mailbox.clone());
    box.remove(box.children.at(-1)); // the words there are real text
    box.position.set(0, 1, 0);
    map.mail.add(box);
  }
  const cart = new THREE.Group();
  seat.add(cart);
  {
    // the small norry used on the map
    const top = new THREE.BoxGeometry(3.4, 0.2, 2.6),
      m = new THREE.Mesh(top, drawn("#D2B473"));
    m.position.y = -0.1;
    m.add(new THREE.Mesh(top, ink(0.05)));
    cart.add(m);
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 2.6), drawn("#A8854A"));
      p.position.set(-1.45 + i * 0.415, 0.012, 0);
      cart.add(p);
    }
    for (const x of [-1.1, 1.1]) {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.16, 20).rotateX(Math.PI / 2),
        drawn("#6B5648"),
      );
      w.position.set(x, -0.42, 1.1);
      cart.add(w);
    }
  }

  const arrow = (d, label, onclick) => {
    const n = el("button", { type: "button", className: "turn", ariaLabel: label, onclick });
    n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    return n;
  };

  // ---------- Books ----------
  let section = null,
    view = "map",
    moving = false,
    hurry = false,
    line = null,
    order = [],
    busy = false,
    skip = false,
    open = null,
    how = null;
  const books = new THREE.Group();
  rack.add(books);
  function spine(b, color) {
    const c = new THREE.Color(color),
      light = c.getHSL({}, THREE.SRGBColorSpace).l > 0.52;
    // drawn at twice the size, so the small year stays sharp
    return canvasTexture(Math.max(76, Math.round((330 * b.w) / b.h)) * 2, 660, (g, w, h) => {
      g.scale(2, 2);
      w /= 2;
      h /= 2;
      g.fillStyle = color;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.1;
        g.fillStyle = i % 2 ? "#fff" : "#20130c";
        g.fillRect(Math.random() * w, Math.random() * h, 6, 90);
      }
      g.globalAlpha = 1;
      const title = light ? "#2B1E16" : "#FFF6E2";
      g.fillStyle = title;
      const side = Math.min(16, w * 0.12);
      g.fillRect(side, 26, w - side * 2, 4);
      if (b.date) {
        g.textAlign = "center";
        g.font = '400 25px "Klee One", cursive';
        g.fillStyle = `#${new THREE.Color(title).lerp(c, light ? 0.012 : 0.08).getHexString()}`;
        g.fillText(b.date[0], w / 2, h - 16);
        // thin strokes wash out when the spine is drawn small, dark ones most, so they get a little more ink
        g.strokeStyle = g.fillStyle;
        g.lineWidth = light ? 1.5 : 0.7;
        g.lineJoin = "round";
        g.strokeText(b.date[0], w / 2, h - 16);
        g.fillStyle = title;
      }
      g.save();
      g.translate(w / 2, 42);
      g.rotate(Math.PI / 2);
      g.textAlign = "left";
      g.textBaseline = "middle";
      const words = b.title.split(" "),
        fit = (s, z) => {
          g.font = `600 ${z}px "Klee One", cursive`;
          return g.measureText(s).width;
        };
      let lines = [b.title],
        z = 42;
      if (fit(b.title, 34) > 226 && words.length > 1) {
        let k = 1,
          best = 1e9;
        for (let i = 1; i < words.length; i++) {
          const m = Math.max(fit(words.slice(0, i).join(" "), 40), fit(words.slice(i).join(" "), 40));
          if (m < best) {
            best = m;
            k = i;
          }
        }
        lines = [words.slice(0, k).join(" "), words.slice(k).join(" ")];
        z = 38;
      }
      while (Math.max(...lines.map((s) => fit(s, z))) > 230 || lines.length * z * 1.12 > w - 6) z--;
      lines.forEach((s, i) => g.fillText(s, 0, (lines.length - 1 - 2 * i) * -z * 0.56));
      g.restore();
    });
  }
  const where = () => (tall ? "Where to?" : "Where shall we go?");
  // Every book stands on the upper shelf. On a phone they keep a readable width and the row slides.
  const SHELF = [1.12, 8.28],
    edge = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -SHELF[0]), new THREE.Plane(new THREE.Vector3(-1, 0, 0), SHELF[1])];
  let slid = 0,
    inPaws = null; // the book the shiba is holding
  const step = () => (slides ? 1 : Math.min(1.02, 6.95 / order.length)),
    room = () => Math.min(SHELF[1], right - 0.1) - SHELF[0],
    farthest = () => (slides ? Math.max(0, order.length * step() + 0.1 - room()) : 0);
  function spot(i) {
    const n = order.length;
    if (!slides) return [4.7 + (i - (n - 1) / 2) * step(), 2.06, -3.72];
    const pad = Math.max(0.05, (room() - n * step()) / 2);
    return [SHELF[0] + pad + (i + 0.5) * step() - slid, 2.06 + raised, -3.72];
  }
  function slide(to) {
    slid = Math.max(0, Math.min(farthest(), to));
    order.forEach((b, i) => {
      b.to = spot(i);
    });
    const on = slides && view === "station" && farthest() > 0;
    $("prev").hidden = !on || slid < 0.05;
    $("next").hidden = !on || slid > farthest() - 0.05;
  }
  function stock(s) {
    section = s;
    books.clear();
    $("books").replaceChildren();
    how = null;
    plate.uniforms.map.value = paintSign(s);
    order = s.algorithm ? shuffle(s.books, SEEDS[s.id]) : [...s.books];
    slid = 0;
    inPaws = null;
    const w0 = step() - 0.04;
    s.books.forEach((b, i) => {
      const color = PAINTS[(i * 5 + s.id.length) % PAINTS.length],
        w = w0 * (0.88 + 0.12 * Math.abs(Math.sin(i * 3.1))),
        h = 1.5 + 0.26 * Math.abs(Math.sin(i * 2.3 + 1)),
        g = new THREE.BoxGeometry(w, h, 0.72).translate(0, h / 2, 0),
        plain = drawn(color, { dim: 0.35, clip: edge }),
        paper = drawn("#E9DDC2", { dim: 0.35, clip: edge });
      b.color = color;
      b.h = h;
      b.w = w;
      b.fly = 0;
      b.mesh = new THREE.Mesh(g, [
        plain,
        plain,
        paper,
        plain,
        drawn("#fff", { map: spine(b, color), dim: 0.12, tint: [0.84, 0.78, 0.82], clip: edge }),
        plain,
      ]);
      b.mesh.add(new THREE.Mesh(g, ink(0.02, undefined, edge)));
      books.add(b.mesh);
      b.btn = el("button", {
        type: "button",
        className: "book",
        ariaLabel: [b.title, when(b)].filter(Boolean).join(", "),
        onclick: () => show(b),
        onpointermove: (e) =>
          e.pointerType === "mouse" && performance.now() > ready && peeked !== b && peek(b),
        onpointerleave: () => peek(null),
        onfocus: () => {
          if (!b.btn.matches(":focus-visible")) return;
          reach(b);
          peek(b);
        },
        onblur: () => peek(null),
      });
    });
    arrange(true);
    if (line && s.books.some((b) => b.lines.includes(line))) gather(true);
    else line = null;
    legend();
  }
  // Slide the row until this book is in view.
  function reach(b) {
    if (!slides) return;
    const at = order.indexOf(b) * step(),
      wide = room();
    if (at - slid < 0) slide(at);
    else if (at + step() - slid > wide) slide(at + step() + 0.1 - wide);
  }
  function arrange(now) {
    slide(slid);
    if (now) order.forEach((b) => (b.home ??= new THREE.Vector3()).set(...b.to));
    $("books").replaceChildren(...order.map((b) => b.btn));
  }
  const rides = (b) => !line || b.lines.includes(line),
    matches = () => order.filter(rides);
  function gather(now) {
    order = [...matches(), ...order.filter((b) => !rides(b))];
    arrange(now);
  }
  let ready = 0,
    swiped = -1e9,
    scale = 1, // pixels to one unit at the booth
    peeked = null,
    lifted = [];

  // ---------- What the shiba says: one line at a time, like a subtitle ----------
  const low = () => innerHeight < 480 && innerWidth > innerHeight; // a phone on its side
  // The cloud's edge is drawn to fit whatever is said. A trail of small puffs ties it to the shiba.
  let cloudW = 0,
    cloudH = 0,
    spoken = "", // the layout the cloud was last placed for
    perch = [0, 0],
    manner = null; // at a booth: "above" the shiba, "beside" it, or "below" on the grass
  function shape() {
    const box = $("cloud"),
      w = (cloudW = box.offsetWidth),
      h = (cloudH = box.offsetHeight),
      nx = Math.max(2, Math.round(w / 52)),
      ny = Math.max(1, Math.round(h / 48));
    let d = "M0 0";
    const go = (n, x, y) => {
      for (let i = 0; i < n; i++) {
        const q = Math.abs(x || y) * (0.52 + 0.08 * Math.sin(i * 2.3 + n));
        d += `a${q} ${q} 0 0 1 ${x} ${y}`;
      }
    };
    go(nx, w / nx, 0);
    go(ny, 0, h / ny);
    go(nx, -w / nx, 0);
    go(ny, 0, -h / ny);
    box.firstElementChild.innerHTML = `<path d="${d}Z"/>`;
  }
  const cloudSize = new ResizeObserver(shape);
  cloudSize.observe($("cloud"));
  signal.addEventListener("abort", () => cloudSize.disconnect());
  // Hang the cloud over the shiba when there is room, or on the grass below when there is not.
  function hover(x0, y0, x1, y1) {
    const cx = (x0 + x1) / 2,
      w = cloudW,
      h = cloudH,
      keep = (x) => Math.max(20, Math.min(W - w - 20, x));
    let to = [cx, y0 + (y1 - y0) * 0.06];
    if (view === "map") {
      const key = [w, h, W, H, Math.round(x0), Math.round(y0)].join();
      if (ride || zoom > 0.02) perch = [keep(cx - w / 2), Math.max(16, y0 - 30 - h)];
      else if (key !== spoken) {
        spoken = key;
        const walls = [...Object.values(board), $("lines"), $("clock"), $("post"), $("mailbox"), root.querySelector("header"), $("nav")].map((n) => {
          const b = n.getBoundingClientRect(),
            bw = Math.max(b.width, (!tall && parseFloat(n.style.getPropertyValue("--booth-w"))) || 0),
            m = b.left + b.width / 2;
          return [m - bw / 2, b.top - ((!tall && parseFloat(n.style.getPropertyValue("--booth-h"))) || 0), m + bw / 2, b.bottom];
        });
        const spots = [];
        for (let up = 0; up <= 220; up += 10) spots.push([cx - w / 2, y0 - 30 - h - up]);
        for (const gap of [32, 18]) for (const dy of [-0.4, 0.2, 0.8]) spots.push([x1 + gap, y0 + h * dy], [x0 - gap - w, y0 + h * dy]);
        spots.push([x1 + 14, y1 + 22], [x0 - w - 14, y1 + 22]);
        const air = tall ? 5 : 14;
        const clear = ([x, y]) =>
          x > 14 && x + w < W - 14 && y > 14 && y + h < H - 14 &&
          walls.every((b) => x + w + air < b[0] || x - air > b[2] || y + h + air + 6 < b[1] || y - air > b[3]);
        perch = spots.find(clear) || [keep(cx - w / 2), Math.max(16, y0 - 30 - h)];
      }
    } else if (manner === "above") {
      // clear of the tip of the wooden arrow
      const tip = $("back").getBoundingClientRect().left - 8;
      perch = [Math.max(20, Math.min(cx - w / 2, tip - w)), Math.max(root.querySelector("header").getBoundingClientRect().bottom + 24, y0 - (W < 1100 ? 72 : 54) - h)];
    }
    else if (manner === "beside") perch = [x1 + 40, H - 18 - h];
    else perch = [Math.max(30, Math.min((W - w) / 2, $("clock").getBoundingClientRect().left - 28 - w)), H - 22 - margin - h];
    const [x, y] = perch;
    if (view === "station" && manner !== "above") to = manner === "beside" ? [x1 - 4, y0 + (y1 - y0) * 0.62] : [x1 - (x1 - x0) * 0.1, y1 + 8];
    else if (y > y0 - 10) to = [x > cx ? x1 : x0, (y0 + y1) / 2]; // it is beside or under the norry
    $("cloud").style.transform = `translate(${x}px,${y}px)`;
    // from the nearest edge of the cloud to the shiba, smaller and smaller
    const from = [Math.max(x + 18, Math.min(x + w - 18, to[0] + (manner === "below" && view === "station" ? 30 : 0))), Math.max(y - 6, Math.min(y + h + 6, to[1]))],
      gap = Math.hypot(to[0] - from[0], to[1] - from[1]),
      count = Math.max(2, Math.min(5, Math.round(gap / 24)));
    [...$("puffs").children].forEach((c, i) => {
      const t = (i + 0.75) / (count + 0.4);
      c.setAttribute("r", i < count ? (gap < 34 ? 5 : 9) * (1 - 0.62 * (i / count)) : 0);
      c.setAttribute("cx", from[0] + (to[0] - from[0]) * t + Math.sin(t * Math.PI) * 6);
      c.setAttribute("cy", from[1] + (to[1] - from[1]) * t);
    });
  }
  // What it last said comes back after a hello.
  let said = [""],
    hello = false,
    helloEnds;
  const say = (...line) => {
    said = line;
    speak(...line);
  };
  const speak = (text, ...links) => {
    const [, p, box] = $("cloud").children;
    links = links.filter(Boolean);
    p.textContent = text;
    if (box.children.length === links.length && links.every(([t], i) => box.children[i].textContent === t))
      links.forEach(([, f], i) => {
        box.children[i].onclick = f;
      });
    else
      box.replaceChildren(
        ...links.map(([t, f]) => el("button", { type: "button", textContent: t, onclick: f })),
      ); // the same buttons stay put, so a click is never lost mid-sort
    shape(); // measured right away, so new words never show for a moment at the old spot
  };
  function greetBack(on, ms) {
    clearTimeout(helloEnds);
    if (ms) helloEnds = setTimeout(() => greetBack(false), ms);
    if (on === hello) return;
    hello = on;
    if (busy || moving || open) return;
    if (on) speak("Good luck!");
    else speak(...said);
  }
  signal.addEventListener("abort", () => clearTimeout(helloEnds));
  {
    const n = $("shiba");
    n.onpointerenter = (e) => e.pointerType === "mouse" && greetBack(true);
    n.onpointerleave = (e) => e.pointerType === "mouse" && greetBack(false);
    n.onfocus = () => n.matches(":focus-visible") && greetBack(true);
    n.onblur = () => greetBack(false);
    n.onclick = () => !n.matches(":hover") && !n.matches(":focus-visible") && greetBack(true, 2000);
    n.onpointerup = (e) => e.pointerType !== "mouse" && greetBack(true, 2000);
  }
  const second = () =>
      section.id === "opensource" ? ["by project", () => tidy("repo")] : ["A to Z", () => tidy("az")],
    first = () => ["newest first", () => tidy("newest")];
  const mix = () => [
    "mix them up",
    () => {
      order = shuffle(section.books, SEEDS[section.id]);
      gather();
      greet();
    },
  ];
  function greet() {
    if (!section.algorithm)
      return say(
        `${section.books.length === 1 ? "One book" : `${section.books.length} books`} so far. More are on the way.`,
        ["see the map", () => go(null)],
      );
    if (line)
      return say(
        `${matches().length} of ${order.length} ride the ${LINES[line]} line. Sort them?`,
        first(),
        second(),
      );
    say("These got mixed up. How shall I sort them?", first(), second());
  }
  const repo = (a, b) => (a.where ?? "").localeCompare(b.where ?? "") || newest(a, b);
  async function tidy(by) {
    if (busy || moving) return;
    busy = true;
    skip = false;
    peek(null);
    const rule = { az, newest, repo }[by],
      kind = section.algorithm,
      mine = matches(),
      rest = order.filter((b) => !rides(b)),
      { steps, count, result } = sort(kind, mine, rule);
    let k = 0;
    if (!calm.matches)
      for (const s of steps) {
        if (skip) break;
        const pace = Math.max(60, 850 * 0.8 ** k);
        if (s.cmp) {
          k++;
          const [a, b] = s.cmp,
            one = s.first ? a : b;
          lifted = [a, b];
          say(
            k < 8
              ? `${a.title} or ${b.title}? ${one.title} first.`
              : `${NAMES[kind]}, ${s.count} comparisons`,
            [
              "skip",
              () => {
                skip = true;
              },
            ],
          );
          await wait(pace);
        } else {
          order = [...s.order, ...rest];
          arrange();
          await wait(pace * 0.7);
        }
      }
    lifted = [];
    order = [...result, ...rest];
    arrange();
    busy = false;
    how = by;
    say(`There. ${NAMES[kind]}, ${count} comparisons.`, by === "newest" ? second() : first(), mix());
  }
  // Riding a line looks at every book once and brings the matching ones to the front.
  async function choose(k) {
    if (busy || moving) return;
    line = line === k ? null : k;
    legend();
    map.highlight(line);
    if (view === "map") {
      stops();
      return say(line ? (tall ? LINES[line] : `The ${LINES[line]} line. Where to?`) : where());
    }
    if (!line) {
      arrange();
      return greet();
    }
    if (!calm.matches) {
      busy = true;
      skip = false;
      for (const b of order) {
        if (skip) break;
        lifted = [b];
        say(`${b.title}: ${b.lines.includes(line) ? "yes" : "no"}`, [
          "skip",
          () => {
            skip = true;
          },
        ]);
        await wait(Math.max(70, 900 / order.length));
      }
      lifted = [];
      busy = false;
    }
    gather();
    greet();
  }
  function legend() {
    const swatch = (k) => {
        const i = el("i");
        i.style.background = LINE_COLORS[k];
        return i;
      },
      keys = Object.keys(LINES).filter((k) => {
        if (k === "story") return false; // the track stays on the map, but it is not a filter
        if (view === "map") return true;
        const n = section.books.filter((b) => b.lines.includes(k)).length;
        return n > 0 && n < section.books.length;
      });
    // a click or a tap sets the board swinging for a moment, as pointing at it does
    const sway = (k) => {
      const n = $("lines").querySelector(`[data-line="${k}"]`);
      n.classList.add("tapped");
      n.addEventListener("animationend", () => n.classList.remove("tapped"));
    };
    const clear = arrow("M6 6l12 12M18 6L6 18", "Clear the filter", () => {
      const k = line;
      choose(k);
      sway(k);
      $("lines").querySelector(`[data-line="${k}"]`)?.focus({ preventScroll: true });
    });
    clear.className = "clear";
    $("lines").replaceChildren(
      ...keys.map((k) => {
        const n = el("button", { type: "button", onclick: () => (choose(k), sway(k)) }, swatch(k), LINES[k]);
        n.dataset.line = k;
        n.style.setProperty("--paint", LINE_COLORS[k]);
        n.setAttribute("aria-pressed", line === k);
        // the cross that clears the filter is nailed to the corner of the chosen board
        return el("span", {}, n, ...(line === k ? [clear] : []));
      }),
    );
  }

  // ---------- The map and the ride ----------
  const seen = new Set(),
    at = { x: 0, z: 0, dir: 0 };
  let here = null,
    ride = null,
    zoom = 0,
    zoomTo = 0,
    roll = 0;
  let picked0 = null;
  // Pointing at a sign or its booth, or focusing it, chooses the booth; riding there keeps it chosen.
  const choosing = (id) => {
      map.choose(ride || moving ? picked0 : id, calm.matches);
      if (calm.matches) painted = -1e9;
    },
    watch = (n, id) => {
      n.dataset.stop = id;
      n.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && choosing(id));
      n.addEventListener("pointerleave", () => choosing(null));
      n.addEventListener("focus", () => choosing(id));
      n.addEventListener("blur", () => choosing(null));
      return n;
    },
    toHome = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      go("home");
    };
  const home = watch(
    el(
      "a",
      { href: "/about", className: "stop", onclick: toHome },
      el("b", { textContent: "About me" }),
    ),
    "home",
  );
  $("stops").append(home);
  const board = Object.fromEntries(
    STATIONS.map((s) => {
      const n = el(
        "button",
        { type: "button", className: "stop", onclick: () => go(s.id) },
        el("b", { textContent: s.name }),
        el("span"),
      );
      $("stops").append(watch(n, s.id));
      return [s.id, n];
    }),
  );
  board.home = home;
  function stops() {
    home.classList.toggle("off", !!line && line !== "story");
    for (const s of STATIONS) {
      const n = board[s.id],
        real = s.books.length,
        on = line && line !== "story" ? s.books.filter((b) => b.lines.includes(line)).length : 0,
        off =
          line &&
          (line === "story"
            ? !["education", "internships", "projects"].includes(s.id)
            : !on && s.id !== "opensource");
      n.children[1].textContent = on
        ? `${on} of ${real} books`
        : (real === 1 ? "1 book" : `${real} books`) + (seen.has(s.id) ? ", visited" : "");
      n.classList.toggle("off", !!off);
    }
  }
  const veil = async (on) => {
    $("veil").classList.toggle("on", on);
    await wait(calm.matches ? 0 : hurry ? 160 : 380);
  };
  function setView(v) {
    view = v;
    root.dataset.view = v;
    rack.visible = v === "station";
    cart.visible = v === "map";
    $("books").hidden = v === "map";
    $("stops").hidden = $("post").hidden = v !== "map";
    $("back").hidden = $("mail").hidden = v === "map";
    if (v === "map") {
      $("lines").style.transform = "";
      $("prev").hidden = $("next").hidden = true;
    }
    legend();
    if (v === "map") $("nav").firstElementChild.setAttribute("aria-current", "page");
    else $("nav").firstElementChild.removeAttribute("aria-current");
    painted = -1e9;
    resize();
  }
  // The address names the booth, so it can be shared and the back button works. Old ids still open.
  const nameOf = (s) => s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    named = () => {
      const h = location.hash.slice(1);
      return STATIONS.find((s) => s.id === h || nameOf(s) === h);
    },
    address = (id) => {
      const s = STATIONS.find((s) => s.id === id);
      if (s ? named() === s : !named()) return;
      history.pushState(null, "", s ? `#${nameOf(s)}` : location.pathname);
    };
  // Back and forward ride there too. A ride already under way finishes first.
  async function follow() {
    while (moving || busy) {
      if (signal.aborted) return;
      await wait(80);
    }
    const id = named()?.id ?? null;
    if (id !== (view === "station" ? section.id : null)) go(id);
  }
  on("popstate", follow);
  on("hashchange", follow);
  async function go(id) {
    if (moving || busy || (view === "station" && id === section.id)) return;
    if (open) close(true);
    peek(null);
    picked0 = id;
    if (id !== "home") address(id);
    if (id) choosing(id);
    moving = true;
    hurry = calm.matches;
    root.classList.add("moving");
    if (view === "station") {
      if (id) {
        say("Ready for another adventure?");
        await wait(hurry ? 0 : 700);
      }
      await veil(true);
      zoom = 1;
      zoomTo = 0;
      map.highlight(line);
      setView("map");
      shine();
      stops();
      await wait(60);
      await veil(false);
    }
    if (id) choosing(id);
    if (!id) {
      moving = false;
      choosing(null);
      root.classList.remove("moving");
      return say(line ? (tall ? LINES[line] : `The ${LINES[line]} line. Where to?`) : where());
    }
    say(id === "home" ? "Come on in!" : `Off to ${STATIONS.find((s) => s.id === id).name}!`);
    if (id !== here && !hurry)
      await new Promise((done) => {
        const pts = route(map.plan, here, id),
          len = [0];
        for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
        ride = { pts, len, s: 0, time: 1.1 + Math.min(1.3, len.at(-1) * 0.06), done };
      });
    here = id;
    [at.x, at.z] = map.plan.at[id];
    at.dir = 0;
    zoomTo = 1;
    if (!hurry) await wait(420);
    $("title").textContent = id === "home" ? "About me" : STATIONS.find((s) => s.id === id).name;
    await veil(true);
    if (id === "home") return visit("/about");
    enter(id);
    await wait(hurry ? 60 : 240);
    await veil(false);
    if (!hurry)
      await new Promise((r) => {
        const t = setInterval(() => {
          if (roll < 0.02 || hurry) {
            roll = 0;
            painted = -1e9;
            clearInterval(t);
            r();
          }
        }, 40);
      });
    seen.add(id);
    moving = false;
    root.classList.remove("moving");
    greet();
  }
  function enter(id) {
    const s = STATIONS.find((s) => s.id === id);
    place.visit(id);
    section = s;
    roll = hurry ? 0 : 1;
    setView("station");
    shine();
    stock(s);
    ready = performance.now() + 900;
  }
  on(
    "pointerdown",
    () => {
      if (moving) hurry = true;
    },
    true,
  );

  // ---------- Prints and pages ----------
  const drawing = () => el("img", { src: "/world/no-picture.svg", alt: "", className: "drawing" }),
    picture = (b, i, width) => {
      const img = el("img", { src: photo(b.images[i].src, width), alt: b.images[i].alt });
      // a picture that cannot load leaves a drawing, never a hole
      img.onerror = () => img.replaceWith(drawing());
      return img;
    };
  const px = (x, y, z) => {
    const v = new THREE.Vector3(x, y, z).project(camera);
    return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
  };
  function peek(b) {
    peeked = b && !busy && !open ? b : null;
    $("peek").hidden = !peeked;
    if (!peeked) return;
    const [x, y] = px(b.to[0], b.to[1] + b.h, -3.3),
      p = $("peek");
    p.replaceChildren(b.images[0] ? picture(b, 0, 640) : drawing(), el("p", { textContent: b.title }));
    p.style.left = Math.max(10, Math.min(innerWidth - 290, x - 135)) + "px";
    p.style.top = Math.max(10, y - 235) + "px";
  }
  // The opened book: pictures taped on the left page, words on the right.
  // A phone shows one page at a time, words first, and a button turns the page.
  const PER_PAGE = 3;
  // The projects that came out of a program, a competition or a job, wherever their books stand.
  const madeIn = (b) =>
    (b.projects ?? []).flatMap((slug) => {
      for (const s of STATIONS) {
        const found = s.books.find((o) => o !== b && o.url === `/projects/${slug}`);
        if (found) return [{ booth: s, project: found }];
      }
      return [];
    });
  // Leave this booth, ride to the one where the project stands, and open its book there.
  async function openAt(booth, b) {
    if (busy || moving) return;
    if (section !== booth) {
      if (line && !b.lines.includes(line)) {
        line = null; // the filter would hide it among the others
        map.highlight(null);
      }
      await go(booth.id);
      if (signal.aborted || view !== "station" || section !== booth) return;
      reach(b);
      await wait(calm.matches ? 60 : 500);
      if (signal.aborted || open || section !== booth) return;
    }
    show(b);
  }
  const sticker = (kind, n, words) => {
    n.className = kind;
    n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STICKERS[kind]}"/></svg>`;
    n.append(words);
    return n;
  };
  const toProjects = (made) =>
    made.map(({ booth, project }) =>
      sticker(
        "project",
        el("button", {
          type: "button",
          ariaLabel: `See the project ${project.title}, in the ${booth.name} booth`,
          onclick: () => openAt(booth, project),
        }),
        `See ${project.title}`,
      ),
    );
  // A book without pictures and with many projects shows them on its left page.
  const fillsLeft = (b) => !b.images.length && madeIn(b).length > 2;
  // Stickers on the page: to the project's own book, or straight to the code, the live site, a deck or an article.
  function stickers(b) {
    const list = [...(b.links ?? [])];
    if (/^https?:/.test(b.url ?? "") && !list.some((l) => l.url === b.url)) {
      const [repo, pull] = b.url.split("/pull/");
      if (pull) list.push({ label: "Pull request", url: b.url }, { label: "Project on GitHub", url: repo });
      else list.push({ label: "Link", url: b.url });
    }
    const made = fillsLeft(b) ? [] : madeIn(b);
    if (!list.length && !made.length) return null;
    return el(
      "div",
      { className: "stickers" },
      ...toProjects(made),
      ...list.map(({ label, url }) => {
        const words = stickerWords(label, url);
        return sticker(
          stickerKind(label, url),
          el("a", { href: url, target: "_blank", rel: "noopener noreferrer", ariaLabel: `${words}, opens in a new tab` }),
          words,
        );
      }),
    );
  }
  const FLIGHT = 0.36; // seconds from the shelf to the paws; .opening in world.css waits as long
  function leftPage(b) {
    const leaf = el("div", { className: "leaf left" }),
      total = b.images.length;
    if (fillsLeft(b)) {
      leaf.append(
        el("h3", { textContent: "What I made here" }),
        el("div", { className: "stickers" }, ...toProjects(madeIn(b))),
      );
      return leaf;
    }
    if (!total) {
      leaf.append(drawing());
      return leaf;
    }
    const prints = el("div", { className: "prints" }),
      sheets = Math.ceil(total / PER_PAGE),
      count = el("p", { className: "count", ariaLive: "polite" });
    let at = 0;
    const lay = (to) => {
      at = (to + sheets) % sheets;
      const from = at * PER_PAGE,
        some = b.images.slice(from, from + PER_PAGE);
      prints.style.setProperty("--n", some.length);
      prints.replaceChildren(
        ...some.map((_, i) => el("div", { className: "taped" }, picture(b, from + i, 1080))),
      );
      count.textContent =
        some.length > 1 ? `${from + 1} to ${from + some.length} of ${total}` : `${from + 1} of ${total}`;
    };
    lay(0);
    leaf.append(prints);
    if (sheets > 1)
      leaf.append(
        el(
          "div",
          { className: "sheets" },
          arrow("M15 5l-7 7 7 7", "Earlier pictures", () => lay(at - 1)),
          count,
          arrow("M9 5l7 7-7 7", "More pictures", () => lay(at + 1)),
        ),
      );
    return leaf;
  }
  function show(b) {
    if (busy || moving) return;
    peek(null);
    const fresh = !open;
    open = b;
    const page = $("page"),
      l = matches(),
      turnTo = (side) => {
        page.dataset.side = side;
        flip.textContent =
          side === "left"
            ? "Read the words"
            : fillsLeft(b)
              ? `See the ${madeIn(b).length} projects`
              : b.images.length > 1 ? `See the ${b.images.length} pictures` : "See the picture";
      },
      flip = el("button", {
        type: "button",
        className: "flip",
        hidden: !b.images.length && !fillsLeft(b),
        onclick: () => turnTo(page.dataset.side === "left" ? "right" : "left"),
      }),
      shut = arrow("M6 6l12 12M18 6L6 18", "Close the book", () => close());
    shut.className = "shut";
    page.style.setProperty("--cover", b.color);
    page.replaceChildren(
      shut,
      el(
        "div",
        { className: "leaves" },
        leftPage(b),
        el(
          "div",
          { className: "leaf right" },
          el("h2", { id: "world-book-title", textContent: b.title }),
          b.where ? el("p", { className: "where", textContent: b.where }) : null,
          el("p", { className: "text", textContent: b.text }),
          el(
            "p",
            { className: "rides" },
            ...b.lines.map((k) => {
              const i = el("i");
              i.style.background = LINE_COLORS[k];
              return el("span", {}, i, LINES[k]);
            }),
          ),
          stickers(b),
          el(
            "div",
            { className: "links" },
            b.url?.startsWith("/") ? el("a", { href: b.url, textContent: "read more" }) : null,
            l.length > 1
              ? el("button", {
                  type: "button",
                  textContent: "next book",
                  onclick: () => show(l[(l.indexOf(b) + 1) % l.length]),
                })
              : null,
          ),
          b.date ? el("p", { className: "date", textContent: when(b) }) : null,
        ),
      ),
      flip,
    );
    turnTo("right");
    $("shade").hidden = page.hidden = false;
    page.classList.toggle("opening", fresh);
    page.focus({ preventScroll: true });
    speak(`Here is ${b.title}.`);
  }
  function close(leaving) {
    const b = open;
    open = null;
    if (b && !moving && !leaving) {
      const next = STATIONS.find((s) => !seen.has(s.id));
      say("Ready for another adventure?", next && [`to ${next.name}`, () => go(next.id)], [
        "stay here",
        greet,
      ]);
    }
    $("shade").hidden = $("page").hidden = true;
    if (b) {
      reach(b);
      b.btn.focus({ preventScroll: true });
    }
    peek(null);
  }
  $("shade").onclick = () => close();
  on("keydown", (e) => {
    if (e.target.closest?.("dialog")) return; // the search box has the keyboard
    if (e.key === "Escape" && !open && line) return choose(line);
    if (!open) return;
    if (e.key === "Escape") return close();
    if (e.key !== "Tab") return;
    // Tab stays inside the opened book: the shelf behind it is covered.
    const page = $("page"),
      stops = [...page.querySelectorAll("a, button")].filter((n) => n.getClientRects().length),
      from = stops.indexOf(document.activeElement);
    if (e.shiftKey ? from <= 0 : from === stops.length - 1 || !page.contains(document.activeElement)) {
      e.preventDefault();
      stops.at(e.shiftKey ? -1 : 0)?.focus();
    }
  });
  const toMap = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (view === "station") go(null);
  };
  $("nav").append(
    el("a", { href: "/", textContent: "Home", onclick: toMap }),
    el("a", { href: "/work", textContent: "All Work" }),
    el("a", { href: "/about", textContent: "About", onclick: toHome }),
  );

  $("back").onclick = () => go(null);
  $("name").onclick = toMap;
  $("mailbox").onclick = $("mail").onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    visit("/about#contact");
  };
  $("prev").onclick = () => slide(slid - Math.max(step(), room() - step()));
  $("next").onclick = () => slide(slid + Math.max(step(), room() - step()));
  {
    // Swiping: the row follows the finger. A swipe is not a tap, so it never opens a book.
    let drag = null;
    $("books").addEventListener("pointerdown", (e) => {
      if (slides && farthest()) drag = { x: e.clientX, from: slid, far: false };
    });
    on("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 8) drag.far = true;
      if (drag.far) slide(drag.from - dx / scale);
    });
    for (const t of ["pointerup", "pointercancel"])
      on(t, () => {
        const was = drag;
        drag = null;
        if (was?.far) {
          swiped = performance.now();
          if (!busy) slide(Math.round(slid / step()) * step());
        }
      });
    $("books").addEventListener(
      "click",
      (e) => {
        if (performance.now() - swiped > 80) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );
  }

  // ---------- The clock ----------
  const LENS = 2 * Math.tan((12 * Math.PI) / 180);
  // Four quarters of a day. Until someone turns it, each station keeps its own hour.
  // The bank of clouds behind the name and the links. It hangs in front of the camera, so it stays put
  // while the map moves, and it is painted with the scenery, so it takes the light of the hour.
  const bank = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0),
    new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }),
  );
  bank.renderOrder = 6;
  bank.frustumCulled = false;
  const sky = new THREE.Group();
  sky.add(bank);
  map.scene.add(sky);
  const THIN = 20; // about how far down the clouds hang where there are no words, in pixels
  function hangClouds() {
    const name = root.querySelector("header").getBoundingClientRect(),
      links = $("nav").getBoundingClientRect(),
      soft = Math.min(130, W * 0.07), // how gently the clouds rise and fall
      // an uneven edge: thin where there are no words, a little deeper behind the one line of links,
      // deepest behind the two lines of the name
      wave = (x) => THIN + 9 * Math.sin(x * 0.0113 + 1.3) + 6 * Math.sin(x * 0.031 + 4),
      under = (x, box, to, soft) => {
        const off = Math.max(box.left - 28 - x, x - box.right - 28, 0),
          t = Math.max(0, 1 - off / soft);
        return Math.max(0, to - THIN) * t * t * (3 - 2 * t);
      },
      // the clouds stop above every roof
      roofs =
        view === "map"
          ? Object.keys(board).map((id) => {
              const [x, z] = map.plan.at[id],
                hx = x + (tall ? aside(x) : 0),
                hz = z - setBack(id, tall);
              return [px(hx - 2.6, 3, hz - 1.6), px(hx + 2.6, 3, hz - 1.6)];
            })
          : [],
      deep = (x) => {
        const words = Math.max(under(x, name, name.bottom + 4, soft), under(x, links, links.bottom - 9, soft)),
          y = wave(x) + words;
        const open = roofs.reduce((d, [a, b]) => (x > a[0] - 30 && x < b[0] + 30 ? Math.min(d, a[1] - 16) : d), y);
        // but every letter has a cloud behind it, whatever stands below
        return Math.max(open, THIN + Math.max(under(x, name, name.bottom + 2, 40), under(x, links, links.bottom - 9, 40)));
      },
      high = Math.max(name.bottom, links.bottom) + 70,
      size = Math.max(24, Math.min(46, W * 0.05));
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    bank.material.map?.dispose();
    bank.material.map = canvasTexture(W, Math.round(high), (g, w) => {
      g.fillStyle = "#F6F0E2";
      g.beginPath();
      g.moveTo(0, 0);
      for (let x = 0; x <= w; x += 20) g.lineTo(x, deep(x) - 4);
      g.lineTo(w, 0);
      g.fill();
      const puff = (x, y, r, a) => {
        const p = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
        p.addColorStop(0, "#FFFBF0");
        p.addColorStop(0.6, "#FBF5E8");
        p.addColorStop(0.86, "#E9E7DF");
        p.addColorStop(0.98, "#CBD5D8");
        p.addColorStop(1, "#CBD5D800");
        g.globalAlpha = a;
        g.fillStyle = p;
        g.beginPath();
        g.ellipse(x, y, r * 1.15, r * 0.92, 0, 0, 7);
        g.fill();
      };
      // the lower edge first, then softer puffs climbing over it
      for (let x = -size; x < w + size; x += size * 0.62)
        puff(x + rand() * 14, deep(x) - size * 0.72 + rand() * 10, size * (0.62 + rand() * 0.5), 1);
      for (let row = 1; row < 7; row++)
        for (let x = -size; x < w + size; x += size * 1.9) {
          const r = size * (0.8 + rand() * 1.3),
            at = x + rand() * size * 1.6,
            y = Math.min(deep(at) - size * 0.9 - row * size * 0.75 + rand() * size, deep(at) + 4 - r);
          if (y > -size * 2) puff(at, y, r, 0.6);
        }
      g.globalAlpha = 1;
    });
    bank.material.needsUpdate = true;
    const d = 4,
      u = (d * LENS) / H;
    bank.scale.set(W * u, high * u, 1);
    bank.position.set(0, (H / 2) * u, -d);
  }

  let picked = null,
    now4 = null;
  const QUARTER = ["morning", "afternoon", "evening", "night"],
    TURN = { morning: -45, afternoon: 45, evening: 135, night: 225 },
    light = {
      from: null,
      to: null,
      k: 1,
      dir: new THREE.Vector3(),
      sun: new THREE.Color(),
      fog: new THREE.Color(),
      gain: new THREE.Vector3(),
      power: 0,
      hemi: 0,
      glow: 0,
      dark: 0,
    };
  const hour = () => picked ?? (view === "station" ? HOME[section.id] : "afternoon"),
    mixV = (a, b, k) => a + (b - a) * k;
  function blend(k) {
    const { from: a, to: b } = light,
      e = k * k * (3 - 2 * k),
      c = new THREE.Color();
    light.k = k >= 1 ? 1 : e;
    light.dir.copy(a.dir).lerp(b.dir, e);
    light.dir.y += Math.sin(e * Math.PI) * 0.25 * (a === b ? 0 : 1);
    light.dir.normalize();
    light.sun.set(a.sun).lerp(c.set(b.sun), e);
    light.fog.set(a.fog).lerp(c.set(b.fog), e);
    light.gain.fromArray(a.gain).lerp(tmp.fromArray(b.gain), e);
    for (const n of ["power", "hemi", "glow"]) light[n] = mixV(a[n], b[n], e);
    light.night = mixV(+(a.key === "night"), +(b.key === "night"), e);
    light.dark = mixV(+(b.key !== "night" && a.key === "night"), +(b.key === "night"), e);
    sunDirection.copy(light.dir);
    brush.paper.uniforms.gain.value.copy(light.gain);
    mood.value.copy(light.gain).lerp(tmp.set(1, 1, 1), 0.35);
    // the signs made of real text darken with the evening, like the painted ones
    root.style.setProperty("--shade", ((mood.value.x + mood.value.y + mood.value.z) / 3).toFixed(3));
    (view === "map" ? map : place).light(light);
    bank.material.color.setRGB(1 - 0.74 * light.night, 1 - 0.7 * light.night, 1 - 0.56 * light.night);
    root.classList.toggle("night", !!(e > 0.5 ? b : a).night);
    root.classList.toggle("lit", light.glow > 4); // the lamps are on, evening and night
  }
  function shine(slowly) {
    const q = hour(),
      to = lookAt(view === "station" ? section.id : null, q);
    light.from = slowly && light.to ? light.to : to;
    light.to = to;
    painted = -1e9;
    blend(slowly && !calm.matches && light.from !== to ? 0 : 1);
    const turn = TURN[q],
      was = now4 ?? turn;
    now4 = was + ((turn - was + 540) % 360) - 180;
    $("hand").style.transform = `rotate(${now4}deg)`;
    $("hour").textContent = q[0].toUpperCase() + q.slice(1);
    root.dataset.hour = q;
    for (const b of $("dial").querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.q === q);
  }
  for (const b of $("dial").querySelectorAll("button"))
    b.onclick = () => {
      if (moving) return;
      picked = b.dataset.q;
      shine(true);
    };

  // ---------- Frame ----------
  const mouse = { x: 0, y: 0, at: -1e9 };
  for (const t of ["pointermove", "pointerdown"])
    on(t, (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.at = performance.now();
    });
  const drift = new THREE.Vector2();
  const PITCH = 0.74;
  const BELOW = 144, // on an upright phone: the height of the cloud, without its margin
    EYE = 2.75,
    AIM = 2.62;
  let far = 0,
    midX = 0,
    high = 0;
  const look = new THREE.Vector3(),
    tmp = new THREE.Vector3(),
    mapLook = new THREE.Vector3(); // the middle of the map, as the window frames it
  let veilClouds;
  function hangVeil() {
    veilClouds = new THREE.Group();
    map.scene.add(veilClouds);
    for (const [x, y, w, s] of tall
      ? [
          [-0.75, 1.0, 1.5, 0.11],
          [0.62, 1.02, 1.5, 0.08],
          [-0.05, 1.09, 1.4, 0.1],
          [1.05, -1.02, 0.9, 0.09],
        ]
      : [
          [-0.86, 0.98, 0.62, 0.1],
          [-0.42, 1.08, 0.6, 0.08],
          [0.02, 1.1, 0.62, 0.11],
          [0.44, 1.06, 0.62, 0.09],
          [0.86, 1.14, 0.66, 0.1],
          [-1.02, -0.98, 0.42, 0.08],
          [1.03, -1.0, 0.4, 0.1],
        ]) {
      map.bank(0, 0, 0, 1, s);
      const m = map.clouds.at(-1)[0];
      veilClouds.add(m);
      m.userData.at = [x, y, w];
    }
  }
  hangVeil();
  // The window was turned or stretched: change to the map drawn for its shape. Both are kept once drawn.
  const maps = { [tall]: [map, veilClouds] };
  furnish();
  function turnMap() {
    const before = where();
    tall = upright();
    if (maps[tall]) [map, veilClouds] = maps[tall];
    else {
      map = drawMap();
      hangVeil();
      maps[tall] = [map, veilClouds];
    }
    map.scene.add(sky);
    furnish();
    map.choose(null, true);
    map.highlight(line);
    if (light.to) map.light(light);
    [at.x, at.z] = here ? map.plan.at[here] : map.plan.start[0];
    at.dir = 0;
    if (said[0] === before) say(where());
    resize();
  }
  // Where a booth's sign hangs on the map
  const signAt = (id) => {
    const [x, z] = map.plan.at[id];
    if (tall) return [x + aside(x), 0, z + (id === "home" ? 1.5 : 0.85)];
    return [x, 0, z + (["home", "opensource", "education", "internships"].includes(id) ? 0.7 : 1)];
  };
  // Step back until every booth, stop and sign fits between the header, the lines and the edges.
  function fitMap() {
    // the smallest screens get shorter signs: the booth above each one is part of its button
    root.classList.toggle("compact", low() || W < 900);
    const dial = $("clock").getBoundingClientRect();
    const legend = $("lines").getBoundingClientRect(),
      header = Math.max(
        root.querySelector("header").getBoundingClientRect().bottom,
        $("nav").getBoundingClientRect().bottom,
      ),
      beside = low(), // a phone on its side keeps the lines in the corner beside the map
      box = {
        l: 12,
        r: beside ? legend.left - 10 : W - 12,
        t: header + (beside ? 6 : 18),
        b: H - 18,
      },
      from = high;
    // The clock stands at the bottom right. Where a booth or a sign would run into it, the map either ends
    // above it or keeps to its left, whichever leaves the booths bigger.
    const meets = () =>
      Object.entries(board).some(([id, n]) => {
        const [x, z] = map.plan.at[id],
          hx = x + (tall ? aside(x) : 0),
          hz = z - setBack(id, tall),
          [a, b] = px(...signAt(id)),
          sees = (l, t, r, b) => r > dial.left - 10 && b > dial.top - 8 && l < dial.right && t < dial.bottom;
        return (
          sees(a - n.offsetWidth / 2, b, a + n.offsetWidth / 2, b + n.offsetHeight) ||
          sees(px(hx - 2, 0, hz)[0], px(hx, 2.8, hz)[1], px(hx + 2, 0, hz)[0], px(hx, 0, hz + 0.6)[1])
        );
      });
    fitIn(box);
    if (!meets()) return;
    const over = { ...box, b: dial.top - 10 },
      left = { ...box, r: Math.min(box.r, dial.left - 12) };
    high = from;
    fitIn(over);
    const size = high;
    high = from;
    fitIn(left);
    if (high <= size) return;
    high = from;
    fitIn(over);
  }
  function fitIn(box) {
    const pole = map.plan.boards,
      mail = map.plan.mail;
    for (let i = 0; i < 16; i++) {
      camera.position.set(mapLook.x, high * Math.sin(PITCH), mapLook.z + high * Math.cos(PITCH));
      camera.lookAt(mapLook);
      camera.updateMatrixWorld();
      const all = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 },
        hold = (l, t, r = l, b = t) => {
          all.l = Math.min(all.l, l);
          all.t = Math.min(all.t, t);
          all.r = Math.max(all.r, r);
          all.b = Math.max(all.b, b);
        };
      for (const id of Object.keys(board)) {
        const [x, z] = map.plan.at[id],
          hx = x + (tall ? aside(x) : 0),
          hz = z - setBack(id, tall),
          n = board[id],
          [a, b] = px(...signAt(id));
        for (const k of [-2, 2]) hold(...px(hx + k, 2.8, hz - 1));
        hold(...px(x - 0.9, 0, z));
        hold(a - n.offsetWidth / 2, b, a + n.offsetWidth / 2, b + n.offsetHeight);
      }
      const post = $("post"),
        [a, b] = px(map.plan.post[0], 1, map.plan.post[1] + 0.1);
      hold(a - post.offsetWidth / 2, b - post.offsetHeight, a + post.offsetWidth / 2, b);
      if (boards) {
        const [c, d] = px(pole[0], 1, pole[1] + 0.1);
        hold(c - $("lines").offsetWidth / 2, d - $("lines").offsetHeight, c + $("lines").offsetWidth / 2, d);
      }
      if (!$("mailbox").hidden) {
        hold(...px(mail[0] - 0.75, 1.9, mail[1] - 0.4));
        hold(...px(mail[0] + 0.75, 0, mail[1] + 0.2));
      }
      const unit = H / (high * LENS);
      root.style.setProperty("--unit", unit.toFixed(1) + "px"); // the painted signs shrink with the map
      mapLook.x += ((all.l + all.r) / 2 - (box.l + box.r) / 2) / unit;
      mapLook.z += ((all.t + all.b) / 2 - (box.t + box.b) / 2) / (unit * Math.sin(PITCH));
      high *= Math.max((all.r - all.l) / Math.max(40, box.r - box.l), (all.b - all.t) / Math.max(40, box.b - box.t)) ** 0.8;
    }
  }
  // What is painted under real text grows a little on small maps, so the words still fit on it.
  function fitSigns() {
    const unit = H / (high * LENS);
    // The boards hang below the sign above them, and the old note stands in front of the boards.
    const lower = (group, [x, z], n, above, most) => {
      const [a, b] = px(x, 1, z + 0.1),
        need = above + n.offsetHeight - b;
      group.position.set(x, 0, Math.min(most, z + Math.max(0, need) / (unit * Math.sin(PITCH))));
      return [a, b + Math.max(0, need)];
    };
    const over = tall ? "home" : "projects",
      [, top] = px(...signAt(over)),
      plan = { ...map.plan };
    if (tall) {
      // the signs stand in the middle of the field between the road and the edge of the window
      const [x, z] = plan.boards,
        [a] = px(x, 1, z),
        x1 = x + ((px(2.2, 0, z)[0] + W - 10) / 2 - a) / (px(x + 1, 1, z)[0] - a);
      plan.boards = [x1, z];
      plan.post = [x1 - 0.4, plan.post[1]];
    } else {
      // on small windows the whole signpost steps aside, so its bulb is not hidden by the Projects sign
      const [x, z] = plan.boards,
        over = px(x, 1, z)[0] + Math.max(14, unit * 0.3) + 6 - (px(...signAt("projects"))[0] - board.projects.offsetWidth / 2),
        step = Math.max(0, over) / unit;
      plan.boards = [x - step, z];
      plan.post = [plan.post[0] - step, plan.post[1]];
    }
    const [, foot] = lower(map.boards, plan.boards, $("lines"), top + board[over].offsetHeight + (tall ? 18 : 5), 7.4);
    // the note keeps the same distance from the boards at every size: a little less than one board
    const air = ($("lines").querySelector("button")?.offsetHeight ?? 36) * 0.9;
    lower(map.post, plan.post, $("post"), foot + air, tall ? 0.9 : 8.3);
    // With no grass left to stand further down on, the old note hangs lower on its own pole.
    const short = foot + air + $("post").offsetHeight - px(plan.post[0], 1, map.post.position.z + 0.1)[1];
    map.post.scale.y = Math.min(1, Math.max(0.35, 1 - Math.max(0, short) / (unit * Math.cos(PITCH))));
    map.boards.scale.y = Math.max(0.6, (0.75 + $("lines").offsetHeight / (unit * Math.cos(PITCH))) / 3.2);
    // Seen from above, a pole beside the middle of the map leans outward. This one stands straight, so it
    // runs down the middle of its boards.
    const { x: bx, z: bz } = map.boards.position,
      [topX, topY] = px(bx, 3.2 * map.boards.scale.y, bz),
      [footX, footY] = px(bx, 0, bz);
    map.boards.rotation.z = Math.atan(((topX - footX) / (footY - topY)) * Math.cos(PITCH));
    const lamp = Math.max(1, 34 / unit); // the bulb stays round, and big enough to see on a phone
    map.lantern.scale.set(lamp, lamp / map.boards.scale.y, lamp);
    const size = Math.max(1.3, 60 / unit);
    mapBoxes[tall]?.scale.setScalar(size);
    $("mailbox").style.setProperty("--size", (size * unit * 0.172).toFixed(1) + "px");
    fitSeek();
  }
  // The search sign stands at the bottom right: in the field between the house and the clock when there is
  // room, or else beside the clock, or above it.
  function fitSeek() {
    const n = $("seek");
    n.classList.remove("short");
    let w = n.offsetWidth;
    const nub = 7, // of the pole, above the board; drawn in search.css
      h = n.offsetHeight + nub,
      clock = $("clock").getBoundingClientRect(),
      taken = [...Object.values(board), $("lines"), $("post"), $("clock"), $("nav"), root.querySelector("header")].map((e) =>
        e.getBoundingClientRect(),
      );
    // the booths themselves, with their roofs
    for (const id of Object.keys(board)) {
      const [x, z] = map.plan.at[id],
        hx = x + (tall ? aside(x) : 0),
        hz = z - setBack(id, tall),
        half = id === "home" ? 1.6 : 2,
        [l, t] = px(hx - half, 2.8, hz - 1),
        [r, b] = px(hx + half, 0, hz + 1);
      taken.push({ left: l, top: t, right: r, bottom: b });
    }
    const free = (x, y) =>
      x - w / 2 > 6 &&
      x + w / 2 < W - 6 &&
      y < H - 6 &&
      !taken.some((q) => x - w / 2 < q.right + 4 && q.left - 4 < x + w / 2 && y - h < q.bottom + 4 && q.top - 4 < y);
    const beside = () => {
      const spots = [];
      // rows between the porch and the road's end, starting in the middle, each as wide as the field is there
      const [x, z] = map.plan.at.home,
        [porch, base] = px(x + 1.9, 0, z - setBack("home", tall) + 1),
        [dot, level] = px(x + 0.95, 0, z),
        middle = (base + level + h) / 2;
      for (let k = 0; k < 14; k++) {
        const y = middle + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 7,
          from = y - h < base + 5 ? porch : dot,
          to = y > clock.top - 6 ? clock.left : W - 10;
        if (to - from < w + 8) continue;
        spots.push([(from + to) / 2, y]);
        spots.push([Math.min(porch + 8 + w / 2, to - w / 2 - 4), y]); // tight, but clear of the porch
      }
      return spots.find(([x, y]) => free(x, y));
    };
    let spot = !tall && beside();
    if (!spot && !tall && W > 1100) {
      // a narrow field: the sign leaves out the shortcut
      n.classList.add("short");
      w = n.offsetWidth;
      spot = beside();
      if (!spot) {
        n.classList.remove("short");
        w = n.offsetWidth;
      }
    }
    const spots = [];
    spots.push([clock.left - 22 - w / 2, clock.bottom - 34], [(clock.left + clock.right) / 2, clock.top - 26]);
    for (let x = clock.left - 22 - w / 2; x > w / 2; x -= 16) spots.push([x, H - 14]);
    spot ||= spots.find(([x, y]) => free(x, y));
    n.classList.toggle("nowhere", !spot);
    $("seek-pole").classList.toggle("nowhere", !spot);
    map.seek.visible = !!spot;
    if (!spot) return;
    const [x, y] = spot;
    // The point on the ground under the sign.
    const ray = new THREE.Vector3((x / W) * 2 - 1, 1 - ((y + 20) / H) * 2, 0.5).unproject(camera).sub(camera.position),
      k = -camera.position.y / ray.y,
      gx = camera.position.x + ray.x * k,
      gz = camera.position.z + ray.z * k,
      y0 = px(gx, 0, gz)[1],
      tall1 = y0 - px(gx, 1, gz)[1],
      up = Math.max(0.2, (y0 - y) / tall1), // the board's lower edge
      top = (y0 - y + h / 2) / tall1; // out of sight behind it
    // Near the edges of the picture a pole seems to lean outward, so it is tilted until it looks upright.
    let lean = 0;
    for (let i = 0; i < 5; i++) {
      const off = px(gx - Math.sin(lean) * top, Math.cos(lean) * top, gz)[0] - x,
        one = px(gx + 1, top, gz)[0] - px(gx, top, gz)[0];
      lean += off / one / top;
    }
    map.seek.position.set(gx, 0, gz);
    map.seek.rotation.z = lean;
    map.seek.scale.y = top;
    map.seek.userData.high = n.offsetHeight;
    map.seek.userData.board = [gx - Math.sin(lean) * up, Math.cos(lean) * up, gz];
  }
  function resize() {
    // A window can be almost nothing for a moment while it is dragged or folded away. Drawing for that
    // would divide by zero, so the last good size is kept until there is room again.
    if (innerWidth < 120 || innerHeight < 120) {
      if (W) return;
    }
    W = Math.max(120, innerWidth);
    H = Math.max(120, innerHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // The booth is drawn at one size: as tall as the window allows, never more than a set height, and
    // never taller because the window got narrower. Narrower windows crop the scenery at the sides.
    const onPhone = W <= 760 && !low();
    // An upright phone looks at the shelf from close by. Above the roof there is room for the way back,
    // below the booth for the norry, and under that for the cloud and the clock.
    margin = H < 700 ? 20 : 28; // the same above the name and below the cloud
    raised = onPhone ? 0.4 : 0;
    const above = H < 700 ? 126 : W > 500 ? 150 : 140; // the name, the menu and the way back
    place.part(raised, onPhone ? 0.15 : 0, onPhone ? 0.8 : 1);
    scale = onPhone
      ? Math.min(72, W / 7.4, (H - above - BELOW - margin) / 8.25)
      : Math.min(H / (22.6 * LENS), 90 * Math.max(1, W / 1600), W / 13.4);
    far = H / scale / LENS;
    const wide = (wideNow = W / scale);
    strip = onPhone;
    slides = snug = onPhone;
    // Center on the station and the norry, then keep the booth's right side in, then its front post.
    midX = wide > 14.6 ? 1.55 : onPhone ? 4.7 : 8.85 - wide / 2;
    left = midX - wide / 2;
    right = midX + wide / 2;
    const [mw, mh] = map.plan.size;
    high = Math.max(mw / (W / H), mh * (low() ? 1.1 : 1)) / LENS;
    mapLook.set(map.plan.look[0], 0, map.plan.look[1]);
    root.classList.toggle("tall", !!tall);
    root.classList.toggle("tiny", W <= 760 && H < 700);
    if (onPhone && view === "station") {
      const spare = H - above - BELOW - margin - 6.95 * scale, // between the booth and the cloud
        drop = Math.max(1.3, Math.min(2.8, spare / scale)), // how far below the booth the track runs, in units
        top = above + 0.65 * scale + Math.max(0, spare - drop * scale) * 0.35,
        z = (far * drop) / (EYE - place.GROUND + drop),
        near = far / (far - z), // things this close look this much bigger
        broad = Math.min(Math.max(130, Math.min(230, W * 0.42)), ((drop + 3.4) * scale - 98) / 0.93),
        size = broad / (3.4 * near * scale),
        post = Math.max(54, Math.min(84, W * 0.15)); // the width of the mailbox
      field = {
        z,
        size,
        x: midX + (14 + post * 1.21 + broad * 0.33 - W / 2) / (near * scale), // right of the mailbox
        box: post / (1.1 * scale),
      };
      place.lay(z, size);
      camera.setViewOffset(W, H, 0, H / 2 - (5.3 - AIM) * scale - top, W, H);
    } else {
      field = null;
      place.lay(0, 1);
      camera.clearViewOffset();
    }
    {
      const m = field?.box;
      pole.visible = clump.visible = !!field;
      mailbox.scale.setScalar(m ?? 1);
      // at the left end of the booth, below the filters
      if (m) mailbox.position.set(left + 0.62 * m + 10 / scale, Math.min(place.GROUND + 1.3 * m, 2.3 - 58 / scale - 0.75 * m), -1.72);
      else mailbox.position.set(0.45, 1.72, -1.72);
      pole.position.copy(mailbox.position);
      pole.scale.copy(mailbox.scale);
      if (m) pole.scale.y = (mailbox.position.y - place.GROUND) / 1.55;
      clump.position.set(mailbox.position.x, 0, mailbox.position.z);
    }
    board0.position.x = 4.7;
    camera.updateProjectionMatrix();
    boards = view === "map" && !low();
    root.classList.toggle("boards", boards);
    map.boards.visible = boards;
    map.mail.visible = boards && (!tall || H >= 620);
    $("mailbox").hidden = !map.mail.visible;
    if (!boards && view === "map") $("lines").style.transform = "";
    if (view === "map") {
      fitMap();
      fitSigns();
    }
    const hh = (high * 0.7 * LENS) / 2,
      hw = (hh * W) / H;
    veilClouds.position.set(mapLook.x, high * Math.sin(PITCH), mapLook.z + high * Math.cos(PITCH));
    veilClouds.rotation.x = -PITCH;
    map.clouds.forEach((c) => {
      const m = c[0];
      if (!m.userData.at) return;
      const [x, y, w] = m.userData.at;
      m.scale.setScalar(w * Math.min(hw, hh * 1.5) * 1.25); // a wide window gets no deeper clouds
      m.position.set(x * hw, y * hh, -high * 0.7);
      c[1] = x * hw;
    });
    place.layout(midX, snug ? 0.9 : W <= 1200 && !low() ? wide / 2 - 0.95 : -1.32, far);
    hangClouds();
    // Books only need cutting off at the shelf's ends when the row slides.
    edge[0].constant = slides ? -SHELF[0] : 1e3;
    edge[1].constant = slides ? SHELF[1] : 1e3;
    if (section) arrange(true);
    if (map.plan) {
      // each sign's button also covers its booth, so the booth itself can be pointed at and tapped
      const unit = H / (high * LENS);
      for (const n of Object.values(board)) {
        n.style.setProperty("--booth-w", (tall ? 3.6 : 3.9) * unit + "px");
        n.style.setProperty("--booth-h", 3.5 * unit + "px");
      }
    }
    const k = Math.min(1, sheet / Math.max(W, H));
    brush.resize(Math.round(W * k), Math.round(H * k));
    painted = -1e9;
    manner = null;
    spoken = "";
  }
  on("resize", resize);
  // The lines can wrap or change after the first drawing, which changes the room the map has.
  const legendSize = new ResizeObserver(() => view === "map" && !moving && resize());
  legendSize.observe($("lines"));
  // the name grows when its letters finish loading, and its cloud has to follow
  legendSize.observe(root.querySelector("header"));
  legendSize.observe($("nav"));
  signal.addEventListener("abort", () => legendSize.disconnect());
  // On a slower computer, paint on a smaller sheet instead of falling behind.
  let slow = 0,
    sheet = 1500;
  function pace(s) {
    if (document.hidden || s > 0.9) return;
    slow = slow * 0.95 + s * 0.05;
    if (slow > 0.055 && sheet > 700) {
      sheet = Math.max(700, sheet - 400);
      slow = 0.02;
      renderer.setPixelRatio(sheet > 1000 ? 1 : 0.8);
      resize();
    }
  }
  function frame(now) {
    if (signal.aborted) return;
    requestAnimationFrame(frame);
    const real = Math.max(0, Math.min(1, (now - last) / 1000 || 0.016)),
      dt = Math.min(0.05, real);
    last = now;
    pace(real);
    if (upright() !== tall && !moving && !ride) turnMap();
    const still = calm.matches;
    clock += still ? 0 : dt;
    if (!still) drift.lerp(new THREE.Vector2(mouse.x / W - 0.5, mouse.y / H - 0.5), 0.02);
    let every = still ? 1e9 : 83;
    if (light.k < 1) {
      light.t = (light.t ?? 0) + real / 1.5;
      every = 0;
      blend(Math.min(1, light.t));
    } else light.t = 0;
    if (view === "map") {
      if (ride) {
        ride.s = Math.min(1, ride.s + real / ride.time);
        if (hurry) ride.s = 1;
        const u = ride.s,
          e = u * u * (3 - 2 * u) * ride.len.at(-1);
        let i = 1;
        while (i < ride.len.length - 1 && ride.len[i] < e) i++;
        const a = ride.pts[i - 1],
          b = ride.pts[i],
          t = Math.min(1, (e - ride.len[i - 1]) / (ride.len[i] - ride.len[i - 1] || 1));
        at.x = a.x + (b.x - a.x) * t;
        at.z = a.y + (b.y - a.y) * t;
        const turn = Math.atan2(b.y - a.y, b.x - a.x);
        at.dir = turn;
        if (ride.s >= 1) {
          const d = ride.done;
          ride = null;
          d();
        }
      }
      zoom += (zoomTo - zoom) * (still ? 1 : 1 - Math.exp(-real * 3.4));
      const z = zoom * zoom * (3 - 2 * zoom);
      look.copy(mapLook).lerp(tmp.set(at.x, 0.6, at.z - 1), z * 0.9);
      const d = high * (1 - 0.58 * z);
      camera.position.set(
        look.x + drift.x * 0.6,
        look.y + d * Math.sin(PITCH),
        look.z + d * Math.cos(PITCH) + drift.y * 0.4,
      );
      camera.lookAt(look);
      camera.updateMatrixWorld();
      sky.position.copy(camera.position);
      sky.quaternion.copy(camera.quaternion);
      if (Math.abs(zoom - zoomTo) > 0.004) every = 0;
      const size = tall ? 0.5 : 0.56;
      seat.position.set(at.x, 0.42 + (ride ? Math.abs(Math.sin(clock * 17)) * 0.03 : 0), at.z + 0.15);
      seat.rotation.set(-0.42, 0, 0);
      seat.scale.setScalar(size);
      const s = Math.sin(at.dir),
        c = Math.cos(at.dir);
      cart.rotation.y = -Math.atan2(s, Math.abs(c) < 0.01 ? 0.01 : Math.abs(c)) * 0.8;
      // it faces the way the norry is going, and turns back to you when it stops
      const face = 0.1 + (ride ? c * 0.95 : 0);
      shiba.dog.rotation.y += (face - shiba.dog.rotation.y) * (still ? 1 : 1 - Math.exp(-real * 9));
      for (const id of Object.keys(board)) {
        const [a, b] = px(...signAt(id));
        board[id].style.transform = `translate(${a}px,${b}px) translate(-50%,0)`;
      }
      {
        const [a, b] = px(map.post.position.x, map.post.scale.y, map.post.position.z + 0.1);
        $("post").style.transform = `translate(${a}px,${b}px) translate(-50%,-100%) rotate(-4deg)`;
        if (boards) {
          const [c] = px(map.boards.position.x, 0, map.boards.position.z),
            [, d] = px(map.boards.position.x, 1, map.boards.position.z + 0.1);
          $("lines").style.transform = `translate(${c}px,${d}px) translate(-50%,-100%)`;
        }
        {
          const [a, b] = px(...(map.seek.userData.board || [0, 0, 0]));
          // not a transform, so that the board can swing around its own middle
          $("seek").style.translate = `calc(${a}px - 50%) calc(${b + 2}px - 100%)`;
          // the top of the pole stands still behind the board
          $("seek-pole").style.translate = `calc(${a}px - 50%) ${b - 4 - (map.seek.userData.high || 0)}px`;
        }
        if (!$("mailbox").hidden) {
          // the button is the box itself; its words sit on the front
          const box = mapBoxes[tall];
          if (now - painted > every)
            box.rotation.z = !still && $("mailbox").matches(":hover, :focus-visible") ? Math.sin(clock * 26) * 0.05 : 0;
          const half = 0.62 * box.scale.x * (H / (high * LENS)),
            [x, y] = px(...box.localToWorld(new THREE.Vector3(0, 0.11, 0.21)).toArray());
          Object.assign($("mailbox").style, {
            transform: `translate(${x - half}px,${y - 24}px) rotate(${-box.rotation.z}rad)`,
            width: half * 2 + "px",
            height: "48px",
          });
        }
      }
    } else {
      camera.position.set(midX + drift.x * 0.5, EYE - drift.y * 0.25, far);
      camera.lookAt(midX, AIM, 0);
      camera.updateMatrixWorld();
      if (roll) {
        roll *= Math.exp(-real * 3.6);
        if (roll < 0.012) roll = 0;
        every = 0;
      }
      const size = field ? field.size : Math.min(1, wideNow / 12.6),
        sx = (field ? field.x : Math.max(-3.5, left + 1.75 * size)) - roll * 9;
      seat.position.set(
        sx,
        (field ? place.GROUND + (0.83 + 0.22) * size : (size - 1) * 0.83) + Math.abs(Math.sin(sx * 5)) * 0.03 * Math.min(1, roll * 5),
        field ? field.z : 0,
      );
      seat.rotation.set(0, 0, 0);
      seat.scale.setScalar(size);
      place.cart.scale.setScalar(size);
      shiba.dog.rotation.y = 0.16 + Math.min(0.5, roll * 2);
      place.cart.position.copy(seat.position);
      for (const b of section.books) {
        const up = lifted.includes(b) || peeked === b || open === b,
          m = b.mesh.position,
          k = still ? 1 : 1 - Math.exp(-dt * 11),
          dull = rides(b) ? 0 : 1;
        // The opened book goes from the shelf to the shiba's paws, and back when it is closed.
        b.fly = still ? +(open === b) : Math.max(0, Math.min(1, b.fly + (open === b ? real : -real) / FLIGHT));
        if (b.fly > 0.97 && inPaws !== b) {
          inPaws = b;
          shiba.hold(b.color);
        } else if (inPaws === b && open !== b) inPaws = null;
        b.mesh.visible = inPaws !== b;
        const e = b.fly * b.fly * (3 - 2 * b.fly),
          p = seat.position;
        b.home ??= new THREE.Vector3(...b.to);
        b.home.x += (b.to[0] - b.home.x) * k;
        b.home.y += (b.to[1] - b.home.y) * k;
        b.home.z += (b.to[2] + (up ? 0.5 : dull === 1 ? -0.35 : 0) - b.home.z) * k;
        m.set(
          mixV(b.home.x, p.x, e),
          mixV(b.home.y, p.y + 0.4 * size, e) + Math.sin(e * Math.PI) * 0.5,
          mixV(b.home.z, p.z + 1.5 * size, e),
        );
        b.mesh.scale.setScalar(mixV(1, 0.5 * size, e));
        if (Math.abs(b.mesh.material[4].uniforms.fade.value - dull) > 0.002)
          b.mesh.material.forEach((q) => {
            q.uniforms.fade.value += (dull - q.uniforms.fade.value) * k;
          });
        const [x0, y0] = px(b.home.x - b.w / 2, b.home.y + b.h, b.home.z + 0.36),
          [x1, y1] = px(b.home.x + b.w / 2, b.home.y, b.home.z + 0.36);
        Object.assign(b.btn.style, {
          transform: `translate(${x0}px,${y0}px)`,
          width: x1 - x0 + "px",
          height: y1 - y0 + "px",
          pointerEvents: slides && (b.home.x < SHELF[0] || b.home.x > right) ? "none" : "",
        });
      }
      {
        // the tags hang from the board the books stand on
        const [a, b] = px(Math.min(4.7, (Math.max(left, 1) + Math.min(right, 8.4)) / 2), 1.9 + raised, -3.42);
        $("lines").style.transform = `translate(${a}px,${b + 6}px) translate(-50%,0)`;
        const { x: mx, y: my, z: mz } = mailbox.position,
          ms = mailbox.scale.x,
          [x0, y0] = px(mx - 0.57 * ms, my + 0.64 * ms, mz + 0.12),
          [x1, y1] = px(mx + 0.57 * ms, my - (field ? 0.2 : 0.92) * ms, mz + 0.12);
        Object.assign($("mail").style, {
          transform: `translate(${x0}px,${y0}px)`,
          width: Math.max(44, x1 - x0) + "px",
          height: y1 - y0 + "px",
        });
        // the way back to the map is painted with the scenery; the button lies on its board. On an upright
        // phone the booth fills the width, so the arrow stands behind it and looks over the roof.
        const size = Math.max(1, 13.5 / (0.33 * scale));
        place.back.scale.set(size, size, 1);
        if (strip) place.back.position.set(left + 1.42 * size - 0.4, 7.05, -5.6);
        else place.back.position.set(-0.98 - (size - 1), 3.55, -3.1);
        // The words are nailed to the board: both tilt together, and only when the scenery is repainted.
        if (now - painted > every)
          place.backBoard.rotation.z = !still && $("back").matches(":hover, :focus-visible") ? Math.sin(clock * 5) * 0.03 : 0;
        const at = place.back.position,
          [bx, by] = px(at.x - 1.25 * size, at.y + 0.36 * size, at.z),
          [ex, ey] = px(at.x + 1.17 * size, at.y - 0.36 * size, at.z),
          tallEnough = Math.max(44, ey - by);
        Object.assign($("back").style, {
          transform: `translate(${bx}px,${(by + ey - tallEnough) / 2}px) rotate(${-place.backBoard.rotation.z}rad)`,
          width: ex - bx + "px",
          height: tallEnough + "px",
          fontSize: ((ex - bx) / 2.42) * 0.315 + "px",
        });
        // it wobbles a little when pointed at
        mailbox.rotation.z = !still && $("mail").matches(":hover, :focus-visible") ? Math.sin(clock * 26) * 0.035 : 0;
        const [c, d] = [Math.max(26, px(0.5, 2.95, -3.4)[0]), px(0.5, 2.95 + raised, -3.4)[1]];
        $("prev").style.transform = `translate(${c}px,${d}px) translate(-50%,-50%)`;
        $("next").style.transform = `translate(${Math.min(W - 26, px(8.5, 2.95, -3.4)[0])}px,${d}px) translate(-50%,-50%)`;
      }
    }
    {
      // a button the shape of the shiba, so it can be greeted by mouse, touch and keyboard
      const s = seat.scale.x,
        p = seat.position,
        [x0, y0] = px(p.x - 1.05 * s, p.y + (view === "map" ? 2.75 : 3.15) * s, p.z),
        [x1, y1] = px(p.x + 1.05 * s, p.y, p.z),
        wide = Math.max(44, x1 - x0);
      Object.assign($("shiba").style, {
        transform: `translate(${(x0 + x1 - wide) / 2}px,${y0}px)`,
        width: wide + "px",
        height: Math.max(44, y1 - y0) + "px",
      });
      if (view === "station" && !manner) {
        // room over its head: under the name, and left of the booth's roof
        const roofLeft = px(-0.9, 5, 0)[0],
          sky = y0 - root.querySelector("header").getBoundingClientRect().bottom,
          dogRight = x1 + roll * 9 * scale;
        manner = strip ? "below" : !low() && sky > 186 ? "above" : "beside";
        const wide =
          manner === "below"
            ? $("clock").getBoundingClientRect().left - 58 // centered, or beside the clock when there is no room
            : manner === "above"
              ? Math.max(190, Math.min(270, roofLeft - 40))
              : Math.min(560, $("clock").getBoundingClientRect().left - dogRight - 76);
        $("cloud").style.maxWidth = wide + "px";
      } else if (view === "map" && !spoken) $("cloud").style.maxWidth = Math.min(230, W * 0.5) + "px";
      hover(x0, y0, x1, y1);
    }
    shiba.update(dt, {
      reading: !!inPaws,
      happy: hello,
      target: open
        ? now - mouse.at < 900
          ? mouse
          : null
        : view === "map"
          ? now - mouse.at < 6000 && !ride
            ? mouse
            : { x: W * (0.5 + (ride ? Math.cos(at.dir) * 0.3 : 0)), y: H * 0.75 }
          : now - mouse.at < 6000
            ? mouse
            : null,
      still,
      camera,
      W,
      H,
    });
    // The scenery is repainted twelve times a second, like drawings on film; the shiba moves on every frame.
    if (now - painted > every) {
      painted = now;
      time.value = clock;
      if (view === "map") map.update(clock);
      else place.update(clock);
      brush.paint(view === "map" ? map.scene : place.scene, camera);
    }
    renderer.setRenderTarget(null);
    renderer.clear();
    brush.show();
    renderer.clearDepth();
    renderer.render(front, camera);
  }
  [at.x, at.z] = map.plan.start[0];
  const start = named();
  if (start) {
    here = start.id;
    hurry = true;
    [at.x, at.z] = map.plan.at[here];
    section = start;
    enter(here);
    seen.add(here);
    greet();
  } else {
    setView("map");
    shine();
    stops();
    let met = true;
    try {
      met = !!localStorage.getItem("world-met");
      localStorage.setItem("world-met", "1");
    } catch {}
    say(met ? where() : "Pick a booth and I will take you there");
  }
  requestAnimationFrame(frame);
  ready = performance.now() + 1200;
  $("wait").classList.add("gone");
  root.dataset.ready = "true";
}
