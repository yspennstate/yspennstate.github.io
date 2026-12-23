// node flows/test/flows.test.js
// Checks that the flow diagrams neither lose nor make up value, in the numbers and in the drawn widths.
"use strict";
const assert = require("assert");
const path = require("path");
const at = (p) => path.join(__dirname, "..", p);
const Flow = require(at("flow.js"));
const Models = require(at("models.js"));
const { RULES, FEE_RULES, trace } = require(at("play/rules.js"));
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
    if (rule !== "prorata") assert.strictEqual(colours, l.value, "colours add up under " + rule);
    else assert(Math.abs(colours - l.value) <= 20, "pro rata colours are within a few satoshis");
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
