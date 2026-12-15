/* Córtex · interações. Sem bibliotecas, sem cookies, sem pedidos externos. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  
  /* Revelar ao fazer scroll */
  var items = [].slice.call(document.querySelectorAll(".rv"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (n) { io.observe(n); });
  } else {
    items.forEach(function (n) { n.classList.add("in"); });
  }

  /* Menu no telemóvel */
  var nav = document.querySelector("nav.top"), mt = document.getElementById("mt");
  if (nav && mt) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      mt.setAttribute("aria-expanded", String(open));
      mt.textContent = open ? "Fechar" : "Menu";
    };
    mt.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("ul a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); mt.focus(); }
    });
  }

  /* Projetos: o que está por cima expande */
  var tiles = [].slice.call(document.querySelectorAll(".pj"));
  function activate(t) { tiles.forEach(function (x) { x.classList.toggle("on", x === t); }); }
  tiles.forEach(function (t) {
    t.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") activate(t); });
    t.addEventListener("focusin", function () { activate(t); });
    t.addEventListener("click", function () { activate(t); });
  });
})();
