// Explorer for the outputs unspent after block 9,999. The data are in data.js.
(function () {
  "use strict";
  const DATA = window.CHAIN;
  const SAT = 100000000;
  const CUT = DATA.cut;
  const $ = (id) => document.getElementById(id);
  const num = (n) => n.toLocaleString("en-US");
  // satoshis to a BTC string by integer arithmetic
  const btc = (s) => {
    const frac = String(s % SAT).padStart(8, "0").replace(/0+$/, "");
    return num(Math.floor(s / SAT)) + (frac ? "." + frac : "");
  };
  const plural = (n, word) => num(n) + " " + word + (n === 1 ? "" : "s");

  // ---------- the outputs ----------

  const outputs = [];
  function add(txid, vout, made, reward, runs) {
    const value = runs.reduce((a, r) => a + r[1], 0);
    const heights = runs.map((r) => r[0]);
    outputs.push({
      txid, vout, made, reward, runs, value,
      key: txid + ":" + vout,
      blocks: new Set(heights).size,
      first: Math.min(...heights),
      last: Math.max(...heights),
    });
  }

  // DATA.rewards is the reward transaction ids in hex, 64 characters each, in block order
  const gone = new Set(DATA.gone);
  for (let h = 0, at = 0; h <= CUT; h++) {
    if (gone.has(h)) continue;
    const txid = DATA.rewards.slice(at, (at += 64));
    add(txid, 0, h, true, [[h, DATA.odd[h] || 50 * SAT]]);
  }
  for (const [txid, vout, made, runs] of DATA.moved) add(txid, vout, made, false, runs);

  const byKey = new Map(outputs.map((o) => [o.key, o]));
  const moved = outputs.filter((o) => !o.reward);
  const bySize = [...outputs].sort((a, b) => b.value - a.value || b.blocks - a.blocks || a.made - b.made);
  const byMix = [...outputs].sort((a, b) => b.blocks - a.blocks || b.value - a.value || a.made - b.made);

  const Flow = window.Flow;
  const colour = (h) => window.Models.heightColour(h, CUT);   // blue early, green, orange late
  let motion = null;

  function el(tag, attrs, ...children) {
    const svg = ["svg", "rect", "path", "text", "line", "title"].includes(tag);
    const node = svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  }

  let current = bySize[0];
  let lastButton = "";

  // ---------- choosing ----------

  function select(o) {
    if (location.hash.slice(1) === o.key) show(o);
    else location.hash = o.key; // show() runs on hashchange, so Back returns to the last output
    current = o;
  }

  const fromHash = () => byKey.get(location.hash.slice(1).toLowerCase());

  function goToOutput() {
    $("output").scrollIntoView();
    $("output-h").focus({ preventScroll: true });
  }

  function say(text) {
    $("status").textContent = text;
    $("matches").replaceChildren();
  }

  const LIST_LIMIT = 60;

  function offer(list) {
    $("matches").replaceChildren(...list.slice(0, LIST_LIMIT).map((o) =>
      el("li", {}, el("button", { type: "button", "data-key": o.key, "aria-current": o === current ? "true" : false, onclick: () => { select(o); goToOutput(); } },
        btc(o.value) + " BTC, block " + num(o.made) + ", " + o.txid.slice(0, 8) + ":" + o.vout))));
  }

  function findBlock(h) {
    if (h > CUT) return say("The data stop at block 9,999.");
    const fromH = (o) => o.runs.reduce((a, r) => a + (r[0] === h ? r[1] : 0), 0);
    const holding = outputs.filter((o) => fromH(o) > 0).sort((a, b) => fromH(b) - fromH(a) || a.made - b.made);
    const madeThere = moved.filter((o) => o.made === h && !holding.includes(o));
    const list = holding.concat(madeThere);
    let text = "Coins mined in block " + num(h) + " are in " + plural(holding.length, "output") + ".";
    if (madeThere.length) text += " " + plural(madeThere.length, "other output") + (madeThere.length === 1 ? " was" : " were") + " made in that block.";
    if (!list.includes(current)) select(list[0]);
    say(text + (list.length > LIST_LIMIT ? " The first " + LIST_LIMIT + " are listed." : ""));
    offer(list);
    return list;
  }

  function find(raw) {
    const text = raw.trim().toLowerCase();
    const height = text.replace(/^block\s*/, "").replace(/,/g, "");
    if (/^\d{1,5}$/.test(height)) return findBlock(Number(height));
    const m = /^([0-9a-f]{6,64})(?:\s*[: ]\s*(\d{1,5}))?$/.exec(text);
    if (!m) return say("Type a block height from 0 to 9,999, or at least the first 6 characters of a transaction id.");
    const list = outputs.filter((o) => o.txid.startsWith(m[1]) && (m[2] === undefined || o.vout === Number(m[2])));
    if (!list.length) return say("No output with that id is unspent after block 9,999. It may have been spent by then, or made later.");
    select(list[0]);
    say(list.length === 1 ? "Found it." : plural(list.length, "output") + " match.");
    if (list.length > 1) offer(list);
    return list;
  }

  function ranked(button, ranking, describe) {
    const k = ranking.indexOf(current);
    const next = lastButton === button ? (k + 1) % ranking.length : 0;
    select(ranking[next]);
    say(describe(ranking[next], num(next + 1)));
    lastButton = button;
  }

  function random(list) {
    let o = current;
    while (o === current) o = list[Math.floor(Math.random() * list.length)];
    select(o);
    say("Chosen at random from " + num(list.length) + (list === moved ? " moved outputs." : " outputs."));
  }

  // ---------- the chosen output ----------

  function facts(o) {
    const rows = [
      ["Transaction", el("code", {}, o.txid)],
      ["Output", "number " + o.vout + " (counting from 0)"],
      ["Value", btc(o.value) + " BTC"],
      ["Made in", "block " + num(o.made) + (o.reward ? ", as its reward; not moved since" : ", by an ordinary transaction")],
      ["Mined in", o.blocks === 1 ? "block " + num(o.first) : plural(o.blocks, "block") + ", from " + num(o.first) + " to " + num(o.last)],
    ];
    if (o.made === 0) rows.push(["Note", "The output of the first block. Nodes do not count it as spendable."]);
    $("facts").replaceChildren(...rows.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]));
    $("output-h").textContent = btc(o.value) + " BTC mined in " + (o.blocks === 1 ? "one block" : plural(o.blocks, "block"));
  }

  function draw(o) {
    const box = $("drawing");
    const W = Math.max(240, Math.floor(box.clientWidth)), H = 224, pad = 6;
    const axis = 52, bar = 174, barH = 24, span = W - 2 * pad;
    const x = (h) => pad + (h / CUT) * span;
    const mid = (axis + bar) / 2;
    const label = btc(o.value) + " BTC, mined in " + plural(o.blocks, "block") + ", made in block " + num(o.made) + ". FIFO, as of block 9,999. The table below lists every stretch.";
    const svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": label });
    const text = (tx, ty, anchor, s, cls) => el("text", { x: tx, y: ty, "text-anchor": anchor, class: cls }, s);

    svg.append(el("line", { x1: pad, x2: W - pad, y1: axis, y2: axis, stroke: "#999" }));
    for (const t of W < 480 ? [0, 5000, CUT] : [0, 2500, 5000, 7500, CUT]) {
      const anchor = t === 0 ? "start" : t === CUT ? "end" : "middle";
      svg.append(el("line", { x1: x(t), x2: x(t), y1: axis - 6, y2: axis, stroke: "#999" }));
      // leave out a tick label that the "made in" marker would cross
      const off = x(t) - x(o.made), reach = anchor === "middle" ? 24 : 46;
      if (anchor === "start" ? -off > reach || off > 8 : anchor === "end" ? off > reach || off < -8 : Math.abs(off) > reach)
        svg.append(text(x(t), axis - 10, anchor, t === 0 ? "block 0" : num(t), "side-label"));
    }

    let at = 0;
    const streams = [];
    for (const [h, v] of o.runs) {
      const left = pad + (at / o.value) * span, right = pad + ((at + v) / o.value) * span, sx = x(h);
      at += v;
      const fill = colour(h);
      streams.push({ v, fill, sx, left, right });
      const title = () => el("title", {}, btc(v) + " BTC mined in block " + num(h));
      svg.append(
        el("path", { fill, "fill-opacity": 0.4, stroke: fill, "stroke-width": 0.6, d: "M" + (sx - 1) + "," + axis + " C" + (sx - 1) + "," + mid + " " + left + "," + mid + " " + left + "," + bar +
          " L" + right + "," + bar + " C" + right + "," + mid + " " + (sx + 1) + "," + mid + " " + (sx + 1) + "," + axis + " Z" }, title()),
        el("rect", { x: left, y: bar, width: right - left, height: barH, fill, stroke: "#0e1524", "stroke-width": right - left > 3 ? 1 : 0 }, title()));
      const words = btc(v);
      if (right - left > 8 * words.length + 8) svg.append(el("text", { x: (left + right) / 2, y: bar + 16, "text-anchor": "middle", style: "fill:#06101f" }, words));
    }

    const mx = x(o.made);
    svg.append(
      el("path", { d: "M" + mx + "," + (axis - 1) + " l-6,-9 l12,0 z", fill: "#e8eefb" }),
      text(Math.min(Math.max(mx, 66), W - 66), 14, "middle", "made in block " + num(o.made), "head"),
      el("line", { x1: mx, x2: mx, y1: 19, y2: axis - 10, stroke: "#e8eefb", "stroke-dasharray": "2 3" }),
      text(pad, bar + barH + 17, "start", "0", "side-label"),
      text(W - pad, bar + barH + 17, "end", btc(o.value) + " BTC", "side-label"));
    const canvas = el("canvas", { "aria-hidden": "true" });
    box.replaceChildren(svg, canvas);
    flow(canvas, W, H, streams, axis, mid, bar);
  }

  // dots running from the mining block down into the output, as many as the stretch is large
  function flow(canvas, W, H, streams, axis, mid, bar) {
    if (motion) motion.destroy();
    const { counts } = Flow.dotCounts(streams.map((s) => s.v), 260);
    const dots = [];
    let serial = 0;
    streams.forEach((s, i) => {
      for (let j = 0; j < counts[i]; j++, serial++) {
        const u = Flow.spread(j, 0.7548776662);
        const top = s.sx - 1 + 2 * u, end = s.left + u * (s.right - s.left);
        dots.push({ color: s.fill, phase: Flow.spread(serial, 0.6180339887),
          at: (t) => [Flow.lerp(top, end, Flow.smooth(t)), Flow.bezier(axis, mid, mid, bar, t)] });
      }
    });
    motion = Flow.animate(canvas, W, H, dots);
  }

  function parts(o) {
    let at = 0;
    const rows = o.runs.map(([h, v], i) => {
      const from = at;
      at += v;
      const share = (100 * v) / o.value;
      return el("tr", {},
        el("th", { scope: "row" }, el("i", { class: "sw", style: "background:" + colour(h) }), String(i + 1)),
        el("td", { class: "num" }, el("button", { type: "button", "data-block": h, "aria-label": "outputs with coins from block " + num(h),
          onclick: () => { $("query").value = h; lastButton = ""; findBlock(h); $("pick-h").scrollIntoView(); const b = $("matches").querySelector("button"); if (b) b.focus({ preventScroll: true }); } }, num(h))),
        el("td", { class: "num" }, btc(v)),
        el("td", { class: "num" }, share < 0.01 ? "<0.01%" : share.toFixed(2) + "%"),
        el("td", { class: "num" }, btc(from) + " to " + btc(at)));
    });
    $("parts").replaceChildren(
      el("caption", { class: "hint" }, "FIFO, as of block 9,999. " + (o.runs.length === 1 ? "One stretch." : num(o.runs.length) + " stretches, in order.")),
      el("thead", {}, el("tr", {}, ["Stretch", "Mined in block", "BTC", "Share", "Where in the output (BTC)"].map((s) => el("th", { scope: "col" }, s)))),
      el("tbody", {}, rows));
  }

  // ---------- the overview chart ----------

  let dots = [];

  function map() {
    const canvas = $("map");
    const W = Math.max(240, Math.floor(canvas.clientWidth)), H = Math.round(Math.min(W * 0.8, 440));
    const ratio = window.devicePixelRatio || 1;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    canvas.style.height = H + "px";
    const g = canvas.getContext("2d");
    g.scale(ratio, ratio);
    const L = 56, R = 8, T = 8, B = 34;
    const x = (h) => L + (h / CUT) * (W - L - R);
    const y = (h) => H - B - (h / CUT) * (H - T - B);

    g.font = "12px system-ui, sans-serif";
    g.fillStyle = "#9daac6";
    g.strokeStyle = "#25324f";
    for (const t of [0, 2500, 5000, 7500, CUT]) {
      g.beginPath(); g.moveTo(x(t), T); g.lineTo(x(t), H - B); g.moveTo(L, y(t)); g.lineTo(W - R, y(t)); g.stroke();
      const s = t === CUT ? "9,999" : num(t);
      g.textAlign = t === 0 ? "left" : t === CUT ? "right" : "center";
      g.fillText(s, x(t), H - B + 14);
      g.textAlign = "right";
      g.fillText(s, L - 4, y(t) + (t === CUT ? 9 : 4));
    }
    g.textAlign = "center";
    g.fillText("mined in block", (L + W - R) / 2, H - 4);
    g.save(); g.translate(11, y(5000)); g.rotate(-Math.PI / 2); g.fillText("output made in block", 0, 0); g.restore();

    dots = [];
    for (const o of outputs) for (const [h] of o.runs) dots.push({ x: x(h), y: y(o.made), o, h });
    g.fillStyle = "#8b93a0";
    for (const d of dots) if (d.o.reward) g.fillRect(d.x - 1, d.y - 1, 2, 2);
    for (const d of dots) if (!d.o.reward) { g.fillStyle = colour(d.h); g.beginPath(); g.arc(d.x, d.y, 2.6, 0, 2 * Math.PI); g.fill(); }

    g.strokeStyle = "rgba(255,77,94,.55)";
    g.beginPath(); g.moveTo(L, y(current.made)); g.lineTo(W - R, y(current.made)); g.stroke();
    g.strokeStyle = "#ff4d5e";
    g.lineWidth = 1.6;
    for (const [h] of current.runs) { g.beginPath(); g.arc(x(h), y(current.made), 4.5, 0, 2 * Math.PI); g.stroke(); }
  }

  // nearest dot within a fingertip; moved coins win over the crowded diagonal
  function pick(px, py) {
    let best = null, score = Infinity;
    for (const d of dots) {
      const dist = Math.hypot(d.x - px, d.y - py);
      const s = dist + (d.o.reward ? 4 : 0);
      if (dist <= 14 && s < score) { score = s; best = d.o; }
    }
    return best;
  }

  function movedTable() {
    const rows = bySize.filter((o) => !o.reward).map((o) =>
      el("tr", {},
        el("th", { scope: "row" }, el("button", { type: "button", "data-key": o.key, "aria-label": "open output " + o.vout + " of " + o.txid.slice(0, 8),
          onclick: () => { lastButton = ""; say(""); select(o); goToOutput(); } }, o.txid.slice(0, 8) + ":" + o.vout)),
        el("td", { class: "num" }, btc(o.value)),
        el("td", { class: "num" }, num(o.made)),
        el("td", { class: "num" }, num(o.blocks))));
    $("moved").replaceChildren(
      el("thead", {}, el("tr", {}, ["Output", "BTC", "Made in block", "Mining blocks"].map((s) => el("th", { scope: "col" }, s)))),
      el("tbody", {}, rows));
  }

  function show(o) {
    current = o;
    facts(o);
    draw(o);
    parts(o);
    map();
    for (const b of $("matches").querySelectorAll("button")) {
      if (b.dataset.key === o.key) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    }
  }

  // ---------- wiring ----------

  $("search").addEventListener("submit", (e) => { e.preventDefault(); lastButton = ""; find($("query").value); });
  $("random").addEventListener("click", () => { lastButton = ""; random(outputs); });
  $("random-moved").addEventListener("click", () => { lastButton = ""; random(moved); });
  $("biggest").addEventListener("click", () => ranked("big", bySize, (o, k) => "Number " + k + " by value: " + btc(o.value) + " BTC."));
  $("mixed").addEventListener("click", () => ranked("mix", byMix, (o, k) => "Number " + k + " by mining blocks: " + plural(o.blocks, "block") + "."));
  $("map").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const o = pick(e.clientX - r.left, e.clientY - r.top);
    if (!o) return;
    lastButton = "";
    say("");
    select(o);
    goToOutput();
  });
  window.addEventListener("hashchange", () => { show(fromHash() || bySize[0]); });
  let width = 0;
  window.addEventListener("resize", () => {
    if ($("output").clientWidth === width) return;
    width = $("output").clientWidth;
    draw(current);
    map();
  });

  document.querySelector("main").hidden = false;
  $("motion").append(Flow.pauseButton());
  $("counts").textContent = num(outputs.reduce((a, o) => a + o.runs.length, 0)) + " stretches in " + num(outputs.length) + " outputs, " +
    btc(outputs.reduce((a, o) => a + o.value, 0)) + " BTC.";
  $("moved-count").textContent = num(moved.length);
  movedTable();
  width = $("output").clientWidth;
  show(fromHash() || bySize[0]);
})();
