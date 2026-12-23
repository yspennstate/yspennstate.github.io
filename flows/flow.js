// Flow diagrams: the geometry (no DOM, tested in test/flows.test.js), the SVG drawing and the moving dots.
//
// model = { nodes: [{id, col, value, made, end, label}],
//           links: [{from, to, value, a, b, name, text, stripes: [{v, color, flag}]}] }
// value is in whole satoshis. made is what appears at the node itself (a starting coin, new coins of a block).
// A node with end set holds its value; every other node passes all of it on. a and b order the links leaving
// and entering a node.
(function (root) {
  "use strict";
  const sum = (xs) => xs.reduce((x, y) => x + y, 0);
  const smooth = (t) => t * t * (3 - 2 * t);
  const lerp = (p, q, s) => p + (q - p) * s;
  const bezier = (p0, p1, p2, p3, t) => {
    const r = 1 - t;
    return r * r * r * p0 + 3 * r * r * t * p1 + 3 * r * t * t * p2 + t * t * t * p3;
  };

  // every way in which value could be lost or made up
  function check(model) {
    const bad = [], byId = new Map(model.nodes.map((n) => [n.id, n]));
    const into = new Map(), out = new Map();
    for (const l of model.links) {
      const from = byId.get(l.from), to = byId.get(l.to);
      if (!from || !to) { bad.push("link to nowhere: " + l.from + " to " + l.to); continue; }
      if (!Number.isSafeInteger(l.value) || l.value <= 0) bad.push("link value " + l.value);
      if (!(from.col < to.col)) bad.push("link runs backwards: " + l.from + " to " + l.to);
      if (!(sum(l.stripes.map((s) => s.v)) > 0)) bad.push("link with no colour: " + l.from + " to " + l.to);
      out.set(l.from, (out.get(l.from) || 0) + l.value);
      into.set(l.to, (into.get(l.to) || 0) + l.value);
    }
    for (const n of model.nodes) {
      const came = (into.get(n.id) || 0) + (n.made || 0), went = out.get(n.id) || 0;
      if (came !== n.value) bad.push(n.id + ": " + came + " comes in, size " + n.value);
      if (went !== (n.end ? 0 : n.value)) bad.push(n.id + ": " + went + " goes out, size " + n.value);
    }
    return bad;
  }

  // one scale for the whole picture: a height or width of 1 satoshi is k pixels everywhere
  function layout(model, o) {
    const opt = Object.assign({ width: 600, height: 300, nodeW: 10, gap: 20, top: 18, bottom: 6, left: 2, right: 2 }, o);
    const cols = [];
    for (const n of model.nodes) (cols[n.col] || (cols[n.col] = [])).push(n);
    const used = cols.filter(Boolean);
    const inner = opt.height - opt.top - opt.bottom;
    const k = Math.min(...used.map((c) => (inner - opt.gap * (c.length - 1)) / sum(c.map((n) => n.value))));
    const step = (opt.width - opt.left - opt.right - opt.nodeW) / Math.max(1, cols.length - 1);
    const nodes = new Map();
    cols.forEach((col, i) => {
      if (!col) return;
      let y = opt.top + (inner - sum(col.map((n) => n.value)) * k - opt.gap * (col.length - 1)) / 2;
      for (const n of col) {
        nodes.set(n.id, Object.assign({}, n, { x: opt.left + i * step, y, h: n.value * k, w: opt.nodeW, last: i === cols.length - 1 }));
        y += n.value * k + opt.gap;
      }
    });
    const links = model.links.map((l) => Object.assign({}, l, { w: l.value * k }));
    const stack = (end, order, set) => {
      const at = new Map();
      for (const l of [...links].sort((p, q) => p[order] - q[order])) {
        const n = nodes.get(l[end]), y = at.has(n.id) ? at.get(n.id) : n.y;
        set(l, n, y);
        at.set(n.id, y + l.w);
      }
    };
    stack("from", "a", (l, n, y) => { l.x0 = n.x + n.w; l.y0 = y; });
    stack("to", "b", (l, n, y) => { l.x1 = n.x; l.y1 = y; });
    // the colours of a link share its width in proportion
    for (const l of links) {
      const total = sum(l.stripes.map((s) => s.v));
      let at = 0;
      l.parts = l.stripes.map((s) => {
        const from = at / total * l.w;
        at += s.v;
        return Object.assign({}, s, { from, to: at / total * l.w });
      });
    }
    return { width: opt.width, height: opt.height, k, nodes: [...nodes.values()], links };
  }

  // a point of a left to right stream: t along it, d pixels below its upper edge
  function point(l, t, d) {
    const mx = (l.x0 + l.x1) / 2;
    return [bezier(l.x0, mx, mx, l.x1, t), lerp(l.y0, l.y1, smooth(t)) + d];
  }

  function streamPath(l, from, to) {
    const mx = (l.x0 + l.x1) / 2, a = l.y0 + from, b = l.y0 + to, c = l.y1 + from, e = l.y1 + to;
    return "M" + l.x0 + "," + a + " C" + mx + "," + a + " " + mx + "," + c + " " + l.x1 + "," + c +
      " L" + l.x1 + "," + e + " C" + mx + "," + e + " " + mx + "," + b + " " + l.x0 + "," + b + " Z";
  }

  // how many dots each value gets: in proportion, and at least one
  function dotCounts(values, budget) {
    const per = sum(values) / budget;
    return { per, counts: values.map((v) => Math.max(1, Math.round(v / per))) };
  }

  // ---------- browser only below ----------

  function el(tag, attrs, ...children) {
    const svg = ["svg", "g", "rect", "path", "text", "line", "title"].includes(tag);
    const node = svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  }

  const reduced = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let paused = false;
  const watchers = new Set();
  const tellAll = () => watchers.forEach((f) => f());
  if (reduced) reduced.addEventListener("change", tellAll);
  if (root.document) document.addEventListener("visibilitychange", tellAll);

  function pauseButton() {
    const b = el("button", { type: "button", class: "pause", onclick: () => { paused = !paused; tellAll(); } });
    const label = () => {
      b.textContent = paused ? "play motion" : "pause motion";
      b.hidden = !!(reduced && reduced.matches);
    };
    watchers.add(label);
    label();
    return b;
  }

  // dots = [{at(t) -> [x, y], color, phase}]. Runs only while it can be seen.
  function animate(canvas, width, height, dots) {
    const ratio = Math.min(2, root.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    const g = canvas.getContext("2d");
    g.scale(ratio, ratio);
    let seen = false, frame = 0, last = 0, time = 0;

    const paint = () => {
      g.clearRect(0, 0, width, height);
      g.globalCompositeOperation = "lighter";
      for (const d of dots) {
        if (d.off) continue;
        const t = (d.phase + time * 0.14) % 1;
        const [x, y] = d.at(t);
        g.globalAlpha = Math.min(1, 6 * t, 6 * (1 - t));
        g.fillStyle = d.color;
        g.beginPath();
        g.arc(x, y, 1.7, 0, 2 * Math.PI);
        g.fill();
      }
      g.globalAlpha = 1;
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;                    // 30 frames a second is enough
      time += Math.min(0.1, (now - last) / 1000);
      last = now;
      paint();
    };
    const update = () => {
      const still = !!(reduced && reduced.matches);
      const run = seen && !still && !paused && !document.hidden;
      if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
      if (still) g.clearRect(0, 0, width, height);
      canvas.dataset.motion = run ? "on" : "off";
    };
    const observer = new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; update(); });
    observer.observe(canvas);
    watchers.add(update);
    update();
    return {
      // after dots are switched on or off while the picture is not moving
      redraw() { if (!(reduced && reduced.matches)) paint(); },
      destroy() {
        watchers.delete(update);
        observer.disconnect();
        cancelAnimationFrame(frame);
        frame = 0;
      },
    };
  }

  // spreads dots evenly without a random generator
  const spread = (i, step) => (0.5 + i * step) % 1;

  // Draws the model into box. o: the layout options, plus label (for screen readers), name(node) for
  // other node labels, onLink(link) and onNode(node) when a stream or a node is picked.
  // show(part) on the result hides or marks parts of the drawing: part.link(l) is "on", "now", "waiting"
  // or "off", part.node(n) is "on", "now" or "off". show(null) brings everything back.
  function sankey(box, model, o) {
    const lay = layout(model, o);
    const svg = el("svg", { width: lay.width, height: lay.height, viewBox: "0 0 " + lay.width + " " + lay.height, role: "group", "aria-label": o.label });
    const press = (f) => ({ tabindex: 0, role: "button", onclick: f, onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } } });
    const streams = [], bars = [];
    for (const l of lay.links) {
      const pick = o.onLink ? press(() => o.onLink(l)) : {};
      const g = el("g", Object.assign({ class: "link", "data-from": l.from, "data-to": l.to, "data-value": l.value, "aria-label": l.name }, pick),
        el("title", {}, l.text || l.name));
      for (const p of l.parts) {
        g.append(el("path", { class: "stream", fill: p.color, d: streamPath(l, p.from, p.to) }));
        if (p.flag) {
          const mid = (p.from + p.to) / 2;
          g.append(el("path", { class: "flag", d: "M" + l.x0 + "," + (l.y0 + mid) + " C" + (l.x0 + l.x1) / 2 + "," + (l.y0 + mid) + " " + (l.x0 + l.x1) / 2 + "," + (l.y1 + mid) + " " + l.x1 + "," + (l.y1 + mid) }));
        }
      }
      if (l.label && l.w >= 11) g.append(el("text", { class: "halo sub", x: l.x0 + 5, y: l.y0 + l.w / 2 + 4 }, l.label));
      svg.append(g);
      streams.push(g);
    }
    for (const n of lay.nodes) {
      const first = n.col === 0;
      const tx = first ? n.x : n.last ? n.x + n.w : n.x + n.w / 2;
      const attrs = o.onNode ? Object.assign({ "aria-label": n.label }, press(() => o.onNode(n))) : {};
      const g = el("g", Object.assign({ "data-node": n.id }, attrs),
        el("rect", { class: n.end ? "bar end" : "bar", x: n.x, y: n.y, width: n.w, height: Math.max(1, n.h), rx: 2 }),
        el("text", { class: "halo", x: tx, y: n.y - 5, "text-anchor": first ? "start" : n.last ? "end" : "middle" }, o.name ? o.name(n) : n.label));
      svg.append(g);
      bars.push(g);
    }

    const { per, counts } = dotCounts(lay.links.map((l) => l.value), o.dots || 420);
    const dots = [];
    let serial = 0;
    lay.links.forEach((l, i) => {
      const total = sum(l.parts.map((p) => p.v));
      for (let j = 0; j < counts[i]; j++, serial++) {
        // the colour is chosen in proportion, so a link with little of one colour has few dots of it
        let want = spread(j, 0.6180339887) * total, k = 0;
        while (k < l.parts.length - 1 && want >= l.parts[k].v) want -= l.parts[k++].v;
        const p = l.parts[k];
        const d = p.from + (p.to - p.from) * spread(serial, 0.7548776662);
        dots.push({ link: i, color: p.color, phase: spread(serial, 0.5698402909), at: (t) => point(l, t, d) });
      }
    });

    const canvas = el("canvas", { "aria-hidden": "true" });
    box.classList.add("flow-wrap");
    box.classList.remove("picking");
    box.style.width = lay.width + "px";
    box.replaceChildren(svg, canvas);
    const motion = animate(canvas, lay.width, lay.height, dots);
    const show = (part) => {
      const state = lay.links.map((l) => (part ? part.link(l) : "on"));
      streams.forEach((g, i) => { for (const c of ["off", "waiting", "now"]) g.classList.toggle(c, state[i] === c); });
      bars.forEach((g, i) => {
        const at = part ? part.node(lay.nodes[i]) : "on";
        for (const c of ["off", "now"]) g.classList.toggle(c, at === c);
      });
      // value that is still waiting to be spent does not move
      for (const d of dots) d.off = state[d.link] === "off" || state[d.link] === "waiting";
      motion.redraw();
    };
    return { layout: lay, svg, model, perDot: per, show, destroy: motion.destroy };
  }

  // light the links that pass the test and fade the rest; null restores all
  function light(box, test) {
    box.classList.toggle("picking", !!test);
    for (const g of box.querySelectorAll(".link")) g.classList.toggle("lit", !!test && test(g.dataset));
  }

  const api = { check, layout, point, dotCounts, bezier, lerp, smooth, spread, el, sankey, light, animate, pauseButton };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Flow = api;
})(this);
