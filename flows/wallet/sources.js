// Where walk.js gets its transactions: a public block explorer, or a ledger typed on the page.
(function (root) {
  "use strict";
  const HOSTS = ["https://mempool.space/api", "https://blockstream.info/api"];

  const stopError = () => Object.assign(new Error("stopped"), { name: "AbortError" });

  const trim = (t) => ({
    txid: t.txid,
    confirmed: !!(t.status && t.status.confirmed),
    height: (t.status && t.status.block_height) || 0,
    vin: t.vin.map((v) => (v.is_coinbase || !v.prevout
      ? { txid: "", vout: 0, value: 0, address: "" }
      : { txid: v.txid, vout: v.vout, value: v.prevout.value, address: v.prevout.scriptpubkey_address || "" })),
    vout: t.vout.map((o) => ({ value: o.value, address: o.scriptpubkey_address || "", type: o.scriptpubkey_type })),
  });

  // One request at a time, spaced out. A refused or failed request is tried again on the other
  // explorer, waiting longer each time.
  function explorer(options) {
    const opt = Object.assign({ gap: 300, timeout: 30000, tries: 6, keep: 2000 }, options);
    const get = opt.fetch || ((url, init) => root.fetch(url, init));
    const pause = opt.pause || ((ms, signal) => new Promise((done, fail) => {
      if (signal && signal.aborted) return fail(stopError());
      const onStop = () => { clearTimeout(timer); fail(stopError()); };
      const timer = setTimeout(() => { if (signal) signal.removeEventListener("abort", onStop); done(); }, ms);
      if (signal) signal.addEventListener("abort", onStop, { once: true });
    }));
    const cache = new Map();
    let host = 0, next = 0;

    async function ask(url, plain) {
      const stop = new AbortController();
      const onStop = () => stop.abort();
      if (opt.signal) opt.signal.addEventListener("abort", onStop, { once: true });
      const timer = setTimeout(onStop, opt.timeout);
      try {
        const r = await get(url, { signal: stop.signal, referrerPolicy: "no-referrer", credentials: "omit" });
        if (!r.ok) return { status: r.status, after: Number(r.headers && r.headers.get("retry-after")) || 0 };
        return { status: 200, body: plain ? await r.text() : await r.json() };
      } catch (e) {
        return { status: 0, after: 0 };
      } finally {
        clearTimeout(timer);
        if (opt.signal) opt.signal.removeEventListener("abort", onStop);
      }
    }

    async function request(path, plain) {
      let last = "", status = 0;
      for (let i = 0; i < opt.tries; i++) {
        if (opt.signal && opt.signal.aborted) throw stopError();
        const wait = next - Date.now();
        if (wait > 0) await pause(wait, opt.signal);
        next = Date.now() + opt.gap;
        if (opt.note) opt.note(new URL(HOSTS[host]).host);
        const r = await ask(HOSTS[host] + path, plain);
        if (opt.signal && opt.signal.aborted) throw stopError();
        if (r.status === 200) return r.body;
        status = r.status;
        last = status ? "the explorer answered " + status : "no answer from the explorer";
        if (r.status === 400) break;               // a mistyped address is mistyped everywhere
        host = 1 - host;
        const backoff = Math.min(16000, 500 * 2 ** i);
        if (i + 1 < opt.tries) await pause(Math.max(backoff, Math.min(60000, r.after * 1000)), opt.signal);
      }
      throw Object.assign(new Error(last), { status });
    }

    const spendsFrom = (address) => (t) => t.vin.some((v) => v.prevout && v.prevout.scriptpubkey_address === address);

    return {
      async stats(address) {
        const a = await request("/address/" + address);
        return { spent: a.chain_stats.spent_txo_sum };
      },
      // newest first; only those that spend from the address are kept. The first list holds at most 50
      // unconfirmed ones, and on mempool.space at most 50 in all, so a short confirmed part of a full
      // list proves nothing. Later pages hold 25 confirmed.
      async history(address, pages) {
        const txs = [];
        const base = "/address/" + address + "/txs";
        let path = base, capped = false;
        for (let page = 0; page < pages; page++) {
          let list;
          try { list = await request(path); }
          catch (e) {
            if (!page || e.name === "AbortError") throw e;
            return { txs, complete: false };            // keep the pages already read
          }
          for (const t of list.filter(spendsFrom(address))) txs.push(trim(t));
          const confirmed = list.filter((t) => t.status.confirmed);
          if (!page) capped = list.length - confirmed.length >= 50;
          if (confirmed.length < 25 && (page || list.length < 50)) return { txs, complete: !capped };
          path = base + "/chain" + (confirmed.length ? "/" + confirmed[confirmed.length - 1].txid : "");
        }
        return { txs, complete: false };
      },
      async tx(id) {
        if (!cache.has(id)) {
          if (cache.size >= opt.keep) cache.delete(cache.keys().next().value);
          cache.set(id, trim(await request("/tx/" + id)));
        }
        return cache.get(id);
      },
      async outspends(id) {
        return (await request("/tx/" + id + "/outspends")).map((s) => ({ spent: !!s.spent, txid: s.txid || "" }));
      },
    };
  }

  // ---------- a typed ledger ----------
  //   t1: alice 1.5 + bob 0.5 -> carol 1.2, alice 0.7999
  //   t2: t1.1 -> dave 1.0, carol 0.1999
  // An input is "name.N" (output N of an earlier line) or "address amount" (a coin from outside).

  // bitcoin text to satoshis, without floating point
  function satoshis(text) {
    const m = /^(\d{1,8})(?:\.(\d{1,8}))?$/.exec(text);
    if (!m) return null;
    const v = Number(m[1]) * 1e8 + Number(((m[2] || "") + "00000000").slice(0, 8));
    return v > 0 ? v : null;
  }

  function parseLedger(text) {
    const txs = new Map(), outs = new Map(), errors = [];
    text.split("\n").forEach((raw, n) => {
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;
      const fail = (why) => errors.push("Line " + (n + 1) + ": " + why);
      const m = /^([A-Za-z0-9_-]+)\s*:(.*?)->(.*)$/.exec(line);
      if (!m) return fail("write it as name: inputs -> outputs");
      const [, id, left, right] = m;
      if (txs.has(id)) return fail("the name " + id + " is already used");
      const vin = [], vout = [], taken = [];
      for (const part of left.split("+").map((s) => s.trim())) {
        const ref = /^([A-Za-z0-9_-]+)\.(\d+)$/.exec(part);
        if (ref) {
          const from = txs.get(ref[1]), i = Number(ref[2]) - 1;
          if (!from || !from.vout[i]) return fail(part + " is not an output of an earlier line");
          if (outs.get(ref[1])[i].spent || taken.some((t) => t[0] === ref[1] && t[1] === i)) return fail(part + " is already spent");
          taken.push([ref[1], i]);
          vin.push({ txid: ref[1], vout: i, value: from.vout[i].value, address: from.vout[i].address });
          continue;
        }
        const coin = /^([A-Za-z0-9_-]+)\s+(\S+)$/.exec(part);
        const value = coin && satoshis(coin[2]);
        if (!value) return fail('cannot read the input "' + part + '"');
        vin.push({ txid: "before " + id + " " + vin.length, vout: 0, value, address: coin[1] });
      }
      for (const part of right.split(",").map((s) => s.trim())) {
        const out = /^([A-Za-z0-9_-]+)\s+(\S+)$/.exec(part);
        const value = out && satoshis(out[2]);
        if (!value) return fail('cannot read the output "' + part + '"');
        vout.push({ value, address: out[1], type: "" });
      }
      const sum = (xs) => xs.reduce((a, x) => a + x.value, 0);
      if (sum(vout) > sum(vin)) return fail("the outputs add to more than the inputs");
      txs.set(id, { txid: id, confirmed: true, height: n + 1, vin, vout });
      outs.set(id, vout.map(() => ({ spent: false, txid: "" })));
      for (const [from, i] of taken) outs.get(from)[i] = { spent: true, txid: id };
    });
    return { txs, outs, errors };
  }

  function ledger(parsed) {
    const spends = (address) => [...parsed.txs.values()].filter((t) => t.vin.some((v) => v.address === address));
    return {
      async stats(address) {
        let spent = 0;
        for (const t of spends(address)) for (const v of t.vin) if (v.address === address) spent += v.value;
        return { spent };
      },
      async history(address) { return { txs: spends(address), complete: true }; },
      async tx(id) { return parsed.txs.get(id); },
      async outspends(id) { return parsed.outs.get(id); },
    };
  }

  const api = { HOSTS, explorer, parseLedger, ledger, satoshis, trim };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Sources = api;
})(this);
