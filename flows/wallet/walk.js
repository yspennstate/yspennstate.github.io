// Follows the coins of wallet A forward and adds up where they went. No page code here.
//
// A source (see sources.js) has four async calls:
//   stats(address)          {spent}: satoshis that address has ever spent
//   history(address, pages) {txs, complete}: the transactions that spend from it
//   tx(id)                  {txid, confirmed, height, vin: [{txid, vout, value, address}], vout: [{value, address, type}]}
//   outspends(id)           [{spent, txid}] for each output
(function (root) {
  "use strict";
  const T = typeof require === "function" ? require("../play/rules.js") : root.Tracing;

  const LIMITS = { hops: 4, budget: 150, large: 200, pages: 20 };
  const WHY = ["hops", "budget", "large", "error", "stopped"];
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const stopped = (e) => e && e.name === "AbortError";

  async function walk(source, walletA, walletB, options) {
    const opt = Object.assign({}, LIMITS, options);
    const A = new Set(walletA), B = new Set(walletB);
    const data = {
      A, B,
      txs: new Map(),     // txid -> {tx, hop}
      outs: new Map(),    // txid -> outspends
      why: new Map(),     // txid of a spender -> why it was not read
      problems: [], stopped: false, complete: true, unread: 0, limits: opt,
    };
    const say = () => opt.progress && opt.progress({ read: data.txs.size, budget: opt.budget });
    const queue = [];
    const add = (tx, hop) => { data.txs.set(tx.txid, { tx, hop }); queue.push(tx.txid); say(); };
    const problem = (text) => { data.problems.push(text); data.complete = false; };

    try {
      // every transaction that spends a coin of A, oldest first
      const found = new Map();
      let spent = 0;
      for (const a of A) {
        try {
          spent += (await source.stats(a)).spent;
          const h = await source.history(a, opt.pages);
          for (const tx of h.txs) if (tx.vin.some((v) => A.has(v.address))) found.set(tx.txid, tx);
          if (!h.complete) problem("Only the newest part of the history of " + a + " was read.");
        } catch (e) {
          if (stopped(e)) throw e;
          problem("The history of " + a + " could not be read (" + e.message + ").");
        }
      }
      const order = (tx) => (tx.confirmed ? tx.height : Infinity);
      for (const tx of [...found.values()].sort((p, q) => order(p) - order(q))) {
        if (data.txs.size < opt.budget) add(tx, 1);
        else data.why.set(tx.txid, "budget");
      }

      // forward, nearest first
      for (let at = 0; at < queue.length; at++) {
        const { tx, hop } = data.txs.get(queue[at]);
        let spends;
        try { spends = await source.outspends(tx.txid); }
        catch (e) {
          if (stopped(e)) throw e;
          problem("The spending of " + tx.txid + " could not be read (" + e.message + ").");
          continue;
        }
        data.outs.set(tx.txid, spends);
        const large = tx.vin.length + tx.vout.length > opt.large;
        const byValue = tx.vout.map((o, i) => i).sort((i, j) => tx.vout[j].value - tx.vout[i].value || i - j);
        for (const i of byValue) {
          const o = tx.vout[i], s = spends[i];
          if (!o.value || B.has(o.address) || !s || !s.spent || data.txs.has(s.txid)) continue;
          const mine = A.has(o.address);
          const why = large ? "large" : !mine && hop >= opt.hops ? "hops" : data.txs.size >= opt.budget ? "budget" : "";
          if (why) {
            if (!data.why.has(s.txid)) data.why.set(s.txid, why);
            continue;
          }
          try {
            add(await source.tx(s.txid), mine ? 1 : hop + 1);
            data.why.delete(s.txid);
          } catch (e) {
            if (stopped(e)) throw e;
            data.why.set(s.txid, "error");
            problem("Transaction " + s.txid + " could not be read (" + e.message + ").");
          }
        }
      }

      // what A spent in transactions that are not among those read
      let seen = 0;
      for (const { tx } of data.txs.values())
        if (tx.confirmed) for (const v of tx.vin) if (A.has(v.address)) seen += v.value;
      data.unread = Math.max(0, spent - seen);
    } catch (e) {
      if (!stopped(e)) throw e;
      data.stopped = true;
      data.complete = false;
    }
    return data;
  }

  // The transactions read, in the form the rules take. A coin of A is flagged once, where it first
  // leaves A; an input that no transaction read here made is an outside coin.
  function graph(data) {
    const coins = [], steps = [], made = new Map(), done = new Set();
    const visit = (id) => {
      if (done.has(id)) return;
      done.add(id);
      const { tx } = data.txs.get(id);
      for (const v of tx.vin) if (data.txs.has(v.txid)) visit(v.txid);
      const inputs = [];
      for (const v of tx.vin) {
        if (!v.value) continue;
        const ref = !data.B.has(v.address) && made.get(v.txid + ":" + v.vout);
        if (ref) { inputs.push(ref.ref); continue; }
        // money that reached B is counted on arrival, so B spending it again is outside money
        const mine = data.A.has(v.address) && !data.txs.has(v.txid);
        const coin = { id: "in " + v.txid + ":" + v.vout, value: v.value, flagged: mine, src: mine ? "A" : "other", address: v.address };
        coins.push(coin);
        inputs.push(coin.id);
      }
      const outputs = [];
      tx.vout.forEach((o, vout) => {
        if (!o.value) return;
        outputs.push(o.value);
        made.set(id + ":" + vout, { ref: id + "." + outputs.length, txid: id, vout, address: o.address, type: o.type, value: o.value });
      });
      steps.push({ type: "tx", id, inputs, outputs, allFee: !outputs.length });
    };
    for (const id of data.txs.keys()) visit(id);
    return { coins, steps, outputs: new Map([...made.values()].map((m) => [m.ref, m])) };
  }

  // where the money of A is under one rule
  function books(data, rule, g) {
    g = g || graph(data);
    const result = T.trace(g, rule, "stop");
    const flagged = (parcel) => T.flaggedValue(parcel, result);
    const b = {
      rule, result, graph: g, flagged,
      traced: sum(g.coins.filter((c) => c.flagged).map((c) => c.value)),
      reached: 0, back: 0, elsewhere: 0, burned: 0, fees: sum(result.pending.map(flagged)),
      left: {}, arrivals: [], places: new Map(),
    };
    for (const why of WHY) b.left[why] = 0;
    for (const step of result.steps) if (step.error) throw new Error("transaction " + step.id + ": " + step.error);
    for (const [ref, parcel] of result.live) {
      const out = g.outputs.get(ref), v = flagged(parcel);
      if (!out) continue;
      let place;
      if (data.B.has(out.address)) {
        place = "reached";
        b.arrivals.push(Object.assign({ v }, out));
      } else if (out.type === "op_return") place = "burned";
      else {
        const spend = data.outs.has(out.txid) && data.outs.get(out.txid)[out.vout];
        if (spend && !spend.spent) place = data.A.has(out.address) ? "back" : "elsewhere";
        else place = (spend && data.why.get(spend.txid)) || (data.stopped ? "stopped" : "error");
      }
      b.places.set(ref, place);
      if (WHY.includes(place)) b.left[place] += v;
      else b[place] += v;
    }
    b.notFollowed = sum(Object.values(b.left));
    b.arrivals.sort((p, q) => q.v - p.v);
    return b;
  }

  // true only if nothing that could change the amount at B was left out
  const complete = (data, b) => data.complete && !data.stopped && !data.unread && !b.notFollowed;

  // For each payment into B, one route back to a coin of A: at every transaction, the input that
  // carries the most of A's money.
  function paths(data, b, limit) {
    const steps = new Map(b.graph.steps.map((s) => [s.id, s]));
    const coins = new Map(b.graph.coins.map((c) => [c.id, c]));
    return b.arrivals.filter((a) => a.v > 0).slice(0, limit || 20).map((end) => {
      const hops = [{ txid: end.txid, address: end.address, value: end.value, carried: end.v }];
      for (let id = end.txid; ;) {
        let best = null, most = 0;
        for (const ref of steps.get(id).inputs) {
          const v = b.flagged(b.result.outputs.get(ref));
          if (v > most) { best = ref; most = v; }
        }
        if (!best) return { from: "", hops };
        if (coins.has(best)) return { from: coins.get(best).address, hops };
        const out = b.graph.outputs.get(best);
        hops.unshift({ txid: out.txid, address: out.address, value: out.value, carried: most });
        id = out.txid;
      }
    });
  }

  const ENDS = [["reached", "wallet B"], ["elsewhere", "unspent elsewhere"], ["back", "unspent in A"],
    ["fees", "fees"], ["burned", "cannot be spent"], ["rest", "not followed"]];

  // the flow picture of A's money, in the form flow.js takes. Not for poison, which does not add up.
  function picture(data, b, limit) {
    const depth = new Map(), owner = new Map();
    for (const s of b.graph.steps) {
      let d = 1;
      for (const ref of s.inputs) {
        const out = b.graph.outputs.get(ref);
        if (out && depth.has(out.txid)) d = Math.max(d, depth.get(out.txid) + 1);
        owner.set(ref, s.id);
      }
      depth.set(s.id, d);
    }
    const carry = new Set();
    for (const s of b.graph.steps) if (s.inputs.some((ref) => b.flagged(b.result.outputs.get(ref)) > 0)) carry.add(s.id);
    const grouped = carry.size > (limit || 40);
    const name = (id) => (grouped ? "step " + depth.get(id) : id);
    const last = 1 + Math.max(0, ...[...carry].map((id) => depth.get(id)));

    const nodes = new Map(), links = new Map();
    const node = (id, col, label) => {
      if (!nodes.has(id)) nodes.set(id, { id, col, value: 0, made: 0, count: 0, label });
      return nodes.get(id);
    };
    const start = node("A", 0, "wallet A");
    for (const id of carry) node(name(id), depth.get(id), grouped ? "" : id.slice(0, 8)).count++;
    for (const [id, label] of ENDS) node(id, last, label).end = true;
    const flow = (from, to, v) => {
      if (!v) return;
      const key = from + " " + to;
      if (!links.has(key)) links.set(key, { from, to, value: 0 });
      links.get(key).value += v;
      nodes.get(to).value += v;
    };

    const coins = new Set(b.graph.coins.map((c) => c.id));
    for (const s of b.graph.steps) {
      if (!carry.has(s.id)) continue;
      for (const ref of s.inputs) {
        const v = b.flagged(b.result.outputs.get(ref));
        if (coins.has(ref)) { flow("A", name(s.id), v); start.value += v; start.made += v; }
        else flow(name(b.graph.outputs.get(ref).txid), name(s.id), v);
      }
    }
    for (const [ref, place] of b.places) {
      const out = b.graph.outputs.get(ref);
      if (carry.has(out.txid)) flow(name(out.txid), WHY.includes(place) ? "rest" : place, b.flagged(b.result.live.get(ref)));
    }
    for (const p of b.result.pending) if (carry.has(p.from)) flow(name(p.from), "fees", b.flagged(p));

    for (const n of nodes.values())
      if (grouped && n.col && !n.end) n.label = "step " + n.col + ": " + n.count;
    const list = [...nodes.values()].filter((n) => n.value).sort((p, q) => p.col - q.col);
    const order = new Map(list.map((n, i) => [n.id, i]));
    return {
      grouped, columns: last + 1, nodes: list,
      links: [...links.values()].map((l) => Object.assign(l, {
        a: order.get(l.to), b: order.get(l.from), stripes: [{ v: l.value, color: "#ffb03b", flag: false }],
      })),
    };
  }

  const api = { LIMITS, WHY, walk, graph, books, complete, paths, picture };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Walk = api;
})(this);
