/* Home page upgrade: page progress thread, hero tilt, network route, back to top.
   Everything here is progressive: with reduced motion nothing moves by itself, and the page works without it. */
(function () {
  "use strict";
  var M = window.Motion || { reduce: false };
  var reduce = !!M.reduce, root = document.documentElement;
  function $(id) { return document.getElementById(id); }
  function raf(fn) { var t = 0; return function () { if (t) return; t = requestAnimationFrame(function () { t = 0; fn(); }); }; }

  /* ---------- progress thread ---------- */
  var bar = document.createElement("div");
  bar.className = "pthread"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
  document.body.appendChild(bar);

  var tick = raf(function () {
    var h = root.scrollHeight - window.innerHeight, y = window.scrollY || window.pageYOffset;
    bar.style.setProperty("--pp", h > 0 ? Math.max(0, Math.min(1, y / h)).toFixed(4) : 0);
  });
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick);
  tick();

  /* ---------- hero: the garment leans a little toward the pointer ---------- */
  var stage = $("stagebg"), gar = $("garments");
  if (stage && gar && !reduce && window.matchMedia("(hover: hover)").matches) {
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      gar.style.transform = "translate3d(" + (px * -14).toFixed(1) + "px," + (py * -10).toFixed(1) + "px,0)";
    });
    stage.addEventListener("pointerleave", function () { gar.style.transform = ""; });
  }

  /* ---------- network route: factories, our check, four markets ---------- */
  var fig = $("net-fig");
  if (fig) {
    var A = window.ThrArt;
    var CHECK = A ? A.badge(0, 0, 15) : '<circle r="13" fill="none" stroke="#E0B27A" stroke-width="2"/><path d="M-6 0l4.6 4.8 8.2-9.6" fill="none" stroke="#E0B27A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    function pill(x, y, w, h, t, sub, d, cls) {
      return '<g class="pop" style="--d:' + d + 's"><rect class="' + (cls || "pill") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (h / 2 > 26 ? 18 : h / 2) + '"/>' +
        (A ? '<circle cx="' + (x + 27) + '" cy="' + (y + h / 2) + '" r="15" fill="#4A3322" stroke="rgba(224,178,122,.5)" stroke-width="1"/>' + (sub ? A.factory(x + 27, y + h / 2, "#E0B27A", .95) : A.globe(x + 27, y + h / 2, "#E0B27A", .8)) : '<circle cx="' + (x + 27) + '" cy="' + (y + h / 2) + '" r="5" fill="#E0B27A"/>') +
        '<text class="t-h" style="font-size:' + (sub ? 22 : 21) + 'px" x="' + (x + 50) + '" y="' + (y + h / 2 + (sub ? -2 : 7)) + '">' + t + '</text>' + (sub ? '<text class="mono" x="' + (x + 50) + '" y="' + (y + h / 2 + 17) + '">' + sub + "</text>" : "") + "</g>";
    }
    function path(d, delay, mv) {
      return '<path class="lnk" d="' + d + '"/><path class="thr" pathLength="1" d="' + d + '" style="--d:' + delay + 's"/>' +
        (mv && !reduce ? '<circle class="mv" r="4.5"><animateMotion dur="3.4s" begin="' + (mv + 2.4) + 's" repeatCount="indefinite" path="' + d + '"/></circle>' : "");
    }
    function hub(cx, cy, w, h) {
      return (A ? '<g class="pop" style="--d:.3s">' + A.glow(cx, cy, w * .95, h * 1.15) + "</g>" : "") + '<g class="pop" style="--d:.5s"><rect class="hub" x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="22"/><g transform="translate(' + cx + " " + (cy - 24) + ')">' + CHECK + '</g>' +
        '<text class="t-h" style="font-size:21px" text-anchor="middle" x="' + cx + '" y="' + (cy + 18) + '">Threadora check</text><text class="mono" text-anchor="middle" x="' + cx + '" y="' + (cy + 38) + '">against the tech pack</text></g>';
    }
    var H = '<svg class="net--h" viewBox="0 0 960 380" role="img" aria-hidden="true" focusable="false">' +
      path("M200 78C300 78 290 165 370 165", .1, 0) + path("M200 190H370", .25, .4) + path("M200 302C300 302 290 215 370 215", .4, .8) +
      path("M590 160C680 160 680 56 766 56", 1.1, 1) + path("M590 180C680 180 680 146 766 146", 1.2, 1.3) + path("M590 200C680 200 680 234 766 234", 1.3, 1.6) + path("M590 220C680 220 680 324 766 324", 1.4, 1.9) +
      pill(24, 50, 176, 56, "Lahore", "partner factory", .0) + pill(24, 162, 176, 56, "Faisalabad", "partner factory", .1) + pill(24, 274, 176, 56, "Multan", "partner factory", .2) + hub(480, 190, 220, 120) +
      pill(766, 30, 178, 52, "USA", "", 1.7) + pill(766, 120, 178, 52, "UK", "", 1.8) + pill(766, 208, 178, 52, "EU", "", 1.9) + pill(766, 298, 178, 52, "Middle East", "", 2.0) + "</svg>";
    var V = '<svg class="net--v" viewBox="0 0 420 670" role="img" aria-hidden="true" focusable="false">' +
      path("M60 76C60 200 170 200 180 280", .1, 0) + path("M360 76C360 200 250 200 240 280", .25, .5) + path("M210 152V280", .4, .9) +
      path("M170 390C170 440 110 450 110 490", 1.1, 1) + path("M250 390C250 440 310 450 310 490", 1.2, 1.3) +
      path("M150 390C44 422 6 490 6 550S10 596 20 596", 1.3, 1.6) + path("M270 390C376 422 414 490 414 550S410 596 400 596", 1.4, 1.9) +
      pill(20, 20, 180, 56, "Lahore", "partner factory", .0) + pill(220, 20, 180, 56, "Faisalabad", "partner factory", .1) + pill(120, 96, 180, 56, "Multan", "partner factory", .2) + hub(210, 335, 250, 110) +
      pill(20, 490, 180, 52, "USA", "", 1.7) + pill(220, 490, 180, 52, "UK", "", 1.8) + pill(20, 570, 180, 52, "EU", "", 1.9) + pill(220, 570, 180, 52, "Middle East", "", 2.0) + "</svg>";
    var sec = $("network");
    fig.innerHTML = H + V;
    if (reduce || !("IntersectionObserver" in window)) sec.classList.add("in");
    else {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sec.classList.add("in"); io.disconnect(); } }, { threshold: .35 });
      io.observe(fig);
    }
  }

  /* ---------- footer: back to top ---------- */
  var base = document.querySelector(".ftr__base");
  if (base) {
    var up = document.createElement("a");
    up.className = "ftr__top"; up.href = "#main"; up.innerHTML = 'Back to top <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    base.parentNode.insertBefore(up, base);
  }
})();
