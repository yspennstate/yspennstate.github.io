// node flows/test/wallet.test.js
// The wallet to wallet trace on made-up ledgers and a made-up explorer: no network.
"use strict";
const assert = require("assert");
const path = require("path");
const at = (p) => path.join(__dirname, "..", p);
const Flow = require(at("flow.js"));
const { RULES, trace, flaggedValue } = require(at("play/rules.js"));
const Walk = require(at("wallet/walk.js"));
const Sources = require(at("wallet/sources.js"));

const BTC = 1e8;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const list = (s) => s.split(" ");

async function run(text, A, B, options) {
  const parsed = Sources.parseLedger(text);
  assert.deepStrictEqual(parsed.errors, []);
  return Walk.walk(Sources.ledger(parsed), list(A), list(B), options);
}

// traced = reached B + unspent in A + unspent elsewhere + cannot be spent + fees + not followed
function addsUp(data) {
  const out = {};
  for (const rule of RULES) {
    const b = Walk.books(data, rule);
    out[rule] = b;
    const total = b.reached + b.back + b.elsewhere + b.burned + b.fees + b.notFollowed;
    if (rule === "poison") assert(total >= b.traced, "poison never loses value");
    else {
      assert.strictEqual(total, b.traced, rule + " adds up");
      assert.deepStrictEqual(Flow.check(Walk.picture(data, b)), [], rule + " picture");
      assert.deepStrictEqual(Flow.check(Walk.picture(data, b, 1)), [], rule + " grouped picture");
    }
    for (const p of Walk.paths(data, b)) {
      assert(data.A.has(p.from), "a route starts at A");
      assert(data.B.has(p.hops[p.hops.length - 1].address), "a route ends at B");
      assert(p.hops.every((h) => h.carried > 0 && h.carried <= h.value));
    }
  }
  return out;
}

