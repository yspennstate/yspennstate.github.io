// node flows/test/flows.test.js
// Checks that the flow diagrams neither lose nor make up value, in the numbers and in the drawn widths.
"use strict";
const assert = require("assert");
const path = require("path");
const at = (p) => path.join(__dirname, "..", p);
const Flow = require(at("flow.js"));
const Models = require(at("models.js"));
const { RULES, FEE_RULES, trace, flaggedValue } = require(at("play/rules.js"));
global.window = {};
require(at("chain/data.js"));
const DATA = window.CHAIN;

const SAT = Models.SAT;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const close = (a, b, what) => assert(Math.abs(a - b) < 1e-6, what + ": " + a + " != " + b);
const links = (model, end, id) => model.links.filter((l) => l[end] === id);

// the widths on screen: one scale everywhere, and at every node what comes in and goes out fits the bar exactly
function drawnRight(model, size) {
  assert.deepStrictEqual(Flow.check(model), []);
  const lay = Flow.layout(model, size);
  assert(lay.k > 0);
  for (const l of lay.links) {
    close(l.w, l.value * lay.k, "width of a link");
    close(sum(l.parts.map((p) => p.to - p.from)), l.w, "colours fill the link");
    for (const t of [0, 0.5, 1]) close(Flow.point(l, t, l.w)[1] - Flow.point(l, t, 0)[1], l.w, "width along the way");
  }
  for (const n of lay.nodes) {
    close(n.h, n.value * lay.k, "bar height");
    assert(n.y >= -1e-6 && n.y + n.h <= lay.height + 1e-6, "bar inside the picture");
    for (const [end, y, total] of [["to", "y1", n.value - (n.made || 0)], ["from", "y0", n.end ? 0 : n.value]]) {
      const here = lay.links.filter((l) => l[end] === n.id).sort((a, b) => a[y] - b[y]);
      close(sum(here.map((l) => l.w)), total * lay.k, n.id + " " + end);
      let edge = n.y;
      for (const l of here) { close(l[y], edge, n.id + " streams sit edge to edge"); edge += l.w; }
    }
  }
}

// ---------- the first 10,000 blocks, against sums taken straight from the data ----------
{
  const movedSats = sum(DATA.moved.map((m) => sum(m[3].map((r) => r[1]))));
  const rewards = DATA.cut + 1 - DATA.gone.length;
  const odd = sum(Object.entries(DATA.odd).filter(([h]) => !DATA.gone.includes(Number(h))).map(([, v]) => v - 50 * SAT));
  const allSats = rewards * 50 * SAT + odd + movedSats;
  assert.strictEqual(allSats, 500000 * SAT);
  assert.strictEqual(movedSats, 2899799000000);

  for (const [movedOnly, want] of [[false, allSats], [true, movedSats]]) {
    const model = Models.periodFlow(DATA, movedOnly);
    assert.strictEqual(sum(model.links.map((l) => l.value)), want);
    for (const side of [0, 1]) assert.strictEqual(sum(model.nodes.filter((n) => n.col === side).map((n) => n.value)), want);
    // one group of blocks, counted again from the data
    for (let i = 0; i < 10; i++) {
      const inGroup = (h) => Math.floor(h / 1000) === i;
      let mined = sum(DATA.moved.flatMap((m) => m[3].filter((r) => inGroup(r[0])).map((r) => r[1])));
      if (!movedOnly) {
        for (let h = i * 1000; h < (i + 1) * 1000; h++) if (!DATA.gone.includes(h)) mined += DATA.odd[h] || 50 * SAT;
      }
      assert.strictEqual(sum(links(model, "from", "mined:" + i).map((l) => l.value)), mined, "mined group " + i);
    }
    for (const width of [290, 1000]) drawnRight(model, { width, height: 520, gap: 18 });
  }
}

// ---------- playground ledgers ----------
let seed = 20261223;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const paint = () => ({ color: "#fff", flag: false });

