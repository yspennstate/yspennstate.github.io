// Page code for the wallet to wallet trace. The walk and the sums are in walk.js.
(function () {
  "use strict";
  const { el } = window.Flow;
  const { RULES } = window.Tracing;
  const { Walk, Sources, Flow } = window;
  const $ = (id) => document.getElementById(id);
  const NAMES = { fifo: "First in, first out", lifo: "Last in, first out", prorata: "Pro rata", poison: "Poison" };
  const SHORT = { fifo: "FIFO", lifo: "LIFO", prorata: "Pro rata", poison: "Poison" };
  const BECAUSE = {
    hops: "past the depth limit", budget: "past the transaction limit", large: "inside a very large transaction",
    error: "could not be read", stopped: "you pressed stop",
  };
  const ADDRESS = /^([13][1-9A-HJ-NP-Za-km-z]{25,34}|bc1[02-9ac-hj-np-z]{11,71})$/;

  const EXAMPLE = {
    typed: {
      ledger: "t1: alice 5 + bob 5 -> carol 4, alice 5.9999\nt2: t1.1 + dave 2 -> shop 3, carol 2.9999\nt3: t1.2 -> shop 1, alice 4.9998",
      a: "alice", b: "shop",
    },
    // a payment of 50 BTC made in 2010, block 56436
    real: { a: "1AE8HbFCQYqycyn4vN6UWYqePPyQzrg6d3", b: "1xXpVjf2ww92KGUZPsyY3RoiibqEc1fdS" },
  };

  const state = { real: true, run: null, data: null, books: null, drawn: null };
  const kept = { real: ["", ""], typed: ["", ""] };

  // satoshis to a BTC string, by integer arithmetic
  const amount = (s) => {
    const frac = String(s % 1e8).padStart(8, "0").replace(/0+$/, "");
    return Math.floor(s / 1e8) + (frac ? "." + frac : "");
  };
  const btc = (s) => amount(s) + " BTC";
  const short = (id) => (id.length > 20 ? id.slice(0, 8) + "\u2026" : id);
  const many = (n, word) => n + " " + word + (n === 1 ? "" : "s");

  const txLink = (id) => (state.data.real
    ? el("a", { href: "https://mempool.space/tx/" + id, target: "_blank", rel: "noopener noreferrer", title: id }, short(id))
    : el("code", {}, id));

  function status(text, bad) {
    $("status").textContent = text;
    $("status").className = bad ? "bad" : "status";
  }

  function mode(real) {
    const from = state.real ? "real" : "typed", to = real ? "real" : "typed";
    kept[from] = [$("walletA").value, $("walletB").value];
    state.real = real;
    [$("walletA").value, $("walletB").value] = kept[to];
    $("real").setAttribute("aria-pressed", real);
    $("typed").setAttribute("aria-pressed", !real);
    $("ledgerbox").hidden = real;
    status("");
  }

  function example() {
    const e = EXAMPLE[state.real ? "real" : "typed"];
    $("walletA").value = e.a;
    $("walletB").value = e.b;
    if (!state.real) $("ledger").value = e.ledger;
    $("ask").requestSubmit();
  }

  function wallet(id, name) {
    let list = [...new Set($(id).value.split(/[\s,;]+/).filter(Boolean))];
    if (!list.length) throw new Error("Type at least one address for " + name + ".");
    if (list.length > 20) throw new Error("At most 20 addresses in a wallet.");
    if (state.real) {
      list = list.map((a) => (/^bc1/i.test(a) ? a.toLowerCase() : a));
      const wrong = list.find((a) => !ADDRESS.test(a));
      if (wrong) throw new Error("This does not look like a bitcoin address: " + wrong);
    }
    return list;
  }

  const limit = (id) => {
    const box = $(id);
    const v = Math.round(Number(box.value)) || Number(box.defaultValue);
    box.value = Math.min(Number(box.max), Math.max(Number(box.min), v));
    return Number(box.value);
  };

  async function trace() {
    if (state.run) return;
    let A, B, parsed;
    try {
      A = wallet("walletA", "wallet A");
      B = wallet("walletB", "wallet B");
      const both = A.find((a) => B.includes(a));
      if (both) throw new Error(both + " is in both wallets. An address belongs to one of them.");
      if (!state.real) {
        parsed = Sources.parseLedger($("ledger").value);
        if (parsed.errors.length) throw new Error(parsed.errors.slice(0, 3).join(" "));
        if (!parsed.txs.size) throw new Error("Type a ledger first.");
      }
    } catch (e) {
      status(e.message, true);
      return;
    }

    const real = state.real, run = new AbortController();
    let read = "", host = "";
    const say = () => status(["Reading", host && "from " + host, read].filter(Boolean).join(" ") + ".");
    const source = real
      ? Sources.explorer({ signal: run.signal, note: (h) => { host = h; say(); } })
      : Sources.ledger(parsed);
    state.run = run;
    $("go").disabled = true;
    $("stop").disabled = false;
    $("results").hidden = true;
    say();
    try {
      const data = await Walk.walk(source, A, B, {
        hops: limit("hops"), budget: limit("budget"), signal: run.signal,
        progress: (p) => { read = "(" + many(p.read, "transaction") + " so far, limit " + p.budget + ")"; say(); },
      });
      data.real = real;
      const graph = Walk.graph(data);
      state.data = data;
      state.books = {};
      for (const rule of RULES) state.books[rule] = Walk.books(data, rule, graph);
      status((data.stopped ? "Stopped. " : "Done. ") + many(data.txs.size, "transaction") + " read.");
      $("results").hidden = false;
      show();
    } catch (e) {
      status("The trace failed: " + e.message, true);
      console.error(e);
    } finally {
      state.run = null;
      $("go").disabled = false;
      $("stop").disabled = true;
    }
  }

  const rule = () => document.querySelector('input[name="rule"]:checked').value;

  // never says that nothing arrived unless everything was followed
  function verdict(data, b) {
    const all = Walk.complete(data, b);
    const pending = data.unconfirmed ? " " + many(data.unconfirmed, "transaction") + " read " +
      (data.unconfirmed === 1 ? "is" : "are") + " not confirmed yet and may never be." : "";
    const under = " (" + NAMES[b.rule].toLowerCase() + ")";
    if (!b.traced) {
      return data.complete && !data.unread && !data.stopped
        ? "Wallet A has not spent anything, so none of its money has gone anywhere."
        : "No spending by wallet A was read, so nothing can be said about wallet B yet.";
    }
    if (b.reached) {
      return (all ? "" : "At least ") + btc(b.reached) + " reached wallet B, of " + btc(b.traced) +
        " traced from wallet A" + under + "." +
        (all ? "" : " Part of the money was not followed, so the true figure may be higher.") + pending;
    }
    if (all) return "None of the " + btc(b.traced) + " traced from wallet A reached wallet B" + under + ". Every transaction that carried it was read." + pending;
    const open = [];
    if (b.notFollowed) open.push(btc(b.notFollowed) + " was not followed");
    if (data.unread) open.push("wallet A spent " + btc(data.unread) + " more in transactions that were not read");
    if (!open.length) open.push("part of what was asked for could not be read");
    return "None of wallet A's money was found at wallet B in the transactions read" + under + ". That does not mean none of the money got there: " +
      open.join(", and ") + ".";
  }

  function show() {
    const data = state.data, b = state.books[rule()];
    $("verdict").textContent = verdict(data, b);
    const notes = [];
    if (b.rule === "poison" && b.reached) notes.push("Poison counts a whole output as A's as soon as any of A's money is in it, so its figure can be larger than what wallet A spent.");
    if (data.unread) notes.push("Wallet A spent a further " + btc(data.unread) + " in transactions that were not read. That money is not in the figures below.");
    notes.push(...data.problems.slice(0, 5));
    if (data.problems.length > 5) notes.push("And " + (data.problems.length - 5) + " more such messages are not shown.");
    $("notes").replaceChildren(...notes.map((t) => el("p", { class: "bad" }, t)));
    table();
    picture(data, b);
    routes(data, b);
    missed(data, b);
  }

  function table() {
    const books = RULES.map((r) => state.books[r]);
    const rows = [["reached wallet B", (b) => b.reached, true], ["unspent, elsewhere", (b) => b.elsewhere],
      ["unspent, back in wallet A", (b) => b.back], ["fees", (b) => b.fees], ["sent where it cannot be spent", (b) => b.burned],
      ...Walk.WHY.map((why) => ["not followed: " + BECAUSE[why], (b) => b.left[why]])];
    const picked = rule();
    const cell = (b, v) => el("td", { class: "num" + (b.rule === picked ? " on" : "") }, amount(v));
    const line = (label, f, cls) => el("tr", cls ? { class: cls } : {}, el("th", { scope: "row" }, label), books.map((b) => cell(b, f(b))));
    $("books").replaceChildren(
      el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "BTC"), books.map((b) => el("th", { scope: "col" }, SHORT[b.rule])))),
      el("tbody", {},
        rows.filter(([, f, always]) => always || books.some((b) => f(b))).map(([label, f]) => line(label, f)),
        line("total", (b) => b.reached + b.elsewhere + b.back + b.fees + b.burned + b.notFollowed, "total"),
        line("traced from wallet A", (b) => b.traced)));
  }

  function picture(data, b) {
    if (state.drawn) state.drawn.destroy();
    state.drawn = null;
    const box = $("drawing");
    box.replaceChildren();
    box.removeAttribute("style");
    $("detail").textContent = "";
    $("motion").replaceChildren();
    const none = (text) => box.replaceChildren(el("p", { class: "hint" }, text));
    if (b.rule === "poison") return none("Poison counts whole outputs, so its amounts do not add up and there is no picture for it.");
    const model = Walk.picture(data, b);
    if (!model.links.length) return none("There is nothing to draw.");
    if (model.columns > 40) return none("The chain of payments is too long to draw. The books and the routes above and below still cover it.");
    const labels = new Map(model.nodes.map((n) => [n.id, n.label]));
    for (const l of model.links) {
      l.name = btc(l.value) + " from " + labels.get(l.from) + " to " + labels.get(l.to);
      l.text = l.name;
    }
    const room = box.parentElement.clientWidth || 600;
    // many payments at one depth need a taller picture, or the gaps use up all the height
    const inColumn = {};
    for (const n of model.nodes) inColumn[n.col] = (inColumn[n.col] || 0) + 1;
    state.drawn = Flow.sankey(box, model, {
      width: Math.max(room, model.columns * (model.grouped ? 90 : 120)),
      height: Math.max(360, 48 * Math.max(...Object.values(inColumn))), gap: 30, label: "Where wallet A's money went",
      name: (n) => n.label + " " + amount(n.value),
      onLink: (l) => { $("detail").textContent = l.text; },
    });
    $("motion").replaceChildren(Flow.pauseButton());
  }

  function routes(data, b) {
    const paths = Walk.paths(data, b, 10);
    const into = b.arrivals.filter((a) => a.v > 0).length;
    if (!paths.length) {
      $("routes").replaceChildren(el("p", { class: "hint" }, "No route to wallet B among the transactions read."));
      return;
    }
    const item = (p) => el("li", {},
      el("code", {}, short(p.from)),
      p.hops.flatMap((h) => [" \u2192 ", txLink(h.txid), " pays " + btc(h.value) + " (" + amount(h.carried) + " of it A's)"]),
      " to ", el("code", {}, short(p.hops[p.hops.length - 1].address)));
    $("routes").replaceChildren(
      el("p", { class: "hint" }, "Each line is one payment into wallet B and one way back to wallet A: at every step it takes the input carrying the most of A's money. Other inputs can feed the same payment."),
      el("ol", { class: "routes" }, paths.map(item)),
      ...(into > paths.length ? [el("p", { class: "hint" }, "And " + many(into - paths.length, "smaller payment") + " into wallet B.")] : []));
  }

  function missed(data, b) {
    const out = [];
    for (const why of Walk.WHY) {
      const ids = [...data.why].filter(([id, w]) => w === why && !data.txs.has(id)).map(([id]) => id);
      if (!ids.length && !b.left[why]) continue;
      out.push(el("p", {}, BECAUSE[why][0].toUpperCase() + BECAUSE[why].slice(1) + ": " + btc(b.left[why]) +
        (ids.length ? ", " + many(ids.length, "spending transaction") + " left unread" : "") + (ids.length ? ": " : "."),
        ids.slice(0, 8).flatMap((id, i) => [i ? ", " : "", txLink(id)]), ids.length > 8 ? " and more." : ""));
    }
    if (data.unread) out.push(el("p", {}, "Spent by wallet A in transactions that were not read: " + btc(data.unread) + "."));
    if (!out.length) out.push(el("p", { class: "hint" }, data.complete
      ? "Nothing. Every output that carried the money is unspent, cannot be spent, was followed, or ended in wallet B or in fees."
      : "No money is listed here, but not everything was read (see above)."));
    else if ([...data.why.values()].some((w) => w === "hops" || w === "budget")) {
      out.push(el("p", { class: "hint" }, "Raise the depth or the transaction limit and trace again to go further."));
    }
    $("missed").replaceChildren(...out);
  }

  $("real").addEventListener("click", () => mode(true));
  $("typed").addEventListener("click", () => mode(false));
  $("example").addEventListener("click", example);
  $("ask").addEventListener("submit", (e) => { e.preventDefault(); trace(); });
  $("stop").addEventListener("click", () => { if (state.run) state.run.abort(); });
  for (const radio of document.querySelectorAll('input[name="rule"]'))
    radio.addEventListener("change", () => { if (state.books) show(); });
})();