async function main() {
  // change back to A is spent again but counted once
  {
    const data = await run("t1: a 10 -> b 3, a 6.999\nt2: t1.2 -> b 6.998", "a", "b");
    const r = addsUp(data);
    assert.strictEqual(r.fifo.traced, 10 * BTC);
    assert.strictEqual(r.fifo.reached, 999800000);
    assert.strictEqual(r.fifo.fees, 200000);
    assert(Walk.complete(data, r.fifo));
  }

  // money that goes round through others and back to A, then on to B
  {
    const data = await run("t1: a 8 -> x 8\nt2: t1.1 -> a 5, x 3\nt3: t2.1 -> b 5\nt4: t2.2 -> x 1, x 2", "a", "b");
    const r = addsUp(data);
    assert.strictEqual(r.prorata.traced, 8 * BTC);
    assert.strictEqual(r.prorata.reached, 5 * BTC);
    assert.strictEqual(r.prorata.elsewhere, 3 * BTC);
    assert.strictEqual(Walk.paths(data, r.fifo)[0].hops.length, 3);
  }

  // two coins of A in one payment, mixed with an outside coin: the rules differ
  {
    const data = await run("t1: a 2 + z 5 + a2 1 -> b 3, m 5\nt2: t1.2 + w 1 -> b 4, m 2", "a a2", "b");
    const r = addsUp(data);
    assert.strictEqual(r.fifo.traced, 3 * BTC);
    assert.strictEqual(r.fifo.reached, 2 * BTC);                    // a's 2 are first in line
    assert.strictEqual(r.lifo.reached, 1 * BTC);                    // the last 3 in are 2 of z and 1 of a2
    // 3 of 8 is A's, so B gets 1.125 of its 3; then 4 of 6 of the other 1.875
    assert.strictEqual(r.prorata.reached, 237500000);
    assert.strictEqual(r.poison.reached, 7 * BTC);                  // whole outputs
    assert(r.poison.reached > r.poison.traced);
  }

  // partial spends: part left in A, part elsewhere, part at B
  {
    const data = await run("t1: a 4 + a 6 -> b 1, c 2, a 7", "a", "b");
    const r = addsUp(data);
    assert.deepStrictEqual([r.fifo.reached, r.fifo.elsewhere, r.fifo.back], [BTC, 2 * BTC, 7 * BTC]);
  }

  // the hop limit is reported, and is not the same as nothing reaching B
  {
    const chain = "t1: a 9 -> x 9\nt2: t1.1 -> y 9\nt3: t2.1 -> z 9\nt4: t3.1 -> b 9";
    const short = await run(chain, "a", "b", { hops: 2 });
    const r = addsUp(short);
    assert.strictEqual(r.fifo.reached, 0);
    assert.strictEqual(r.fifo.left.hops, 9 * BTC);
    assert(!Walk.complete(short, r.fifo));
    const full = await run(chain, "a", "b", { hops: 4 });
    const f = addsUp(full);
    assert.strictEqual(f.fifo.reached, 9 * BTC);
    assert(Walk.complete(full, f.fifo));
  }

  // the transaction budget and very large transactions are reported too
  {
    const text = "t1: a 9 -> x 4, y 5\nt2: t1.1 -> b 4\nt3: t1.2 -> b 5";
    const some = await run(text, "a", "b", { budget: 2 });
    const r = addsUp(some);
    assert.strictEqual(r.fifo.reached, 5 * BTC);                    // the larger output is followed first
    assert.strictEqual(r.fifo.left.budget, 4 * BTC);
    const big = await run("t1: a 9 -> x 9\nt2: t1.1 -> b 1, c 1, d 7\nt3: t2.3 -> b 7", "a", "b", { large: 3 });
    const g = addsUp(big);
    assert.strictEqual(g.fifo.reached, BTC);                        // a payment to B inside it counts
    assert.strictEqual(g.fifo.left.large, 7 * BTC);
    assert(!Walk.complete(big, g.fifo));
  }

  // money that skips the followed part and merges back in is not claimed
  {
    const data = await run("t1: a 9 -> x 4, y 5\nt2: t1.1 -> x 4\nt3: t2.1 + t1.2 -> b 9", "a", "b", { budget: 2 });
    const r = addsUp(data);
    assert.strictEqual(r.fifo.reached + r.fifo.notFollowed, 9 * BTC);
    assert(!Walk.complete(data, r.fifo));
  }

  // a history that could only be read in part, and one that could not be read at all
  {
    const parsed = Sources.parseLedger("t1: a 5 -> c 5");
    const source = Sources.ledger(parsed);
    const cut = Object.assign({}, source, {
      stats: async () => ({ spent: 25 * BTC }),
      history: async (a) => Object.assign(await source.history(a), { complete: false }),
    });
    const data = await Walk.walk(cut, ["a"], ["b"]);
    assert.strictEqual(data.unread, 20 * BTC);
    assert(!Walk.complete(data, Walk.books(data, "fifo")));
    const broken = Object.assign({}, source, { history: async () => { throw new Error("no answer"); } });
    const none = await Walk.walk(broken, ["a"], ["b"]);
    assert.strictEqual(none.problems.length, 1);
    assert(!Walk.complete(none, Walk.books(none, "fifo")));
  }

  // pressing stop keeps what was read and says so
  {
    const parsed = Sources.parseLedger("t1: a 9 -> x 9\nt2: t1.1 -> y 9\nt3: t2.1 -> b 9");
    const source = Sources.ledger(parsed);
    const halting = Object.assign({}, source, {
      tx: async () => { throw Object.assign(new Error("stopped"), { name: "AbortError" }); },
    });
    const data = await Walk.walk(halting, ["a"], ["b"]);
    assert(data.stopped);
    const r = addsUp(data);
    assert.strictEqual(r.fifo.left.stopped, 9 * BTC);
    assert(!Walk.complete(data, r.fifo));
  }

  // coins with the same source behave as before: only the labels are merged
  {
    let seed = 7;
    const rand = (n) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 2000; round++) {
      const coins = Array.from({ length: 2 + rand(5) }, (_, i) => ({ id: "c" + i, value: 1 + rand(20), flagged: !rand(2) }));
      const total = sum(coins.map((c) => c.value));
      const outputs = [1 + rand(total)];
      if (total - outputs[0] > 0) outputs.push(1 + rand(total - outputs[0]));
      const steps = [{ type: "tx", id: "T", inputs: coins.map((c) => c.id), outputs }];
      const pooled = coins.map((c) => Object.assign({ src: c.flagged ? "A" : "other" }, c));
      for (const rule of RULES) {
        const amounts = (graph) => {
          const result = trace(graph, rule, "stop");
          return [...result.outputs.values(), ...result.pending].map((p) => [p.value, flaggedValue(p, result)]);
        };
        assert.deepStrictEqual(amounts({ coins: pooled, steps }), amounts({ coins, steps }), rule + " " + round);
      }
    }
  }

  // typed ledgers that cannot be right are refused
  {
    const errors = (text) => Sources.parseLedger(text).errors.length;
    assert.strictEqual(errors("t1: a 1 -> b 2"), 1);
    assert.strictEqual(errors("t1: a 1 -> b 1\nt2: t1.1 + t1.1 -> c 1"), 1);
    assert.strictEqual(errors("t1: a 1 -> b 1\nt2: t1.1 -> c 1\nt3: t1.1 -> c 1"), 1);
    assert.strictEqual(errors("t1: a 1 -> b 0"), 1);
    assert.strictEqual(errors("t1: a x -> b 1"), 1);
    assert.strictEqual(Sources.satoshis("20999999.99999999"), 2099999999999999);
    assert.strictEqual(Sources.satoshis("0.00000001"), 1);
  }

  // a spend replaced between two requests: the history has the old version, the parent's
  // outspends names the new one, and only the new one is kept
  {
    const spend = (txid, confirmed, from, address, to) => ({ txid, confirmed, height: confirmed ? 1 : 0,
      vin: [{ txid: from, vout: 0, value: 10, address }], vout: [{ value: 10, address: to, type: "" }] });
    const t1 = spend("t1", true, "seed", "a", "a");
    const old = spend("old", false, "t1", "a", "y"), neu = spend("new", false, "t1", "a", "b");
    const racing = {
      stats: async () => ({ spent: 10 }),
      history: async () => ({ txs: [t1, old], complete: true }),
      tx: async () => neu,
      outspends: async (id) => [id === "t1" ? { spent: true, txid: "new" } : { spent: false, txid: "" }],
    };
    const data = await Walk.walk(racing, ["a"], ["b"]);
    assert.deepStrictEqual([...data.txs.keys()].sort(), ["new", "t1"]);
    for (const rule of RULES) assert.strictEqual(Walk.books(data, rule).reached, 10);
  }
  {
    const spend = (txid, confirmed, to) => ({ txid, confirmed, height: confirmed ? 2 : 0,
      vin: [{ txid: "seed", vout: 0, value: 10, address: "a" }], vout: [{ value: 10, address: to, type: "" }] });
    const child = { txid: "child", confirmed: false, height: 0,
      vin: [{ txid: "old", vout: 0, value: 10, address: "x" }], vout: [{ value: 10, address: "z", type: "" }] };
    const both = {
      stats: async () => ({ spent: 10 }),
      history: async () => ({ txs: [spend("old", false, "x"), spend("new", true, "b")], complete: true }),
      tx: async () => child,
      outspends: async (id) => [id === "old" ? { spent: true, txid: "child" } : { spent: false, txid: "" }],
    };
    const data = await Walk.walk(both, ["a"], ["b"]);
    assert.deepStrictEqual([...data.txs.keys()], ["new"]);
    assert(!data.complete && data.problems.some((p) => /replaced/.test(p)));
    for (const rule of RULES) assert.strictEqual(Walk.books(data, rule).reached, 10);
  }

  await explorerChecks();
  console.log("wallet: all checks passed");
}