function ledger(graph, rule, feeRule) {
  const result = trace(graph, rule, feeRule);
  const model = Models.ledgerFlow(graph, result, paint, String);
  drawnRight(model, { width: 700, height: 600, gap: 12 });
  // counted from the ledger itself, not from the model
  const mint = sum(graph.steps.filter((s, i) => s.type === "block" && !result.steps[i].error).map((s) => s.mint));
  const start = sum(graph.coins.map((c) => c.value)) + mint;
  assert.strictEqual(sum(model.nodes.filter((n) => n.end).map((n) => n.value)), start, "held at the end");
  for (const [ref, parcel] of result.live) {
    const node = model.nodes.find((n) => n.id === "end:" + ref);
    assert.strictEqual(node && node.value, parcel.value, "unspent " + ref);
  }
  for (const [i, step] of graph.steps.entries()) {
    if (result.steps[i].error || step.type !== "tx") continue;
    const inValue = sum(links(model, "to", step.id).map((l) => l.value));
    const outValue = sum(links(model, "from", step.id).map((l) => l.value));
    assert.strictEqual(inValue, outValue, step.id + " in and out");
    assert.strictEqual(inValue, result.steps[i].inValue);
  }
  for (const l of model.links) {
    const colours = sum(l.stripes.map((s) => s.v));
    assert.strictEqual(colours, l.value, "colours add up under " + rule);
  }
  return result;
}

for (let i = 0; i < 1500; i++) {
  const graph = Models.randomGraph(rand);
  for (const rule of RULES) {
    for (const feeRule of FEE_RULES) {
      const result = ledger(graph, rule, feeRule);
      assert(result.steps.every((s) => !s.error), "a random ledger has no step left out");
    }
  }
}

// a step that is left out, a fee still waiting, a block with nothing but fees, an unused coin, odd satoshis
const hard = {
  coins: [{ id: "A", value: 1000000007, flagged: true }, { id: "B", value: 3 }, { id: "C", value: 5 * SAT }],
  steps: [
    { type: "tx", id: "T1", inputs: ["A", "B"], outputs: [333333333, 333333333] },
    { type: "tx", id: "T2", inputs: ["T1.1"], outputs: [999 * SAT] },
    { type: "block", id: "K1", mint: 0 },
    { type: "tx", id: "T3", inputs: ["K1", "T1.2"], outputs: [7, 11] },
  ],
};
for (const rule of RULES) for (const feeRule of FEE_RULES) ledger(hard, rule, feeRule);
ledger({ coins: [{ id: "A", value: 1 }], steps: [] }, "fifo", "stop");

// the playground can show a ledger after any number of its steps
for (let i = 0; i < 200; i++) {
  const graph = Models.randomGraph(rand);
  for (let k = 0; k <= graph.steps.length; k++) {
    for (const rule of RULES) ledger({ coins: graph.coins, steps: graph.steps.slice(0, k) }, rule, i % 2 ? "stop" : "carry");
  }
}

// stepping through the drawing: after k steps, what waits or sits at the end is exactly what exists
for (let i = 0; i < 300; i++) {
  const graph = Models.randomGraph(rand);
  const result = trace(graph, RULES[i % 4], FEE_RULES[i % 2]);
  const model = Models.ledgerFlow(graph, result, paint, String);
  const ends = new Set(model.nodes.filter((n) => n.end).map((n) => n.id));
  for (let k = 0; k <= graph.steps.length; k++) {
    const part = Models.reveal(graph, model, k);
    const there = model.links.filter((l) => part.link(l) === "waiting" || (part.link(l) !== "off" && ends.has(l.to)));
    const made = sum(graph.coins.map((c) => c.value)) + sum(graph.steps.slice(0, k).map((s) => s.mint || 0));
    assert.strictEqual(sum(there.map((l) => l.value)), made, "after step " + k);
  }
  const all = Models.reveal(graph, model, graph.steps.length);
  assert(model.links.every((l) => ["on", "now"].includes(all.link(l))) && model.nodes.every((n) => all.node(n) !== "off"));
}

