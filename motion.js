/* Threadora motion layer. Smooth scroll comes from Lenis (loaded from a CDN in each page; if it is missing the page
   scrolls natively). Everything else is plain code: one expo-out curve, transforms and opacity only.
   With "reduce motion" on, nothing moves by itself: content is shown at once and Lenis is not started. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = document.body.getAttribute("data-page") || "";
  var M = window.Motion = { reduce: reduce, lenis: null, hooks: [] };
  var raf = 0;

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function onScroll(fn) { M.hooks.push(fn); fn(); }
  M.onScroll = onScroll;
  function frame() { raf = 0; for (var i = 0; i < M.hooks.length; i++) M.hooks[i](); }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask, { passive: true });

  /* ---- smooth scroll ---- */
  if (!reduce && window.Lenis && page !== "studio") {
    try {
      var lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, wheelMultiplier: .95, touchMultiplier: 1.3 });
      M.lenis = lenis;
      (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(0);
    } catch (e) { M.lenis = null; }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href").length < 2) return;
    var t = document.querySelector(a.getAttribute("href")); if (!t) return;
    e.preventDefault();
    if (M.lenis) M.lenis.scrollTo(t, { offset: -90, duration: 1.4 });
    else t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  /* ---- header hides going down, returns going up ---- */
  var lastY = window.scrollY;
  onScroll(function () {
    var h = document.getElementById("hdr"); if (!h) return;
    var y = window.scrollY, d = y - lastY;
    if (y < 140 || d < -6) h.classList.remove("is-hidden");
    else if (d > 6 && !h.classList.contains("open")) h.classList.add("is-hidden");
    if (Math.abs(d) > 6) lastY = y;
  });

  /* ---- splitting text into words ---- */
  function splitWords(el, cls) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = cls || "w";
            var s = document.createElement("span"); s.style.setProperty("--wi", i++); s.textContent = t; w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !/\b(w|sw)\b/.test(n.className)) walk(n);
      });
    })(el);
    return i;
  }
  M.splitWords = splitWords;

  function init() {
    var els = [].slice.call(document.querySelectorAll(".words"));
    els.forEach(function (el) { if (!reduce) splitWords(el); });
    var all = [].slice.call(document.querySelectorAll(".reveal, .words"));
    if (reduce || !("IntersectionObserver" in window)) { all.forEach(function (e) { e.classList.add("in"); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -10% 0px", threshold: .08 });
      all.forEach(function (e) { io.observe(e); });
      /* the observer holds back the bottom 10% of the screen; whatever is already in view at load (the hero buttons) must not wait for a scroll */
      requestAnimationFrame(function () {
        all.forEach(function (e) { if (e.getBoundingClientRect().top < window.innerHeight) { e.classList.add("in"); io.unobserve(e); } });
      });
    }

    /* words that light up as you scroll (dark when read) */
    [].slice.call(document.querySelectorAll(".scrub")).forEach(function (el) {
      var n = splitWords(el, "sw"), ws = [].slice.call(el.querySelectorAll(".sw"));
      if (reduce) { ws.forEach(function (w) { w.classList.add("on"); }); return; }
      onScroll(function () {
        var r = el.getBoundingClientRect(), vh = window.innerHeight;
        var p = clamp((vh * .82 - r.top) / (r.height + vh * .3), 0, 1);
        var k = Math.round(p * (n + 2));
        ws.forEach(function (w, i) { w.classList.toggle("on", i < k); });
      });
    });

    /* counters */
    [].slice.call(document.querySelectorAll("[data-count]")).forEach(function (el) {
      var to = parseFloat(el.getAttribute("data-count")), done = false;
      function run() {
        if (done) return; done = true;
        if (reduce) { el.textContent = to; return; }
        var t0 = performance.now();
        (function step(t) { var p = clamp((t - t0) / 1500, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(2, -10 * p))); if (p < 1) requestAnimationFrame(step); else el.textContent = to; })(t0);
      }
      if (!("IntersectionObserver" in window)) { el.textContent = to; return; }
      var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); o.disconnect(); } }); o.observe(el);
    });

    /* parallax: [data-speed="0.2"] moves a wrapper a little against the scroll */
    var par = [].slice.call(document.querySelectorAll("[data-speed]"));
    if (par.length && !reduce) onScroll(function () {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        var c = r.top + r.height / 2 - vh / 2;
        el.style.transform = "translate3d(0," + (-c * parseFloat(el.getAttribute("data-speed"))).toFixed(1) + "px,0)";
      });
    });

    /* sticky stack: each card shrinks a little as the next one slides over it */
    [].slice.call(document.querySelectorAll("[data-stack]")).forEach(function (list) {
      var cards = [].slice.call(list.children);
      if (reduce) return;
      onScroll(function () {
        cards.forEach(function (c, i) {
          var nx = cards[i + 1], p = 0;
          if (nx) {
            var cr = c.getBoundingClientRect(), nr = nx.getBoundingClientRect();
            p = clamp(1 - (nr.top - cr.top) / Math.max(1, cr.height), 0, 1);
          }
          c.style.setProperty("--p", p.toFixed(3));
        });
      });
    });

    /* pointer-follow for stickers: [data-follow="14"] drifts toward the pointer, eased */
    var fol = [].slice.call(document.querySelectorAll("[data-follow]"));
    if (fol.length && !reduce && window.matchMedia("(pointer:fine)").matches) {
      var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
      window.addEventListener("pointermove", function (e) { tx = e.clientX / window.innerWidth - .5; ty = e.clientY / window.innerHeight - .5; if (!run) { run = true; requestAnimationFrame(tick); } }, { passive: true });
      var tick = function () {
        cx += (tx - cx) * .07; cy += (ty - cy) * .07;
        fol.forEach(function (el) { var k = parseFloat(el.getAttribute("data-follow")); el.style.transform = "translate3d(" + (cx * k).toFixed(2) + "px," + (cy * k).toFixed(2) + "px,0)"; });
        if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) requestAnimationFrame(tick); else run = false;
      };
    }

    /* tilt: [data-tilt="8"] leans toward the pointer */
    [].slice.call(document.querySelectorAll("[data-tilt]")).forEach(function (el) {
      if (reduce || !window.matchMedia("(pointer:fine)").matches) return;
      var max = parseFloat(el.getAttribute("data-tilt")) || 8, rx = 0, ry = 0, tx = 0, ty = 0, on = false;
      function tick() { rx += (tx - rx) * .1; ry += (ty - ry) * .1; el.style.transform = "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)"; if (Math.abs(tx - rx) + Math.abs(ty - ry) > .02 || tx || ty) requestAnimationFrame(tick); else on = false; }
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); ty = ((e.clientX - r.left) / r.width - .5) * max * 2; tx = -((e.clientY - r.top) / r.height - .5) * max * 2; if (!on) { on = true; requestAnimationFrame(tick); } });
      el.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!on) { on = true; requestAnimationFrame(tick); } });
    });
  }
  M.init = init;
  M.accent = function () { /* the page accent is fixed; category tints are local to cards and stages */ };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