// the explorer client against a made-up explorer: the other host on a refusal, pages, stop
async function explorerChecks() {
  const esplora = (spends) => ({
    txid: "t" + spends, status: { confirmed: true, block_height: spends },
    vin: [{ txid: "f" + spends, vout: 0, prevout: { value: 5, scriptpubkey_address: "a" } }],
    vout: [{ value: 5, scriptpubkey_address: "b", scriptpubkey_type: "p2pkh" }],
  });
  const calls = [];
  const answers = (url) => {
    calls.push(url);
    if (url.startsWith("https://mempool.space")) return { ok: false, status: 429, headers: new Map() };
    const body = url.endsWith("/txs") ? Array.from({ length: 25 }, (_, i) => esplora(100 - i))
      : url.includes("/txs/chain/") ? [esplora(3)]
        : { chain_stats: { spent_txo_sum: 130 } };
    return { ok: true, status: 200, json: async () => body };
  };
  const source = Sources.explorer({ fetch: async (url) => answers(url), pause: async () => {}, gap: 0 });
  assert.deepStrictEqual(await source.stats("a"), { spent: 130 });
  const h = await source.history("a", 5);
  assert.strictEqual(h.txs.length, 26);
  assert(h.complete);
  assert(calls.includes("https://blockstream.info/api/address/a/txs/chain/t76"));
  assert.strictEqual((await source.history("a", 1)).complete, false);

  const down = Sources.explorer({ fetch: async () => { throw new Error("offline"); }, pause: async () => {}, gap: 0, tries: 3 });
  await assert.rejects(down.stats("a"), /no answer/);

  // an explorer that keeps refusing is not asked about every transaction left
  let asked = 0;
  const refusing = Object.assign({}, source, {
    stats: async () => ({ spent: 130 }),
    outspends: async () => { asked++; throw Object.assign(new Error("the explorer answered 429"), { status: 429 }); },
  });
  refusing.history = async () => ({ txs: h.txs, complete: true });
  const gave = await Walk.walk(refusing, ["a"], ["b"]);
  assert.strictEqual(asked, 3);
  assert(!gave.complete && gave.problems.some((p) => /stopped asking/.test(p)));

  const stop = new AbortController();
  const stopping = Sources.explorer({ signal: stop.signal, fetch: async () => { stop.abort(); throw new Error("aborted"); }, pause: async () => {}, gap: 0 });
  await assert.rejects(stopping.stats("a"), { name: "AbortError" });
}

main().catch((e) => { console.error(e); process.exit(1); });
