/* Our own flat drawings for the trims galleries. Each drawer gets (item, tone) and returns SVG shapes for a
   200 x 150 box (the page draws the pale ground). tone = the colour option picked. Solid shapes only, no stitch marks.
   These are drawings, not photos. Real photos are added from vendor samples. */
(function () {
  function rgb(h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function hex(a) { return "#" + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function dk(h, t) { return mix(h, "#000000", t); }
  function lt(h, t) { return mix(h, "#ffffff", t); }
  function lum(h) { var c = rgb(h); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function R(x, y, w, h, f, rx, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : "") + ' fill="' + f + '"' + (o != null ? ' fill-opacity="' + o + '"' : "") + "/>"; }
  function C(x, y, r, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o != null ? ' fill-opacity="' + o + '"' : "") + "/>"; }
  function CS(x, y, r, s, w, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + s + '" stroke-width="' + w + '"' + (o != null ? ' stroke-opacity="' + o + '"' : "") + "/>"; }
  function PF(d, f, o) { return '<path d="' + d + '" fill="' + f + '"' + (o != null ? ' fill-opacity="' + o + '"' : "") + "/>"; }
  function PS(d, s, w, o, extra) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' stroke-opacity="' + o + '"' : "") + (extra || "") + "/>"; }
  var INK = "#2A2623", GREY = "#B9BDC2", HOLE = "#3A342F";

  /* ================= ZIPPERS ================= */
  function slider(col, pull) {   /* centred on x=0, top at y=0, pull hangs down to about y=44 */
    var o = PF("M-14 3a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-22a3 3 0 0 1-3-3Z", col) +
      PF("M-11 11h22l-5.5 22h-11Z", dk(col, .08)) + R(-4, -3, 8, 6, dk(col, .2), 2) + R(-8, 2, 16, 1.6, lt(col, .5), .8, .6);
    return o + (pull || "");
  }
  function tabPull(col) { return R(-6.5, 9, 13, 36, col, 5.5) + R(-2.5, 36, 5, 7, "#E6E1D6", 2.5) + R(-4, 12, 2, 20, lt(col, .5), 1, .55); }
  function zip(it, tone) {
    var p = it.pat, o = "", metal = /^(metal|alu)/.test(p), inv = p === "invis", pull = /^pull/.test(p) || /^slide/.test(p);
    if (pull) return zipPull(it, tone);
    var tape = metal ? "#2A2A2C" : tone, teeth = metal ? tone : (lum(tone) < .3 ? lt(tone, .42) : dk(tone, .16)), sl = metal ? tone : GREY;
    var lx = inv ? 50 : 46, lw = inv ? 50 : 50, gap = inv ? 0 : 8;
    o += R(lx, -5, lw, 160, tape) + R(inv ? 100 : 104, -5, inv ? 50 : 50, 160, tape);
    o += R(lx, -5, 3, 160, dk(tape, .18)) + R(147, -5, 3, 160, dk(tape, .18));
    var endY = p === "end-closed" ? 118 : p === "end-open" ? 108 : 160, y;
    if (inv) {
      o += R(96, -5, 8, 160, dk(tape, .12), 0, .5) + R(99.2, -5, 1.6, 160, dk(tape, .5)) + R(101, -5, 3, 160, lt(tape, .22), 0, .5);
    } else if (/^metal|^alu/.test(p)) {
      for (y = -4; y < endY; y += 6.4) { o += R(86, y, 13, 4.6, teeth, 1.4) + R(86, y, 13, 1.2, lt(teeth, .5), .6, .8) + R(101, y + 3.2, 13, 4.6, dk(teeth, .08), 1.4) + R(101, y + 3.2, 13, 1.2, lt(teeth, .5), .6, .8); }
    } else if (p === "plastic") {
      for (y = -4; y < endY; y += 8) { o += R(87, y, 12.5, 5.6, teeth, 2.2) + R(88.5, y + 1, 8, 1.6, lt(teeth, .4), .8, .6) + R(100.5, y + 4, 12.5, 5.6, dk(teeth, .08), 2.2) + R(102, y + 5, 8, 1.6, lt(teeth, .4), .8, .6); }
    } else {
      if (p === "water") { o += R(55, -5, 7, 160, "#fff", 3, .22) + R(138, -5, 7, 160, "#fff", 3, .22) + R(88, -5, 7, 160, dk(tape, .22), 0, .7) + R(105, -5, 7, 160, dk(tape, .22), 0, .7); }
      for (y = -4; y < endY; y += 7) { o += '<ellipse cx="95" cy="' + y + '" rx="7" ry="3" fill="' + teeth + '" stroke="' + dk(teeth, .25) + '" stroke-width=".7"/><ellipse cx="105" cy="' + (y + 3.5) + '" rx="7" ry="3" fill="' + lt(teeth, .06) + '" stroke="' + dk(teeth, .25) + '" stroke-width=".7"/>'; }
    }
    if (p === "end-closed") { o += R(85, 116, 30, 9, GREY, 2) + R(85, 116, 30, 2, "#fff", 1, .5) + R(85, 4, 30, 9, GREY, 2); }
    if (p === "end-open") { o += R(84, 106, 32, 30, GREY, 3) + R(88, 112, 8, 20, dk(GREY, .15), 2) + R(104, 112, 8, 20, dk(GREY, .15), 2) + R(84, 106, 32, 3, "#fff", 1.5, .45); }
    var s1 = p === "end-two" ? 8 : 22;
    o += '<g transform="translate(100 ' + s1 + ')">' + slider(sl, p === "end-rev" ? R(-20, 9, 13, 36, dk(sl, .25), 5.5) + R(-16, 36, 5, 7, "#E6E1D6", 2.5) + tabPull(sl) : tabPull(sl)) + "</g>";
    if (p === "end-two") o += '<g transform="translate(100 140) scale(1 -1)">' + slider(sl, tabPull(sl)) + "</g>";
    return o;
  }
  function zipPull(it, tone) {
    var p = it.pat, o = "", m = GREY, pull = "";
    o += R(30, -5, 60, 160, "#2E2E30") + R(110, -5, 60, 160, "#2E2E30") + R(86, -5, 28, 160, "#444447");
    for (var y = -4; y < 160; y += 7) o += R(90, y, 9, 3.6, "#8E9399", 1.2) + R(101, y + 3.5, 9, 3.6, "#8E9399", 1.2);
    if (p === "pull-tab") { pull = tabPull(tone); m = tone; }
    else if (p === "pull-ring") { pull = CS(0, 28, 14, tone, 5) + R(-3, 8, 6, 8, tone, 2); }
    else if (p === "pull-cord") { pull = PS("M0 10C-14 20 -14 50 0 50C14 50 14 20 0 10", tone, 4.2) + C(0, 52, 4.6, tone) + R(-3, 8, 6, 8, dk(GREY, .1), 2); }
    else if (p === "pull-leather") { pull = R(-8.5, 6, 17, 46, tone, 3) + R(-6, 9, 12, 40, "none", 2) + '<rect x="-6" y="9" width="12" height="40" rx="1.6" fill="none" stroke="' + dk(tone, .3) + '" stroke-width="1.2"/>' + C(0, 15, 2.4, "#C9CDD1") + R(-2, 38, 4, 6, "#E6E1D6", 2); }
    else if (p === "pull-rubber") { pull = PF("M-9 8h18l2 28a11 11 0 0 1-22 0Z", tone) + R(-3, 34, 6, 8, "#E6E1D6", 3) + R(-6.5, 12, 3, 18, lt(tone, .4), 1.5, .5); }
    else if (p === "pull-logo") { pull = PF("M-4 8h8l1 6h-10Z", GREY) + C(0, 32, 18, tone) + CS(0, 32, 14.5, lt(tone, .35), 1.5, .8) + PF("M0 22l3.4 7 7.6 1-5.5 5.3 1.3 7.6L0 39.2 -6.8 43l1.3-7.6L-11 30l7.6-1Z", lt(tone, .5), .85); }
    else if (p === "slide-auto") { pull = tabPull(GREY) + C(0, 20, 2.2, "#B33"); }
    else if (p === "slide-non") { pull = tabPull(GREY); }
    return o + '<g transform="translate(100 18) scale(1.55)">' + slider(p === "pull-tab" ? m : GREY, pull) + "</g>";
  }

  /* ================= BUTTONS ================= */
  function holes4(c, cx, cy, d) { var o = ""; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { o += C(cx + q[0] * d, cy + q[1] * d, 4.6, dk(c, .62)) + CS(cx + q[0] * d, cy + q[1] * d, 4.6, lt(c, .3), 1, .7); }); return o; }
  function btn(it, tone) {
    var p = it.pat, c = tone, d = dk(c, .22), l = lt(c, .3), o = "", i, a;
    var X = 100, Y = 75;
    if (p === "b4" || p === "b2") {
      o += C(X, Y, 45, c) + CS(X, Y, 45, d, 1.6) + CS(X, Y, 31, d, 2.2, .75) + CS(X, Y, 28.6, l, 1.2, .7) + PS("M64 52A40 40 0 0 1 98 33", l, 3.2, .7);
      o += p === "b4" ? holes4(c, X, Y, 9.5) : C(X - 9.5, Y, 4.6, dk(c, .62)) + C(X + 9.5, Y, 4.6, dk(c, .62)) + CS(X - 9.5, Y, 4.6, l, 1, .7) + CS(X + 9.5, Y, 4.6, l, 1, .7);
      return o;
    }
    if (p === "shell") {
      o += C(X, Y, 45, c) + CS(X, Y, 45, d, 1.4) + PS("M62 50A42 42 0 0 1 112 34", "#CFE0E4", 4, .55) + PS("M138 100A42 42 0 0 1 96 116", "#E9CFDB", 4, .5) + CS(X, Y, 33, lt(c, .5), 1.2, .6) + holes4(c, X, Y, 9.5);
      return o;
    }
    if (p === "corozo") {
      o += C(X, Y, 45, c) + CS(X, Y, 45, d, 1.4);
      for (i = 0; i < 34; i++) { a = i * 2.399; var rr = 8 + (i * 7 % 34); o += C(X + Math.cos(a) * rr, Y + Math.sin(a) * rr * .9, 1 + (i % 3) * .4, dk(c, .3), .45); }
      return o + CS(X, Y, 30, d, 1.6, .6) + holes4(c, X, Y, 9.5);
    }
    if (p === "horn") {
      o += C(X, Y, 45, c) + CS(X, Y, 45, d, 1.4);
      for (i = 0; i < 5; i++) o += PS("M" + (62 + i * 4) + " " + (46 + i * 3) + "C" + (90 + i * 3) + " " + (36 + i * 8) + " " + (118 - i * 2) + " " + (76 + i * 6) + " " + (140 - i * 3) + " " + (100 + i * 2), i % 2 ? lt(c, .38) : dk(c, .4), 2.4 - i * .2, .55);
      return o + CS(X, Y, 31, d, 1.6, .5) + holes4(c, X, Y, 9.5);
    }
    if (p === "wood") {
      o += C(X, Y, 45, c) + CS(X, Y, 45, d, 1.4);
      [38, 31, 24, 17].forEach(function (r, k) { o += CS(X + (k % 2 ? 1.5 : -1), Y, r, dk(c, .3), 1.2, .5); });
      return o + holes4(c, X, Y, 9.5);
    }
    if (p === "metal" || p === "tack") {
      var cy = 66; o += C(X, cy, 40, c) + CS(X, cy, 40, d, 2) + CS(X, cy, 33, d, 2.4, .7) + CS(X, cy, 31, l, 1.2, .7) + PS("M68 44A38 38 0 0 1 100 30", "#fff", 4, .5);
      if (p === "tack") { o += CS(X, cy, 20, d, 2.4, .8) + C(X, cy, 5, d, .8); for (i = 0; i < 8; i++) { a = i * Math.PI / 4; o += C(X + Math.cos(a) * 26, cy + Math.sin(a) * 26, 2, d, .8); } }
      else { o += C(X, cy, 18, lt(c, .12)) + CS(X, cy, 18, d, 1.6, .8); }
      o += PF("M70 126Q100 98 130 126Z", c) + PS("M70 126Q100 98 130 126", d, 1.6) + R(94, 126, 12, 10, dk(c, .14), 2);
      return o;
    }
    if (p === "rivet") {
      [[100, 62, 19], [58, 104, 13], [142, 104, 13]].forEach(function (r) { o += C(r[0], r[1], r[2], c) + CS(r[0], r[1], r[2], d, 1.6) + CS(r[0], r[1], r[2] * .6, l, 1.2, .8) + C(r[0], r[1], r[2] * .22, d, .8) + PS("M" + (r[0] - r[2] * .7) + " " + (r[1] - r[2] * .3) + "A" + r[2] * .78 + " " + r[2] * .78 + " 0 0 1 " + (r[0] - r[2] * .1) + " " + (r[1] - r[2] * .78), "#fff", 2.2, .5); });
      return o;
    }
    if (p === "snap" || p === "snapp") {
      [[64, 75], [136, 75]].forEach(function (q, k) {
        o += C(q[0], q[1], 31, c) + CS(q[0], q[1], 31, d, 1.6) + CS(q[0], q[1], 23, d, 2, .7);
        if (p === "snapp") for (i = 0; i < 14; i++) { a = i * Math.PI * 2 / 14; o += C(q[0] + Math.cos(a) * 27, q[1] + Math.sin(a) * 27, 1.4, lt(c, .35), .9); }
        o += k === 0 ? C(q[0], q[1], 11, lt(c, .14)) + CS(q[0], q[1], 11, d, 1.4, .8) + PS("M" + (q[0] - 8) + " " + (q[1] - 4) + "A9 9 0 0 1 " + (q[0] - 2) + " " + (q[1] - 9), "#fff", 2.2, .55) : C(q[0], q[1], 10, HOLE) + CS(q[0], q[1], 10, lt(c, .3), 1.4, .8);
      });
      return o;
    }
    if (p === "cover") {
      o += '<clipPath id="gx-cb"><circle cx="100" cy="66" r="40"/></clipPath><g clip-path="url(#gx-cb)">' + R(50, 20, 100, 100, c);
      for (i = 0; i < 22; i++) o += R(52 + i * 4.6, 20, 1.2, 100, dk(c, .3), 0, .22) + R(50, 24 + i * 4.6, 100, 1.2, lt(c, .35), 0, .3);
      o += "</g>" + CS(X, 66, 40, d, 1.8) + PF("M72 128Q100 102 128 128Z", c) + PS("M72 128Q100 102 128 128", d, 1.5) + R(95, 128, 10, 9, dk(c, .14), 2);
      return o;
    }
    if (p === "toggle") {
      o += '<g transform="rotate(-24 100 75)">' + '<ellipse cx="100" cy="75" rx="56" ry="21" fill="' + c + '" stroke="' + d + '" stroke-width="1.6"/>' + PS("M58 70Q100 60 142 70", dk(c, .4), 2, .5) + PS("M62 82Q100 92 138 82", lt(c, .4), 2, .5) + R(90, 66, 20, 18, dk(c, .55), 9) + "</g>";
      o += PS("M60 112C72 134 96 138 112 120C120 108 112 96 100 100", "#3A342F", 4.2) + PS("M100 100C92 104 92 114 104 116", "#3A342F", 4.2);
      return o;
    }
    return C(X, Y, 45, c);
  }

  /* ================= DRAWCORDS ================= */
  var WAVE = "M8 104C50 104 58 44 100 44S150 104 192 104";
  function cordArt(it, tone) {
    var p = it.pat, c = tone, o = "", i;
    var CORD = "#6B7280";
    if (/^tip/.test(p)) {
      o += PS("M8 78C40 78 70 70 112 75", CORD, 11) + PS("M8 78C40 78 70 70 112 75", lt(CORD, .35), 2.4, .5, ' transform="translate(0 -2)"');
      if (p === "tip-metal") o += R(108, 58, 62, 34, c, 5) + R(108, 58, 62, 6, lt(c, .5), 3, .6) + R(124, 58, 4, 34, dk(c, .3), 1, .6) + R(146, 58, 4, 34, dk(c, .3), 1, .6) + R(164, 66, 8, 18, dk(c, .1), 3);
      if (p === "tip-plastic") o += PF("M108 60h52a10 10 0 0 1 10 10v10a10 10 0 0 1-10 10h-52Z", c) + R(112, 62, 52, 5, lt(c, .45), 2.5, .55) + R(130, 60, 3, 30, dk(c, .22), 1, .5);
      if (p === "tip-knot") o += C(120, 76, 14, c) + C(137, 70, 11, dk(c, .08)) + C(137, 88, 11, lt(c, .06)) + CS(120, 76, 14, dk(c, .25), 1.4) + PS("M112 70q8 -6 16 0", lt(c, .4), 2, .6) + PS("M146 72l16 -9M146 86l16 9", c, 5);
      if (p === "tip-heat") o += PF("M104 68L168 76L104 84Z", c) + PS("M110 74L160 76", lt(c, .5), 1.6, .5) + R(104, 66, 4, 20, dk(CORD, .1), 1);
      if (p === "tip-dip") o += PF("M100 62h48a16 16 0 0 1 0 32h-48Z", c) + R(104, 66, 44, 5, lt(c, .45), 2.5, .6) + PF("M100 62h8v32h-8Z", dk(c, .15));
      if (p === "tip-barrel") o += R(112, 56, 44, 40, c, 10) + R(112, 56, 44, 7, lt(c, .45), 3.5, .55) + R(112, 86, 44, 8, dk(c, .2), 4, .5) + PF("M156 62h10v28h-10Z", dk(c, .1));
      return o;
    }
    if (/^(eyelet|grom|stop)/.test(p)) {
      if (p === "eyelet") { o += C(70, 75, 36, c) + CS(70, 75, 36, dk(c, .25), 1.6) + C(70, 75, 19, HOLE) + CS(70, 75, 19, lt(c, .3), 1.5) + PS("M44 58A30 30 0 0 1 74 44", "#fff", 3.2, .5);
        o += PF("M126 86a24 24 0 0 1 56 0v12h-56Z", c) + R(126, 98, 56, 8, dk(c, .18), 2) + R(144, 86, 20, 12, HOLE, 6) + PS("M132 84A22 22 0 0 1 150 70", "#fff", 2.4, .5); return o; }
      if (p === "grom") { o += C(64, 75, 34, c) + CS(64, 75, 34, dk(c, .25), 1.6) + C(64, 75, 18, HOLE) + CS(64, 75, 18, lt(c, .3), 1.4) + C(138, 75, 34, dk(c, .08)) + CS(138, 75, 34, dk(c, .25), 1.6) + C(138, 75, 18, HOLE) + CS(138, 75, 24, dk(c, .3), 1.8, .6) + PS("M40 58A30 30 0 0 1 70 44", "#fff", 3, .5); return o; }
      if (p === "stop-spring") {
        o += PS("M86 98L82 152M114 98L118 152", CORD, 6) + PF("M72 40a12 12 0 0 1 12-12h32a12 12 0 0 1 12 12v58a14 14 0 0 1-14 14h-28a14 14 0 0 1-14-14Z", c) + R(78, 34, 44, 5, lt(c, .45), 2.5, .55);
        o += R(86, 46, 28, 32, dk(c, .12), 7) + R(90, 50, 20, 24, lt(c, .1), 5) + C(88, 100, 4.4, HOLE) + C(112, 100, 4.4, HOLE); return o;
      }
      if (p === "stop-toggle") {
        o += PS("M100 4V30M100 112V152", CORD, 6) + R(70, 28, 60, 86, c, 20) + R(74, 32, 10, 78, lt(c, .4), 5, .45) + R(116, 32, 10, 78, dk(c, .25), 5, .45) + R(92, 60, 16, 30, HOLE, 8); return o;
      }
      if (p === "stop-ball") {
        o += PS("M100 4V52M100 94V152", CORD, 6) + C(100, 74, 24, c) + CS(100, 74, 24, dk(c, .25), 1.6) + PS("M84 62A18 18 0 0 1 100 54", "#fff", 3.6, .55) + C(100, 74, 4.4, HOLE); return o;
      }
    }
    /* cords: a gentle wave across the box */
    if (p === "flat") o += PS(WAVE, dk(c, .22), 18) + PS(WAVE, c, 14) + PS(WAVE, dk(c, .3), 8, .5, ' stroke-dasharray="0.1 5"');
    else if (p === "round") o += PS(WAVE, dk(c, .22), 15) + PS(WAVE, c, 12) + PS(WAVE, lt(c, .4), 2.6, .55, ' transform="translate(-1.5 -2.5)"');
    else if (p === "braid") o += PS(WAVE, dk(c, .25), 15) + PS(WAVE, c, 12) + PS(WAVE, dk(c, .35), 10, .55, ' stroke-dasharray="0.1 5.2"') + PS(WAVE, lt(c, .4), 10, .5, ' stroke-dasharray="0.1 5.2" stroke-dashoffset="2.6"');
    else if (p === "elastic") o += PS(WAVE, dk(c, .2), 11) + PS(WAVE, c, 8.6) + PS(WAVE, dk(c, .3), 8.6, .45, ' stroke-linecap="butt" stroke-dasharray="1.2 2.6"');
    else if (p === "waxed") o += PS(WAVE, dk(c, .3), 13) + PS(WAVE, c, 10) + PS(WAVE, lt(c, .6), 2, .75, ' transform="translate(-1.5 -2.2)"') + PS(WAVE, dk(c, .45), 10, .3, ' stroke-dasharray="0.1 7"');
    else if (p === "reflect") o += PS(WAVE, dk(c, .3), 14) + PS(WAVE, c, 11) + PS(WAVE, "#fff", 11, .85, ' stroke-dasharray="0.1 4.4"');
    else if (p === "leather") { o += PS(WAVE, dk(c, .25), 8.6) + PS(WAVE, c, 6.4) + PS(WAVE, lt(c, .4), 1.6, .5, ' transform="translate(-1 -1.6)"'); o += C(100, 44, 9, dk(c, .12)) + CS(100, 44, 9, dk(c, .35), 1.4) + PS("M95 41q5 -3 10 0", lt(c, .4), 1.6, .6); }
    return o;
  }

  /* ================= LABELS, PATCHES AND TAGS ================= */
  function bars(x, y, w, col, o) { return R(x, y, w, 4.4, col, 2, o) + R(x, y + 11, w * .7, 3.8, col, 2, o * .85) + R(x, y + 21, w * .85, 3.8, col, 2, o * .7); }
  function labelArt(it, tone) {
    var p = it.pat, c = tone, o = "", i, a;
    var ink = lum(c) > .52 ? INK : "#EDE8DD", d = dk(c, .22), l = lt(c, .3);
    if (p === "lw" || p === "lw-fine") {
      o += R(38, 46, 124, 58, c, 2) + R(38, 46, 124, 58, "none", 2) + '<rect x="43" y="51" width="114" height="48" fill="none" stroke="' + ink + '" stroke-opacity=".55" stroke-width="1.2"/>';
      o += C(68, 75, 11, "none") + CS(68, 75, 11, ink, 2, .85) + PS("M63 80l5-12 5 12M65 77h6", ink, 1.8, .85) + bars(88, 62, 56, ink, .85);
      if (p === "lw-fine") o += R(38, 46, 124, 58, "none", 2) + PS("M44 55h112M44 95h112", ink, .8, .25);
      return o;
    }
    if (p === "lw-end") { o += R(32, 50, 136, 50, c, 1) + R(32, 50, 14, 50, d, 1, .5) + R(154, 50, 14, 50, d, 1, .5) + PS("M46 50v50M154 50v50", ink, 1, .3) + C(78, 75, 9, "none") + CS(78, 75, 9, ink, 2, .85) + bars(96, 62, 48, ink, .85); return o; }
    if (p === "lw-centre") { o += R(52, 30, 96, 18, dk(c, .1), 2) + R(52, 48, 96, 54, c, 2) + R(52, 46, 96, 3, dk(c, .3), 0, .35) + PS("M52 48h96", ink, 1.2, .4) + C(80, 76, 9, "none") + CS(80, 76, 9, ink, 2, .85) + bars(98, 63, 42, ink, .85); return o; }
    if (p === "lw-mitre") { o += PF("M30 76L56 48H144L170 76L144 104H56Z", c) + PF("M30 76L56 48V104Z", d, .5) + PF("M170 76L144 48V104Z", d, .5) + PS("M56 48V104M144 48V104", ink, 1, .3) + C(80, 76, 9, "none") + CS(80, 76, 9, ink, 2, .85) + bars(96, 63, 36, ink, .85); return o; }
    if (p === "heat") { o += R(44, 40, 112, 70, "#CFC6B6", 4) + R(44, 40, 112, 70, "none", 4) + PS("M52 52h96", "#fff", 1, .3); o += R(60, 56, 80, 38, "none", 0) + C(76, 75, 10, "none") + CS(76, 75, 10, c, 2.2) + PS("M71 80l5-12 5 12M73 77h6", c, 2) + R(94, 63, 44, 4.4, c, 2) + R(94, 74, 30, 3.8, c, 2, .85) + R(94, 84, 38, 3.8, c, 2, .7); return o; }
    if (p === "care") {
      o += R(18, 52, 164, 46, c, 2); var sy = 75;
      o += PF("M30 " + (sy - 10) + "h24l-4 18h-16Z", "none") + PS("M30 " + (sy - 10) + "h24l-4 18h-16Z", ink, 2) + PS("M36 " + (sy - 2) + "q3 -3 6 0t6 0", ink, 1.4) +
        PS("M76 " + (sy + 9) + "l11 -19 11 19Z", ink, 2) + R(112, sy - 10, 19, 19, "none", 0) + '<rect x="112" y="' + (sy - 10) + '" width="19" height="19" fill="none" stroke="' + ink + '" stroke-width="2"/>' + CS(121.5, sy - .5, 6, ink, 2) +
        PS("M146 " + (sy + 8) + "h22v-4l-4 -8h-14Z", ink, 2);
      return o;
    }
    if (p === "pemb") {
      o += C(100, 75, 47, dk(c, .3)) + C(100, 75, 42, c) + CS(100, 75, 42, dk(c, .45), 1.2, .55) + CS(100, 75, 34, ink, 1.6, .5);
      o += PF("M70 98L92 56l13 20 10-14 20 36Z", ink, .85) + C(120, 56, 6, ink, .85);
      return o;
    }
    if (p === "pwoven") { o += R(38, 42, 124, 66, c, 5) + R(38, 42, 124, 66, "none", 5) + '<rect x="42" y="46" width="116" height="58" rx="3" fill="none" stroke="' + ink + '" stroke-opacity=".5" stroke-width="1.6"/>' + PF("M100 54l22 21-22 21-22-21Z", ink, .85) + PF("M100 64l12 11-12 11-12-11Z", c); return o; }
    if (p === "ppvc") {
      o += R(38, 40, 124, 70, dk(c, .3), 12) + R(38, 38, 124, 68, c, 12) + R(46, 46, 108, 52, lt(c, .12), 8) + '<rect x="46" y="46" width="108" height="52" rx="8" fill="none" stroke="' + dk(c, .3) + '" stroke-width="1.6"/>';
      o += C(100, 72, 17, c) + CS(100, 72, 17, dk(c, .35), 2) + PS("M88 64A14 14 0 0 1 102 58", "#fff", 2.6, .55) + R(62, 66, 18, 5, dk(c, .25), 2.5) + R(120, 66, 18, 5, dk(c, .25), 2.5) + R(62, 76, 14, 5, dk(c, .25), 2.5, .8) + R(124, 76, 14, 5, dk(c, .25), 2.5, .8);
      return o;
    }
    if (p === "pchen") {
      var d0 = ""; for (i = 0; i < 30; i++) { a = i / 30 * Math.PI * 2; d0 += (i ? "L" : "M") + (100 + Math.cos(a) * 47) + " " + (75 + Math.sin(a) * 47) + " "; }
      o += C(100, 75, 46, c);
      for (i = 0; i < 30; i++) { a = i / 30 * Math.PI * 2; o += C(100 + Math.cos(a) * 45, 75 + Math.sin(a) * 45, 5.4, i % 2 ? c : dk(c, .1)); }
      o += CS(100, 75, 36, lt(c, .35), 3) + PF("M100 50l7.4 15 16.6 2.4-12 11.7 2.8 16.5-14.8-7.8-14.8 7.8 2.8-16.5-12-11.7 16.6-2.4Z", lt(c, .5));
      return o;
    }
    if (p === "pleather") {
      o += R(36, 42, 128, 66, c, 5) + R(36, 42, 128, 66, "none", 5) + '<rect x="43" y="49" width="114" height="52" rx="3" fill="none" stroke="' + dk(c, .32) + '" stroke-width="2" stroke-opacity=".8"/>' + R(43, 49, 114, 3, "#fff", 0, .18);
      o += C(54, 75, 3.6, GREY) + C(146, 75, 3.6, GREY) + R(72, 66, 56, 6, dk(c, .3), 3, .8) + R(82, 80, 36, 5, dk(c, .3), 2.5, .7);
      return o;
    }
    if (p === "pmetal") {
      o += R(48, 38, 104, 74, c, 10) + R(48, 38, 104, 74, "none", 10) + '<rect x="55" y="45" width="90" height="60" rx="6" fill="' + lt(c, .1) + '" stroke="' + dk(c, .3) + '" stroke-width="1.6"/>' + PS("M58 50h84", "#fff", 2, .5);
      o += CS(100, 75, 17, dk(c, .3), 2.6) + PS("M92 82l8-14 8 14", dk(c, .35), 2.6) + C(60, 75, 3, dk(c, .3)) + C(140, 75, 3, dk(c, .3));
      return o;
    }
    if (p === "htag") {
      o += PS("M100 36C60 -12 140 -12 100 36", "#8A7B66", 2.4) + R(64, 30, 72, 104, c, 6) + R(64, 30, 72, 104, "none", 6) + C(100, 44, 5.2, "#E6E1D6") + CS(100, 44, 5.2, dk(c, .3), 1.2) +
        C(100, 74, 11, "none") + CS(100, 74, 11, ink, 2, .85) + bars(76, 94, 48, ink, .8);
      return o;
    }
    if (p === "hpin") {
      o += R(60, 38, 80, 8, c, 4) + R(60, 38, 80, 3, lt(c, .5), 1.5, .6) + PS("M100 46V112", c, 3.4) + PF("M100 112l-8 12h16Z", c) + CS(100, 128, 8, c, 3) + PS("M70 42v-8M130 42v-8", c, 3.4);
      return o;
    }
    if (p === "hflag") {
      o += R(82, 18, 10, 120, "#CFC6B6", 0) + R(92, 18, 10, 120, "#B9B0A0", 0) + PS("M92 18V138", "#8F8678", 1.2) + R(92, 54, 58, 40, c, 2) + R(92, 54, 58, 40, "none", 2) + R(92, 50, 58, 8, d, 2, .8) + PS("M92 58h58", ink, 1, .3) + C(108, 78, 6, "none") + CS(108, 78, 6, ink, 1.6, .85) + R(120, 72, 24, 3.4, ink, 1.7, .85) + R(120, 80, 16, 3, ink, 1.5, .7);
      return o;
    }
    return R(40, 50, 120, 50, c, 3);
  }

  window.THR_GALLERY_ART = { zippers: zip, buttons: btn, drawcords: cordArt, labels: labelArt };
})();
