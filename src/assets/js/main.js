/* Córtex · interações, scroll suave e micro-interações. Sem dependências, sem cookies. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menu no telemóvel */
  var nav = document.querySelector("nav.top"), mt = document.getElementById("mt");
  var setMenu = function () {};
  if (nav && mt) {
    setMenu = function (open) {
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

  /* Efeito de aparecimento progressivo ao fazer scroll (com escalonamento) */
  var staggerGroups = [".rows .row", ".pr > div", ".tl > div", ".proj .pj"];
  staggerGroups.forEach(function (sel) {
    [].slice.call(document.querySelectorAll(sel)).forEach(function (el, idx) {
      el.classList.add("rv");
      el.style.setProperty("--sd", Math.min(idx * 80, 240) + "ms");
    });
  });

  var items = [].slice.call(document.querySelectorAll(".rv"));
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    items.forEach(function (n) {
      var rect = n.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) n.classList.add("in");
      else io.observe(n);
    });
  } else {
    items.forEach(function (n) { n.classList.add("in"); });
  }

  /* Spotlight tátil seguindo o cursor nos botões de ação */
  var interactiveBtns = [].slice.call(document.querySelectorAll(".btn, .pill"));
  interactiveBtns.forEach(function (btn) {
    btn.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", (e.clientX - r.left) + "px");
      btn.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
    btn.addEventListener("touchstart", function () {
      btn.classList.add("tap");
    }, { passive: true });
    btn.addEventListener("touchend", function () {
      setTimeout(function () { btn.classList.remove("tap"); }, 110);
    }, { passive: true });
    btn.addEventListener("touchcancel", function () {
      btn.classList.remove("tap");
    }, { passive: true });
  });

  /* Projetos: o que está por cima expande */
  var tiles = [].slice.call(document.querySelectorAll(".pj"));
  function activate(t) { tiles.forEach(function (x) { x.classList.toggle("on", x === t); }); }
  tiles.forEach(function (t) {
    t.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") activate(t); });
    t.addEventListener("focusin", function () { activate(t); });
    t.addEventListener("click", function () { activate(t); });
  });

  /* Barra de progresso no topo + secção ativa na navegação */
  var navLinks = [].slice.call(document.querySelectorAll("nav.top ul a"));
  var sections = navLinks.map(function (a) {
    var hash = (a.getAttribute("href") || "").split("#")[1];
    return hash ? { link: a, el: document.getElementById(hash) } : null;
  }).filter(function (x) { return x && x.el; });

  function updateScrollChrome() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (nav) {
      nav.style.setProperty("--sp", Math.min(1, Math.max(0, y / max)).toFixed(4));
      nav.classList.toggle("sc", y > 10);
    }
    var probe = y + (nav ? nav.offsetHeight : 80) + 120;
    var active = null;
    sections.forEach(function (s) {
      if (s.el.offsetTop <= probe) active = s;
    });
    sections.forEach(function (s) {
      s.link.classList.toggle("act", s === active);
    });
  }
  updateScrollChrome();
  window.addEventListener("scroll", updateScrollChrome, { passive: true });
  window.addEventListener("resize", updateScrollChrome, { passive: true });

  /* Scroll suave (cliques em âncoras e roda do rato/cursor) */
  if (!reduced) {
    var currentY = window.scrollY || 0;
    var targetY = currentY;
    var rafId = 0;
    var lastT = 0;
    var animating = false;

    function maxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function stopScrollAnim() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      animating = false;
      currentY = targetY = window.scrollY || 0;
    }

    function tick(now) {
      if (!animating) return;
      var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
      lastT = now;
      var diff = targetY - currentY;
      if (Math.abs(diff) < 0.6) {
        window.scrollTo(0, targetY);
        stopScrollAnim();
        return;
      }
      currentY += diff * (1 - Math.exp(-12 * dt));
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(tick);
    }

    function scrollToSmooth(y) {
      if (!animating) {
        currentY = window.scrollY || 0;
        lastT = performance.now();
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
      targetY = Math.max(0, Math.min(maxScroll(), y));
    }

    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (e.target && e.target.closest && e.target.closest("textarea, select")) return;
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 36;
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
      if (!dy) return;
      e.preventDefault();
      var base = animating ? targetY : (window.scrollY || 0);
      scrollToSmooth(base + dy);
    }, { passive: false });

    window.addEventListener("touchstart", stopScrollAnim, { passive: true });
    window.addEventListener("keydown", function (e) {
      if (["Space", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"].indexOf(e.code) !== -1) {
        stopScrollAnim();
      }
    }, { passive: true });
    window.addEventListener("pointerdown", function (e) {
      if (e.clientX >= document.documentElement.clientWidth) stopScrollAnim();
    }, { passive: true });

    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var idx = href.indexOf("#");
      if (idx === -1) return;
      var before = href.slice(0, idx);
      var path = window.location.pathname;
      if (before && before !== path && !(before === "/" && (path === "/" || path === "/index.html"))) return;
      var id = href.slice(idx + 1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      var offset = nav ? nav.offsetHeight + 16 : 20;
      var dest = target.getBoundingClientRect().top + (window.scrollY || 0) - offset;
      scrollToSmooth(dest);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  }
})();