// every parcel's sources add to its amount and every source keeps its amount, to the satoshi, fees included
{
  const parcelOk = (p, where) => {
    assert.strictEqual(sum(p.runs.map((r) => r.v)), p.value, where + ": sources add to the amount");
    assert(p.runs.every((r) => Number.isSafeInteger(r.v) && r.v > 0), where);
  };
  const bySource = (parcels) => {
    const got = new Map();
    for (const p of parcels) for (const r of p.runs) got.set(r.src, (got.get(r.src) || 0) + r.v);
    return got;
  };
  // odd amounts, small and large, several flagged coins
  const n = (m) => Math.floor(rand() * m);
  const oddLedger = (top) => {
    const coins = [], steps = [], open = new Map();
    for (let i = 0, many = 1 + n(5); i < many; i++) {
      const value = 1 + n(top);
      coins.push({ id: "c" + i, value, flagged: n(2) === 0 });
      open.set("c" + i, value);
    }
    let fees = 0;
    for (let s = 0, length = 1 + n(10); s < length; s++) {
      if (!open.size || n(5) === 0) {
        const mint = n(top);
        if (!(mint + fees)) continue;
        steps.push({ type: "block", id: "K" + s, mint });
        open.set("K" + s, mint + fees);
        fees = 0;
        continue;
      }
      const refs = [...open.keys()], inputs = [];
      for (let k = 1 + n(Math.min(3, refs.length)); k > 0; k--) inputs.push(refs.splice(n(refs.length), 1)[0]);
      let rest = sum(inputs.map((r) => open.get(r)));
      const outputs = [];
      for (let k = 1 + n(3); k > 0 && rest > 0; k--) {
        const v = 1 + n(rest);
        outputs.push(v);
        rest -= v;
      }
      inputs.forEach((r) => open.delete(r));
      outputs.forEach((v, i) => open.set("T" + s + "." + (i + 1), v));
      steps.push({ type: "tx", id: "T" + s, inputs, outputs });
      fees += rest;
    }
    return { coins, steps };
  };

  for (let i = 0; i < 6000; i++) {
    const graph = oddLedger([12, 1000, 3e13][i % 3]);
    for (const feeRule of FEE_RULES) {
      for (const rule of ["fifo", "lifo", "prorata"]) {
        const result = trace(graph, rule, feeRule);
        for (const [ref, p] of result.outputs) parcelOk(p, rule + " " + ref);
        for (const p of result.pending.concat(result.ended)) parcelOk(p, rule + " fee of " + p.from);
        // over everything that is unspent and every fee
        const got = bySource([...result.live.values(), ...result.pending, ...result.ended]);
        for (const s of result.sources) assert.strictEqual(got.get(s.id) || 0, s.value, rule + " source " + s.id);
        // over the outputs and fee of each transaction
        for (const [k, step] of graph.steps.entries()) {
          const rec = result.steps[k];
          if (step.type !== "tx" || rec.error) continue;
          const pool = bySource(step.inputs.map((ref) => result.outputs.get(ref)));
          const parts = step.outputs.map((_, j) => result.outputs.get(step.id + "." + (j + 1))).concat(rec.feeParcel);
          assert.deepStrictEqual([...bySource(parts)].sort(), [...pool].sort(), rule + " " + step.id);
          if (rule !== "prorata") continue;
          // the flagged total is split by largest remainders, and each source stays close to its proportion
          const bad = new Set(result.sources.filter((s) => s.flagged).map((s) => s.id));
          const flaggedIn = sum([...pool].filter(([src]) => bad.has(src)).map(([, v]) => v));
          for (const p of parts) {
            const off = flaggedValue(p, result) - (p.value / rec.inValue) * flaggedIn;
            assert(Math.abs(off) <= 1.01, "flagged share far from proportional at " + step.id);
          }
          for (const p of parts) {
            for (const [src, amount] of pool) {
              const off = (bySource([p]).get(src) || 0) - (p.value / rec.inValue) * amount;
              assert(Math.abs(off) <= 2.01, "share far from proportional at " + step.id);
            }
          }
        }
      }
    }
  }
}

// dots stand for equal amounts, and nothing that exists goes without one
{
  const { per, counts } = Flow.dotCounts([1, 500, 1000, 8499], 100);
  assert.strictEqual(per, 100);
  assert.deepStrictEqual(counts, [1, 5, 10, 85]);
}

// the check itself notices lost and invented value
{
  const model = Models.periodFlow(DATA, true);
  model.links[0].value -= 1;
  assert(Flow.check(model).length >= 2);
}

console.log("flows: all checks passed");
