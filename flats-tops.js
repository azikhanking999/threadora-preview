/* Threadora flats: kinds for group "tops" (polo, shirt, shirt-os, shirt-camp, henley, tank) and per-style changes
   for the built-in kinds (tee-boxy, tee, hoodie, sweat). Drawn from the same cm numbers as techdata-tops.js:
   every geometry value below is a point of measure of the size M row (plus the per-style adj), so drawing and table agree.
   Registers with Flats.register(kind, spec) and Flats.variants(map). */
(function () {
  var F = window.Flats; if (!F || !F.h) return;
  var h = F.h, R = h.R, CX = h.CX, FULL = h.FULL;
  var PD = h.PD, toD = h.toD, E = h.E, RC = h.RC, CI = h.CI, RT = h.RT, FLK = h.FLK, BT = h.BT, BTB = h.BTB, both = h.both, mps = h.mps;
  var rev = h.rev, mirO = h.mirO, silh = h.silh, sub = h.sub, mid = h.mid, r1 = h.r1, uCurve = h.uCurve, geoTop = h.geoTop;
  var sleeveOps = h.sleeveOps, armD = h.armD, dimLine = h.dimLine, mirArea = h.mirArea, mainLabel = h.mainLabel, cuffRib = h.cuffRib, neckCrew = h.neckCrew;

  /* ---------- helpers ---------- */
  /* base values with the per-style adj (cm, same letters as the tech pack) and flags (lower case keys) laid on top */
  function geo(base, sku, tab) {
    var g = {}, k, v = (sku && tab[sku]) || {}, adj = v.adj || {};
    for (k in base) g[k] = base[k];
    for (k in adj) g[k] = (g[k] || 0) + adj[k];
    for (k in v) if (k !== "adj") g[k] = v[k];
    return g;
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function mir(p) { return [400 - p[0], p[1]]; }
  function btn(x, y) { return CI("hw", x, y, 4) + CI("ag", x - 1.3, y - 1.3, .75) + CI("ag", x + 1.3, y - 1.3, .75) + CI("ag", x - 1.3, y + 1.3, .75) + CI("ag", x + 1.3, y + 1.3, .75); }
  function btnB(x, y) { return btn(x, y) + (x === CX ? "" : btn(400 - x, y)); }
  function sideX(o, y) { return o.U[0] + ((CX - o.hh) - o.U[0]) * (y - o.U[1]) / (o.yH - o.U[1]); }
  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  function armPtAtY(S, U, bow, y) { /* point of the armhole curve (same curve as armD) nearest to a height */
    var p1 = [S[0] + (U[0] - S[0]) * .2 + bow, S[1] + (U[1] - S[1]) * .25], p2 = [S[0] + (U[0] - S[0]) * .7 + bow * .9, S[1] + (U[1] - S[1]) * .75], best = S, bd = 1e9;
    for (var t = 0; t <= 1.0001; t += .01) { var p = bez(S, p1, p2, U, t); if (Math.abs(p[1] - y) < bd) { bd = Math.abs(p[1] - y); best = p; } }
    return best;
  }
  function sleeveViewBox(o) {
    var pts = [o.S, o.T, o.B, o.U].map(mir), xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs) - 26, x1 = Math.max.apply(null, xs) + 26, y0 = Math.min.apply(null, ys) - 26, y1 = Math.max.apply(null, ys) + 26;
    return [r1(x0), r1(y0), r1(x1 - x0), r1(y1 - y0)];
  }
  function topViews(o, fa, ba, sl) {
    var rv = sleeveViewBox(o), lv = rv.slice(); lv[0] = r1(400 - lv[0] - lv[2]);
    return { front: { vb: FULL, area: fa }, back: { vb: FULL, area: ba }, sleeveL: { vb: rv.join(" "), area: sl }, sleeveR: { vb: lv.join(" "), area: mirArea(sl) } };
  }
  function sleeveArea(o, g, w, hh, along) {
    var base = mid(o.S, o.U), c = [base[0] + (o.M[0] - base[0]) * along, base[1] + (o.M[1] - base[1]) * along];
    return { cx: r1(400 - c[0]), cy: r1(c[1]), w: w, h: hh, rot: r1(g.alpha - 90) };
  }
  function dimsTop(o, cy, bx) {
    var yA = o.U[1] + 10, b = bx || 396;
    return dimLine(CX - o.ch, yA, CX + o.ch, yA, "A", CX, yA, 0) + dimLine(b, o.yT, b, o.yH, "B", b, (o.yT + o.yH) / 2, 1) + dimLine(o.S[0], cy, 400 - o.S[0], cy, "C", CX, cy, 2);
  }
  function careBox(ch, y) { return RC("lb", CX + ch - 16, y, 15, 22); }

  /* a hemmed or rib sleeve end, both sleeves: returns markup and the middle point */
  function sleeveHemRows(o, depthU, rows) {
    var a = sub(o.T, o.us, depthU), b = sub(o.B, o.us, depthU), d = PD("M", a, "L", b);
    if (rows > 1) { var a2 = sub(a, o.us, 3), b2 = sub(b, o.us, 3); d += " " + PD("M", a2, "L", b2); }
    return { m: E("st", both(d)), mid: mid(a, b) };
  }
  /* shirt cuff band with topstitching, a button and a button hole, both sleeves */
  function shirtCuff(o, cH, heavy) {
    var T = o.T, B = o.B, us = o.us, t2 = sub(T, us, cH), b2 = sub(B, us, cH);
    var len = Math.hypot(B[0] - T[0], B[1] - T[1]) || 1, n = [(B[0] - T[0]) / len, (B[1] - T[1]) / len], i = heavy ? 3.4 : 3;
    var T1 = [T[0] - us[0] * i + n[0] * i, T[1] - us[1] * i + n[1] * i], B1 = [B[0] - us[0] * i - n[0] * i, B[1] - us[1] * i - n[1] * i];
    var b3 = [b2[0] + us[0] * i - n[0] * i, b2[1] + us[1] * i - n[1] * i], t3 = [t2[0] + us[0] * i + n[0] * i, t2[1] + us[1] * i + n[1] * i];
    var s = E("hf", both(PD("M", T, "L", B, "L", b2, "L", t2, "Z"))) + E("d", both(PD("M", t2, "L", b2))) + E("st", both(PD("M", T1, "L", B1, "L", b3, "L", t3, "Z")));
    if (heavy) s += E("st", both(PD("M", sub(T1, us, -2.4), "L", sub(B1, us, -2.4))));
    var c0 = sub(mid(T, B), us, cH / 2), bp = [c0[0] + n[0] * len * .24, c0[1] + n[1] * len * .24], hp = [c0[0] - n[0] * len * .24, c0[1] - n[1] * len * .24];
    s += btnB(bp[0], bp[1]) + E("d", both(PD("M", hp[0] - n[0] * 4, hp[1] - n[1] * 4, "L", hp[0] + n[0] * 4, hp[1] + n[1] * 4)));
    return { m: s, an: c0 };
  }
  /* sleeve placket (slit with a bar tack) above a cuff */
  function sleevePlacket(o, cH, along, plen) {
    var T = o.T, B = o.B, us = o.us, len = Math.hypot(B[0] - T[0], B[1] - T[1]) || 1, n = [(B[0] - T[0]) / len, (B[1] - T[1]) / len];
    var b0 = lerp(sub(T, us, cH), sub(B, us, cH), along), up = [-us[0], -us[1]], w = 3.6;
    var p1 = [b0[0] - n[0] * w, b0[1] - n[1] * w], p2 = [b0[0] + n[0] * w, b0[1] + n[1] * w];
    var q2 = [p2[0] + up[0] * plen, p2[1] + up[1] * plen], q1 = [p1[0] + up[0] * plen, p1[1] + up[1] * plen], ap = [b0[0] + up[0] * (plen + 6), b0[1] + up[1] * (plen + 6)];
    var s = E("d", both(PD("M", p1, "L", q1, "L", ap, "L", q2, "L", p2)));
    var i1 = [p1[0] + n[0] * 2.4 - up[0] * 0, p1[1] + n[1] * 2.4], q1i = [q1[0] + n[0] * 2.4, q1[1] + n[1] * 2.4], q2i = [q2[0] - n[0] * 2.4, q2[1] - n[1] * 2.4], i2 = [p2[0] - n[0] * 2.4, p2[1] - n[1] * 2.4];
    s += E("st", both(PD("M", i1, "L", q1i, "L", ap, "L", q2i, "L", i2)));
    var bt = [b0[0] + up[0] * (plen * .82), b0[1] + up[1] * (plen * .82)];
    s += BT(bt[0], bt[1], Math.atan2(n[1], n[0]) * 180 / Math.PI, 8) + BT(400 - bt[0], bt[1], -Math.atan2(n[1], n[0]) * 180 / Math.PI, 8);
    return { m: s, an: [b0[0] + up[0] * plen * .5, b0[1] + up[1] * plen * .5] };
  }

  /* ======================================================================
     POLO  (THR-PL01 to THR-PL04)
     ====================================================================== */
  var POLO = { A: 54, H: 54, B: 72, C: 46, D: 24, E: 22, F: 17.5, G: 19.5, I: 18, J: 7.5, K: 17, L: 8, M: 2.5, N: 8, yT: 86, sd: 3.5, alpha: 27, bow: 22, bt: 4, bb: 3 };
  var PV = {
    "THR-PL01": { cuff: "rib" },
    "THR-PL02": { adj: { A: -1, H: -1, F: 1.5, M: -.5 }, cuff: "hem", flat: 1 },
    "THR-PL03": { adj: { E: 40, F: -9, G: .5, M: 3.5 }, cuff: "rib", alpha: 68, bow: 10, bt: 10, bb: 6, long: 1 },
    "THR-PL04": { adj: { A: 4, H: 4, C: 4, B: -3, D: 2, E: 1, F: 2, G: 1.5 }, cuff: "rib", sd: 6.5, alpha: 22, bow: 14, bt: 3 }
  };

  function buildPolo(sku) {
    var g = geo(POLO, sku, PV), o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, hh = o.hh, ch = o.ch, us = o.us, an = {};
    var Jd = g.J * R, Pl = g.K * R, Kb = 8, Rc = g.M * R, yh = yH - 2.5 * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var ns = uCurve(nh, yT, Jd), bn = uCurve(nh, yT, Kb);
    var silF = silh(left, rev(ns).slice(1)), silB = silh(left, rev(bn).slice(1));
    var ct = yT + Kb - g.L * R * .6, Pa = [CX - nh - 4, yT - 5];
    var topL = [["M", Pa[0], Pa[1]], ["C", Pa[0] + 2, yT - 12, CX - 18, ct, CX, ct]];
    var backIn = silh(topL, [["L", CX + nh, yT]].concat(rev(ns).slice(1)).concat([["L", Pa[0], Pa[1]]]));
    var collarBack = silh(topL, [["L", CX + nh, yT]].concat(rev(bn).slice(1)).concat([["L", Pa[0], Pa[1]]]));
    var tipX = CX - 21, tipY = yT + Jd + 31;
    var leaf = PD("M", CX - 1, yT + Jd + 1, "C", CX - nh / 2, yT + Jd, CX - nh, yT + .6 * Jd, CX - nh, yT, "L", Pa, "C", CX - nh - 17, yT + 8, CX - nh - 8, yT + Jd + 8, tipX, tipY, "Z");
    var leafSt = PD("M", CX - nh - 6, yT + 4, "C", CX - nh - 9, yT + Jd * .4, CX - nh - 1, yT + Jd + 2, tipX - 3, tipY - 3);
    var pTop = yT + Jd, b1 = pTop + 24, b2 = pTop + 50;
    var vv = yH - g.N * R, vx0 = sideX(o, vv), vx1 = sideX(o, yH);
    var sh = PD("M", N[0] - 6, N[1] + 5, "L", S[0] + 6, S[1] + 5);
    var common = E("d", both(armD(S, U, g.bow))) + (g.flat ? FLK(both(PD("M", N[0] - 1, N[1] + 2, "L", S[0] + 1, S[1] + 3))) + FLK(both(PD("M", U[0] + 3, U[1] + 6, "L", vx0 + 3, vv))) : E("st", both(sh)));
    var hem = E("st", both(PD("M", sideX(o, yh) + 9, yh, "L", CX, yh, "M", sideX(o, yh + 3) + 9, yh + 3, "L", CX, yh + 3)));
    var vent = E("d", both(PD("M", vx0 + 5, vv, "L", vx1 + 5, yH))) + BTB(vx0 + 2.5, vv, 0, 8) + E("st", both(PD("M", vx0 + 8, vv + 3, "L", vx1 + 8, yH - 4)));
    var cuffs, cuffMid;
    if (g.cuff === "rib") { cuffs = cuffRib(o, Rc); cuffMid = mid(sub(o.T, us, Rc / 2), sub(o.B, us, Rc / 2)); }
    else { var sr = sleeveHemRows(o, g.M * R + 2, 2); cuffs = sr.m; cuffMid = sr.mid; }
    var f = E("o", silF) + E("in", backIn) + E("d", both(PD("M", Pa, "C", Pa[0] + 2, yT - 12, CX - 18, ct, CX, ct)));
    f += RC("hf", CX - 6, pTop, 12, Pl) + E("d", PD("M", CX - 6, pTop, "V", pTop + Pl, "H", CX + 6, "V", pTop)) + E("st", PD("M", CX - 3.2, pTop + 4, "V", pTop + Pl - 3.5, "H", CX + 3.2, "V", pTop + 4));
    f += E("o", both(leaf)) + E("st", both(leafSt)) + btn(CX, b1) + btn(CX, b2);
    f += common + hem + vent + cuffs + careBox(ch, yH - 71);
    var b = E("o", silB) + E("o", collarBack) + E("st", both(PD("M", Pa[0] + 5, yT - 6, "C", CX - nh * .55, yT - 12, CX - 14, ct + 4, CX, ct + 4))) + E("st", both(PD("M", CX - nh + 1, yT + 1, "C", CX - nh * .5, yT + Kb + 3, CX - 10, yT + Kb + 3, CX, yT + Kb + 3)));
    b += common + hem + vent + cuffs + mainLabel(CX, yT + Kb + 6);
    an["Collar"] = [CX - 38, yT + 30]; an["Placket"] = [CX + 6, pTop + 36]; an["Buttons"] = [CX, b2];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 - 10, (N[1] + S[1]) / 2 + 6]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam and vent"] = [vx0 + 3, vv - 12]; an["Sleeve cuff"] = cuffMid; an["Body hem"] = [CX + hh * .5, yh + 1.5]; an["Main label"] = [CX, yT + Kb + 12, 1];
    var fa = { cx: CX + 56, cy: yT + 76, w: 44, h: 44, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 46 + yH - 52) / 2), w: r1(g.A * R * .66), h: r1(yH - 52 - (yT + 46)), rot: 0 };
    var sl = g.long ? sleeveArea(o, g, 34, 104, .55) : sleeveArea(o, g, 34, 34, .5);
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, fa, ba, sl), dims: dimsTop(o, yT - 38), box: { chest: [CX + 44, yT + 54], neck: [CX - 22, yT - 24] }, geo: g };
  }

  /* ======================================================================
     HENLEY  (THR-T12)
     ====================================================================== */
  var HENLEY = { A: 52, H: 52, B: 71, C: 45, D: 23, E: 21, F: 17.5, G: 18.5, I: 18, J: 8.5, K: 2.2, L: 2, M: 12, N: 3, yT: 76, sd: 3.5, alpha: 27, bow: 22, bt: 4, bb: 3 };
  var HV = {};
  function buildHenley(sku) {
    var g = geo(HENLEY, sku, HV), o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, hh = o.hh, ch = o.ch, us = o.us, an = {};
    var J = g.J * R, K = g.K * R, Lr = g.L * R, pw = g.N * R, pl = g.M * R, yh = yH - 2.5 * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var nk = neckCrew(nh, yT, J, K, Lr), sil = silh(left, nk.close);
    var pTop = yT + J, bys = [pTop + 10, pTop + 23, pTop + 36];
    var hem = E("st", both(PD("M", CX - hh + 1, yh, "L", CX, yh, "M", CX - hh + 1, yh + 3, "L", CX, yh + 3)));
    var sr = sleeveHemRows(o, g.sleeveHem * R || 8, 2);
    var tape = E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5))), arm = E("d", both(armD(S, U, g.bow)));
    var f = E("o", sil) + RC("hf", CX - pw / 2, pTop - 2, pw, pl + 2) + E("d", PD("M", CX - pw / 2, pTop - 2, "V", pTop + pl, "H", CX + pw / 2, "V", pTop - 2)) + E("st", PD("M", CX - pw / 2 + 2.6, pTop, "V", pTop + pl - 3, "H", CX + pw / 2 - 2.6, "V", pTop));
    f += nk.front + bys.map(function (y) { return btn(CX, y); }).join("") + BT(CX, pTop + pl - 1.5, 0, pw - 4);
    f += tape + arm + hem + sr.m + careBox(ch, yH - 71);
    var b = E("o", sil) + nk.back + tape + arm + hem + sr.m + E("st", toD(uCurve(nh, yT, K + 5))) + mainLabel(CX, yT + K + 5);
    an["Neck rib"] = [CX - 12, yT + J - Lr / 2 + 1]; an["Placket"] = [CX - pw / 2, pTop + 17]; an["Buttons"] = [CX, bys[1]];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [CX - ch, yH - 80]; an["Sleeve hem"] = sr.mid; an["Body hem"] = [CX - hh * .55, yh + 1.5]; an["Main label"] = [CX, yT + K + 11, 1];
    var ncs = pTop + pl + 12, nce = yH - 58;
    var fa = { cx: CX + 56, cy: yT + 84, w: 44, h: 44, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + K + 34 + yH - 50) / 2), w: r1(g.A * R * .66), h: r1(yH - 50 - (yT + K + 34)), rot: 0 };
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, fa, ba, sleeveArea(o, g, 34, 34, .5)), dims: dimsTop(o, yT - 16), box: { chest: [CX + 44, yT + J + 14], neck: [CX - 22, yT + 4] }, geo: g };
  }

  /* ======================================================================
     TANK  (THR-T08): sleeveless, rib neck, armhole binding, wide straps
     letters: A chest, B length, C across the outer strap edges, D armhole drop, E strap width, F neck width,
     G front neck drop, H hem width, I back neck drop, J neck rib height, K armhole binding width, L hem depth
     ====================================================================== */
  var TANK = { A: 50, B: 68, C: 35, D: 25, E: 8, F: 19, G: 9, H: 50, I: 2.5, J: 1.5, K: 1.2, L: 2.5, yT: 84 };
  var TV = {};
  function buildTank(sku) {
    var g = geo(TANK, sku, TV), yT = g.yT, nh = g.F * 2, ch = g.A * 2, hh = g.H * 2, yH = yT + g.B * R, an = {};
    var S = [CX - g.C * 2, yT + 10], U = [CX - ch, yT + g.D * R], J = g.G * R, K = g.I * R, Lr = g.J * R, bw = g.K * R, N = [CX - nh, yT], yh = yH - g.L * R;
    var c1 = [S[0] + 1, S[1] + 48], c2 = [U[0] + 24, U[1] - 20];
    var arm = ["C", c1[0], c1[1], c2[0], c2[1], U[0], U[1]];
    var left = [["M", N[0], N[1]], ["L", S[0], S[1]], arm, ["L", CX - hh, yH], ["L", CX, yH]];
    var nk = neckCrew(nh, yT, J, K, Lr), sil = silh(left, nk.close);
    var armD0 = toD([["M", S[0], S[1]], arm]);
    var ai = bw / 2 + 1.2, armIn = toD([["M", S[0] + ai, S[1] + 2], ["C", c1[0] + ai, c1[1], c2[0] + ai, c2[1], U[0] + ai, U[1] - 1]]);
    var armIn2 = toD([["M", S[0] + bw + 1.6, S[1] + 2.5], ["C", c1[0] + bw + 1.6, c1[1], c2[0] + bw + 1.6, c2[1], U[0] + bw + 1.6, U[1] - 1]]);
    var bind = RT(both(armIn), bw) + E("d", both(armIn2));
    var tape = E("st", both(PD("M", N[0] - 2, N[1] + 5, "L", S[0] + 3, S[1] + 4)));
    var hem = E("st", both(PD("M", CX - hh + 1, yh, "L", CX, yh, "M", CX - hh + 1, yh + 3, "L", CX, yh + 3)));
    var f = E("o", sil) + nk.front + bind + tape + hem + careBox(ch, yH - 71);
    var b = E("o", sil) + nk.back + bind + tape + hem + E("st", toD(uCurve(nh, yT, K + 5))) + mainLabel(CX, yT + K + 5);
    an["Neck rib"] = [CX, yT + J - Lr / 2]; an["Armhole binding"] = [S[0] + 7, S[1] + 52];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2, (N[1] + S[1]) / 2 + 5]; an["Side seam"] = [CX - ch, yH - 90]; an["Body hem"] = [CX - hh * .55, yh + 1.5]; an["Main label"] = [CX, yT + K + 11, 1];
    var ncs = yT + J + 16, nce = yH - 58;
    var fa = { cx: CX, cy: r1((ncs + nce) / 2), w: r1(g.A * R * .62), h: r1(nce - ncs), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + K + 34 + yH - 50) / 2), w: r1(g.A * R * .66), h: r1(yH - 50 - (yT + K + 34)), rot: 0 };
    var sx = CX + nh + g.E * R / 2, sa = { cx: r1(sx), cy: yT + 26, w: 18, h: 36, rot: 0 };
    var vbR = [r1(sx - 76), yT - 36, 152, 152].join(" "), vbL = [r1(400 - sx - 76), yT - 36, 152, 152].join(" ");
    var views = { front: { vb: FULL, area: fa }, back: { vb: FULL, area: ba }, sleeveL: { vb: vbR, area: sa }, sleeveR: { vb: vbL, area: { cx: r1(400 - sx), cy: sa.cy, w: sa.w, h: sa.h, rot: 0 } } };
    var s = dimLine(CX - ch, U[1] + 10, CX + ch, U[1] + 10, "A", CX, U[1] + 10, 0) + dimLine(396, yT, 396, yH, "B", 396, (yT + yH) / 2, 1) + dimLine(S[0], yT - 16, 400 - S[0], yT - 16, "C", CX, yT - 16, 2);
    return { front: f, back: b, an: an, vb: FULL, views: views, viewNames: { front: "Front", back: "Back", sleeveL: "Left strap", sleeveR: "Right strap" }, dims: s, box: { chest: [CX + 38, yT + J + 18], neck: [CX - 22, yT + 4] }, geo: g };
  }

  /* ======================================================================
     SHIRTS  (shirt: THR-SH01, SH02 / shirt-os: THR-SH03, SH04, SH06)
     letters: A chest, B length, C across shoulder, D armhole drop, E sleeve length, F cuff opening, G bicep, H hem width,
     I neck width, J front neck drop (collar stand seam), K collar height at back, L collar point length,
     M cuff height, N back yoke height at the centre back, O hem curve rise (side seam shorter than the centre)
     ====================================================================== */
  var SHIRT = { A: 54, H: 54, B: 76, C: 45, D: 24, E: 63, F: 12, G: 20, I: 17.5, J: 6.5, K: 7, L: 8, M: 6, N: 9, O: 5, yT: 86, sd: 3, alpha: 68, bow: 10, bt: 10, bb: 6 };
  var SHIRTOS = { A: 62, H: 62, B: 78, C: 54, D: 30, E: 60, F: 13, G: 24, I: 18.5, J: 7, K: 7.5, L: 9, M: 7, N: 10, O: 6, yT: 86, sd: 7, alpha: 74, bow: 6, bt: 8, bb: 6 };
  var SV = {
    "THR-SH01": { bd: 1, pocket: 1, pleat: 1 },
    "THR-SH02": { concealed: 1, pleat: 1 },
    "THR-SH03": {},
    "THR-SH04": { adj: { A: -1, H: -1, C: -1 } },
    "THR-SH06": { adj: { A: 2, H: 2, C: 1, B: -2, D: 1, O: -6 }, flaps: 1, heavy: 1 }
  };
  var STH = 14; /* collar stand height in units */

  function collarFront(g, o) {
    var yT = g.yT, nh = o.nh, Jd = g.J * R, sT = yT + Jd - STH, Lp = g.L * R, tipX = CX - Math.sin(52 * Math.PI / 180) * Lp, tipY = sT + Math.cos(52 * Math.PI / 180) * Lp;
    var B0 = [CX - nh - 3, yT - 12], ct = yT + 8 - g.K * R * 1.05;
    var standTop = ["C", CX - nh + 1, yT + Jd * .35 - 4, CX - nh * .45, sT, CX, sT];
    var m = {};
    m.tipX = tipX; m.tipY = tipY; m.sT = sT; m.ct = ct;
    m.stand = PD("M", CX - nh, yT, "C", CX - nh, yT + .6 * Jd, CX - nh / 2, yT + Jd, CX, yT + Jd, "L", CX, sT, "C", CX - nh * .45, sT, CX - nh + 1, yT + Jd * .35 - 4, CX - nh + 1, yT - 10, "Z");
    m.leaf = PD("M", CX - 1, sT, "L", tipX, tipY, "C", tipX - 12, tipY - 10, CX - nh - 11, yT + 8, B0, "L", CX - nh + 1, yT - 10, standTop, "Z");
    m.leafSt = PD("M", tipX - 2, tipY - 4, "C", tipX - 12, tipY - 12, CX - nh - 8, yT + 8, CX - nh - 2, yT - 8);
    var topL = [["M", B0[0], B0[1]], ["C", B0[0] + 2, yT - 17, CX - 20, ct, CX, ct]];
    var stL = [["M", CX - nh + 1, yT - 10], ["C", CX - nh + 1, yT + Jd * .35 - 4, CX - nh * .45, sT, CX, sT]];
    m.backIn = silh(topL, [["L", CX + nh - 1, yT - 10]].concat(mirO(stL).slice(1)).concat(rev(stL).slice(1)));
    m.topEdge = PD("M", B0, "C", B0[0] + 2, yT - 17, CX - 20, ct, CX, ct);
    m.B0 = B0; m.topL = topL;
    return m;
  }

  function buildShirt(kind, sku) {
    var g = geo(kind === "shirt-os" ? SHIRTOS : SHIRT, sku, SV), o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, hh = o.hh, ch = o.ch, an = {};
    var Jd = g.J * R, Kb = 8, Oc = g.O * R, yHs = yH - Oc, cH = g.M * R, heavy = !!g.heavy;
    var hemL = [["L", CX - hh, yHs], ["C", CX - hh * .88, yH - Oc * .1, CX - hh * .42, yH, CX, yH]];
    var left = sleeveOps(o, g).concat(hemL);
    var ns = uCurve(nh, yT, Jd), bn = uCurve(nh, yT, Kb);
    var silF = silh(left, rev(ns).slice(1)), silB = silh(left, rev(bn).slice(1));
    var c = collarFront(g, o), pTop = yT + Jd;
    var f = E("o", silF) + E("in", c.backIn) + E("d", both(c.topEdge));
    /* front placket */
    var bys = [], by0 = pTop + 24, stepB = 38; for (var y = by0; y <= yH - 44; y += stepB) bys.push(y);
    var yEnd = yH;
    if (g.concealed) {
      f += E("d", PD("M", CX + 6.5, pTop, "V", yEnd)) + E("st", PD("M", CX + 4.4, pTop + 2, "V", yEnd - 6)) + bys.map(function (yy) { return '<circle class="s" cx="' + CX + '" cy="' + yy + '" r="3" style="stroke-dasharray:2 1.6"/>'; }).join("");
    } else {
      f += RC("hf", CX - 6.5, pTop, 13, yEnd - pTop) + E("d", PD("M", CX - 6.5, pTop, "V", yEnd, "M", CX + 6.5, pTop, "V", yEnd)) + E("st", PD("M", CX - 4.2, pTop + 2, "V", yEnd - 5, "M", CX + 4.2, pTop + 2, "V", yEnd - 5));
      if (heavy) f += E("st", PD("M", CX - 2.6, pTop + 2, "V", yEnd - 5, "M", CX + 2.6, pTop + 2, "V", yEnd - 5), ' stroke-width="1"');
      f += bys.map(function (yy) { return btn(CX, yy); }).join("");
    }
    /* pockets */
    var pk = "";
    function patch(x0, y0, w, hgt, flap) {
      var s = "";
      if (flap) {
        s += E(heavy ? "d2" : "d", PD("M", x0, y0, "V", y0 + hgt, "H", x0 + w, "V", y0)) + E("st", PD("M", x0 + 2.8, y0 + 3, "V", y0 + hgt - 2.8, "H", x0 + w - 2.8, "V", y0 + 3)) + E("st", PD("M", x0 + 5.2, y0 + 3, "V", y0 + hgt - 5.2, "H", x0 + w - 5.2, "V", y0 + 3));
        var fl = PD("M", x0 - 2, y0 - 3, "H", x0 + w + 2, "V", y0 + 21, "L", x0 + w / 2, y0 + 28, "L", x0 - 2, y0 + 21, "Z");
        s += E("hf", fl) + E(heavy ? "d2" : "d", fl) + E("st", PD("M", x0 + 1, y0 + 17.5, "L", x0 + w / 2, y0 + 24, "L", x0 + w - 1, y0 + 17.5)) + btn(x0 + w / 2, y0 + 14) + BT(x0 - 1, y0 + 20, 90, 7) + BT(x0 + w + 1, y0 + 20, 90, 7);
      } else {
        s += RC("hf", x0, y0, w, hgt) + E("d", PD("M", x0, y0, "V", y0 + hgt - 5, "L", x0 + w / 2, y0 + hgt + 3, "L", x0 + w, y0 + hgt - 5, "V", y0)) + E("st", PD("M", x0 + 3, y0 + 3, "V", y0 + hgt - 6, "L", x0 + w / 2, y0 + hgt - 2, "L", x0 + w - 3, y0 + hgt - 6, "V", y0 + 3)) + BT(x0 + 1, y0 + 4, 90, 8) + BT(x0 + w - 1, y0 + 4, 90, 8);
      }
      return s;
    }
    if (g.pocket) { var px = CX + 30, py = yT + 66; pk += patch(px, py, 44, 50, false); an["Chest pocket"] = [px + 22, py + 32]; }
    if (g.flaps) { var fx = CX + 18, fy = yT + 62; pk += patch(fx, fy, 50, 56, true) + patch(CX - 18 - 50, fy, 50, 56, true); an["Chest flap pockets"] = [fx + 14, fy + 44]; }
    f += pk;
    /* collar */
    f += E("o", both(c.stand)) + E("st", both(PD("M", CX - nh + 3, yT - 7, "C", CX - nh + 3, yT + Jd * .35 - 2, CX - nh * .45, c.sT + 3, CX, c.sT + 3)));
    f += btn(CX, yT + Jd - STH / 2);
    f += E("o", both(c.leaf)) + E("st", both(c.leafSt));
    if (g.bd) f += btn(c.tipX - 3.5, c.tipY - 9) + btn(400 - c.tipX + 3.5, c.tipY - 9);
    else f += E("s", both(PD("M", c.tipX - 3, c.tipY - 12, "L", c.tipX + 6, c.tipY - 24)));
    /* seams, hem, cuffs */
    var cf = shirtCuff(o, cH, heavy), sp = sleevePlacket(o, cH, .72, 40);
    var tape = E("st", both(PD("M", N[0] - 6, N[1] + 3.5, "L", S[0] + 4, S[1] + 3.5)));
    var hemSt = E("st", both(PD("M", sideX(o, yHs - 4) + 1, yHs - 4, "C", CX - hh * .88, yH - Oc * .1 - 4, CX - hh * .42, yH - 4, CX, yH - 4)));
    if (heavy) hemSt += E("st", both(PD("M", sideX(o, yHs - 7) + 1.6, yHs - 7, "C", CX - hh * .88, yH - Oc * .1 - 7, CX - hh * .42, yH - 7, CX, yH - 7)));
    var arm = E("d", both(armD(S, U, g.bow))), armSt = heavy ? E("st", both(armD([S[0] + 3, S[1] + 4], [U[0] + 3, U[1]], g.bow))) : "";
    var sideSt = heavy ? E("st", both(PD("M", U[0] + 3, U[1] + 6, "L", sideX(o, yHs - 10) + 3, yHs - 10))) : "";
    f += tape + arm + armSt + sideSt + hemSt + cf.m + sp.m + careBox(ch, yHs - 74);
    /* back */
    var yy = yT + g.N * R, pA = armPtAtY(S, U, g.bow, yy - 6);
    var yoke = PD("M", pA, "C", pA[0] + 34, yy - 4, CX - 36, yy, CX, yy);
    var bk = E("o", silB);
    var colB = silh(c.topL, [["L", CX + nh, yT]].concat(rev(bn).slice(1)).concat([["L", c.B0[0], c.B0[1]]]));
    bk += E("o", colB) + E("d", both(PD("M", c.B0[0] + 2, yT - 8, "C", CX - nh * .7, yT - 2, CX - 12, yT - 4, CX, yT - 4))) + E("st", both(PD("M", CX - nh + 2, yT + 3, "C", CX - nh * .5, yT + Kb + 2, CX - 10, yT + Kb + 2, CX, yT + Kb + 2)));
    bk += E("d", both(yoke)) + E("st", both(PD("M", pA[0] + 1, pA[1] + 4, "C", pA[0] + 34, yy - 1, CX - 36, yy + 3, CX, yy + 3)));
    var pleatBottom = yy + 58;
    if (g.pleat) bk += E("d", PD("M", CX - 10, yy, "V", pleatBottom, "M", CX + 10, yy, "V", pleatBottom)) + E("st", PD("M", CX - 12.5, yy + 3, "V", pleatBottom - 3, "M", CX + 12.5, yy + 3, "V", pleatBottom - 3)) + BT(CX - 10, pleatBottom - 1, 0, 7) + BT(CX + 10, pleatBottom - 1, 0, 7);
    bk += tape + arm + armSt + sideSt + hemSt + cf.m + sp.m + mainLabel(CX, yT + Kb + 8);
    /* anchors */
    an["Collar"] = [c.tipX - 10, c.tipY - 24]; an["Collar stand and button"] = [CX, yT + Jd - STH / 2]; an["Front placket"] = [CX + 6.5, bys[Math.min(2, bys.length - 1)] + 19];
    an["Buttons and buttonholes"] = [CX, bys[Math.min(3, bys.length - 1)]];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 - 6, (N[1] + S[1]) / 2 + 10]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2 + 8];
    an["Side seam"] = [sideX(o, yHs - 80), yHs - 80]; an["Cuff"] = cf.an; an["Sleeve placket"] = sp.an; an["Hem"] = [CX + hh * .45, yH - 4 - Oc * .12 - 2];
    an["Back yoke"] = [CX - 52, yy - 3, 1]; an["Main label"] = [CX, yT + Kb + 14, 1];
    if (g.pleat) an["Box pleat"] = [CX + 10, yy + 30, 1];
    var fa = { cx: CX + 56, cy: yT + 86, w: 44, h: 44, rot: 0 };
    var ba = { cx: CX, cy: r1((yy + 30 + yH - 56) / 2), w: r1(g.A * R * .6), h: r1(yH - 56 - (yy + 30)), rot: 0 };
    var sl = sleeveArea(o, g, 30, 80, .4);
    return { front: f, back: bk, an: an, vb: FULL, views: topViews(o, fa, ba, sl), dims: dimsTop(o, yT - 38, 416), box: { chest: [CX + 44, yT + 54], neck: [CX - 22, yT - 24] }, geo: g };
  }

  /* ======================================================================
     CAMP COLLAR SHIRT  (THR-SH05): open flat notched collar, short sleeve, straight hem
     letters: A chest, B length, C across shoulder, D armhole drop, E sleeve length, F sleeve opening, G bicep, H hem width,
     I neck width, J front neck drop to the top button, K collar height at back, L collar spread tip to tip, M sleeve hem depth, N back yoke height
     ====================================================================== */
  var CAMP = { A: 56, H: 56, B: 72, C: 47, D: 25, E: 24, F: 21, G: 21, I: 19, J: 14, K: 7, L: 28, M: 2, N: 9, yT: 86, sd: 4, alpha: 30, bow: 14, bt: 4, bb: 3 };
  var CV = { "THR-SH05": { pocket: 1 } };
  function buildCamp(sku) {
    var g = geo(CAMP, sku, CV), o = geoTop(g), yT = g.yT, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, hh = o.hh, ch = o.ch, us = o.us, an = {};
    var Jd = g.J * R, Kb = 8, sd = g.M * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var vClose = [["L", CX, yT + Jd], ["L", CX - nh, yT]];
    var bn = uCurve(nh, yT, Kb);
    var silF = silh(left, vClose), silB = silh(left, rev(bn).slice(1));
    var ct = yT + Kb - g.K * R * .85, Pa = [CX - nh - 5, yT - 8];
    var tip = [CX - g.L * R / 2, yT + 44], notch = [CX - 30, yT + Jd - 4];
    /* collar leaf: straight seam from the back neck down the V, outer edge to the tip, a notch back to the top button */
    var leaf = PD("M", CX, yT + Jd, "L", notch[0] + 9, notch[1] + 3, "L", notch[0], notch[1] - 6, "L", tip[0] + 5, tip[1] + 8, "L", tip[0], tip[1], "C", tip[0] - 1, tip[1] - 18, Pa[0] - 3, yT + 10, Pa[0], Pa[1], "L", CX - nh, yT, "L", CX, yT + Jd, "Z");
    var topL = [["M", Pa[0], Pa[1]], ["C", Pa[0] + 3, yT - 13, CX - 18, ct, CX, ct]];
    var backIn = silh(topL, [["L", CX + nh, yT], ["L", CX, yT + Jd], ["L", CX - nh, yT], ["L", Pa[0], Pa[1]]]);
    var collarBack = silh(topL, [["L", CX + nh, yT]].concat(rev(bn).slice(1)).concat([["L", Pa[0], Pa[1]]]));
    var pTop = yT + Jd, bys = [], step = 38; for (var y = pTop + 28; y <= yH - 36; y += step) bys.push(y);
    var f = E("o", silF) + E("in", backIn) + E("d", both(PD("M", Pa, "C", Pa[0] + 3, yT - 13, CX - 18, ct, CX, ct)));
    f += RC("hf", CX - 6.5, pTop, 13, yH - pTop) + E("d", PD("M", CX - 6.5, pTop, "V", yH, "M", CX + 6.5, pTop, "V", yH)) + E("st", PD("M", CX - 4.2, pTop + 2, "V", yH - 5, "M", CX + 4.2, pTop + 2, "V", yH - 5));
    f += bys.map(function (yy) { return btn(CX, yy); }).join("") + btn(CX, pTop + 7);
    if (g.pocket) { var px = CX + 32, py = yT + 70; f += RC("hf", px, py, 44, 48) + E("d", PD("M", px, py, "V", py + 48, "H", px + 44, "V", py)) + E("st", PD("M", px + 3, py + 3, "V", py + 45, "H", px + 41, "V", py + 3)) + BT(px + 1, py + 4, 90, 8) + BT(px + 43, py + 4, 90, 8); an["Chest pocket"] = [px + 22, py + 32]; }
    f += E("o", both(leaf)) + E("st", both(PD("M", tip[0] + 4, tip[1] - 5, "C", tip[0] + 3, tip[1] - 18, Pa[0] + 2, yT + 10, Pa[0] + 6, Pa[1] + 5)));
    var sr = sleeveHemRows(o, sd, 1);
    var tape = E("st", both(PD("M", N[0] - 8, N[1] + 3.5, "L", S[0] + 4, S[1] + 3.5)));
    var arm = E("d", both(armD(S, U, g.bow)));
    var hemSt = E("st", both(PD("M", sideX(o, yH - 5) + 1, yH - 5, "L", CX, yH - 5)));
    f += tape + arm + hemSt + sr.m + careBox(ch, yH - 71);
    var yy = yT + g.N * R, pA = armPtAtY(S, U, g.bow, yy - 6), yoke = PD("M", pA, "C", pA[0] + 34, yy - 4, CX - 36, yy, CX, yy);
    var b = E("o", silB) + E("o", collarBack) + E("d", both(PD("M", Pa[0] + 2, yT - 6, "C", CX - nh * .7, yT, CX - 12, yT - 3, CX, yT - 3))) + E("st", both(PD("M", CX - nh + 2, yT + 3, "C", CX - nh * .5, yT + Kb + 2, CX - 10, yT + Kb + 2, CX, yT + Kb + 2)));
    b += E("d", both(yoke)) + E("st", both(PD("M", pA[0] + 1, pA[1] + 4, "C", pA[0] + 34, yy - 1, CX - 36, yy + 3, CX, yy + 3)));
    b += tape + arm + hemSt + sr.m + mainLabel(CX, yT + Kb + 8);
    an["Collar"] = [tip[0] + 8, tip[1] - 10]; an["Front placket"] = [CX + 6.5, bys[1] + 19]; an["Buttons and buttonholes"] = [CX, bys[2]];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 - 6, (N[1] + S[1]) / 2 + 10]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2 + 8];
    an["Side seam"] = [sideX(o, yH - 90), yH - 90]; an["Sleeve hem"] = sr.mid; an["Body hem"] = [CX + hh * .5, yH - 5]; an["Back yoke"] = [CX - 52, yy - 3, 1]; an["Main label"] = [CX, yT + Kb + 14, 1];
    var fa = { cx: CX + 58, cy: yT + 94, w: 44, h: 44, rot: 0 };
    var ba = { cx: CX, cy: r1((yy + 20 + yH - 50) / 2), w: r1(g.A * R * .62), h: r1(yH - 50 - (yy + 20)), rot: 0 };
    return { front: f, back: b, an: an, vb: FULL, views: topViews(o, fa, ba, sleeveArea(o, g, 38, 38, .5)), dims: dimsTop(o, yT - 38), box: { chest: [CX + 46, yT + 66], neck: [CX - 22, yT - 24] }, geo: g };
  }

  /* ======================================================================
     CROPPED SHERPA HOODIE  (THR-H11): cropped pullover in pile fleece, hood, no pocket, drop shoulder with a full balloon
     sleeve into a rib cuff, and a hem casing with a drawcord. Same letters as the pullover hoodie where they apply;
     K is the hem casing height here (the pullover has a hem rib). The drawing numbers are the size M row of techdata-tops.js.
     letters: A chest, B length, C across shoulder, D armhole drop, E sleeve length, F cuff opening, G bicep, H hem width,
     I hood height, J hood width, K hem casing height, L cuff rib height
     ====================================================================== */
  /* ---------- cropped sherpa hoodie: the client's own Illustrator drawing (sherpa-user.js) ----------
     The drawing keeps its own shapes. It is placed into the standard frame at 8 drawing units to 1 cm (4 units per cm
     here, like every other style), so the callouts, measure lines and tech pack numbers can be read off it.
     The back view is assumed from the front drawing (no back photo exists); it is marked as such on the reference sheet. */
  var SU_S = .5, SU_TX = 200 - 364 * SU_S, SU_TY = 28 - 141 * SU_S;
  function su(x, y) { return [r1(x * SU_S + SU_TX), r1(y * SU_S + SU_TY)]; }
  function buildHoodSherpa() {
    var SU = window.SherpaUser;
    /* white fill = line art (tech pack, cards); any other fill = the cloth colour the buyer picked */
    function paint(fill, view) {
      var line = !fill || /^#f{3}$|^#f{6}$/i.test(fill);
      var p = SU.svg({ mode: line ? "line" : "colour", view: view, cloth: line ? null : fill, weight: line ? 2.6 : 2.2, parts: true });
      return '<g transform="translate(' + SU_TX + " " + SU_TY + ") scale(" + SU_S + ')">' + p.markup + "</g>";
    }
    var an = {
      "Hood": su(232, 262), "Drop shoulder seam": su(140, 412), "Side seam": su(166, 560), "Sleeve gather": su(82, 866),
      "Rib cuff": su(640, 912), "Hem casing": su(481, 690), "Drawcord": su(364, 735)
    };
    var a1 = su(166, 470), a2 = su(562, 470), b1 = su(505, 283), b2 = su(505, 700), c1 = su(140, 412), c2 = su(588, 412), bm = su(505, 580), cm = su(250, 412);
    var dims = dimLine(a1[0], a1[1], a2[0], a2[1], "A", CX, a1[1], 0) + dimLine(b1[0], b1[1], b2[0], b2[1], "B", bm[0], bm[1], 1) + dimLine(c1[0], c1[1], c2[0], c2[1], "C", cm[0], cm[1], 2);
    var views = { front: { vb: FULL, area: { cx: 200, cy: 190, w: 130, h: 100, rot: 0 } }, back: { vb: FULL, area: { cx: 200, cy: 200, w: 150, h: 140, rot: 0 } } };
    function place(ids, view) {
      var out = "";
      (ids || []).forEach(function (id) {
        var a = null, t = "";
        if (view === "front") { if (id === "front") { a = views.front.area; t = "Front"; } else if (id === "chest-left") { a = { cx: CX + 50, cy: 172, w: 50, h: 44, rot: 0 }; t = "Logo"; } }
        else if (view === "back" && id === "back") { a = views.back.area; t = "Back"; }
        if (a) out += '<g class="pl"><rect x="' + r1(a.cx - a.w / 2) + '" y="' + r1(a.cy - a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3"/><text x="' + a.cx + '" y="' + r1(a.cy + 4) + '" text-anchor="middle">' + t + "</text></g>";
      });
      return out;
    }
    return { front: paint("#fff", "front"), back: paint("#fff", "back"), paint: paint, an: an, vb: FULL, views: views, viewNames: { front: "Front", back: "Back" }, dims: dims, place: place };
  }

  /* the numbers behind each drawing, for the consistency check against the tech pack table */
  var BUILDERS = { polo: buildPolo, henley: buildHenley, tank: buildTank, shirt: function (sku) { return buildShirt("shirt", sku); }, "shirt-os": function (sku) { return buildShirt("shirt-os", sku); }, "shirt-camp": buildCamp };
  F.topsGeo = function (kind, sku) { return BUILDERS[kind] ? BUILDERS[kind](sku).geo : null; };

  F.register("polo", { name: "Polo shirt", bottom: false, build: buildPolo });
  F.register("henley", { name: "Henley", bottom: false, build: buildHenley });
  F.register("tank", { name: "Tank top", bottom: false, build: buildTank });
  F.register("shirt", { name: "Shirt", bottom: false, build: function (sku) { return buildShirt("shirt", sku); } });
  F.register("shirt-os", { name: "Oversized shirt", bottom: false, build: function (sku) { return buildShirt("shirt-os", sku); } });
  F.register("shirt-camp", { name: "Camp collar shirt", bottom: false, build: buildCamp });
  F.register("hoodie-sherpa", { name: "Cropped sherpa hoodie", bottom: false, build: buildHoodSherpa });

  /* ---------- per-style changes for the built-in kinds (cm, same letters and numbers as techdata-tops.js) ---------- */
  F.variants({
    "THR-T09": { adj: { B: -16 } },
    "THR-T10": { adj: { A: 5, H: 5, C: 5, B: 3, E: 2 } },
    "THR-T11": { ringer: 1 },
    "THR-H07": { adj: { A: 6, H: 6, C: 5, B: 3, E: 2 } },
    "THR-H08": { adj: { B: -12 } },
    "THR-H09": { adj: { A: 4, H: 4, C: 4, B: -3 } },
    "THR-H10": {},
    "THR-S05": { adj: { A: 6, H: 6, C: 5, B: 3, E: 2 } },
    "THR-S07": { adj: { B: -10 } },
    "THR-S08": {}
  });
})();
