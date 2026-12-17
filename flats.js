/* Threadora technical flats: our own SVG garment drawings, built in code from tech pack proportions.
   Flats.svg(kind, { fill, dims, placements, animate, label, view, sku }) returns an <svg> string.
   One drawing unit is 0.25 cm (4 units per cm). Chest, length, shoulder, sleeve, rise, inseam, thigh, knee and
   opening are drawn from the same numbers as the size M row of the tech pack, so the drawing and the table agree.
   The detail layer shows what the pack lists: rib bands, stitch rows (coverstitch, flatlock, topstitch), tapes,
   labels, zip, drawcord, eyelets, pockets, bar tacks, belt loops, gusset. Measure letters A, B, C match the legend.
   Other files can add garment types with Flats.register(kind, { name, bottom, build }). */
window.Flats = (function () {
  var FULL = "-30 0 460 460", BOTV = "-30 0 460 470", CX = 200, R = 4;

  /* ---------- small helpers ---------- */
  function r1(n) { return Math.round(n * 10) / 10; }
  function flat(a) { var o = []; (function w(x) { x.forEach(function (v) { if (Array.isArray(v)) w(v); else o.push(v); }); })(a); return o; }
  function PD() { return flat([].slice.call(arguments)).map(function (a) { return typeof a === "number" ? r1(a) : a; }).join(" "); }
  function toD(ops) { return ops.map(function (o) { return o[0] + " " + o.slice(1).map(r1).join(" "); }).join(" "); }
  function mirO(ops) { return ops.map(function (o) { var n = [o[0]]; for (var i = 1; i < o.length; i += 2) n.push(400 - o[i], o[i + 1]); return n; }); }
  function endP(o) { return [o[o.length - 2], o[o.length - 1]]; }
  function rev(ops) {
    var pts = ops.map(endP), out = [["M", pts[pts.length - 1][0], pts[pts.length - 1][1]]];
    for (var i = ops.length - 1; i >= 1; i--) {
      var o = ops[i], p = pts[i - 1];
      if (o[0] === "L") out.push(["L", p[0], p[1]]);
      else if (o[0] === "C") out.push(["C", o[3], o[4], o[1], o[2], p[0], p[1]]);
      else if (o[0] === "Q") out.push(["Q", o[1], o[2], p[0], p[1]]);
    }
    return out;
  }
  function silh(left, close) { var m = rev(mirO(left)); return toD(left.concat(m.slice(1)).concat(close || [])) + " Z"; }
  function mps(d) {
    return d.replace(/([MLCQHVZ])([^MLCQHVZ]*)/g, function (m, c, a) {
      if (c === "Z") return "Z";
      var n = a.trim() ? a.trim().split(/[\s,]+/).map(Number) : [];
      if (c === "H") return "H " + r1(400 - n[0]);
      if (c === "V") return "V " + r1(n[0]);
      var o = []; for (var i = 0; i < n.length; i += 2) o.push(r1(400 - n[i]) + " " + r1(n[i + 1]));
      return c + " " + o.join(" ");
    });
  }
  function both(d) { return d + " " + mps(d); }
  function E(c, d, x) { return '<path class="' + c + '" d="' + d + '"' + (x || "") + '/>'; }
  function RC(c, x, y, w, h, rx, tr) { return '<rect class="' + c + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (rx ? ' rx="' + rx + '"' : "") + (tr ? ' transform="' + tr + '"' : "") + '/>'; }
  function CI(c, x, y, rr) { return '<circle class="' + c + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + rr + '"/>'; }
  function RT(d, w) { return E("rt", d, ' stroke-width="' + r1(w) + '"'); }
  function FLK(d) { return E("fl", d, ' stroke-width="3.6"'); }
  function BT(x, y, a, len) { var t = a * Math.PI / 180, dx = Math.cos(t) * len / 2, dy = Math.sin(t) * len / 2; return E("bt", PD("M", x - dx, y - dy, "L", x + dx, y + dy)); }
  function BTB(x, y, a, len) { return BT(x, y, a, len) + BT(400 - x, y, -a, len); }
  function sub(a, b, k) { return [a[0] - b[0] * k, a[1] - b[1] * k]; }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

  /* per style changes that move the drawing (same numbers as TechData.ADJ, in cm) and one-off details */
  var VAR = {
    "THR-T04": { pocket: 1 },
    "THR-T06": { adj: { A: -1, H: -1 } },
    "THR-T07": { adj: { A: 1, H: 1 } },
    "THR-S03": { adj: { A: 1, H: 1 } },
    "THR-H04": { adj: { B: -1, A: -1 } },
    "THR-H05": { adj: { A: 1, H: 1 } },
    "THR-A03": { adj: { A: -1, H: -1 } },
    "THR-A04": { adj: { A: -3, D: -3, G: -3, H: -3 } },
    "THR-P02": { adj: { G: 2, H: 2, C: 1.5 } },
    "THR-P03": { cargo: 1 },
    "THR-P04": { adj: { D: -1, G: -1 } },
    "THR-P05": { adj: { C: -3, H: -1.5 } }
  };

  var GEO = {
    tee: { A: 52, H: 52, B: 71, C: 45, D: 23, E: 21, F: 17.5, G: 18.5, I: 18, J: 8.5, K: 2.2, L: 2, yT: 72, sd: 3.5, alpha: 27, hem: 2.5, sleeveHem: 2, bow: 22, bt: 4, bb: 3 },
    "tee-boxy": { A: 57, H: 57, B: 69, C: 50, D: 26, E: 23, F: 20, G: 21, I: 19, J: 9, K: 2.5, L: 2.2, yT: 76, sd: 6.5, alpha: 22, hem: 2.5, sleeveHem: 2, bow: 14, bt: 3, bb: 3 },
    "tee-long": { A: 52, H: 52, B: 71, C: 45, D: 23, E: 62, F: 8.5, G: 18.5, I: 18, J: 8.5, K: 2.2, L: 2, yT: 64, sd: 3.5, alpha: 63, hem: 2.5, sleeveHem: 2, bow: 22, bt: 10, bb: 6, long: 1 },
    sweat: { A: 57, H: 48, B: 67, C: 49, D: 26, E: 62, F: 8, G: 20.5, I: 19, J: 9, K: 2.5, L: 2.5, yT: 84, sd: 6, alpha: 62, bow: 10, bt: 10, bb: 6, hemRib: 6.5, cuffRib: 6.5 },
    hoodie: { A: 58, H: 49, B: 69, C: 50, D: 27, E: 62, F: 8, G: 21, I: 22, yT: 118, sd: 6, alpha: 62, bow: 10, bt: 10, bb: 6, hemRib: 7.5, cuffRib: 7 },
    "hoodie-zip": { A: 58, H: 49, B: 69, C: 50, D: 27, E: 62, F: 8, G: 21, I: 22, yT: 118, sd: 6, alpha: 62, bow: 10, bt: 10, bb: 6, hemRib: 7.5, cuffRib: 7 },
    active: { A: 49, H: 48, B: 68, C: 41, D: 21, E: 25, F: 16.5, G: 17.5, I: 17, J: 9, K: 3, L: 1.2, yT: 80, alpha: 26, hem: 2, sleeveHem: 1.5, bt: 3, bb: 2 },
    trouser: { A: 40, B: 104, C: 20, D: 52, E: 27.5, G: 29, H: 23, I: 77, J: 3.5, K: 16, yT: 26, hemIn: 8 },
    jogger: { A: 36, B: 104, C: 9, D: 52, E: 29, G: 30, H: 24, I: 75, J: 4, K: 7, yT: 26, hemIn: 12, ankle: 15 },
    leggings: { A: 27, B: 101, C: 10.5, D: 37, E: 26, G: 22, H: 16.5, I: 75, J: 5, yT: 26, hemIn: 6 }
  };
  var NAMES = {
    tee: "T-shirt", "tee-boxy": "Boxy T-shirt", "tee-long": "Long-sleeve T-shirt", hoodie: "Pullover hoodie", "hoodie-zip": "Zip hoodie",
    sweat: "Sweatshirt", active: "Training top", leggings: "Leggings", trouser: "Trousers", jogger: "Joggers"
  };
  var BOTTOM = { leggings: 1, trouser: 1, jogger: 1 };
  var EXT = {}; /* kinds added by other files */

  /* ---------- top geometry (left half, units) ---------- */
  function geoTop(g) {
    var o = { yT: g.yT };
    o.nh = g.I * 2; o.shx = g.C * 2; o.ch = g.A * 2; o.hh = g.H * 2;
    o.S = [CX - (g.raglan ? o.nh : o.shx), g.raglan ? g.yT : g.yT + g.sd * R];
    o.U = [CX - o.ch, (g.raglan ? g.yT : o.S[1]) + g.D * R];
    o.yH = g.yT + g.B * R;
    var a = g.alpha * Math.PI / 180;
    o.us = [-Math.cos(a), Math.sin(a)]; o.nn = [Math.sin(a), Math.cos(a)];
    o.w = (o.U[0] - o.S[0]) * o.nn[0] + (o.U[1] - o.S[1]) * o.nn[1];
    o.M = [o.S[0] + g.E * R * o.us[0] + o.w / 2 * o.nn[0], o.S[1] + g.E * R * o.us[1] + o.w / 2 * o.nn[1]];
    o.T = [o.M[0] - g.F * 2 * o.nn[0], o.M[1] - g.F * 2 * o.nn[1]];
    o.B = [o.M[0] + g.F * 2 * o.nn[0], o.M[1] + g.F * 2 * o.nn[1]];
    return o;
  }
  function sleeveOps(o, g) {
    var N = [CX - o.nh, o.yT];
    var cT = [(o.S[0] + o.T[0]) / 2 - o.nn[0] * g.bt, (o.S[1] + o.T[1]) / 2 - o.nn[1] * g.bt];
    var cB = [(o.B[0] + o.U[0]) / 2 + o.nn[0] * g.bb, (o.B[1] + o.U[1]) / 2 + o.nn[1] * g.bb];
    var ops = [["M", N[0], N[1]]];
    if (!g.raglan) ops.push(["L", o.S[0], o.S[1]]);
    ops.push(["Q", cT[0], cT[1], o.T[0], o.T[1]], ["L", o.B[0], o.B[1]], ["Q", cB[0], cB[1], o.U[0], o.U[1]]);
    return ops;
  }
  function armD(S, U, bow) {
    return PD("M", S, "C", S[0] + (U[0] - S[0]) * .2 + bow, S[1] + (U[1] - S[1]) * .25, S[0] + (U[0] - S[0]) * .7 + bow * .9, S[1] + (U[1] - S[1]) * .75, U);
  }
  function uCurve(halfW, yTop, depth) {
    var xl = CX - halfW, xr = CX + halfW;
    return [["M", xl, yTop], ["C", xl, yTop + depth * .6, CX - halfW * .5, yTop + depth, CX, yTop + depth], ["C", CX + halfW * .5, yTop + depth, xr, yTop + depth * .6, xr, yTop]];
  }
  /* crew neck: rib band seen from the front (with the inside back showing) and from the back */
  function neckCrew(nh, yT, J, K, Lr) {
    var fo = uCurve(nh, yT, J), fi = uCurve(nh - Lr, yT, J - Lr), bo = uCurve(nh, yT, K), bi = uCurve(nh - Lr, yT, K - Lr);
    var fm = uCurve(nh - Lr / 2, yT, J - Lr / 2), bm = uCurve(nh - Lr / 2, yT, K - Lr / 2);
    var hole = fi.concat(rev(bi).slice(1));
    var w = ' stroke-width="' + r1(Lr) + '"';
    return {
      close: [["L", CX + nh - Lr, yT]].concat(rev(bi).slice(1)).concat([["L", CX - nh, yT]]),
      front: E("in", toD(hole) + " Z") + E("rt", toD(bm), w) + E("rt", toD(fm), w) + E("d", toD(bo)) + E("d", toD(fo)) + E("d2", toD(fi)),
      back: E("rt", toD(bm), w) + E("d", toD(bo)) + E("d2", toD(bi))
    };
  }
  function ribBand(p, q, dir, depth, side) { /* band seen on a straight edge p-q, growing along dir */
    var a = sub(p, dir, depth), b = sub(q, dir, depth), m1 = sub(p, dir, depth / 2), m2 = sub(q, dir, depth / 2);
    return E("sh", PD("M", p, "L", q, "L", b, "L", a, "Z")) + RT(PD("M", m1, "L", m2), depth) + E("d", PD("M", a, "L", b));
  }
  function dimLine(x1, y1, x2, y2, label, lx, ly, n) {
    var d = "M" + x1 + " " + y1 + " L" + x2 + " " + y2, tick;
    if (y1 === y2) tick = "M" + x1 + " " + (y1 - 6) + " V" + (y1 + 6) + " M" + x2 + " " + (y2 - 6) + " V" + (y2 + 6);
    else tick = "M" + (x1 - 6) + " " + y1 + " H" + (x1 + 6) + " M" + (x2 - 6) + " " + y2 + " H" + (x2 + 6);
    return '<g class="dim" style="--n:' + n + '"><path class="dim-l" pathLength="1" d="' + d + '"/><path class="dim-t" pathLength="1" d="' + tick + '"/>' +
      '<circle class="dim-c" cx="' + r1(lx) + '" cy="' + r1(ly) + '" r="11"/><text class="dim-x" x="' + r1(lx) + '" y="' + r1(ly + 4) + '" text-anchor="middle">' + label + '</text></g>';
  }
  function dimsTop(o, g, hood) {
    var yA = o.U[1] + 10, s = "";
    s += dimLine(CX - o.ch, yA, CX + o.ch, yA, "A", CX, yA, 0);
    s += dimLine(396, o.yT, 396, o.yH, "B", 396, (o.yT + o.yH) / 2, 1);
    if (hood) s += dimLine(o.S[0], o.S[1] + 20, 400 - o.S[0], o.S[1] + 20, "C", CX - 76, o.S[1] + 20, 2);
    else s += dimLine(o.S[0], o.yT - 16, 400 - o.S[0], o.yT - 16, "C", CX, o.yT - 16, 2);
    return s;
  }
  function sleeveView(o, a) { /* viewBox around the viewer-right sleeve */
    var pts = [o.S, o.T, o.B, o.U].map(function (p) { return [400 - p[0], p[1]]; });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs) - 26, x1 = Math.max.apply(null, xs) + 26, y0 = Math.min.apply(null, ys) - 26, y1 = Math.max.apply(null, ys) + 26;
    return [r1(x0), r1(y0), r1(x1 - x0), r1(y1 - y0)].join(" ");
  }
  function mirArea(a) { return { cx: 400 - a.cx, cy: a.cy, w: a.w, h: a.h, rot: -a.rot }; }
  function topViews(o, g, fa, ba, sl) {
    var rv = sleeveView(o), lv = rv.split(" ").map(Number); lv[0] = r1(400 - lv[0] - lv[2]);
    return { front: { vb: FULL, area: fa }, back: { vb: FULL, area: ba }, sleeveL: { vb: rv, area: sl }, sleeveR: { vb: lv.join(" "), area: mirArea(sl) } };
  }
  function sleeveArea(o, g, wAcross, hAlong, along) {
    var base = mid(o.S, o.U), c = [base[0] + (o.M[0] - base[0]) * along, base[1] + (o.M[1] - base[1]) * along];
    return { cx: r1(400 - c[0]), cy: r1(c[1]), w: wAcross, h: hAlong, rot: r1(g.alpha - 90) };
  }
  function careLabel(ch, yH) { return RC("lb", CX + ch - 16, yH - 71, 15, 22); }
  function mainLabel(x, y) { return RC("tr", x - 9, y, 18, 12, 1.5) + E("st", PD("M", x - 5, y + 4, "H", x + 5, "M", x - 5, y + 8, "H", x + 5)); }
  function printLabel(x, y) { return RC("lb", x - 12, y, 24, 16, 1.5) + E("d", PD("M", x - 7, y + 5, "H", x + 7, "M", x - 7, y + 9, "H", x + 7, "M", x - 7, y + 13, "H", x + 2)); }

  /* ---------- T-shirts (regular, boxy, long sleeve) ---------- */
  function buildTee(g, v) {
    var o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, T = o.T, Bp = o.B, yH = o.yH, hh = o.hh, ch = o.ch, us = o.us;
    var J = g.J * R, K = g.K * R, Lr = g.L * R, an = {};
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var nk = neckCrew(nh, yT, J, K, Lr), sil = silh(left, nk.close);
    var yh = yH - g.hem * R, hemSt = E("st", both(PD("M", CX - hh + 1, yh, "L", CX, yh, "M", CX - hh + 1, yh + 3, "L", CX, yh + 3)));
    var sd = g.sleeveHem * R, a1 = sub(T, us, sd), b1 = sub(Bp, us, sd), a2 = sub(a1, us, 3), b2 = sub(b1, us, 3);
    var slvSt = E("st", both(PD("M", a1, "L", b1, "M", a2, "L", b2)));
    var tape = E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5)));
    var arm = E("d", both(armD(S, U, g.bow)));
    var rg = ringerBands(v, o, g, nh, yT, J, K, Lr);
    if (v.ringer) slvSt = rg.slv;
    var f = E("o", sil) + nk.front + rg.neckF + tape + arm + hemSt + slvSt + careLabel(ch, yH);
    if (v.pocket) {
      var x0 = CX + 36, y0 = yT + 54, w = 40, h = 44;
      var pk = PD("M", x0, y0, "V", y0 + h - 6, "Q", x0, y0 + h, x0 + 5, y0 + h, "H", x0 + w - 5, "Q", x0 + w, y0 + h, x0 + w, y0 + h - 6, "V", y0, "Z");
      f += E("d", pk) + E("st", PD("M", x0 + 3, y0 + 3, "V", y0 + h - 9, "Q", x0 + 3, y0 + h - 3, x0 + 8, y0 + h - 3, "H", x0 + w - 8, "Q", x0 + w - 3, y0 + h - 3, x0 + w - 3, y0 + h - 9, "V", y0 + 3, "Z")) + BT(x0 + 1, y0 + 4, 90, 8) + BT(x0 + w - 1, y0 + 4, 90, 8);
    }
    var b = E("o", sil) + nk.back + rg.neckB + tape + arm + hemSt + slvSt + E("st", E_neckTape(nh, yT, K)) + mainLabel(CX, yT + K + 5);
    var sleeveMid = v.ringer ? rg.mid : mid(mid(a1, b1), mid(a2, b2));
    an["Neck rib"] = [CX, yT + J - Lr / 2]; an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5];
    an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [CX - ch, yH - 80]; an["Sleeve hem"] = sleeveMid; an["Cuff hem"] = sleeveMid; an["Body hem"] = [CX - hh * .55, yh + 1.5];
    an["Main label"] = [CX, yT + K + 11, 1]; an["Care label"] = [CX + ch - 9, yH - 60];
    if (v.pocket) an["Chest pocket"] = [CX + 56, yT + 76];
    var long = !!g.long, ncs = yT + J + 16, nce = yH - 58;
    var fa = { cx: CX, cy: r1((ncs + nce) / 2), w: r1(g.A * R * .62), h: r1(nce - ncs), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + K + 34 + yH - 50) / 2), w: r1(g.A * R * .66), h: r1(yH - 50 - (yT + K + 34)), rot: 0 };
    var sl = long ? sleeveArea(o, g, 34, 120, .55) : sleeveArea(o, g, 34, 34, .5);
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, g, fa, ba, sl), dims: dimsTop(o, g, false), box: { chest: [CX + 38, yT + J + 18], neck: [CX - 22, yT + J + 6] } };
  }
  function E_neckTape(nh, yT, K) { return toD(uCurve(nh, yT, K + 5)); }
  /* ringer tee: contrast bands on the neck rib and the sleeve hems, drawn as filled bands with an edge line */
  function ringerBands(v, o, g, nh, yT, J, K, Lr) {
    var r = { neckF: "", neckB: "", slv: "", mid: null };
    if (!v.ringer) return r;
    function band(dOut, dIn, d0) { return E("sh", toD(dOut) + " L " + r1(CX + nh - Lr) + " " + yT + " " + toD(rev(dIn)).replace(/^M [^C]*/, "") + " Z"); }
    r.neckF = band(uCurve(nh, yT, J), uCurve(nh - Lr, yT, J - Lr)); r.neckB = band(uCurve(nh, yT, K), uCurve(nh - Lr, yT, K - Lr));
    var bd = 2.5 * R, a = sub(o.T, o.us, bd), b = sub(o.B, o.us, bd), poly = PD("M", o.T, "L", o.B, "L", b, "L", a, "Z");
    r.slv = E("hf", both(poly)) + E("sh", both(poly)) + E("d", both(PD("M", a, "L", b))) + RT(both(PD("M", mid(o.T, a), "L", mid(o.B, b))), bd);
    r.mid = mid(mid(o.T, a), mid(o.B, b));
    return r;
  }

  /* ---------- sweatshirt ---------- */
  function hemRibParts(hhh, ysm, yH, Rh) {
    var m = (ysm + yH) / 2;
    return E("sh", both(PD("M", CX - hhh, ysm, "L", CX, ysm, "L", CX, yH, "L", CX - hhh, yH, "Z"))) + RT(both(PD("M", CX - hhh, m, "L", CX, m)), Rh) + E("d", both(PD("M", CX - hhh, ysm, "L", CX, ysm)));
  }
  function cuffRib(o, Rc) { /* both sleeves */
    var a = sub(o.T, o.us, Rc), b = sub(o.B, o.us, Rc), m1 = sub(o.T, o.us, Rc / 2), m2 = sub(o.B, o.us, Rc / 2);
    var poly = PD("M", o.T, "L", o.B, "L", b, "L", a, "Z"), tk = PD("M", m1, "L", m2), seam = PD("M", a, "L", b);
    return E("sh", both(poly)) + RT(both(tk), Rc) + E("d", both(seam));
  }
  function buildSweat(g) {
    var o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hhh = o.hh, an = {};
    var J = g.J * R, K = g.K * R, Lr = g.L * R, Rh = g.hemRib * R, Rc = g.cuffRib * R, ysm = yH - Rh;
    var left = sleeveOps(o, g).concat([["L", CX - ch, ysm - 14], ["L", CX - hhh, ysm], ["L", CX - hhh, yH], ["L", CX, yH]]);
    var nk = neckCrew(nh, yT, J, K, Lr), sil = silh(left, nk.close);
    var tape = E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5)));
    var arm = E("d", both(armD(S, U, g.bow)));
    var common = tape + arm + hemRibParts(hhh, ysm, yH, Rh) + cuffRib(o, Rc);
    var f = E("o", sil) + nk.front + common + careLabel(ch, Math.max(yH - Rh - 14, U[1] + 81));
    var b = E("o", sil) + nk.back + common + E("st", E_neckTape(nh, yT, K)) + mainLabel(CX, yT + K + 5);
    an["Neck rib"] = [CX, yT + J - Lr / 2]; an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5];
    an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2]; an["Side seam"] = [CX - ch, ysm - 70];
    an["Rib cuff"] = mid(sub(o.T, o.us, Rc / 2), sub(o.B, o.us, Rc / 2)); an["Hem rib"] = [CX - hhh * .5, (ysm + yH) / 2]; an["Main label"] = [CX, yT + K + 11, 1];
    var fa = { cx: CX, cy: r1((yT + J + 22 + ysm - 18) / 2), w: r1(g.A * R * .6), h: r1(ysm - 18 - (yT + J + 22)), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 44 + ysm - 18) / 2), w: r1(g.A * R * .66), h: r1(ysm - 18 - (yT + 44)), rot: 0 };
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, g, fa, ba, sleeveArea(o, g, 30, 110, .55)), dims: dimsTop(o, g, true), box: { chest: [CX + 38, yT + J + 24], neck: [CX - 22, yT + J + 8] } };
  }

  /* ---------- hoodies ---------- */
  function buildHood(g, zip) {
    var o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hhh = o.hh, an = {};
    var Rh = g.hemRib * R, Rc = g.cuffRib * R, ysm = yH - Rh;
    var left = sleeveOps(o, g).concat([["L", CX - ch, ysm - 14], ["L", CX - hhh, ysm], ["L", CX - hhh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    var yCF = yT + 42, hTop = yCF - 144;
    var hood = [["M", CX - 50, yT + 10], ["C", CX - 54, yT - 4, CX - 58, hTop + 110, CX - 58, hTop + 90], ["C", CX - 58, hTop + 40, CX - 34, hTop, CX, hTop]];
    var hoodFull = hood.concat(rev(mirO(hood)).slice(1));
    var hoodFill = E("hf", toD(hoodFull) + " Z"), hoodLine = E("ol", toD(hoodFull));
    var arch = [["M", CX, hTop + 28], ["C", CX - 34, hTop + 28, CX - 52, hTop + 84, CX - 44, yT + 10], ["C", CX - 40, yT + 26, CX - 20, yCF, CX, yCF]];
    var opening = arch.concat(rev(mirO(arch)).slice(1));
    var f = E("o", sil);
    f += hoodFill + E("in", toD(opening) + " Z") + hoodLine + E("d2", toD(opening));
    f += E("st", both(PD("M", CX - 50, yT + 12, "C", CX - 58, hTop + 82, CX - 38, hTop + 22, CX, hTop + 22)));
    f += E("d", PD("M", CX - 1.5, hTop + 2, "V", hTop + 26, "M", CX + 1.5, hTop + 2, "V", hTop + 26)) + E("s", PD("M", CX, hTop + 28, "V", yT + 4));
    f += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 6, "L", S[0] + 6, S[1] + 5)));
    f += hemRibParts(hhh, ysm, yH, Rh) + cuffRib(o, Rc) + careLabel(ch, Math.max(yH - Rh - 14, U[1] + 81));
    var ex = zip ? 20 : 14, ey = yCF + 9;
    f += E("cd", PD("M", CX - ex, ey, "C", CX - ex - 3, ey + 22, CX - ex + 3, ey + 46, CX - ex - 1, ey + 72)) + RC("ag", CX - ex - 3, ey + 68, 4, 11, 1.2) +
      E("cd", PD("M", CX + ex, ey, "C", CX + ex + 3, ey + 20, CX + ex - 3, ey + 40, CX + ex + 1, ey + 62)) + RC("ag", CX + ex - 1, ey + 58, 4, 11, 1.2) +
      CI("hw", CX - ex, ey, 3.6) + CI("hw", CX + ex, ey, 3.6) + CI("ag", CX - ex, ey, 1.4) + CI("ag", CX + ex, ey, 1.4);
    if (zip) {
      var zt = yCF + 2;
      f += E("d", PD("M", CX - 3.6, zt, "V", yH, "M", CX + 3.6, zt, "V", yH)) + E("zp", PD("M", CX, zt + 20, "V", yH - 16)) + RC("tr", CX - 7, zt - 6, 14, 9, 2.5) + RC("hw", CX - 5, zt + 3, 10, 14, 3) + RC("hw", CX - 2.8, zt + 18, 5.6, 13, 2.5) + RC("hw", CX - 4.5, yH - 17, 9, 10, 2);
      var sp = PD("M", CX - 62, 292, "L", CX - 86, 354);
      f += E("d", both(sp)) + E("st", both(PD("M", CX - 59, 292, "L", CX - 83, 354))) + BTB(CX - 62, 291, 10, 9) + BTB(CX - 86, 353, 10, 9);
    } else {
      var pt = Math.min(278, ysm - 36);
      f += E("d", both(PD("M", CX - 86, ysm, "L", CX - 62, pt, "L", CX, pt))) + E("st", both(PD("M", CX - 83, ysm, "L", CX - 60, pt + 3, "L", CX, pt + 3))) + BTB(CX - 62, pt - 1, 14, 9) + BTB(CX - 86, ysm - 1, 14, 9);
    }
    var back = [["M", CX - 50, yT + 10], ["C", CX - 54, yT - 4, CX - 58, hTop + 110, CX - 58, hTop + 90], ["C", CX - 58, hTop + 40, CX - 34, hTop, CX, hTop]];
    var bFull = back.concat(rev(mirO(back)).slice(1)).concat([["C", CX + 30, yT + 30, CX - 30, yT + 30, CX - 50, yT + 10]]);
    var b = E("o", sil) + E("o", toD(bFull) + " Z") + E("d", PD("M", CX - 1.5, hTop + 2, "V", yT + 24, "M", CX + 1.5, hTop + 2, "V", yT + 24)) +
      E("st", both(PD("M", CX - 46, yT + 8, "C", CX - 40, yT + 20, CX - 20, yT + 24, CX, yT + 24))) +
      E("d", both(armD(S, U, g.bow))) + hemRibParts(hhh, ysm, yH, Rh) + cuffRib(o, Rc) + mainLabel(CX, yT + 30);
    if (zip) b += E("d", PD("M", CX, yT + 34, "V", yH));
    an["Hood"] = [CX - 55, hTop + 62]; an["Drawcord and eyelets"] = [CX + ex, ey + 30]; an["Shoulder seam"] = [(N[0] + S[0]) / 2 - 2, (N[1] + S[1]) / 2 + 6];
    an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2]; an["Side seam"] = [CX - ch, ysm - 60];
    an["Kangaroo pocket"] = [CX - 74, r1((Math.min(278, ysm - 36) + ysm) / 2 + 2)]; an["Side pockets"] = [CX - 74, 324]; an["Front zip"] = [CX + 3.6, 246];
    an["Rib cuff"] = mid(sub(o.T, o.us, Rc / 2), sub(o.B, o.us, Rc / 2)); an["Hem rib"] = [CX - hhh * .5, (ysm + yH) / 2]; an["Main label"] = [CX, yT + 36, 1];
    var fa = { cx: CX, cy: 232, w: 132, h: 80, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 56 + ysm - 16) / 2), w: r1(g.A * R * .64), h: r1(ysm - 16 - (yT + 56)), rot: 0 };
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, g, fa, ba, sleeveArea(o, g, 30, 110, .55)), dims: dimsTop(o, g, true), box: { chest: [CX + 38, 188], neck: [CX - 22, yCF + 20] } };
  }

  /* ---------- training top (raglan, flatlock) ---------- */
  function buildActive(g) {
    g.raglan = 1;
    var o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], U = o.U, yH = o.yH, ch = o.ch, hh = o.hh, us = o.us, an = {};
    var J = g.J * R, K = g.K * R, Lr = g.L * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH - 8], ["Q", CX - hh * .45, yH + 5, CX, yH + 8]]);
    var nk = neckCrew(nh, yT, J, K, Lr), sil = silh(left, nk.close);
    var rag = PD("M", N[0] + 6, N[1] + 5, "C", N[0] - 12, N[1] + 28, U[0] + 22, U[1] - 34, U);
    var side = PD("M", U, "L", CX - hh, yH - 8);
    var yh = yH - 8, hemSt = E("st", both(PD("M", CX - hh + 2, yh - 8, "Q", CX - hh * .45, yh + 4, CX, yh + 7)));
    var sd = g.sleeveHem * R, a1 = sub(o.T, us, sd), b1 = sub(o.B, us, sd), slv = E("st", both(PD("M", a1, "L", b1)));
    var seams = FLK(both(rag)) + E("d", both(rag)) + FLK(both(side)) + E("d", both(side));
    var f = E("o", sil) + nk.front + seams + hemSt + slv;
    var b = E("o", sil) + nk.back + seams + hemSt + slv + printLabel(CX, yT + K + 7);
    an["Neck binding"] = [CX, yT + J - Lr / 2]; an["Raglan seam"] = [N[0] - 6 + 14, N[1] + 28 + 14]; an["Side seam"] = [CX - ch + 2, yH - 110];
    an["Sleeve hem"] = mid(a1, b1); an["Body hem"] = [CX - hh * .5, yh - 1]; an["Back label"] = [CX, yT + K + 15, 1];
    var ncs = yT + J + 16, nce = yH - 50;
    var fa = { cx: CX, cy: r1((ncs + nce) / 2), w: r1(g.A * R * .62), h: r1(nce - ncs), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 46 + yH - 50) / 2), w: r1(g.A * R * .66), h: r1(yH - 50 - (yT + 46)), rot: 0 };
    var sl = sleeveArea(o, g, 28, 28, .5); sl.rot = r1(g.alpha - 90);
    var s = dimLine(CX - ch, U[1] + 10, CX + ch, U[1] + 10, "A", CX, U[1] + 10, 0) + dimLine(396, yT, 396, yH, "B", 396, (yT + yH) / 2, 1) + dimLine(CX - ch, yT - 16, CX + ch, yT - 16, "C", CX, yT - 16, 2);
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, g, fa, ba, sl), dims: s, box: { chest: [CX + 38, yT + J + 20], neck: [CX - 22, yT + J + 6] } };
  }

  /* ---------- bottoms ---------- */
  function legPts(g) {
    var yT = g.yT, yC = yT + g.E * R, yH = yT + g.B * R, P = { yT: yT, yC: yC, yH: yH, wh: g.A * 2, hip: g.D * 2, yHip: yT + 72 };
    P.inner = function (y) { return CX - g.hemIn * (y - yC) / (yH - yC); };
    P.yTh = yC + 10; P.yK = yC + g.I * R * .5;
    P.th = [P.inner(P.yTh) - g.G * R, P.yTh]; P.kn = [P.inner(P.yK) - g.H * R, P.yK];
    P.hem = [P.inner(yH) - g.C * R, yH]; P.iHem = [P.inner(yH), yH]; P.iKn = [P.inner(P.yK), P.yK];
    P.waistL = CX - P.wh; P.hipX = CX - P.hip;
    /* drawn thigh point: the table thigh is measured with the legs spread, so on a flat it can be wider than the hip line.
       The drawing never goes more than 2 cm (8 units) past the hip, so the outline stays a trouser and not a balloon. */
    P.thD = [Math.max(P.th[0], P.hipX - 8), P.th[1]];
    return P;
  }
  /* smooth curve through points (Catmull-Rom as cubic segments), first op is M */
  function crOps(pts) {
    var ops = [["M", pts[0][0], pts[0][1]]];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      ops.push(["C", p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]]);
    }
    return ops;
  }
  /* Outer seam of a bottom, left side. One smooth S curve from the waist to the widest point (the upper thigh: the legs lie
     apart on a flat, so the thigh is the widest point), then straight legs with softly rounded corners at the knee and
     the ankle. The earlier spline through waist, hip, thigh and knee gave two bumps, like a balloon. */
  function seamCurve(P) {
    var w = [P.waistL, P.yT], t = P.thD, dy = t[1] - w[1], out = Math.max(0, w[0] - t[0]);
    return [w, [w[0] - out * .22, w[1] + dy * .34], [t[0], t[1] - dy * .38], t];
  }
  /* the same seam for any bottom: w = waist point, t = widest (thigh) point, then end points of the straight leg */
  function bottomSeam(w, t, legPts) {
    var dy = t[1] - w[1], out = Math.max(0, w[0] - t[0]), c = [w, [w[0] - out * .22, w[1] + dy * .34], [t[0], t[1] - dy * .38], t];
    var ops = [["M", c[0][0], c[0][1]], ["C", c[1][0], c[1][1], c[2][0], c[2][1], c[3][0], c[3][1]]].concat(roundedLegOps([t].concat(legPts), 14));
    var x = function (y) {
      if (y <= t[1]) {
        var lo = 0, hi = 1, i, m, u, yy;
        for (i = 0; i < 30; i++) { m = (lo + hi) / 2; u = 1 - m; yy = u * u * u * c[0][1] + 3 * u * u * m * c[1][1] + 3 * u * m * m * c[2][1] + m * m * m * c[3][1]; if (yy < y) lo = m; else hi = m; }
        m = (lo + hi) / 2; u = 1 - m;
        return u * u * u * c[0][0] + 3 * u * u * m * c[1][0] + 3 * u * m * m * c[2][0] + m * m * m * c[3][0];
      }
      var pts = [t].concat(legPts);
      for (var k = 0; k < pts.length - 1; k++) if (y >= pts[k][1] && y <= pts[k + 1][1]) return pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (y - pts[k][1]) / (pts[k + 1][1] - pts[k][1]);
      return pts[pts.length - 1][0];
    };
    return { ops: ops, x: x };
  }
  function legPoly(P, g) {
    /* the knee stays on the straight taper from thigh to ankle or hem; a knee pushed outward is what made the legs bow */
    return [P.thD, g.ankle ? [P.ank[0], P.ysm - 8] : P.hem];
  }
  function roundedLegOps(pts, rad) {
    var ops = [];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], c = pts[i + 1];
      if (!c) { ops.push(["L", b[0], b[1]]); break; }
      var d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(rad, d1 / 2.2, d2 / 2.2);
      var p1 = [b[0] + (a[0] - b[0]) * r / d1, b[1] + (a[1] - b[1]) * r / d1], p2 = [b[0] + (c[0] - b[0]) * r / d2, b[1] + (c[1] - b[1]) * r / d2];
      ops.push(["L", p1[0], p1[1]], ["Q", b[0], b[1], p2[0], p2[1]]);
    }
    return ops;
  }
  function outerOps(P, g) {
    var c = seamCurve(P), pts = legPoly(P, g), ops = [["M", c[0][0], c[0][1]], ["C", c[1][0], c[1][1], c[2][0], c[2][1], c[3][0], c[3][1]]];
    return ops.concat(roundedLegOps(pts, 14));
  }
  function outerX(P, g, y) {
    var c = seamCurve(P);
    if (y <= c[3][1]) {
      var lo = 0, hi = 1, i, t, u, x, yy;
      for (i = 0; i < 30; i++) {
        t = (lo + hi) / 2; u = 1 - t;
        yy = u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1];
        if (yy < y) lo = t; else hi = t;
      }
      t = (lo + hi) / 2; u = 1 - t;
      return u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0];
    }
    var pts = legPoly(P, g).slice(); if (g.ankle) pts.push(P.hem);
    for (var k = 0; k < pts.length - 1; k++) if (y >= pts[k][1] && y <= pts[k + 1][1]) return pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (y - pts[k][1]) / (pts[k + 1][1] - pts[k][1]);
    return pts[pts.length - 1][0];
  }
  function beltLoop(x, y, h) { return RC("hw", x - 3.5, y - 3, 7, h + 6, 1.5) + E("bt", PD("M", x - 3.5, y - 2, "H", x + 3.5, "M", x - 3.5, y + h + 2, "H", x + 3.5), ' stroke-width="1.4"'); }
  function buildBot(kind, g, v) {
    var P = legPts(g), yT = P.yT, yC = P.yC, yH = P.yH, Jh = g.J * R, an = {}, jog = kind === "jogger", leg = kind === "leggings", trs = kind === "trouser";
    var ysm = yH - (jog ? g.K * R : 0);
    if (jog) {
      P.ysm = ysm; var ay = ysm; P.ank = [P.inner(ay) - g.ankle * R, ay];
      var cen = P.ank[0] + g.ankle * R / 2, rh = g.C * 2; P.rib = [cen - rh, cen + rh];
    }
    var left = outerOps(P, g), outerD = toD(left);
    if (jog) left.push(["L", P.rib[0], ysm], ["L", P.rib[0], yH], ["L", P.rib[1], yH], ["L", P.rib[1], ysm], ["L", P.inner(ysm), ysm - 8]);
    else left.push(["L", P.iHem[0], P.iHem[1]]);
    left.push(["L", P.iKn[0], P.iKn[1]], ["L", CX, yC]);
    var sil = silh(left, []);
    var wl = P.waistL, wr = 400 - P.waistL;
    var band = E("d", PD("M", wl - 1, yT + Jh, "H", wr + 1));
    var f = E("o", sil), b = E("o", sil);
    var ox = function (y) { return outerX(P, g, y); };
    if (trs) {
      f += band + E("st", PD("M", wl + 3, yT + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 3, "H", wr - 3));
      [44, 82].forEach(function (dx) { f += beltLoop(CX - dx, yT, Jh) + beltLoop(CX + dx, yT, Jh); });
      f += E("d", PD("M", CX - 5, yT, "V", yT + Jh)) + CI("hw", CX + 7, yT + Jh / 2, 3.6) + CI("ag", CX + 7, yT + Jh / 2, 1.2);
      var fy = yT + Jh + g.K * R * .9;
      f += E("d", PD("M", CX + 8, yT + Jh, "V", fy - 14, "C", CX + 8, fy - 4, CX + 4, fy, CX, fy, "V", yC)) + E("st", PD("M", CX + 5, yT + Jh + 2, "V", fy - 16, "C", CX + 5, fy - 7, CX + 2, fy - 3, CX - 1, fy - 3)) + E("zp", PD("M", CX + 2.5, yT + Jh + 4, "V", fy - 18));
      var pa = [wl + 28, yT + Jh], pb = [ox(yT + Jh + 52) + 4, yT + Jh + 52];
      var po = PD("M", pa, "C", pa[0] - 18, pa[1] + 10, pb[0] + 10, pb[1] - 14, pb), po2 = PD("M", pa[0] + 3, pa[1], "C", pa[0] - 14, pa[1] + 12, pb[0] + 12, pb[1] - 10, pb[0] + 2, pb[1] + 3);
      f += E("d", both(po)) + E("st", both(po2)) + BTB(pa[0] - 1, pa[1] + 1, 20, 9) + BTB(pb[0] + 1, pb[1], 30, 9);
      f += E("s", both(PD("M", pb[0] + 1, pb[1] + 3, "L", pb[0] - 1, pb[1] + 62, "Q", pb[0], pb[1] + 82, pb[0] + 38, pb[1] + 82, "Q", pa[0] + 8, pb[1] + 80, pa[0] + 8, pb[1] - 4)));
      f += E("st", both(PD("M", CX - 2, yC - 24, "V", yC - 4, "M", CX + 2, yC - 24, "V", yC - 4)));
      var hy = yH - 12; f += E("s", PD("M", P.hem[0] + 1, hy, "H", P.iHem[0] - 1)) + E("s", mps(PD("M", P.hem[0] + 1, hy, "H", P.iHem[0] - 1)));
      if (v.cargo) {
        var cx0 = ox(yC + 24) + 12, cy0 = yC + 22, cw = 64, ch2 = 72;
        var cp = PD("M", cx0, cy0, "H", cx0 + cw, "V", cy0 + ch2, "H", cx0, "Z"), flap = PD("M", cx0 - 2, cy0 - 3, "H", cx0 + cw + 2, "V", cy0 + 22, "L", cx0 + cw / 2, cy0 + 28, "L", cx0 - 2, cy0 + 22, "Z");
        f += E("d", both(cp)) + E("d", both(flap)) + E("st", both(PD("M", cx0 + 3, cy0 + 26, "V", cy0 + ch2 - 3, "H", cx0 + cw - 3, "V", cy0 + 26))) + CI("hw", cx0 + cw / 2, cy0 + 18, 3.4) + CI("hw", 400 - cx0 - cw / 2, cy0 + 18, 3.4) + BTB(cx0 + 3, cy0 + 24, 45, 8) + BTB(cx0 + cw - 3, cy0 + 24, -45, 8);
        an["Cargo pockets"] = [cx0 + 8, cy0 + 50];
      }
      b += band + E("st", PD("M", wl + 3, yT + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 3, "H", wr - 3));
      [44, 82].forEach(function (dx) { b += beltLoop(CX - dx, yT, Jh) + beltLoop(CX + dx, yT, Jh); });
      b += beltLoop(CX, yT, Jh) + E("d", PD("M", CX, yT + Jh, "C", CX + 2, yC - 30, CX - 2, yC - 10, CX, yC)) + E("st", PD("M", CX + 3, yT + Jh + 2, "C", CX + 5, yC - 30, CX + 1, yC - 10, CX + 3, yC - 4));
      [-1, 1].forEach(function (sg) {
        var px = CX + sg * 44, py = yT + Jh + 30;
        b += RC("d", px - 22, py, 44, 9, 1) + E("st", PD("M", px - 19, py + 2.5, "H", px + 19, "M", px - 19, py + 6.5, "H", px + 19)) + BT(px - 22, py + 4.5, 90, 11) + BT(px + 22, py + 4.5, 90, 11);
        b += E("s", PD("M", px - 22, py + 9, "V", py + 54, "H", px + 22, "V", py + 9));
        b += E("d", PD("M", px - 14, yT + Jh + 2, "L", px - 3 * sg, py - 4, "L", px + 14, yT + Jh + 2), ' opacity=".6"');
      });
      b += printLabel(CX, yT + 2).replace("lb", "lb");
      an["Waistband"] = [CX - 60, yT + Jh / 2]; an["Fly"] = [CX + 8, yT + Jh + 40]; an["Front pocket"] = [(pa[0] + pb[0]) / 2 - 4, (pa[1] + pb[1]) / 2 + 2];
      an["Side seam"] = [ox(yT + 130) - 0, yT + 130]; an["Inseam and crotch"] = [CX, yC - 14]; an["Hem"] = [(P.hem[0] + P.iHem[0]) / 2 - 10, hy];
      an["Back pockets and label"] = [CX - 44, yT + Jh + 34, 1]; an["Back label"] = [CX, yT + 10, 1];
    }
    if (jog) {
      f += band + E("st", PD("M", wl + 3, yT + 4, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 4, "H", wr - 3)) + E("d", PD("M", CX, yT + Jh, "V", yC));
      f += CI("hw", CX - 14, yT + 8, 3.6) + CI("hw", CX + 14, yT + 8, 3.6) + CI("ag", CX - 14, yT + 8, 1.4) + CI("ag", CX + 14, yT + 8, 1.4);
      f += E("cd", PD("M", CX - 14, yT + 8, "C", CX - 18, yT + 30, CX - 10, yT + 52, CX - 13, yT + 76)) + RC("ag", CX - 15, yT + 72, 4, 11, 1.2) + E("cd", PD("M", CX + 14, yT + 8, "C", CX + 18, yT + 28, CX + 10, yT + 46, CX + 13, yT + 66)) + RC("ag", CX + 11, yT + 62, 4, 11, 1.2);
      var p0 = yT + Jh + 14, p1 = p0 + 68, ins = 7;
      var sp = PD("M", ox(p0) + ins, p0, "L", ox(p1) + ins, p1);
      f += E("d", both(sp)) + E("st", both(PD("M", ox(p0) + ins + 3, p0 + 1, "L", ox(p1) + ins + 3, p1 - 1))) + BTB(ox(p0) + ins, p0, 0, 8) + BTB(ox(p1) + ins, p1, 0, 8);
      f += E("s", both(PD("M", ox(p1) + ins, p1, "C", ox(p1) + ins + 4, p1 + 20, ox(p1) + 30, p1 + 24, ox(p1) + 40, p1 + 20, "L", CX - 40, p0 + 10)));
      f += E("st", both(PD("M", CX - 2, yC - 24, "V", yC - 4, "M", CX + 2, yC - 24, "V", yC - 4)));
      var cb = ribBand([P.rib[0], ysm], [P.rib[1], ysm], [0, -1], 0);
      var rh = g.K * R, rm = (ysm + yH) / 2;
      f += E("sh", both(PD("M", P.rib[0], ysm, "H", P.rib[1], "V", yH, "H", P.rib[0], "Z"))) + RT(both(PD("M", P.rib[0], rm, "H", P.rib[1])), rh) + E("d", both(PD("M", P.rib[0], ysm, "H", P.rib[1])));
      b += band + E("st", PD("M", wl + 3, yT + 4, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 4, "H", wr - 3)) + E("d", PD("M", CX, yT + Jh, "V", yC)) + printLabel(CX, yT + 22).replace("lb", "lb");
      b += E("sh", both(PD("M", P.rib[0], ysm, "H", P.rib[1], "V", yH, "H", P.rib[0], "Z"))) + RT(both(PD("M", P.rib[0], rm, "H", P.rib[1])), rh) + E("d", both(PD("M", P.rib[0], ysm, "H", P.rib[1])));
      b += E("d", both(sp), ' opacity=".55"');
      an["Waistband"] = [CX - 52, yT + Jh / 2]; an["Side pocket"] = [ox((p0 + p1) / 2) + ins - 2, (p0 + p1) / 2]; an["Side seam"] = [ox(yT + 190), yT + 190];
      an["Inseam and crotch"] = [CX, yC - 14]; an["Rib cuff"] = [(P.rib[0] + P.rib[1]) / 2, rm]; an["Back label"] = [CX, yT + 30, 1];
    }
    if (leg) {
      f += band + E("st", PD("M", wl + 3, yT + Jh + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh + 6, "H", wr - 3));
      var os = outerD, ins2 = PD("M", CX, yC, "L", P.iKn, "L", P.iHem);
      f += FLK(os) + FLK(mps(os)) + FLK(ins2) + FLK(mps(ins2));
      var gz = PD("M", CX, yC - 14, "L", CX + 13, yC + 8, "L", CX, yC + 30, "L", CX - 13, yC + 8, "Z");
      f += E("d", gz) + E("d", PD("M", CX - 13, yC + 8, "L", P.iKn[0] - 1, P.yK - 40, "M", CX + 13, yC + 8, "L", 400 - P.iKn[0] + 1, P.yK - 40), ' opacity=".5"');
      var hy2 = yH - 8; f += E("st", PD("M", P.hem[0] + 1, hy2, "H", P.iHem[0] - 1, "M", P.hem[0] + 1, hy2 - 3, "H", P.iHem[0] - 1)) + E("st", mps(PD("M", P.hem[0] + 1, hy2, "H", P.iHem[0] - 1, "M", P.hem[0] + 1, hy2 - 3, "H", P.iHem[0] - 1)));
      b += band + E("st", PD("M", wl + 3, yT + Jh + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh + 6, "H", wr - 3)) + FLK(os) + FLK(mps(os)) + FLK(ins2) + FLK(mps(ins2)) +
        E("d", PD("M", CX, yT + Jh, "V", yC + 10)) + printLabel(CX, yT + 2).replace("lb", "lb") + E("st", PD("M", P.hem[0] + 1, hy2, "H", P.iHem[0] - 1)) + E("st", mps(PD("M", P.hem[0] + 1, hy2, "H", P.iHem[0] - 1)));
      an["Waistband"] = [CX - 50, yT + Jh / 2]; an["Gusset"] = [CX + 11, yC + 14]; an["Side seam"] = [ox(yT + 170), yT + 170]; an["Inseam"] = [(P.iKn[0] + P.iHem[0]) / 2 + 2, (P.yK + yH) / 2 - 20];
      an["Hem"] = [(P.hem[0] + P.iHem[0]) / 2, hy2]; an["Back label"] = [CX, yT + 10, 1];
    }
    /* dimension lines and views */
    var dm = dimLine(P.waistL, yT - 14, wr, yT - 14, "A", CX, yT - 14, 0) + dimLine(P.hipX - 40, yT, P.hipX - 40, yH, "B", P.hipX - 40, (yT + yH) / 2, 1) +
      dimLine(P.hem[0], yH + 14, P.iHem[0], yH + 14, "C", (P.hem[0] + P.iHem[0]) / 2, yH + 14, 2);
    var legC = function (y) { return (ox(y) + P.inner(y)) / 2; };
    var ty = yC + 70, tw = Math.min(64, (P.inner(ty) - ox(ty)) * .55);
    var thigh = { cx: r1(400 - legC(ty)), cy: ty, w: r1(tw), h: 90, rot: 0 };
    var views = {
      thighL: { vb: "170 " + yT + " 190 310", area: thigh }, thighR: { vb: "40 " + yT + " 190 310", area: mirArea(thigh) },
      back: { vb: BOTV, area: { cx: CX, cy: yT + Jh + 70, w: r1(g.D * R * .66), h: 110, rot: 0 } },
      waist: { vb: "70 " + (yT - 18) + " 260 80", area: { cx: CX, cy: yT + Jh / 2, w: r1(g.A * R * .9), h: Jh - 4, rot: 0 } }
    };
    return { front: f, back: b, an: an, vb: BOTV, views: views, dims: dm, bottom: 1, box: { thighL: [400 - legC(ty), ty], thighR: [legC(ty), ty], waist: [CX, yT + Jh / 2] } };
  }

  /* ---------- build, cache and look up ---------- */
  var cache = {};
  function baseKind(kind) { return kind; }
  function variantOf(sku) { return VAR[sku] || {}; }
  function params(kind, sku) {
    var g = {}, src = GEO[kind], v = variantOf(sku); for (var k in src) g[k] = src[k];
    var adj = v.adj || {}; for (var c in adj) if (g[c] !== undefined) g[c] += adj[c];
    return g;
  }
  function build(kind, sku) {
    var key = kind + "|" + (sku || "");
    if (cache[key]) return cache[key];
    var res;
    if (EXT[kind]) res = EXT[kind].build(sku);
    else {
      var k = GEO[kind] ? kind : "tee", g = params(k, sku), v = variantOf(sku);
      if (k === "tee" || k === "tee-boxy" || k === "tee-long") res = buildTee(g, v);
      else if (k === "sweat") res = buildSweat(g);
      else if (k === "hoodie") res = buildHood(g, false);
      else if (k === "hoodie-zip") res = buildHood(g, true);
      else if (k === "active") res = buildActive(g);
      else res = buildBot(k, g, v);
    }
    cache[key] = res; return res;
  }

  function lum(fill) {
    var hx = fill.replace("#", "");
    return (0.299 * parseInt(hx.substr(0, 2), 16) + 0.587 * parseInt(hx.substr(2, 2), 16) + 0.114 * parseInt(hx.substr(4, 2), 16)) / 255;
  }
  function isBottom(kind) { return EXT[kind] ? !!EXT[kind].bottom : !!BOTTOM[kind]; }
  function nameOf(kind) { return (EXT[kind] && EXT[kind].name) || NAMES[kind] || "Garment"; }

  function inner(kind, o) {
    o = o || {}; var r = build(kind, o.sku), v = o.view || "front";
    if (r.paint && (v === "front" || v === "back")) return r.paint(o.fill || "#fff", v);
    return (r.v && r.v[v]) || (v === "back" ? r.back : r.front);
  }

  function placeBoxes(kind, r, ids, sku) {
    var out = "", views = r.views, bottom = !!r.bottom;
    function box(a, t) {
      var tr = a.rot ? ' transform="rotate(' + a.rot + " " + a.cx + " " + a.cy + ')"' : "";
      return '<g class="pl"' + tr + '><rect x="' + r1(a.cx - a.w / 2) + '" y="' + r1(a.cy - a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3"/><text x="' + a.cx + '" y="' + r1(a.cy + 4) + '" text-anchor="middle">' + t + '</text></g>';
    }
    (ids || []).forEach(function (id) {
      if (!bottom) {
        if (id === "chest-left") out += box({ cx: r.box.chest[0] + 12, cy: r.box.chest[1] + 22, w: 50, h: 44, rot: 0 }, "Logo");
        if (id === "front") out += box(views.front.area, "Front");
        if (id === "sleeve-left") out += box(views.sleeveL.area, "L");
        if (id === "sleeve-right") out += box(views.sleeveR.area, "R");
        if (id === "neck") out += box({ cx: r.box.neck[0] + 22, cy: r.box.neck[1] + 8, w: 44, h: 16, rot: 0 }, "");
      } else {
        if (id === "thigh-left") out += box(views.thighL.area, "L");
        if (id === "thigh-right") out += box(views.thighR.area, "R");
        if (id === "waistband") out += box(views.waist.area, "");
      }
    });
    return out;
  }

  function svg(kind, o) {
    o = o || {};
    var r = build(kind, o.sku), view = o.view || "front", fill = o.fill || "#F6F5F1", back = view === "back";
    var vw = r.views[view] || { vb: r.vb }, vb = (view === "front" || back) ? r.vb : (vw.vb || r.vb), custom = !!(r.v && r.v[view]);
    var s = '<svg class="flat' + (o.animate ? " flat--draw" : "") + (lum(fill) < 0.36 ? " flat--dark" : "") + '" viewBox="' + vb + '" role="img" aria-label="' + (o.label || nameOf(kind)) + ' technical flat" xmlns="http://www.w3.org/2000/svg" style="--fill:' + fill + '">';
    s += r.paint ? r.paint(fill, back ? "back" : "front") : (custom ? r.v[view] : (back ? r.back : r.front));
    if (o.dims && !back && !custom && r.dims) s += r.dims;
    if (o.placements && o.placements.length) {
      if (r.place) s += r.place(o.placements, view);
      else if (!back) s += placeBoxes(kind, r, o.placements, o.sku);
    }
    return s + "</svg>";
  }

  return {
    svg: svg, inner: inner, lum: lum, names: NAMES, isBottom: isBottom, CM: 0.25,
    kinds: function () { return Object.keys(GEO).concat(Object.keys(EXT)); },
    has: function (kind) { return !!(GEO[kind] || EXT[kind]); },
    /* per-sku changes for the built-in kinds: { "THR-H07": { adj: { A: 6, B: 2 } } } (cm, same letters as the tech pack) */
    variants: function (map) { for (var k in map) VAR[k] = map[k]; },
    register: function (kind, spec) { EXT[kind] = spec; if (spec.name) NAMES[kind] = spec.name; },
    views: function (kind, sku) {
      var r = build(kind, sku), names = r.viewNames || (r.bottom ? { thighL: "Left thigh", thighR: "Right thigh", back: "Back", waist: "Waistband" } : { front: "Front", back: "Back", sleeveL: "Left sleeve", sleeveR: "Right sleeve" });
      return Object.keys(r.views).map(function (id) { return { id: id, name: names[id] || id, vb: r.views[id].vb, area: r.views[id].area }; });
    },
    anchor: function (kind, name, sku) { var a = build(kind, sku).an[name]; return a ? { x: a[0], y: a[1], back: !!a[2] } : null; },
    viewBox: function (kind) { return build(kind).vb; },
    /* drawing helpers for kinds registered from other files (flats-*.js) */
    h: { bottomSeam: bottomSeam, R: R, CX: CX, FULL: FULL, BOTV: BOTV, r1: r1, PD: PD, toD: toD, mirO: mirO, rev: rev, silh: silh, mps: mps, both: both, E: E, RC: RC, CI: CI, RT: RT, FLK: FLK, BT: BT, BTB: BTB, sub: sub, mid: mid, crOps: crOps, dimLine: dimLine, ribBand: ribBand, uCurve: uCurve, neckCrew: neckCrew, mainLabel: mainLabel, printLabel: printLabel, careLabel: careLabel, beltLoop: beltLoop, geoTop: geoTop, sleeveOps: sleeveOps, armD: armD, cuffRib: cuffRib, hemRibParts: hemRibParts, mirArea: mirArea }
  };
})();

/* extra garment kinds live in their own files, loaded right after this one */
if (typeof document !== "undefined" && document.currentScript) { ["sherpa-user-data.js?v=b7848b31", "sherpa-user.js?v=82fa7354", "flats-tops.js?v=5e8e57e1", "flats-outer.js?v=388776e4", "flats-carry.js?v=5af91144"].forEach(function (f) { document.write("<script src=\"" + f + "\"><\/script>"); }); }
