// The menu at the top of every page, built from tools.js. <nav id="nav" data-root="../" data-here="chain/">
(function () {
  "use strict";
  const nav = document.getElementById("nav");
  const root = nav.dataset.root || "";
  const here = nav.dataset.here || "";
  const link = (href, text, current) => {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    if (current) a.setAttribute("aria-current", "page");
    return a;
  };
  const brand = link(root || "./", "Flows", here === "");
  brand.className = "brand";
  nav.replaceChildren(
    brand,
    ...(window.TOOLS || []).map((t) => link(root + t.link, t.name, t.link === here)),
    link(root + "../", "Yitzchak Shmalo", false));
  nav.lastChild.className = "home";
})();
