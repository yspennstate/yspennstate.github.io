// Front page: the tool cards from tools.js and the flow diagram of the first 10,000 blocks from chain/data.js.
(function () {
  "use strict";
  const { el, sankey, light, pauseButton } = window.Flow;
  const { SAT, periodFlow } = window.Models;
  const $ = (id) => document.getElementById(id);
  const btc = (s) => {
    const frac = String(s % SAT).padStart(8, "0").replace(/0+$/, "");
    return Math.floor(s / SAT).toLocaleString("en-US") + (frac ? "." + frac : "");
  };

  $("cards").replaceChildren(...window.TOOLS.map((t) =>
    el("li", {}, el("a", { class: "card", href: t.link }, el("strong", {}, t.name), el("span", {}, t.description)))));

  let movedOnly = true, view = null, drawn = 0;

  function draw() {
    if (view) view.destroy();
    const model = periodFlow(window.CHAIN, movedOnly);
    const total = model.links.reduce((a, l) => a + l.value, 0);
    for (const l of model.links) {
      l.text = btc(l.value) + " BTC mined in blocks " + l.mined + " were in outputs made in blocks " + l.held + ".";
      l.name = l.text;
    }
    const names = model.names;
    const pickNode = (n) => {
      const [side, i] = n.id.split(":");
      const links = model.links.filter((l) => (side === "mined" ? l.from : l.to) === n.id);
      const parts = links.map((l) => btc(l.value) + (side === "mined" ? " held in " + l.held : " mined in " + l.mined));
      $("detail").textContent = btc(n.value) + " BTC " + (side === "mined" ? "mined in blocks " : "held in outputs made in blocks ") +
        names[i] + ": " + parts.join("; ") + ".";
      light($("drawing"), (d) => (side === "mined" ? d.from : d.to) === n.id);
    };
    drawn = $("drawing").parentElement.clientWidth;
    const width = Math.max(260, drawn - 30);
    view = sankey($("drawing"), model, {
      width, height: 520, gap: 18, dots: width < 500 ? 320 : 620,
      label: "Flow from mining blocks to the blocks that made the outputs holding the coins. The table below has the same figures.",
      onNode: pickNode,
      onLink: (l) => { $("detail").textContent = l.text; light($("drawing"), (d) => d.from === l.from && d.to === l.to); },
    });
    $("detail").textContent = movedOnly
      ? "These are the coins that had left the block reward they were mined in."
      : "Straight streams are mostly rewards that had never moved.";
    $("balance").textContent = "Shown: " + btc(total) + " BTC, the same on both sides. Each dot stands for about " +
      Math.round(view.perDot / SAT).toLocaleString("en-US") + " BTC.";
    $("numbers").replaceChildren(
      el("thead", {}, el("tr", {}, ["Mined in blocks", "In outputs made in blocks", "BTC"].map((s) => el("th", { scope: "col" }, s)))),
      el("tbody", {}, model.links.map((l) => el("tr", {}, el("td", {}, l.mined), el("td", {}, l.held), el("td", { class: "num" }, btc(l.value))))));
  }

  function choose(moved) {
    movedOnly = moved;
    $("moved").setAttribute("aria-pressed", String(moved));
    $("all").setAttribute("aria-pressed", String(!moved));
    if (window.CHAIN) draw();
  }
  $("moved").addEventListener("click", () => choose(true));
  $("all").addEventListener("click", () => choose(false));
  $("motion").append(pauseButton());
  window.addEventListener("resize", () => {
    if (window.CHAIN && $("drawing").parentElement.clientWidth !== drawn) draw();
  });

  // the data file is large, so it is fetched after the page is up; the chain page then has it cached
  const script = document.createElement("script");
  script.src = "chain/data.js";
  script.onload = draw;
  script.onerror = () => { $("loading").textContent = "The data did not load. The tools below still work."; };
  document.body.append(script);
})();
