// What each flow diagram shows, as nodes and links in whole satoshis (see flow.js). No DOM here.
(function (root) {
  "use strict";
  const SAT = 100000000;
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);

  // blue for early blocks, through green, to orange for late ones
  const STOPS = [[91, 141, 255], [45, 212, 191], [255, 176, 59]];
  const heightColour = (h, cut) => {
    const t = (h / cut) * (STOPS.length - 1);
    const i = Math.min(Math.floor(t), STOPS.length - 2);
    return "rgb(" + STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (t - i))).join(",") + ")";
  };

  // Every run of satoshis unspent after block data.cut, as [mining block, block that made the output, value, reward].
  // data is chain/data.js.
  function chainRuns(data) {
    const gone = new Set(data.gone), runs = [];
    for (let h = 0; h <= data.cut; h++) {
      if (!gone.has(h)) runs.push([h, h, data.odd[h] || 50 * SAT, true]);
    }
    for (const [, , made, parts] of data.moved) for (const [h, v] of parts) runs.push([h, made, v, false]);
    return runs;
  }

  // From the blocks that mined the coins (left) to the blocks that made the outputs holding them (right), in
  // groups of `size` blocks. movedOnly leaves out rewards that had not moved.
  function periodFlow(data, movedOnly, size = 1000) {
    const groups = Math.ceil((data.cut + 1) / size);
    const table = Array.from({ length: groups }, () => new Array(groups).fill(0));
    for (const [mined, made, v, reward] of chainRuns(data)) {
      if (!(movedOnly && reward)) table[Math.floor(mined / size)][Math.floor(made / size)] += v;
    }
    const name = (i) => (i * size).toLocaleString("en-US") + "–" + Math.min((i + 1) * size - 1, data.cut).toLocaleString("en-US");
    const colour = (i) => heightColour(Math.min(i * size + size / 2, data.cut), data.cut);
    const nodes = [], links = [];
    table.forEach((row, i) => {
      const value = sum(row);
      if (value) nodes.push({ id: "mined:" + i, col: 0, value, made: value, label: "mined " + name(i) });
    });
    for (let j = 0; j < groups; j++) {
      const value = sum(table.map((row) => row[j]));
      if (value) nodes.push({ id: "held:" + j, col: 1, value, end: true, label: "held " + name(j) });
    }
    table.forEach((row, i) => row.forEach((value, j) => {
      if (value) links.push({ from: "mined:" + i, to: "held:" + j, value, a: j, b: i, mined: name(i), held: name(j), stripes: [{ v: value, color: colour(i) }] });
    }));
    return { nodes, links, table, names: table.map((_, i) => name(i)) };
  }

  // The playground ledger as a flow: coins on the left, what exists at the end on the right.
  // result = Tracing.trace(graph, rule, feeRule). paint(run) -> {color, flag}; fmt(satoshis) -> text.
  function ledgerFlow(graph, result, paint, fmt) {
    const nodes = [], links = [];
    const made = new Map();                        // ref -> {node, place among that node's outputs, column}
    const depth = new Map();
    const spent = new Set();
    const stripes = (parcel) => parcel.runs.map((r) => Object.assign({ v: r.v, src: r.src }, paint(r)));
    const link = (from, to, ref, parcel, a, b) => links.push({ from, to, ref, value: parcel.value, a, b, stripes: stripes(parcel) });

    for (const c of graph.coins) {
      const parcel = result.outputs.get(c.id);
      if (!parcel) continue;
      nodes.push({ id: c.id, col: 0, value: parcel.value, made: parcel.value, label: c.id + (c.flagged ? " flagged" : "") + " " + fmt(parcel.value) });
      made.set(c.id, { node: c.id, place: 0 });
      depth.set(c.id, 0);
    }
    const feeOf = new Map();                       // tx id -> its fee parcel and place
    graph.steps.forEach((step, i) => {
      const rec = result.steps[i];
      if (rec.error) return;
      if (step.type === "block") {
        const col = 1 + Math.max(0, ...rec.collected.map((id) => depth.get(id)));
        const value = step.mint + rec.fees;
        nodes.push({ id: step.id, col, value, made: step.mint, label: "block " + step.id + (step.mint ? " +" + fmt(step.mint) + " new" : "") });
        rec.collected.forEach((id, k) => {
          const fee = feeOf.get(id);
          link(id, step.id, id + " fee", fee.parcel, fee.place, k);
          fee.taken = true;
        });
        made.set(step.id, { node: step.id, place: 0 });
        depth.set(step.id, col);
      } else {
        const col = 1 + Math.max(...step.inputs.map((r) => depth.get(made.get(r).node)));
        nodes.push({ id: step.id, col, value: rec.inValue, label: step.id });
        step.inputs.forEach((ref, k) => {
          const from = made.get(ref);
          link(from.node, step.id, ref, result.outputs.get(ref), from.place, k);
          spent.add(ref);
        });
        step.outputs.forEach((_, k) => made.set(step.id + "." + (k + 1), { node: step.id, place: k }));
        if (rec.fee) feeOf.set(step.id, { parcel: rec.feeParcel, place: step.outputs.length, taken: false });
        depth.set(step.id, col);
      }
    });

    const end = 1 + Math.max(0, ...depth.values());
    for (const [ref, from] of made) {
      if (spent.has(ref)) continue;
      const parcel = result.outputs.get(ref);
      nodes.push({ id: "end:" + ref, col: end, value: parcel.value, end: true, label: ref + ": " + fmt(parcel.value) });
      link(from.node, "end:" + ref, ref, parcel, from.place, 0);
    }
    const waiting = [...feeOf].filter(([, f]) => !f.taken);
    if (waiting.length) {
      const value = sum(waiting.map(([, f]) => f.parcel.value));
      nodes.push({ id: "end:fees", col: end, value, end: true, label: "fees waiting: " + fmt(value) });
      waiting.forEach(([id, f], k) => link(id, "end:fees", id + " fee", f.parcel, f.place, k));
    }
    return { nodes, links };
  }

  // The same drawing after only k of the steps: a stream is "off" if it does not exist yet, "waiting" if it
  // exists and a later step will spend it, "now" if step k has just spent it, and "on" otherwise.
  function reveal(graph, model, k) {
    const done = new Set(graph.coins.map((c) => c.id).concat(graph.steps.slice(0, k).map((s) => s.id)));
    const now = k > 0 && graph.steps[k - 1] ? graph.steps[k - 1].id : null;
    const ends = new Set(model.nodes.filter((n) => n.end).map((n) => n.id));
    const reached = new Set(model.links.filter((l) => done.has(l.from)).map((l) => l.to));
    return {
      link: (l) => (!done.has(l.from) ? "off" : !done.has(l.to) && !ends.has(l.to) ? "waiting" : l.to === now ? "now" : "on"),
      node: (n) => (n.id === now ? "now" : (n.end ? reached.has(n.id) : done.has(n.id)) ? "on" : "off"),
    };
  }

  // A small random ledger for the playground. rand() returns a number in [0, 1). Amounts are quarters of a bitcoin.
  function randomGraph(rand) {
    const pick = (n) => Math.floor(rand() * n);
    const Q = SAT / 4;
    const coins = [], steps = [], open = new Map();          // ref -> quarters
    const many = 2 + pick(3), bad = pick(many);
    for (let i = 0; i < many; i++) {
      const id = "ABCD"[i], q = 8 + pick(33);
      coins.push({ id, value: q * Q, flagged: i === bad });
      open.set(id, q);
    }
    let fees = 0, t = 0, k = 0;
    const length = 3 + pick(3);
    while (steps.length < length) {
      if (fees && pick(3) === 0) {
        const id = "K" + ++k;
        steps.push({ type: "block", id, mint: 25 * Q });
        open.set(id, 25 + fees);
        fees = 0;
        continue;
      }
      const refs = [...open.keys()];
      const inputs = [];
      for (let n = 1 + pick(Math.min(3, refs.length)); n > 0; n--) inputs.push(refs.splice(pick(refs.length), 1)[0]);
      const total = sum(inputs.map((r) => open.get(r)));
      const fee = total > 4 && pick(2) ? 1 + pick(Math.min(8, total - 3)) : 0;
      let left = total - fee;
      const outputs = [];
      for (let n = 1 + pick(Math.min(3, left)); n > 1; n--) {
        const q = 1 + pick(left - n + 1);
        outputs.push(q);
        left -= q;
      }
      outputs.push(left);
      const id = "T" + ++t;
      inputs.forEach((r) => open.delete(r));
      outputs.forEach((q, i) => open.set(id + "." + (i + 1), q));
      fees += fee;
      steps.push({ type: "tx", id, inputs, outputs: outputs.map((q) => q * Q) });
    }
    return { coins, steps };
  }

  const api = { SAT, heightColour, chainRuns, periodFlow, ledgerFlow, reveal, randomGraph };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Models = api;
})(this);
