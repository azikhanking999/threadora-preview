/* Home hero photo stage: one style at a time, front and back side by side.
   Data: window.THR_GROUPS (catalogue.js, built from jackets-data.js, hoodies-data.js, pants-data.js,
   sets-data.js). The styles are shown in a random order on every visit, and the button under the
   picture opens the category page (category.html) of the style on show, scrolled to that style. Plays one pass, then stops.
   Stops for good on any click or key, pauses while the pointer or focus is on it,
   and does not auto-play with reduced motion. */
(function () {
  var G = window.THR_GROUPS || [];
  var J = G.reduce(function (a, g) { return a.concat(g.items); }, []), root = document.getElementById("pstage");
  if (!J || !J.length || !root) return;
  var names = {}; G.forEach(function (g) { names[g.id] = g.name; });

  // random order on every visit: shuffle each group, then deal from the groups at random (weighted by
  // how many styles each has left) and never take the same group twice in a row unless only one is left
  (function () {
    var pools = {}, order = [], last = null, left = J.length;
    J.forEach(function (x) { (pools[x.gid] = pools[x.gid] || []).push(x); });
    Object.keys(pools).forEach(function (k) {
      var p = pools[k];
      for (var s = p.length - 1; s > 0; s--) { var r = Math.floor(Math.random() * (s + 1)), t = p[s]; p[s] = p[r]; p[r] = t; }
    });
    // the first style is any of the styles with equal chance
    var f = J[Math.floor(Math.random() * J.length)];
    pools[f.gid].splice(pools[f.gid].indexOf(f), 1); order.push(f); last = f.gid; left--;
    while (left) {
      var keys = Object.keys(pools).filter(function (k) { return pools[k].length && k !== last; });
      if (!keys.length) keys = Object.keys(pools).filter(function (k) { return pools[k].length; });
      var wt = function (k) { return pools[k].length * pools[k].length; };   // squared, so a big group is not left to clump at the end
      var total = keys.reduce(function (n, k) { return n + wt(k); }, 0), pick = keys[0], x = Math.random() * total;
      for (var i = 0; i < keys.length; i++) { x -= wt(keys[i]); if (x < 0) { pick = keys[i]; break; } }
      order.push(pools[pick].pop()); last = pick; left--;
    }
    J = order;
  })();
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 4000;
  var imgF = [document.getElementById("ps-f0"), document.getElementById("ps-f1")];
  var imgB = [document.getElementById("ps-b0"), document.getElementById("ps-b1")];
  var strip = document.getElementById("ps-strip"), nm = document.getElementById("ps-name"), sub = document.getElementById("ps-sub"), cnt = document.getElementById("ps-count");
  var cur = -1, front = 0, timer = 0, paused = false, stopped = false;

  var go = document.getElementById("ps-go");

  strip.innerHTML = J.map(function (j, i) {
    return '<button type="button" aria-pressed="false" data-i="' + i + '" aria-label="' + j.name + ", " + j.colour + ", " + j.group + '"><img src="' + j.thumb + '" alt="" width="360" height="450" loading="lazy" decoding="async"></button>';
  }).join("");
  var btns = [].slice.call(strip.children);

  function preload(i) { var j = J[(i + J.length) % J.length]; [j.frontM, j.backM].forEach(function (u) { var im = new Image(); im.decoding = "async"; im.src = u; }); }

  function swap(pair, src, alt, instant) {
    var inc = pair[front ? 0 : 1], out = pair[front]; // front = index of the visible image
    inc.alt = alt; inc.src = src;
    var go = function () {
      inc.classList.remove("is-out");
      if (!reduce && !instant && inc.animate) {
        inc.style.zIndex = 2; out.style.zIndex = 1;
        inc.animate([{ opacity: 0, transform: "translateY(14px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
        out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
      } else { inc.style.opacity = 1; out.style.opacity = 0; }
    };
    if (inc.complete && inc.naturalWidth) go(); else { inc.onload = go; inc.onerror = go; }
  }

  function show(i, instant) {
    i = (i + J.length) % J.length;
    if (i === cur) return;
    var j = J[i];
    swap(imgF, j.frontM, j.name + ", front view", instant);
    swap(imgB, j.backM, j.name + ", back view", instant);
    front = front ? 0 : 1;
    nm.textContent = j.name; sub.textContent = j.colour + ". Look and fabric are confirmed on the sample.";
    cnt.textContent = (names[j.gid] || j.group) + ", " + (i + 1) + " of " + J.length;
    if (go) { go.href = "category.html?cat=" + encodeURIComponent(j.gid) + "#" + j.id; go.textContent = "See all " + j.group; }
    btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    var on = btns[i];
    if (on && strip.scrollWidth > strip.clientWidth) { var l = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2; strip.scrollTo({ left: l, behavior: instant || reduce ? "auto" : "smooth" }); }
    cur = i; preload(i + 1);
    if (timer) { restartBar(); }
  }

  function restartBar() { strip.classList.remove("is-auto"); void strip.offsetWidth; strip.style.setProperty("--dur", DUR + "ms"); strip.classList.add("is-auto"); }

  function tickStart() {
    if (reduce || stopped) return;
    clearInterval(timer); restartBar();
    timer = setInterval(function () {
      if (document.hidden || paused) return;
      if (cur >= J.length - 1) { halt(); return; }   // one pass only
      show(cur + 1);
    }, DUR);
  }
  function halt() { stopped = true; clearInterval(timer); timer = 0; strip.classList.remove("is-auto"); }

  var prevB = document.getElementById("ps-prev"), nextB = document.getElementById("ps-next");
  if (prevB) prevB.addEventListener("click", function () { halt(); show(cur - 1); });
  if (nextB) nextB.addEventListener("click", function () { halt(); show(cur + 1); });
  strip.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; halt(); show(+b.getAttribute("data-i")); });
  // the thumbnail strip sits outside the stage (along the bottom of the hero panel), so it gets the same handling
  (root.contains(strip) ? [root] : [root, strip]).forEach(function (zone) {
    zone.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var d = e.key === "ArrowRight" ? 1 : -1; halt(); show(cur + d); var b = btns[cur]; if (b) b.focus(); } });
    zone.addEventListener("pointerenter", function () { paused = true; strip.classList.remove("is-auto"); });
    zone.addEventListener("pointerleave", function () { paused = false; if (!stopped) tickStart(); });
    zone.addEventListener("focusin", function () { paused = true; });
    zone.addEventListener("focusout", function () { paused = false; if (!stopped) tickStart(); });
  });

  // first picture is already in the page markup; start the picture in slot 0, then the loop
  show(0, true);
  tickStart();
})();
