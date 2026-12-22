import * as THREE from "three";
import { sort, NAMES } from "./sorting.js";
import { Brush, drawn, ink, time, mood, sunDirection, canvasTexture } from "./paint.js";
import { buildScenery, lookAt, HOME } from "./scenery.js";
import { createShiba } from "./shiba.js";
import { buildMap, route, PLANS, LINE_COLORS } from "./map.js";

export const LINES = { develop: "Development", design: "Design", leadership: "Leadership", story: "Story" };

// Brings the painted map to life inside `root`. Resolves once the first picture is up.
// `signal` stops the drawing, removes the listeners and frees the graphics memory.
export async function start(root, { stations: STATIONS, signal }) {
  const model = await fetch("/world/shiba.json", { signal }).then((r) => r.json());
  const on = (type, fn, capture = false) => window.addEventListener(type, fn, { signal, capture });
  const photo = (path, width) => `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=75`;
  const $ = (id) => root.querySelector(`#world-${id}`),
    el = (tag, props = {}, ...kids) => {
      const n = Object.assign(document.createElement(tag), props);
      n.append(...kids.filter(Boolean));
      return n;
    };
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    small = innerWidth < 760;
  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
    when = (b) => (!b.date ? "" : `${MONTHS[b.date[1] - 1]} ${b.date[0]}`),
    age = (b) => (!b.date ? 0 : b.date[0] * 1e5 + b.date[1] * 1e3 + (b.date[2] ?? 0) * 10 + (b.date[3] ?? 0));
  const newest = (a, b) => age(b) - age(a) || a.title.localeCompare(b.title),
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
    PAINTS = [
      "#6F8F80",
      "#B25B4A",
      "#D3A65E",
      "#5C7A90",
      "#8B7190",
      "#C28A66",
      "#748B5C",
      "#D9C08D",
      "#4C6B71",
      "#A66F5B",
      "#93A7AE",
      "#80614D",
      "#BFA66C",
      "#9C8A5A",
    ];

  const renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  await Promise.race([
    Promise.all(
      ['600 40px "Klee One"', '40px "Moul"'].map((f) =>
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
  const place = buildScenery({ small: small || innerWidth < innerHeight }),
    map = buildMap({ ...place, small }, innerWidth < innerHeight ? PLANS.tall : PLANS.wide),
    brush = new Brush(renderer),
    camera = new THREE.PerspectiveCamera(24, 1, 1, 200),
    front = new THREE.Scene();
  const shiba = createShiba(model);
  const seat = new THREE.Group();
  front.add(seat);
  seat.add(shiba.dog);
  const rack = new THREE.Group();
  front.add(rack);
  shiba.dog.rotation.y = 0.16;
  let tall = false,
    lift = 0,
    W = 0,
    H = 0,
    last = 0,
    painted = -1e9,
    clock = 0;
  const signs = {};
  let plate;
  {
    // Station sign
    const g = new THREE.BoxGeometry(2.7, 0.79, 0.08),
      side = drawn("#8A6B52");
    plate = drawn("#fff", { map: canvasTexture(4, 4, () => {}), tint: [0.8, 0.76, 0.8], dim: 0.3 });
    const m = new THREE.Mesh(g, [side, side, side, side, plate, side]);
    m.position.set(4.7, 4.86, -1.92);
    m.add(new THREE.Mesh(g, ink(0.018)));
    rack.add(m);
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
      g.font = '88px "Moul", "Noto Serif Khmer", serif';
      g.fillText(s.khmer, w / 2, 148);
      g.font = '600 66px "Klee One", cursive';
      g.fillText(s.name, w / 2, 248);
    }));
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
      light = c.getHSL({}, THREE.SRGBColorSpace).l > 0.6;
    return canvasTexture(160, 330, (g, w, h) => {
      g.fillStyle = color;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.1;
        g.fillStyle = i % 2 ? "#fff" : "#20130c";
        g.fillRect(Math.random() * w, Math.random() * h, 6, 90);
      }
      g.globalAlpha = 1;
      g.fillStyle = light ? "#4A3B30" : "#F6EAD0";
      g.fillRect(16, 26, w - 32, 4);
      g.fillRect(16, h - 52, w - 32, 4);
      g.textAlign = "center";
      g.font = '600 24px "Klee One", cursive';
      g.fillText(b.date ? b.date[0] : "", w / 2, h - 20);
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
      while (Math.max(...lines.map((s) => fit(s, z))) > 230) z--;
      lines.forEach((s, i) => g.fillText(s, 0, (lines.length - 1 - 2 * i) * -z * 0.56));
      g.restore();
    });
  }
  const where = () => (tall ? "Where to?" : "Where shall we go?");
  const perRow = (n) => (n > 7 ? Math.ceil(n / 2) : n);
  function spot(i) {
    const n = order.length,
      per = perRow(n),
      row = Math.floor(i / per),
      inRow = row ? n - per : per,
      step = Math.min(1.02, 6.95 / per);
    return [4.7 + ((i % per) - (inRow - 1) / 2) * step, row ? -0.02 : 2.06, -3.72];
  }
  function stock(s) {
    section = s;
    books.clear();
    $("books").replaceChildren();
    how = null;
    plate.uniforms.map.value = paintSign(s);
    order = s.algorithm ? shuffle(s.books, SEEDS[s.id]) : [...s.books];
    const per = perRow(order.length),
      w0 = Math.min(1.02, 6.95 / per) - 0.05;
    s.books.forEach((b, i) => {
      const color = PAINTS[(i * 5 + s.id.length) % PAINTS.length],
        w = w0 * (0.88 + 0.12 * Math.abs(Math.sin(i * 3.1))),
        h = 1.5 + 0.26 * Math.abs(Math.sin(i * 2.3 + 1)),
        g = new THREE.BoxGeometry(w, h, 0.72).translate(0, h / 2, 0),
        plain = drawn(color, { dim: 0.35 }),
        paper = drawn("#E9DDC2", { dim: 0.35 });
      b.color = color;
      b.h = h;
      b.w = w;
      b.mesh = new THREE.Mesh(g, [
        plain,
        plain,
        paper,
        plain,
        drawn("#fff", { map: spine(b, color), dim: 0.12, tint: [0.84, 0.78, 0.82] }),
        plain,
      ]);
      b.mesh.add(new THREE.Mesh(g, ink(0.02)));
      books.add(b.mesh);
      b.btn = el("button", {
        type: "button",
        className: "book",
        ariaLabel: [b.title, when(b)].filter(Boolean).join(", "),
        onclick: () => show(b),
        onpointermove: (e) =>
          e.pointerType === "mouse" && performance.now() > ready && peeked !== b && peek(b),
        onpointerleave: () => peek(null),
        onfocus: () => b.btn.matches(":focus-visible") && peek(b),
        onblur: () => peek(null),
      });
    });
    arrange(true);
    if (line && s.books.some((b) => b.lines.includes(line))) gather(true);
    else line = null;
    legend();
  }
  function arrange(now) {
    order.forEach((b, i) => {
      b.to = spot(i);
      if (now) b.mesh.position.set(...b.to);
    });
    $("books").replaceChildren(...order.map((b) => b.btn));
  }
  const rides = (b) => !line || b.lines.includes(line),
    matches = () => order.filter(rides);
  function gather(now) {
    order = [...matches(), ...order.filter((b) => !rides(b))];
    arrange(now);
  }
  let ready = 0,
    peeked = null,
    lifted = [];

  // ---------- The thought cloud: one line at a time ----------
  const low = () => innerHeight < 480 && innerWidth > innerHeight; // a phone on its side
  const tailBelow = () => view === "map" || !(tall || low());
  function shape() {
    const box = $("cloud"),
      w = box.offsetWidth,
      h = box.offsetHeight,
      nx = Math.round(w / 58),
      ny = Math.max(1, Math.round(h / 52)),
      dx = w / nx,
      dy = h / ny;
    let d = "M0 0";
    const go = (n, x, y) => {
      for (let i = 0; i < n; i++) {
        const r = Math.abs(x || y) * (0.52 + 0.08 * Math.sin(i * 2.3 + n));
        d += `a${r} ${r} 0 0 1 ${x} ${y}`;
      }
    };
    go(nx, dx, 0);
    go(ny, 0, dy);
    go(nx, -dx, 0);
    go(ny, 0, -dy);
    box.firstElementChild.innerHTML = `<path d="${d}Z"/>${view === "map" && map.plan === PLANS.tall ? `<circle cx="-14" cy="${h * 0.62}" r="5"/>` : view === "map" ? `<circle cx="${w * 0.5}" cy="${h + 26}" r="6"/>` : low() ? `<circle cx="${w + 16}" cy="${h * 0.45}" r="5"/>` : tall ? `<circle cx="-30" cy="${h * 0.62}" r="7"/><circle cx="-46" cy="${h * 0.7}" r="4"/>` : `<circle cx="${w * 0.5}" cy="${h + 38}" r="8"/><circle cx="${w * 0.5 - 8}" cy="${h + 58}" r="4.5"/>`}`;
  }
  const cloudSize = new ResizeObserver(shape);
  cloudSize.observe($("cloud"));
  signal.addEventListener("abort", () => cloudSize.disconnect());
  const say = (text, ...links) => {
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
      );
  }; // the same buttons stay put, so a click is never lost mid-sort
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
      return say(line ? (tall ? `${LINES[line]} line` : `The ${LINES[line]} line. Where to?`) : where());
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
        if (k === "story") return view === "map";
        if (view === "map") return true;
        const n = section.books.filter((b) => b.lines.includes(k)).length;
        return n > 0 && n < section.books.length;
      });
    $("lines").replaceChildren(
      ...keys.map((k) => {
        const n = el("button", { type: "button", onclick: () => choose(k) }, swatch(k), LINES[k]);
        n.setAttribute("aria-pressed", line === k);
        return n;
      }),
      ...(view === "map"
        ? []
        : [
            el("button", {
              type: "button",
              className: "back",
              textContent: "back to the map",
              onclick: () => go(null),
            }),
          ]),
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
  const board = Object.fromEntries(
    STATIONS.map((s) => {
      const n = el(
        "button",
        { type: "button", className: "stop", onclick: () => go(s.id) },
        el("b", { textContent: s.name }),
        el("span"),
      );
      $("stops").append(n);
      return [s.id, n];
    }),
  );
  function stops() {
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
    $("stops").hidden = v !== "map";
    legend();
    [...$("nav").children].forEach((n) =>
      n.setAttribute("aria-current", v === "station" && n.dataset.id === section?.id),
    );
    painted = -1e9;
    resize();
  }
  async function go(id) {
    if (moving || busy || (view === "station" && id === section.id)) return;
    if (open) close();
    peek(null);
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
      $("cloud").classList.toggle("away", !!id);
      await wait(60);
      await veil(false);
    }
    if (!id) {
      moving = false;
      root.classList.remove("moving");
      return say(line ? (tall ? `${LINES[line]} line` : `The ${LINES[line]} line. Where to?`) : where());
    }
    $("cloud").classList.add("away");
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
    $("title").textContent = STATIONS.find((s) => s.id === id).name;
    await veil(true);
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
    $("cloud").classList.remove("away");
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
  const picture = (b, i, cls = "") =>
    b.images[i]
      ? el("img", { src: photo(b.images[i], 1080), alt: `${b.title}, picture ${i + 1}`, className: cls })
      : el("div", { className: "none", textContent: "No picture yet" });
  const px = (x, y, z) => {
    const v = new THREE.Vector3(x, y, z).project(camera);
    return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
  };
  function peek(b) {
    peeked = b && !busy && !open ? b : null;
    $("peek").hidden = !peeked;
    if (!peeked) return;
    const [x, y] = px(b.to[0], b.to[1] + b.h + lift, -3.3),
      p = $("peek");
    p.replaceChildren(picture(b, 0), el("p", { textContent: b.title }));
    p.style.left = Math.max(10, Math.min(innerWidth - 290, x - 135)) + "px";
    p.style.top = Math.max(10, y - 235) + "px";
  }
  function show(b) {
    if (busy || moving) return;
    peek(null);
    open = b;
    const big = el("div"),
      row = el(
        "div",
        { className: "small" },
        ...b.images.map((f, i) =>
          el(
            "button",
            { type: "button", ariaLabel: `Picture ${i + 1}`, onclick: () => pick(i) },
            el("img", { src: photo(f, 256), alt: "" }),
          ),
        ),
      ),
      pick = (i) => {
        big.replaceChildren(picture(b, i, "big"));
        [...row.children].forEach((t, j) => t.setAttribute("aria-pressed", i === j));
      };
    pick(0);
    $("page").replaceChildren(
      big,
      ...(b.images.length > 1 ? [row] : []),
      el("h2", { textContent: b.title }),
      el("p", { className: "when", textContent: [b.where, when(b)].filter(Boolean).join(", ") }),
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
      el(
        "div",
        { className: "links" },
        b.url
          ? el("a", {
              href: b.url,
              textContent: b.url.includes("github") ? "see the pull request" : "read more",
            })
          : null,
        el("button", {
          type: "button",
          textContent: "next book",
          onclick: () => {
            const l = matches();
            show(l[(l.indexOf(b) + 1) % l.length]);
          },
        }),
        el("button", { type: "button", textContent: "put it back", onclick: close }),
      ),
    );
    $("page").hidden = false;
    $("page").scrollTop = 0;
    $("page").focus({ preventScroll: true });
    $("cloud").classList.add("away");
  }
  function close() {
    const b = open;
    open = null;
    if (b && !moving) {
      const next = STATIONS.find((s) => !seen.has(s.id));
      say("Ready for another adventure?", next && [`to ${next.name}`, () => go(next.id)], [
        "stay here",
        greet,
      ]);
    }
    $("page").hidden = true;
    $("cloud").classList.remove("away");
    b?.btn.focus({ preventScroll: true });
    peek(null);
  }
  on("keydown", (e) => {
    if (e.key === "Escape" && open) close();
  });
  for (const s of STATIONS) {
    const n = el("button", { type: "button", textContent: s.name, onclick: () => go(s.id) });
    n.dataset.id = s.id;
    $("nav").append(n);
  }
  $("nav").append(
    el("a", { href: "/work", textContent: "List" }),
    el("a", { href: "/about#contact", textContent: "Contact" }),
  );

  // ---------- The clock ----------
  // Four quarters of a day. Until someone turns it, each station keeps its own hour.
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
    (view === "map" ? map : place).light(light);
    root.classList.toggle("night", !!(e > 0.5 ? b : a).night);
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
  const LENS = 2 * Math.tan((12 * Math.PI) / 180),
    PITCH = 0.74;
  let far = 0,
    eye = 0,
    midX = 0,
    high = 0;
  const look = new THREE.Vector3(),
    tmp = new THREE.Vector3(),
    veilClouds = new THREE.Group();
  map.scene.add(veilClouds);
  for (const [x, y, w, s] of innerWidth < innerHeight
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
  function resize() {
    W = innerWidth;
    H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    tall = W / H < 1;
    lift = tall ? 4.6 : 0;
    const units = tall ? Math.max(9.3 / (W / H), 16.5) : Math.max(22.6 * LENS, 14.6 / (W / H));
    far = units / LENS;
    const [mw, mh] = map.plan.size;
    high = Math.max(mw / (W / H), mh * (low() ? 1.1 : 1)) / LENS;
    midX = tall ? 4.7 : 1.55;
    eye = tall ? 3 : 2.75;
    if (tall && view === "station")
      camera.setViewOffset(W, H, 0, (-(units / 2 - 2.6 - eye) * H) / units, W, H);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const hh = (high * 0.7 * LENS) / 2,
      hw = (hh * W) / H;
    veilClouds.position.set(
      map.plan.look[0],
      high * Math.sin(PITCH),
      map.plan.look[1] + high * Math.cos(PITCH),
    );
    veilClouds.rotation.x = -PITCH;
    map.clouds.forEach((c) => {
      const m = c[0];
      if (!m.userData.at) return;
      const [x, y, w] = m.userData.at;
      m.scale.setScalar(w * hw * 1.25);
      m.position.set(x * hw, y * hh, -high * 0.7);
      c[1] = x * hw;
    });
    rack.position.y = lift;
    place.layout(tall, far);
    const k = Math.min(1, sheet / Math.max(W, H));
    brush.resize(Math.round(W * k), Math.round(H * k));
    painted = -1e9;
    shape();
  }
  on("resize", resize);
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
    const real = Math.min(1, (now - last) / 1000 || 0.016),
      dt = Math.min(0.05, real);
    last = now;
    pace(real);
    const still = calm.matches;
    clock += still ? 0 : dt;
    if (!still) drift.lerp(new THREE.Vector2(mouse.x / W - 0.5, mouse.y / H - 0.5), 0.02);
    let every = still ? 1e9 : 83;
    const cloud = $("cloud").style;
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
      look.set(map.plan.look[0], 0, map.plan.look[1]).lerp(tmp.set(at.x, 0.6, at.z - 1), z * 0.9);
      const d = high * (1 - 0.58 * z);
      camera.position.set(
        look.x + drift.x * 0.6,
        look.y + d * Math.sin(PITCH),
        look.z + d * Math.cos(PITCH) + drift.y * 0.4,
      );
      camera.lookAt(look);
      camera.updateMatrixWorld();
      if (Math.abs(zoom - zoomTo) > 0.004) every = 0;
      const size = tall ? 0.5 : 0.56;
      seat.position.set(at.x, 0.42 + (ride ? Math.abs(Math.sin(clock * 17)) * 0.03 : 0), at.z + 0.15);
      seat.rotation.set(-0.42, 0, 0);
      seat.scale.setScalar(size);
      const s = Math.sin(at.dir),
        c = Math.cos(at.dir);
      cart.rotation.y = -Math.atan2(s, Math.abs(c) < 0.01 ? 0.01 : Math.abs(c)) * 0.8;
      shiba.dog.rotation.y = 0.1 + (ride ? c * 0.55 : 0);
      for (const s of STATIONS) {
        const [x, z] = map.plan.at[s.id],
          [a, b] = px(
            x + (map.plan === PLANS.tall ? 2.75 : 0),
            0,
            z +
              (map.plan === PLANS.tall
                ? 0.85
                : ["opensource", "education", "internships"].includes(s.id)
                  ? 0.7
                  : 1.0),
          );
        board[s.id].style.transform = `translate(${a}px,${b}px) translate(-50%,0)`;
      }
      const aside = map.plan === PLANS.tall,
        [hx, hy] = aside ? px(4.5, 0, 6.5) : px(at.x, 2.6 * size * 1.25, at.z - 0.2);
      cloud.left = Math.max(90, Math.min(W - (aside ? 72 : 90), hx)) + "px";
      cloud.top = hy - 30 + "px";
    } else {
      camera.position.set(midX + drift.x * 0.5, eye - drift.y * 0.25, far);
      camera.lookAt(midX, tall ? eye : 2.62, 0);
      camera.updateMatrixWorld();
      if (roll) {
        roll *= Math.exp(-real * 3.6);
        if (roll < 0.012) roll = 0;
        every = 0;
      }
      const sx = (tall ? 2.05 : -2.75) - roll * 9;
      seat.position.set(sx, Math.abs(Math.sin(sx * 5)) * 0.03 * Math.min(1, roll * 5), 0);
      seat.rotation.set(0, 0, 0);
      seat.scale.setScalar(1);
      shiba.dog.rotation.y = 0.16 + Math.min(0.5, roll * 2);
      place.cart.position.copy(seat.position);
      for (const b of section.books) {
        const up = lifted.includes(b) || peeked === b || open === b,
          m = b.mesh.position,
          k = still ? 1 : 1 - Math.exp(-dt * 11),
          dull = rides(b) ? 0 : 1;
        m.x += (b.to[0] - m.x) * k;
        m.y += (b.to[1] - m.y) * k;
        m.z += (b.to[2] + (up ? 0.5 : dull === 1 ? -0.35 : 0) - m.z) * k;
        if (Math.abs(b.mesh.material[4].uniforms.fade.value - dull) > 0.002)
          b.mesh.material.forEach((q) => {
            q.uniforms.fade.value += (dull - q.uniforms.fade.value) * k;
          });
        const [x0, y0] = px(m.x - b.w / 2, m.y + b.h + lift, m.z + 0.36),
          [x1, y1] = px(m.x + b.w / 2, m.y + lift, m.z + 0.36);
        Object.assign(b.btn.style, {
          transform: `translate(${x0}px,${y0}px)`,
          width: x1 - x0 + "px",
          height: y1 - y0 + "px",
        });
      }
      const [hx, hy] = low()
        ? [Math.max(100, px(seat.position.x - 1.5, 0, 0)[0] - 100), H * 0.68]
        : tall
          ? px(6.75, 1.35, 0)
          : px(seat.position.x + 0.1, 3.5, 0);
      cloud.left = (tall || low() ? hx : Math.max(160, hx)) + "px";
      cloud.top = hy - (tall || low() ? 0 : 40) + "px";
    }
    shiba.update(dt, {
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
  const start = STATIONS.find((s) => s.id === location.hash.slice(1));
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
    say(where());
  }
  requestAnimationFrame(frame);
  ready = performance.now() + 1200;
  $("wait").classList.add("gone");
  root.dataset.ready = "true";
}
