/* Home hero photo stage: one style at a time, front and back side by side.
   Data: window.THR_JACKETS (jackets-data.js) then window.THR_HOODIES (hoodies-data.js),
   each item carries its group name. Plays one pass through the set, then stops.
   Stops for good on any click or key, pauses while the pointer or focus is on it,
   and does not auto-play with reduced motion. */
(function () {
  var J = [].concat(window.THR_JACKETS || [], window.THR_HOODIES || []), root = document.getElementById("pstage");
  if (!J || !J.length || !root) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 4000;
  var imgF = [document.getElementById("ps-f0"), document.getElementById("ps-f1")];
  var imgB = [document.getElementById("ps-b0"), document.getElementById("ps-b1")];
  var strip = document.getElementById("ps-strip"), nm = document.getElementById("ps-name"), sub = document.getElementById("ps-sub"), cnt = document.getElementById("ps-count");
  var cur = -1, front = 0, timer = 0, paused = false, stopped = false;

  // position of style i inside its own group, e.g. "3 of 5 in hoodies and zip-ups"
  function groupPos(i) {
    var g = J[i].group, pos = 0, size = 0;
    J.forEach(function (x, k) { if (x.group === g) { size++; if (k <= i) pos++; } });
    return pos + " of " + size + " in " + g;
  }

  strip.innerHTML = J.map(function (j, i) {
    var start = i && j.group !== J[i - 1].group ? ' class="is-gstart"' : "";
    return '<button type="button"' + start + ' aria-pressed="false" data-i="' + i + '" aria-label="' + j.name + ", " + j.group + '"><img src="' + j.thumb + '" alt="" width="360" height="450" loading="lazy" decoding="async"></button>';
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
    cnt.textContent = groupPos(i);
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

  strip.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; halt(); show(+b.getAttribute("data-i")); });
  root.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var d = e.key === "ArrowRight" ? 1 : -1; halt(); show(cur + d); var b = btns[cur]; if (b) b.focus(); } });
  root.addEventListener("pointerenter", function () { paused = true; strip.classList.remove("is-auto"); });
  root.addEventListener("pointerleave", function () { paused = false; if (!stopped) tickStart(); });
  root.addEventListener("focusin", function () { paused = true; });
  root.addEventListener("focusout", function () { paused = false; if (!stopped) tickStart(); });

  // first picture is already in the page markup; start the picture in slot 0, then the loop
  show(0, true);
  tickStart();
})();
