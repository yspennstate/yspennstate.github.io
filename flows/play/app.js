// Page code: editor, flow diagram and tables. The rules themselves are in rules.js.
(function () {
  "use strict";
  const { trace, flaggedValue, RULES } = window.Tracing;
  const { el } = window.Flow;
  const SAT = 100000000;
  const MAX_AMOUNT = 1000000 * SAT;           // keeps every sum exact
  const MAX_COINS = 12, MAX_STEPS = 30, MAX_OUTPUTS = 6;
  const RULE_NAMES = { fifo: "First in, first out", lifo: "Last in, first out", prorata: "Pro rata", poison: "Poison" };
  const SHORT = { fifo: "FIFO", lifo: "LIFO", prorata: "Pro rata", poison: "Poison" };
  const COLOURS = ["#4cc9f0", "#ffb03b", "#2dd4a8", "#f77fbe", "#7aa2ff", "#ff6b4a", "#e5e05a", "#b48cff", "#d8a58f", "#39d0c8", "#a6c34c", "#8e9bff"];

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

  const state = { rule: "fifo", feeRule: "stop", example: 0, graph: null, made: null, upto: null };
  const $ = (id) => document.getElementById(id);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  // satoshis to a BTC string, by integer arithmetic so no satoshi is lost in printing
  const amount = (s) => {
    if (!Number.isFinite(s)) return "?";
    const frac = String(s % SAT).padStart(8, "0").replace(/0+$/, "");
    return Math.floor(s / SAT) + (frac ? "." + frac : "");
  };
  const parse = (text) => {
    if (!/^\s*(\d+(\.\d*)?|\.\d+)\s*$/.test(text)) return null;
    const v = Math.round(Number(text) * SAT);
    return v >= 0 && v <= MAX_AMOUNT ? v : null;
  };

  const colourOf = (src, result) =>
    src === "tainted" ? "#ff6b4a" : src === "clean" ? "#8b96ad" : COLOURS[result.sources.findIndex((s) => s.id === src) % COLOURS.length];

  function composition(parcel, rule = state.rule) {
    const by = new Map();
    for (const r of parcel.runs) by.set(r.src, (by.get(r.src) || 0) + r.v);
    if (by.has("tainted") && by.has("clean")) return "tainted " + amount(by.get("tainted")) + ", clean " + amount(by.get("clean"));
    if (by.has("tainted")) return "all of it tainted";
    if (by.has("clean")) return "all of it clean";
    // runs are listed in order for FIFO and LIFO, since that order matters later
    if (rule === "prorata") return [...by].map(([s, v]) => s + " " + amount(v)).join(", ");
    const joined = [];
    for (const r of parcel.runs) {
      const last = joined[joined.length - 1];
      if (last && last.src === r.src) last.v += r.v;
      else joined.push({ src: r.src, v: r.v });
    }
    return joined.map((r) => r.src + " " + amount(r.v)).join(", then ");
  }

  // ---------- drawing ----------

  let views = [];                             // the big drawing and the four small ones

  // Draws one rule's result into box, which sits in a scrolling frame.
  function diagram(box, result, rule, small) {
    const flagged = new Set(result.sources.filter((s) => s.flagged).map((s) => s.id).concat("tainted"));
    const paint = (run) => ({ color: colourOf(run.src, result), flag: flagged.has(run.src) });
    const model = window.Models.ledgerFlow(state.graph, result, paint, amount);

    const parcels = new Map(result.steps.filter((s) => s.feeParcel).map((s) => [s.id + " fee", s.feeParcel]));
    const describe = (ref) => {
      const parcel = parcels.get(ref) || result.outputs.get(ref);
      const name = ref.endsWith(" fee") ? "fee of " + ref.slice(0, -4) : ref;
      return name + " (" + amount(parcel.value) + " BTC): " + composition(parcel, rule);
    };
    for (const l of model.links) {
      l.name = "where " + (l.ref.endsWith(" fee") ? "the fee of " + l.ref.slice(0, -4) : l.ref) + " came from";
      l.text = describe(l.ref);
      l.label = small || l.to.startsWith("end:") || l.from === l.ref ? "" : l.ref.endsWith(" fee") ? "fee " + amount(l.value) : l.ref + ": " + amount(l.value);
    }

    box.replaceChildren();
    box.style.width = "";
    if (!model.nodes.length) return { model, width: 0, room: 0, view: null };
    const perColumn = [];
    for (const n of model.nodes) perColumn[n.col] = (perColumn[n.col] || 0) + 1;
    const columns = Math.max(2, perColumn.length);
    const most = Math.max(1, ...perColumn.filter(Boolean));
    const room = box.parentNode.clientWidth;
    const width = Math.max(room, columns * (small ? 46 : 80), 240);
    const height = small ? Math.max(180, 34 * most) : Math.max(280, 52 * most);
    const options = small
      ? { width, height, gap: 18, dots: 110, name: (n) => n.id.replace(/^end:/, ""), label: "Flow diagram under " + RULE_NAMES[rule] }
      : { width, height, gap: 24, label: "Flow diagram of the transactions. The table below lists the unspent outputs.",
          onLink: (l) => { $("detail").textContent = describe(l.ref); window.Flow.light(box, (d) => d.from === l.from && d.to === l.to); } };
    return { model, width, room, view: window.Flow.sankey(box, model, options) };
  }

  function draw(all) {
    const result = all[state.rule];
    for (const v of views) v.destroy();
    const big = diagram($("drawing"), result, state.rule, false);
    const { model, view } = big;
    views = view ? [view] : [];
    $("detail").textContent = "Tap or click a stream to see where its value came from." + (big.width > big.room ? " Swipe sideways for the rest of the diagram." : "");

    for (const rule of RULES) {
      const t = all[rule];
      const small = diagram($("side-" + rule), t, rule, true);
      if (small.view) views.push(small.view);
      $("pick-" + rule).setAttribute("aria-pressed", String(rule === state.rule));
      const held = [...t.live].map(([ref, p]) => [ref, flaggedValue(p, t)])
        .concat([["fees waiting", t.pending.reduce((a, p) => a + flaggedValue(p, t), 0)]])
        .filter(([, v]) => v > 0);
      $("flagged-" + rule).textContent = held.length
        ? "Flagged at the end: " + held.map(([ref, v]) => ref + " " + amount(v)).join(", ") + "."
        : "Nothing is flagged at the end.";
    }

    const coins = state.graph.coins.reduce((a, c) => a + (result.outputs.has(c.id) ? c.value : 0), 0);
    const mint = model.nodes.reduce((a, n) => a + (n.made || 0), 0) - coins;
    const held = model.nodes.reduce((a, n) => a + (n.end ? n.value : 0), 0);
    $("balance").textContent = "Nothing is lost on the way: " + amount(coins) + " BTC in starting coins" +
      (mint ? " and " + amount(mint) + " BTC of new coins" : "") + " make " + amount(held) + " BTC held at the end." +
      (view ? " Each dot stands for about " + Number((view.perDot / SAT).toPrecision(1)) + " BTC." : "");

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

  // ---------- one step at a time ----------

  let timer = 0, traced = null;

  const stopPlaying = () => {
    clearInterval(timer);
    timer = 0;
    $("play").textContent = "play step by step";
  };

  // k = how many steps are shown; null shows all of them
  function goTo(k) {
    state.upto = k === null ? null : Math.max(0, Math.min(state.graph.steps.length, k));
    showStep();
  }

  function stepText(k) {
    const steps = state.graph.steps, n = steps.length;
    if (!n) return "There are no transactions yet.";
    if (k === null) return n === 1 ? "The one step is shown." : "All " + n + " steps are shown.";
    if (k === 0) return "Before the first step: only the starting coins.";
    const step = steps[k - 1], rec = traced.steps[k - 1], head = "Step " + k + " of " + n + ": ";
    if (rec.error) return head + step.id + " is left out, because " + rec.error + ".";
    if (step.type === "block") return head + "block " + step.id + " adds " + amount(step.mint) + " new and collects " + amount(rec.fees) + " in fees.";
    return head + step.id + " spends " + step.inputs.join(" and ") + " and makes " +
      step.outputs.map((v, i) => step.id + "." + (i + 1) + " (" + amount(v) + ")").join(", ") + (rec.fee ? ", with a fee of " + amount(rec.fee) : "") + ".";
  }

  function showStep() {
    const k = state.upto;
    for (const v of views) v.show(k === null ? null : window.Models.reveal(state.graph, v.model, k));
    for (const id of ["play", "back", "next", "all"]) $(id).disabled = !state.graph.steps.length;
    $("stepline").textContent = stepText(k);
  }

  // does nothing while the page or the drawing cannot be seen
  function tick() {
    const onScreen = (id) => { const r = $(id).getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
    if (document.hidden || !(onScreen("scroller") || onScreen("side"))) return;
    goTo(state.upto + 1);
    if (state.upto === state.graph.steps.length) stopPlaying();
  }

  $("play").addEventListener("click", () => {
    if (timer) return stopPlaying();
    if (state.upto === null || state.upto >= state.graph.steps.length) goTo(0);
    timer = setInterval(tick, 1700);
    $("play").textContent = "stop";
  });
  $("back").addEventListener("click", () => { stopPlaying(); goTo((state.upto === null ? state.graph.steps.length : state.upto) - 1); });
  $("next").addEventListener("click", () => { stopPlaying(); goTo(state.upto === null ? 0 : state.upto + 1); });
  $("all").addEventListener("click", () => { stopPlaying(); goTo(null); });

  // the transactions changed, so go back to showing all of them
  const restart = () => { stopPlaying(); state.upto = null; };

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
    traced = result;
    draw(all);
    showStep();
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
    restart();
    renderAll();
    if (label) {
      const again = document.querySelector('[aria-label="' + label + '"]');
      if (again) again.focus();
    }
  };
  const button = (text, fn, attrs) => el("button", Object.assign({ type: "button", onclick: change(fn) }, attrs), text);

  function valueField(label, value, set) {
    return el("input", {
      type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": label,
      value: Number.isFinite(value) ? amount(value) : "",
      oninput: (e) => {
        const v = parse(e.target.value);
        set(v === null ? NaN : v);
        restart();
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
          ? el("span", {},
              el("select", { id: "pick-" + step.id, "aria-label": "input to add to " + step.id }, choices.map((r) => el("option", { value: r }, r))),
              " ",
              button("add input", () => step.inputs.push($("pick-" + step.id).value), { "aria-label": "add the chosen input to " + step.id }))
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

  function start(graph, note, example) {
    state.example = example;
    state.graph = clone(graph);
    restart();
    $("note").textContent = note;
    [...$("examples").children].forEach((x, i) => x.setAttribute("aria-pressed", String(i === example)));
    renderAll();
  }
  const load = (i) => start(EXAMPLES[i].graph, EXAMPLES[i].note, i);

  let drawn = 0;
  $("examples").append(...EXAMPLES.map((e, i) => el("button", { type: "button", onclick: () => load(i) }, e.name)));
  $("reset").addEventListener("click", () => (state.example < 0 ? start(state.made, $("note").textContent, -1) : load(state.example)));
  $("random").addEventListener("click", () => {
    state.made = window.Models.randomGraph(Math.random);
    start(state.made, "A made-up ledger. Press the button again for another.", -1);
  });
  $("motion").append(window.Flow.pauseButton());
  const pickRule = (rule) => {
    state.rule = rule;
    for (const input of document.querySelectorAll("input[name=rule]")) input.checked = input.value === rule;
    renderResults();
  };
  $("side").append(...RULES.map((rule) => el("div", { class: "panel" },
    el("button", { type: "button", id: "pick-" + rule, onclick: () => pickRule(rule) }, RULE_NAMES[rule]),
    el("div", { class: "scroll" }, el("div", { id: "side-" + rule })),
    el("p", { id: "flagged-" + rule }))));
  window.addEventListener("resize", () => {
    if ($("scroller").clientWidth === drawn) return;
    drawn = $("scroller").clientWidth;
    renderResults();
  });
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
  drawn = $("scroller").clientWidth;
})();
