// Tracing rules on a small transaction graph. All amounts are whole satoshis.
//
// graph = {
//   coins: [{id, value, flagged}],                         starting coins
//   steps: [{type: "tx", id, inputs: [ref], outputs: [value]},
//           {type: "block", id, mint}]                     applied in order
// }
// A ref is a coin id, a block id, or "T1.2" (second output of transaction T1).
(function (root) {
  "use strict";

  const RULES = ["fifo", "lifo", "prorata", "poison"];
  const FEE_RULES = ["stop", "carry"];

  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const isAmount = (v, min) => Number.isSafeInteger(v) && v >= min;

  // append a run, joining it to the previous one if the source is the same
  function push(runs, src, v) {
    const last = runs[runs.length - 1];
    if (last && last.src === src) last.v += v;
    else runs.push({ src, v });
  }

  // first in, first out: each part takes the next stretch from the front
  function splitFifo(runs, sizes) {
    let i = 0, used = 0;
    return sizes.map((size) => {
      const part = [];
      while (size > 0) {
        const v = Math.min(size, runs[i].v - used);
        push(part, runs[i].src, v);
        size -= v;
        used += v;
        if (used === runs[i].v) { i++; used = 0; }
      }
      return part;
    });
  }

  // last in, first out: each part takes a stretch from the back,
  // keeping the order inside the stretch
  function splitLifo(runs, sizes) {
    let i = runs.length - 1, used = 0;
    return sizes.map((size) => {
      const taken = [];
      while (size > 0) {
        const v = Math.min(size, runs[i].v - used);
        taken.push({ src: runs[i].src, v });
        size -= v;
        used += v;
        if (used === runs[i].v) { i--; used = 0; }
      }
      const part = [];
      for (let k = taken.length - 1; k >= 0; k--) push(part, taken[k].src, taken[k].v);
      return part;
    });
  }

  // pro rata (haircut): each part gets every source in the input proportion.
  // Whole satoshis are kept by giving the leftovers to the largest remainders.
  function splitProRata(runs, sizes) {
    const pool = new Map();
    for (const r of runs) pool.set(r.src, (pool.get(r.src) || 0) + r.v);
    const srcs = [...pool.keys()];
    const left = srcs.map((s) => pool.get(s));
    let total = sum(left);
    return sizes.map((size) => {
      if (size === 0) return [];
      const T = BigInt(total), S = BigInt(size);
      const share = left.map((r) => Number((S * BigInt(r)) / T));
      const rem = left.map((r) => (S * BigInt(r)) % T);
      const order = srcs.map((_, i) => i).sort((a, b) => (rem[a] < rem[b] ? 1 : rem[a] > rem[b] ? -1 : a - b));
      let extra = size - sum(share);
      for (let k = 0; extra > 0; k++, extra--) share[order[k]]++;
      const part = [];
      share.forEach((v, i) => {
        left[i] -= v;
        if (v > 0) part.push({ src: srcs[i], v });
      });
      total -= size;
      return part;
    });
  }

  function trace(graph, rule, feeRule) {
    if (!RULES.includes(rule)) throw new Error("unknown rule " + rule);
    if (!FEE_RULES.includes(feeRule)) throw new Error("unknown fee rule " + feeRule);
    const poison = rule === "poison";
    const split = rule === "lifo" ? splitLifo : rule === "prorata" ? splitProRata : splitFifo;

    const live = new Map();      // ref -> parcel not yet spent
    const outputs = new Map();   // ref -> parcel, every output ever made
    const sources = [];          // {id, value, flagged}
    const steps = [];            // one record per step, with .error if left out
    let pending = [];            // fees waiting for a block
    const ended = [];            // fees relabelled by a block (fee-stopping)
    const names = new Set();     // coin and step ids in use

    // every amount stays exact as long as all value ever created does
    const created = graph.coins.map((c) => c.value).concat(graph.steps.map((s) => s.mint))
      .filter((v) => isAmount(v, 1));
    if (!Number.isSafeInteger(sum(created))) throw new Error("total value too large for exact arithmetic");

    // under poison a parcel has no provenance, only a yes or no
    const whole = (value, tainted) => (value ? [{ src: tainted ? "tainted" : "clean", v: value }] : []);
    const make = (ref, parcel) => { live.set(ref, parcel); outputs.set(ref, parcel); };

    for (const c of graph.coins) {
      if (!isAmount(c.value, 1) || names.has(c.id)) continue;
      names.add(c.id);
      const flagged = !!c.flagged;
      sources.push({ id: c.id, value: c.value, flagged });
      make(c.id, { value: c.value, tainted: flagged, runs: poison ? whole(c.value, flagged) : [{ src: c.id, v: c.value }] });
    }

    for (const step of graph.steps) {
      const rec = { id: step.id, type: step.type };
      steps.push(rec);
      if (names.has(step.id)) {
        rec.error = "the name " + step.id + " is already used";
        continue;
      }

      if (step.type === "block") {
        const fees = sum(pending.map((p) => p.value));
        if (!isAmount(step.mint, 0)) rec.error = "new coins must be a number, zero or more";
        else if (step.mint + fees === 0) rec.error = "the block has no new coins and no fee to collect";
        if (rec.error) continue;
        names.add(step.id);
        const value = step.mint + fees;
        let tainted = false, runs = [];
        if (feeRule === "carry") {
          sources.push({ id: step.id, value: step.mint, flagged: false });
          if (step.mint) runs.push({ src: step.id, v: step.mint });
          for (const p of pending) for (const r of p.runs) push(runs, r.src, r.v);
          tainted = pending.some((p) => p.tainted);
        } else {
          sources.push({ id: step.id, value, flagged: false });
          runs.push({ src: step.id, v: value });
          ended.push(...pending);
        }
        if (poison) runs = whole(value, tainted);
        make(step.id, { value, tainted, runs });
        rec.fees = fees;
        rec.collected = pending.map((p) => p.from);
        pending = [];
        continue;
      }

      const ins = step.inputs.map((ref) => live.get(ref));
      if (!step.inputs.length) rec.error = "it has no inputs";
      else if (new Set(step.inputs).size !== step.inputs.length) rec.error = "the same coin is listed twice";
      else if (ins.some((p) => !p)) rec.error = "input " + step.inputs[ins.findIndex((p) => !p)] + " does not exist or is already spent";
      else if (!step.outputs.length || !step.outputs.every((v) => isAmount(v, 1))) rec.error = "every output needs a value above zero";
      if (rec.error) continue;

      const inValue = sum(ins.map((p) => p.value));
      const outValue = sum(step.outputs);
      if (outValue > inValue) {
        rec.error = "the outputs add to more than the inputs";
        rec.over = outValue - inValue;
        continue;
      }
      names.add(step.id);
      const fee = inValue - outValue;
      const tainted = ins.some((p) => p.tainted);
      let parts;
      if (poison) parts = step.outputs.concat(fee).map((v) => whole(v, tainted));
      else parts = split(ins.flatMap((p) => p.runs), step.outputs.concat(fee));

      step.inputs.forEach((ref) => live.delete(ref));
      step.outputs.forEach((value, i) => make(step.id + "." + (i + 1), { value, tainted, runs: parts[i] }));
      const feeParcel = { from: step.id, value: fee, tainted, runs: parts[parts.length - 1] };
      if (fee > 0) pending.push(feeParcel);
      Object.assign(rec, { inValue, fee, feeParcel });
    }

    return { live, outputs, sources, steps, pending, ended };
  }

  // how much of a parcel is flagged under the rule that produced it
  function flaggedValue(parcel, result) {
    const bad = new Set(result.sources.filter((s) => s.flagged).map((s) => s.id));
    bad.add("tainted");
    return sum(parcel.runs.filter((r) => bad.has(r.src)).map((r) => r.v));
  }

  const api = { RULES, FEE_RULES, trace, flaggedValue };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Tracing = api;
})(this);
