// Tracing rules on a small transaction graph. All amounts are whole satoshis.
//
// graph = {
//   coins: [{id, value, flagged, src}],                    starting coins; coins with the same src
//                                                          count as one source (default: the id)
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

  // pro rata (haircut): split T units over parts of the given sizes by largest
  // remainders, ties to the earlier part. Needs 0 <= T <= sum(sizes).
  function largestRemainder(T, sizes) {
    const V = BigInt(sum(sizes));
    const share = sizes.map((w) => Number((BigInt(T) * BigInt(w)) / V));
    const rem = sizes.map((w) => (BigInt(T) * BigInt(w)) % V);
    const order = sizes.map((_, j) => j).sort((a, b) => (rem[a] < rem[b] ? 1 : rem[a] > rem[b] ? -1 : a - b));
    let extra = T - sum(share);
    for (let k = 0; extra > 0; k++, extra--) share[order[k]]++;
    return share;
  }

  // Source i gives totals[i] satoshis and part j takes sizes[j]; the two add to
  // the same amount. Every share is the exact proportion rounded down or up, so
  // that each source and each part comes out exactly. Rounding up goes to the
  // largest remainders first.
  function roundShares(totals, sizes) {
    const V = BigInt(sum(sizes));
    const exact = totals.map((a) => sizes.map((b) => BigInt(a) * BigInt(b)));
    const share = exact.map((row) => row.map((x) => Number(x / V)));
    const rem = exact.map((row) => row.map((x) => x % V));
    const give = totals.map((a, i) => a - sum(share[i]));                     // satoshis source i has left to place
    const room = sizes.map((b, j) => b - sum(share.map((row) => row[j])));    // satoshis part j is still short
    const up = totals.map(() => sizes.map(() => false));
    const cells = [];
    rem.forEach((row, i) => row.forEach((r, j) => { if (r) cells.push({ r, i, j }); }));
    cells.sort((p, q) => (p.r < q.r ? 1 : p.r > q.r ? -1 : p.i - q.i || p.j - q.j));
    for (const { i, j } of cells) {
      if (give[i] && room[j]) { up[i][j] = true; give[i]--; room[j]--; }
    }
    // Taking the largest first can leave a satoshi with nowhere to go. Then
    // others are moved over to make room for it (an augmenting path).
    const place = (i, seen) => sizes.some((_, j) => {
      if (seen.has(j) || !rem[i][j] || up[i][j]) return false;
      seen.add(j);
      if (room[j]) room[j]--;
      else {
        const k = up.findIndex((row, k) => row[j] && place(k, seen));
        if (k < 0) return false;
        up[k][j] = false;
      }
      up[i][j] = true;
      return true;
    });
    give.forEach((n, i) => {
      for (; n > 0; n--) if (!place(i, new Set())) throw new Error("pro rata split does not add up");
    });
    return share.map((row, i) => row.map((v, j) => v + (up[i][j] ? 1 : 0)));
  }

  // The flagged total is split first, as one amount. The flagged sources then
  // share what it gave each part and the other sources share the rest.
  function splitProRata(runs, sizes, flagged) {
    const pool = new Map();
    for (const r of runs) pool.set(r.src, (pool.get(r.src) || 0) + r.v);
    const bad = [...pool.keys()].filter((src) => flagged.has(src));
    const good = [...pool.keys()].filter((src) => !flagged.has(src));
    const amounts = (srcs) => srcs.map((src) => pool.get(src));
    const tau = largestRemainder(sum(amounts(bad)), sizes);
    const rows = new Map();
    roundShares(amounts(bad), tau).forEach((row, i) => rows.set(bad[i], row));
    roundShares(amounts(good), sizes.map((v, j) => v - tau[j])).forEach((row, i) => rows.set(good[i], row));
    const parts = sizes.map(() => []);
    for (const src of pool.keys())
      rows.get(src).forEach((v, j) => { if (v > 0) parts[j].push({ src, v }); });
    return parts;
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
    const source = (c) => (c.src === undefined ? c.id : c.src);
    const flaggedIds = new Set(graph.coins.filter((c) => c.flagged).map(source));
    const bySource = new Map();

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
      const src = source(c);
      if (bySource.has(src)) bySource.get(src).value += c.value;
      else {
        bySource.set(src, { id: src, value: c.value, flagged });
        sources.push(bySource.get(src));
      }
      make(c.id, { value: c.value, tainted: flagged, runs: poison ? whole(c.value, flagged) : [{ src, v: c.value }] });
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
      else if ((!step.outputs.length && !step.allFee) || !step.outputs.every((v) => isAmount(v, 1))) rec.error = "every output needs a value above zero";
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
      // step.claim: inputs that become the flagged source "A" whatever they carried before
      const claim = new Set(step.claim || []);
      const runsOf = ins.map((p, k) => (claim.has(step.inputs[k]) ? [{ src: "A", v: p.value }] : p.runs));
      rec.claimed = sum(ins.map((p, k) => (claim.has(step.inputs[k])
        ? p.value - sum(p.runs.filter((r) => flaggedIds.has(r.src) || r.src === "tainted").map((r) => r.v)) : 0)));
      const tainted = claim.size > 0 || ins.some((p) => p.tainted);
      let parts;
      if (poison) parts = step.outputs.concat(fee).map((v) => whole(v, tainted));
      else parts = split(runsOf.flat(), step.outputs.concat(fee), flaggedIds);

      step.inputs.forEach((ref) => live.delete(ref));
      const made = step.outputs.map((value, i) => ({ value, tainted, runs: parts[i] }));
      const feeParcel = { from: step.id, value: fee, tainted, runs: parts[parts.length - 1] };
      made.forEach((parcel, i) => make(step.id + "." + (i + 1), parcel));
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
