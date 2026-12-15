/* Córtex · liquid glass cursor, showcase interativo, scroll suave e scroll reveal contínuo. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  var reduced = false;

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

  /* Efeito Liquid Glass Cursor nos botões */
  var glassButtons = [].slice.call(document.querySelectorAll(".btn, .pill, .mt, .hud-btn, .proj-tab"));
  glassButtons.forEach(function (btn) {
    btn.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = btn.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      btn.style.setProperty("--mx", x.toFixed(1) + "px");
      btn.style.setProperty("--my", y.toFixed(1) + "px");
      if (!reduced && r.width > 0 && r.height > 0) {
        var tx = ((x / r.width) - 0.5) * 5;
        var ty = ((y / r.height) - 0.5) * 3.5;
        btn.style.setProperty("--tx", tx.toFixed(2) + "px");
        btn.style.setProperty("--ty", ty.toFixed(2) + "px");
      }
    });
    btn.addEventListener("pointerleave", function () {
      btn.style.setProperty("--tx", "0px");
      btn.style.setProperty("--ty", "0px");
    });
    btn.addEventListener("pointerdown", function (e) {
      var r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", (e.clientX - r.left).toFixed(1) + "px");
      btn.style.setProperty("--my", (e.clientY - r.top).toFixed(1) + "px");
      btn.classList.add("tap");
    }, { passive: true });
    btn.addEventListener("pointerup", function () {
      setTimeout(function () { btn.classList.remove("tap"); }, 130);
    }, { passive: true });
    btn.addEventListener("pointercancel", function () {
      btn.classList.remove("tap");
    }, { passive: true });
  });

  /* Showcase interativo de projetos (HUD + palco 3D + rotação automática com pausa) */
  var proj = document.getElementById("proj");
  if (proj) {
    var cards = [].slice.call(proj.querySelectorAll(".pj"));
    var tabs = [].slice.call(proj.querySelectorAll(".proj-tab"));
    var slides = [].slice.call(proj.querySelectorAll(".slide"));
    var cnt = document.getElementById("proj-cnt");
    var stageUrl = document.getElementById("stage-url");
    var prevBtn = document.getElementById("proj-prev");
    var nextBtn = document.getElementById("proj-next");
    var pauseBtn = document.getElementById("proj-pause");
    var bar = document.getElementById("proj-bar");
    var stageFrame = document.getElementById("stage-frame");
    var projView = document.getElementById("proj-view");

    var total = cards.length;
    var activeIdx = 0;
    var paused = reduced;
    var hovering = false;
    var cycleMs = 6500;
    var elapsed = 0;
    var lastTick = performance.now();

    function pad2(n) { return (n < 10 ? "0" : "") + n; }

    function showProject(idx) {
      activeIdx = ((idx % total) + total) % total;
      elapsed = 0;
      proj.setAttribute("data-idx", String(activeIdx));
      if (cnt) cnt.textContent = pad2(activeIdx + 1) + " / " + pad2(total);
      cards.forEach(function (c, i) {
        var on = i === activeIdx;
        c.classList.toggle("on", on);
        var st = c.querySelector(".pj-state");
        if (st) st.textContent = on ? "Ativo" : "Ver";
      });
      tabs.forEach(function (t, i) {
        var on = i === activeIdx;
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", String(on));
      });
      slides.forEach(function (s, i) {
        var on = i === activeIdx;
        s.classList.toggle("on", on);
        if (on && stageUrl) stageUrl.textContent = s.getAttribute("data-url") || "";
      });
      if (bar) bar.style.setProperty("--bp", "0");
    }

    cards.forEach(function (c, i) {
      c.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("a")) return;
        showProject(i);
      });
      c.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target === c) { e.preventDefault(); showProject(i); }
        } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault(); showProject(i + 1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault(); showProject(i - 1);
        }
      });
    });

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { showProject(i); });
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { showProject(activeIdx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showProject(activeIdx + 1); });

    if (pauseBtn) {
      if (paused) {
        pauseBtn.setAttribute("aria-pressed", "true");
        pauseBtn.textContent = "Reproduzir";
      }
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.textContent = paused ? "Reproduzir" : "Pausar";
        pauseBtn.setAttribute("aria-label", paused ? "Retomar rotação automática" : "Pausar rotação automática");
        lastTick = performance.now();
      });
    }

    proj.addEventListener("pointerenter", function () { hovering = true; });
    proj.addEventListener("pointerleave", function () { hovering = false; lastTick = performance.now(); });
    proj.addEventListener("focusin", function () { hovering = true; });
    proj.addEventListener("focusout", function () { hovering = false; lastTick = performance.now(); });

    if (projView && stageFrame && !reduced) {
      projView.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = stageFrame.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        stageFrame.style.setProperty("--rx", ((0.5 - py) * 6.5).toFixed(2) + "deg");
        stageFrame.style.setProperty("--ry", ((px - 0.5) * 8).toFixed(2) + "deg");
        stageFrame.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        stageFrame.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });
      projView.addEventListener("pointerleave", function () {
        stageFrame.style.setProperty("--rx", "0deg");
        stageFrame.style.setProperty("--ry", "0deg");
      });
    }

    function autoStep(now) {
      var dt = Math.min(100, now - lastTick);
      lastTick = now;
      if (!paused && !hovering && !document.hidden) {
        elapsed += dt;
        if (bar) bar.style.setProperty("--bp", Math.min(1, elapsed / cycleMs).toFixed(4));
        if (elapsed >= cycleMs) showProject(activeIdx + 1);
      }
      requestAnimationFrame(autoStep);
    }
    if (!reduced) requestAnimationFrame(autoStep);
  }

  /* Scroll Reveal contínuo (ao rodar a página E após clicar no link de uma secção) */
  var staggerGroups = [".rows .row", ".pr > div", ".tl > div", ".proj .pj"];
  staggerGroups.forEach(function (sel) {
    [].slice.call(document.querySelectorAll(sel)).forEach(function (el, idx) {
      el.classList.add("rv");
      el.style.setProperty("--sd", Math.min(idx * 85, 255) + "ms");
    });
  });

  var items = [].slice.call(document.querySelectorAll(".rv"));
  var isAnchorScrolling = false;
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (isAnchorScrolling) return;
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
        } else {
          var r = e.boundingClientRect;
          if (r.top > window.innerHeight + 60 || r.bottom < -60) {
            e.target.classList.remove("in");
          }
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -24px 0px" });

    items.forEach(function (n) {
      var rect = n.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) n.classList.add("in");
      io.observe(n);
    });
  } else {
    items.forEach(function (n) { n.classList.add("in"); });
  }

  function getRevealTargets(sectionEl) {
    if (!sectionEl) return [];
    var targets = [].slice.call(sectionEl.querySelectorAll(".rv"));
    if (sectionEl.classList.contains("rv")) targets.unshift(sectionEl);
    return targets;
  }

  function resetSectionReveal(sectionEl) {
    if (reduced || !sectionEl) return;
    var targets = getRevealTargets(sectionEl);
    targets.forEach(function (el) { el.classList.remove("in"); });
    if (targets.length) void sectionEl.offsetWidth;
  }

  function playSectionReveal(sectionEl) {
    if (reduced || !sectionEl) return;
    var targets = getRevealTargets(sectionEl);
    if (!targets.length) return;
    requestAnimationFrame(function () {
      targets.forEach(function (el) { el.classList.add("in"); });
    });
  }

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

  /* Scroll Smooth (cliques em links e cursor / roda do rato) */
  if (!reduced) {
    var currentY = window.scrollY || 0;
    var targetY = currentY;
    var rafId = 0;
    var lastT = 0;
    var animating = false;
    var onArrive = null;

    function maxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function stopScrollAnim() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      animating = false;
      isAnchorScrolling = false;
      onArrive = null;
      currentY = targetY = window.scrollY || 0;
    }

    function tick(now) {
      if (!animating) return;
      var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
      lastT = now;
      var diff = targetY - currentY;
      if (Math.abs(diff) < 0.7) {
        window.scrollTo(0, targetY);
        var cb = onArrive;
        stopScrollAnim();
        if (cb) cb();
        return;
      }
      currentY += diff * (1 - Math.exp(-10.5 * dt));
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(tick);
    }

    function scrollToSmooth(y, cb, fromAnchor) {
      onArrive = cb || null;
      isAnchorScrolling = Boolean(fromAnchor);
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
      onArrive = null;
      isAnchorScrolling = false;
      var base = animating ? targetY : (window.scrollY || 0);
      scrollToSmooth(base + dy, null, false);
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
      var path = window.location.pathname;
      var onHome = path === "/" || path === "/index.html";
      if (href === "/" && onHome) href = "/#inicio";
      var idx = href.indexOf("#");
      if (idx === -1) return;
      var before = href.slice(0, idx);
      if (before && before !== path && !(before === "/" && onHome)) return;
      var id = href.slice(idx + 1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      var offset = nav ? nav.offsetHeight + 16 : 20;
      var dest = id === "inicio" ? 0 : Math.max(0, target.getBoundingClientRect().top + (window.scrollY || 0) - offset);
      resetSectionReveal(target);
      if (Math.abs(dest - (window.scrollY || 0)) < 4) {
        playSectionReveal(target);
      } else {
        scrollToSmooth(dest, function () {
          playSectionReveal(target);
        }, true);
      }
      if (history.replaceState) history.replaceState(null, "", id === "inicio" ? "/" : "#" + id);
    });
  }
})();
