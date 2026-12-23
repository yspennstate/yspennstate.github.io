// Page code: editor, drawing and tables. The rules themselves are in rules.js.
(function () {
  "use strict";
  const { trace, flaggedValue, RULES } = window.Tracing;
  const SAT = 100000000;
  const MAX_AMOUNT = 1000000 * SAT;           // keeps every sum exact
  const MAX_COINS = 12, MAX_STEPS = 30, MAX_OUTPUTS = 6;
  const RULE_NAMES = { fifo: "First in, first out", lifo: "Last in, first out", prorata: "Pro rata", poison: "Poison" };
  const SHORT = { fifo: "FIFO", lifo: "LIFO", prorata: "Pro rata", poison: "Poison" };
  const COLOURS = ["#0072b2", "#e69f00", "#009e73", "#cc79a7", "#56b4e9", "#d55e00", "#b8a800", "#6a3d9a", "#8c564b", "#17807e", "#7f7f00", "#444b8f"];

  const coin = (id, v, flagged) => ({ id, value: v * SAT, flagged: !!flagged });
  const tx = (id, inputs, outputs) => ({ type: "tx", id, inputs, outputs: outputs.map((v) => v * SAT) });
  const block = (id, mint) => ({ type: "block", id, mint: mint * SAT });

  const EXAMPLES = [
    {
      name: "Two coins, one payment",
      note: "Coin A is flagged, coin B is not. Both go into one transaction with two outputs and a fee. Change the rule and watch which output gets A.",
      graph: { coins: [coin("A", 5, true), coin("B", 5)], steps: [tx("T1", ["A", "B"], [4, 5])] },
    },
    {
      name: "A chain of payments with change",
      note: "A flagged coin pays out small amounts one after another, each time keeping the change, and the change is then mixed with a clean coin.",
      graph: {
        coins: [coin("A", 20, true), coin("B", 10)],
        steps: [tx("T1", ["A"], [3, 17]), tx("T2", ["T1.2"], [3, 14]), tx("T3", ["T2.2", "B"], [12, 12])],
      },
    },
    {
      name: "Mixing three coins",
      note: "One flagged coin among three. After three rounds of joining and splitting, the rules disagree about where it went.",
      graph: {
        coins: [coin("A", 6, true), coin("B", 6), coin("C", 6)],
        steps: [tx("T1", ["B", "A"], [4, 8]), tx("T2", ["C", "T1.1"], [5, 5]), tx("T3", ["T2.2", "T1.2"], [6, 3, 4])],
      },
    },
    {
      name: "A fee collected by a block",
      note: "A clean coin and a flagged one are spent with a large fee, block K1 collects it, and the block reward is spent. Switch between the two ways of treating fees.",
      graph: {
        coins: [coin("A", 10, true), coin("B", 4)],
        steps: [tx("T1", ["B", "A"], [9, 2]), block("K1", 6.25), tx("T2", ["K1"], [5, 4])],
      },
    },
  ];

  const state = { rule: "fifo", feeRule: "stop", example: 0, graph: null };
  const $ = (id) => document.getElementById(id);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  // satoshis to a BTC string, by integer arithmetic so no satoshi is lost in printing
  const amount = (s) => {
    if (!Number.isFinite(s)) return "?";
    const frac = String(s % SAT).padStart(8, "0").replace(/0+$/, "");
    return Math.floor(s / SAT) + (frac ? "." + frac : "");
  };
  const parse = (text) => {
    const v = Math.round(Number(text) * SAT);
    return text.trim() !== "" && v >= 0 && v <= MAX_AMOUNT ? v : null;
  };

  function el(tag, attrs, ...children) {
    const svg = ["svg", "g", "rect", "path", "text", "title"].includes(tag);
    const node = svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  }

  const colourOf = (src, result) =>
    src === "tainted" ? "#d55e00" : src === "clean" ? "#b5b5b5" : COLOURS[result.sources.findIndex((s) => s.id === src) % COLOURS.length];

  function composition(parcel) {
    const by = new Map();
    for (const r of parcel.runs) by.set(r.src, (by.get(r.src) || 0) + r.v);
    if (by.has("tainted") && by.has("clean")) return "tainted " + amount(by.get("tainted")) + ", clean " + amount(by.get("clean"));
    if (by.has("tainted")) return "all of it tainted";
    if (by.has("clean")) return "all of it clean";
    // runs are listed in order for FIFO and LIFO, since that order matters later
    if (state.rule === "prorata") return [...by].map(([s, v]) => s + " " + amount(v)).join(", ");
    const joined = [];
    for (const r of parcel.runs) {
      const last = joined[joined.length - 1];
      if (last && last.src === r.src) last.v += r.v;
      else joined.push({ src: r.src, v: r.v });
    }
    return joined.map((r) => r.src + " " + amount(r.v)).join(", then ");
  }

  // ---------- drawing ----------

  function draw(result) {
    const W = 185, GAP = 65, ROW = 34, HEAD = 24;
    const depthOfRef = new Map(), depthOfNode = new Map(), nodes = [];
    for (const c of state.graph.coins) {
      if (!result.outputs.has(c.id)) continue;
      nodes.push({ id: c.id, title: "coin " + c.id + (c.flagged ? " (flagged)" : ""), depth: 0, inputs: [], refs: [c.id] });
      depthOfRef.set(c.id, 0);
    }
    state.graph.steps.forEach((step, i) => {
      const rec = result.steps[i];
      if (rec.error) return;
      let node;
      if (step.type === "block") {
        const depth = 1 + Math.max(0, ...rec.collected.map((id) => depthOfNode.get(id)));
        node = { id: step.id, title: "block " + step.id, side: "fees " + amount(rec.fees), depth, inputs: [], fees: rec.collected, refs: [step.id] };
      } else {
        const depth = 1 + Math.max(...step.inputs.map((r) => depthOfRef.get(r)));
        node = { id: step.id, title: step.id, side: "fee " + amount(rec.fee), depth, inputs: step.inputs, refs: step.outputs.map((_, k) => step.id + "." + (k + 1)) };
      }
      depthOfNode.set(step.id, node.depth);
      node.refs.forEach((r) => depthOfRef.set(r, node.depth));
      nodes.push(node);
    });

    const height = [], where = new Map(), byId = new Map();
    for (const n of nodes) {
      n.x = 10 + n.depth * (W + GAP);
      n.y = height[n.depth] || 10;
      n.h = HEAD + ROW * n.refs.length;
      height[n.depth] = n.y + n.h + 16;
      byId.set(n.id, n);
      n.refs.forEach((r, k) => where.set(r, { x: n.x + W, y: n.y + HEAD + ROW * k + 20 }));
    }

    const width = Math.max(1, height.length) * (W + GAP) - GAP + 20;
    const tall = Math.max(60, ...height.filter(Boolean));
    const svg = el("svg", { width, height: tall, viewBox: "0 0 " + width + " " + tall, role: "img", "aria-label": "Transaction graph. The table below lists the unspent outputs." });
    const curve = (a, b) => "M" + a.x + "," + a.y + " C" + (a.x + 50) + "," + a.y + " " + (b.x - 50) + "," + b.y + " " + b.x + "," + b.y;

    for (const n of nodes) {
      n.inputs.forEach((ref, k) => svg.append(el("path", { class: "edge", d: curve(where.get(ref), { x: n.x, y: n.y + 12 + 7 * k }) })));
      for (const from of n.fees || []) {
        const p = byId.get(from);
        if (result.steps.find((s) => s.id === from).fee > 0)
          svg.append(el("path", { class: "edge fee", d: curve({ x: p.x + W, y: p.y + 12 }, { x: n.x, y: n.y + 12 }) }));
      }
    }

    const biggest = Math.max(...[...result.outputs.values()].map((p) => p.value), 1);
    const flagged = new Set(result.sources.filter((s) => s.flagged).map((s) => s.id).concat("tainted"));
    for (const n of nodes) {
      const g = el("g", {}, el("rect", { class: "node", x: n.x, y: n.y, width: W, height: n.h, rx: 4 }));
      g.append(el("text", { class: "head", x: n.x + 8, y: n.y + 16 }, n.title));
      if (n.side) g.append(el("text", { class: "side", x: n.x + W - 8, y: n.y + 16 }, n.side));
      n.refs.forEach((ref, k) => {
        const parcel = result.outputs.get(ref), y = n.y + HEAD + ROW * k;
        const label = (n.refs[0] === n.id ? "" : ref + ": ") + amount(parcel.value) + (result.live.has(ref) ? "  unspent" : "");
        const show = () => { $("detail").textContent = ref + " (" + amount(parcel.value) + "): " + composition(parcel); };
        const row = el("g", { style: "cursor:pointer", tabindex: 0, role: "button", "aria-label": "where " + ref + " came from", onclick: show,
          onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } } },
          el("rect", { x: n.x + 2, y, width: W - 4, height: ROW - 2, fill: "transparent" }),
          el("text", { class: "label", x: n.x + 8, y: y + 11 }, label));
        g.append(row);
        const full = Math.max(8, ((W - 16) * parcel.value) / biggest);
        let x = n.x + 8;
        for (const run of parcel.runs) {
          const w = (full * run.v) / parcel.value;
          row.append(el("rect", { x, y: y + 16, width: w, height: 10, fill: colourOf(run.src, result) }, el("title", {}, run.src + " " + amount(run.v))));
          if (flagged.has(run.src)) row.append(el("rect", { class: "mark", x, y: y + 27, width: w, height: 3 }));
          x += w;
        }
      });
      svg.append(g);
    }
    $("drawing").replaceChildren(svg, el("p", { id: "detail", "aria-live": "polite" }, "Tap or click an output to see where it came from."));

    const keys = state.rule === "poison"
      ? [["tainted", "tainted"], ["clean", "clean"]]
      : result.sources.filter((s) => s.value > 0).map((s) => [s.id, s.id + (s.flagged ? " (flagged)" : "")]);
    $("legend").replaceChildren(...keys.map(([src, name]) =>
      el("span", { class: "key" }, el("i", { style: "background:" + colourOf(src, result) }), name)));
  }

  // ---------- tables ----------

  function tables(all) {
    const result = all[state.rule];
    const flag = (rule, parcels) => parcels.reduce((a, p) => a + flaggedValue(p, all[rule]), 0);
    const cells = (refPick) => RULES.map((r) => el("td", { class: r === state.rule ? "num on" : "num" }, amount(flag(r, refPick(all[r])))));
    const rows = [...result.live.keys()].map((ref) =>
      el("tr", {},
        el("th", { scope: "row" }, ref),
        el("td", { class: "num" }, amount(result.live.get(ref).value)),
        el("td", {}, composition(result.live.get(ref))),
        cells((t) => [t.live.get(ref)])));
    const waiting = result.pending.reduce((a, p) => a + p.value, 0);
    if (waiting > 0) {
      const runs = result.pending.flatMap((p) => p.runs);
      rows.push(el("tr", {}, el("th", { scope: "row" }, "fees not yet in a block"), el("td", { class: "num" }, amount(waiting)),
        el("td", {}, composition({ runs })), cells((t) => t.pending)));
    }
    const made = [...result.live.values(), ...result.pending].reduce((a, p) => a + p.value, 0);
    rows.push(el("tr", { class: "total" }, el("th", { scope: "row" }, "total"), el("td", { class: "num" }, amount(made)), el("td", {}),
      cells((t) => [...t.live.values(), ...t.pending])));

    $("table").replaceChildren(el("table", {},
      el("thead", {},
        el("tr", {}, el("th", { rowspan: 2 }, "Unspent"), el("th", { rowspan: 2 }, "BTC"), el("th", { rowspan: 2 }, "Where it came from (" + SHORT[state.rule] + ")"),
          el("th", { colspan: RULES.length }, "Flagged value under each rule")),
        el("tr", {}, RULES.map((r) => el("th", { class: r === state.rule ? "on" : null }, SHORT[r])))),
      el("tbody", {}, rows)));

    const start = result.sources.filter((s) => s.flagged).reduce((a, s) => a + s.value, 0);
    const lines = ["Flagged value at the start: " + amount(start) + ". First in first out, last in first out and pro rata only move it around and never create more. Poison can mark more than there was."];
    const gone = RULES.map((r) => [r, flag(r, all[r].ended)]).filter(([, v]) => v > 0);
    if (gone.length)
      lines.push("Because fees stop at the transaction, flagged value that a block collected is now counted as that block's own clean coins: " +
        gone.map(([r, v]) => SHORT[r] + " " + amount(v)).join(", ") + ".");
    $("tablenote").replaceChildren(...lines.map((t) => el("p", {}, t)));
  }

  function renderResults() {
    const all = {};
    for (const r of RULES) all[r] = trace(state.graph, r, state.feeRule);
    const result = all[state.rule];

    state.graph.coins.forEach((c) => {
      $("status-" + c.id).textContent = c.value > 0 ? "" : "needs a value above zero, at most " + amount(MAX_AMOUNT);
    });
    const left = [];
    state.graph.steps.forEach((step, i) => {
      const rec = result.steps[i], line = $("status-" + step.id);
      line.className = rec.error ? "status bad" : "status";
      if (rec.error) {
        line.textContent = "Left out: " + rec.error + (rec.over ? " (by " + amount(rec.over) + ")" : "") + ".";
        left.push(step.id);
      } else if (step.type === "block") line.textContent = "Collects " + amount(rec.fees) + " in fees. Pays " + amount(rec.fees + step.mint) + " to one output.";
      else line.textContent = "In " + amount(rec.inValue) + ", out " + amount(rec.inValue - rec.fee) + ", fee " + amount(rec.fee) + ".";
    });
    $("warning").textContent = left.length ? "Not drawn, see the editor below: " + left.join(", ") + "." : "";
    draw(result);
    tables(all);
  }

  // ---------- editor ----------

  const refsOf = (step) => (step.type === "block" ? [step.id] : step.outputs.map((_, k) => step.id + "." + (k + 1)));
  const spentRefs = () => new Set(state.graph.steps.flatMap((s) => s.inputs || []));
  const available = (before) => {
    const used = spentRefs();
    return state.graph.coins.map((c) => c.id).concat(state.graph.steps.slice(0, before).flatMap(refsOf)).filter((r) => !used.has(r));
  };
  const forget = (refs) => state.graph.steps.forEach((s) => { if (s.inputs) s.inputs = s.inputs.filter((r) => !refs.includes(r)); });
  const nextId = (letter) => {
    let n = 1;
    while (state.graph.steps.some((s) => s.id === letter + n)) n++;
    return letter + n;
  };
  // the editor is rebuilt after a change, so put the keyboard focus back
  const change = (fn) => () => {
    const label = document.activeElement && document.activeElement.getAttribute("aria-label");
    fn();
    renderAll();
    if (label) {
      const again = document.querySelector('[aria-label="' + label + '"]');
      if (again) again.focus();
    }
  };
  const button = (text, fn, attrs) => el("button", Object.assign({ type: "button", onclick: change(fn) }, attrs), text);

  function valueField(label, value, set) {
    return el("input", {
      type: "number", min: "0", step: "any", inputmode: "decimal", "aria-label": label,
      value: Number.isFinite(value) ? amount(value) : "",
      oninput: (e) => {
        const v = parse(e.target.value);
        set(v === null ? NaN : v);
        renderResults();
      },
    });
  }

  function coinRow(c, i) {
    return el("li", {},
      el("b", {}, c.id), " value ", valueField("value of coin " + c.id, c.value, (v) => (c.value = v)),
      el("label", {}, el("input", { type: "checkbox", checked: c.flagged, onchange: (e) => { c.flagged = e.target.checked; renderResults(); } }), " flagged"),
      button("remove", () => { state.graph.coins.splice(i, 1); forget([c.id]); }, { "aria-label": "remove coin " + c.id }),
      el("span", { class: "status bad", id: "status-" + c.id }));
  }

  function stepBox(step, i) {
    const box = el("fieldset", {}, el("legend", {}, (step.type === "block" ? "Block " : "Transaction ") + step.id));
    if (step.type === "block") {
      box.append(el("p", {}, "New coins ", valueField("new coins in block " + step.id, step.mint, (v) => (step.mint = v)),
        " plus the fees of the transactions above that no earlier block has collected."));
    } else {
      const choices = available(i).filter((r) => !step.inputs.includes(r));
      box.append(el("p", {}, "Inputs, in order: ",
        step.inputs.map((ref, k) => el("span", { class: "chip" }, ref,
          k > 0 ? button("earlier", () => step.inputs.splice(k - 1, 2, step.inputs[k], step.inputs[k - 1]), { "aria-label": "move " + ref + " earlier" }) : null,
          button("x", () => step.inputs.splice(k, 1), { "aria-label": "drop input " + ref }))),
        choices.length
          ? el("select", { "aria-label": "add an input to " + step.id, onchange: change(function () { step.inputs.push(box.querySelector("select").value); }) },
              el("option", { value: "" }, "add input"), choices.map((r) => el("option", { value: r }, r)))
          : null));
      box.append(el("p", {}, "Outputs: ",
        step.outputs.map((v, k) => el("span", { class: "out" }, step.id + "." + (k + 1), " ", valueField("value of output " + step.id + "." + (k + 1), v, (x) => (step.outputs[k] = x)))),
        step.outputs.length < MAX_OUTPUTS ? button("add output", () => addOutput(step), { "aria-label": "add output to " + step.id }) : null,
        step.outputs.length > 1 ? button("remove last output", () => { forget([step.id + "." + step.outputs.length]); step.outputs.pop(); }, { "aria-label": "remove last output of " + step.id }) : null));
    }
    box.append(el("p", { class: "status", id: "status-" + step.id }),
      button("remove " + (step.type === "block" ? "block" : "transaction"), () => { forget(refsOf(step)); state.graph.steps.splice(i, 1); }));
    return box;
  }

  // a new output takes the fee if there is one, otherwise half of the last output
  function addOutput(step) {
    const rec = trace(state.graph, "fifo", state.feeRule).steps[state.graph.steps.indexOf(step)];
    if (rec.fee > 0) return step.outputs.push(rec.fee);
    const last = step.outputs[step.outputs.length - 1];
    if (!(last > 1)) return step.outputs.push(SAT);
    const half = Math.floor(last / 2);
    step.outputs.splice(-1, 1, last - half, half);
  }

  function addCoin() {
    const id = "ABCDEFGHIJ".split("").concat("L", "M").find((x) => !state.graph.coins.some((c) => c.id === x));
    state.graph.coins.push(coin(id, 5));
  }

  function addTx() {
    const ref = available(state.graph.steps.length)[0];
    const parcel = ref && trace(state.graph, "fifo", state.feeRule).live.get(ref);
    state.graph.steps.push({ type: "tx", id: nextId("T"), inputs: ref ? [ref] : [], outputs: [parcel ? parcel.value : SAT] });
  }

  function renderAll() {
    const g = state.graph;
    $("coins").replaceChildren(...g.coins.map(coinRow));
    $("steps").replaceChildren(...g.steps.map(stepBox));
    $("add-coin").disabled = g.coins.length >= MAX_COINS;
    $("add-tx").disabled = $("add-block").disabled = g.steps.length >= MAX_STEPS;
    renderResults();
  }

  function load(i) {
    state.example = i;
    $("example").value = i;          // a reload can restore an old choice
    state.graph = clone(EXAMPLES[i].graph);
    $("note").textContent = EXAMPLES[i].note;
    renderAll();
  }

  $("example").append(...EXAMPLES.map((e, i) => el("option", { value: i }, e.name)));
  $("example").addEventListener("change", (e) => load(Number(e.target.value)));
  $("reset").addEventListener("click", () => load(state.example));
  for (const input of document.querySelectorAll("input[name=rule], input[name=fee]")) {
    input.checked = input.value === state[input.name === "rule" ? "rule" : "feeRule"];
    input.addEventListener("change", () => {
      state[input.name === "rule" ? "rule" : "feeRule"] = input.value;
      renderResults();
    });
  }
  $("add-coin").addEventListener("click", change(addCoin));
  $("add-tx").addEventListener("click", change(addTx));
  $("add-block").addEventListener("click", change(() => state.graph.steps.push(block(nextId("K"), 6.25))));
  load(0);
})();
