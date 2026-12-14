/* Threadora checkout (TEST MODE).
   Steps: 1 Review, 2 Details, 3 Terms, 4 Payment, then the confirmation. Everything up to payment is real UI.
   The payment step is a stand-in: THR.payment.start(order) in pricing.js is the ONE function to replace when a provider is connected.
   No card or bank fields exist on this site, by design. Orders are saved in this browser only (key thr.orders).
   Cart lines are the same lines as the cart page (ThrQuote). A line can only be checked out with a valid tech pack approval (gate.js). */
(function () {
  "use strict";
  var D = window.THR, P = D.pricing, Q = window.ThrQuote, G = window.ThrGate, U = window.ThrUI;
  var OKEY = "thr.orders", CKEY = "thr.checkout";
  function esc(s) { return U.esc(s); }
  var el = { step: document.getElementById("step"), side: document.getElementById("side"), steps: document.getElementById("steps"), h1: document.getElementById("h1"), lede: document.getElementById("lede"), ck: document.getElementById("ck") };
  var STEPS = ["Review", "Details", "Terms", "Payment"];

  /* ---------- storage ---------- */
  function orders() { try { return JSON.parse(localStorage.getItem(OKEY) || "[]") || []; } catch (e) { return []; } }
  function saveOrders(a) { try { localStorage.setItem(OKEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  var S = { step: 1, d: { region: P.destination(), sameAddr: true }, terms: false };
  try { var saved = JSON.parse(localStorage.getItem(CKEY) || "null"); if (saved && saved.d) { S = saved; } } catch (e) { }
  S.d = S.d || {}; if (!S.d.region) S.d.region = P.destination();
  if (S.d.sameAddr == null) S.d.sameAddr = true;
  function persist() { try { localStorage.setItem(CKEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------- helpers ---------- */
  var f = P.fmt;
  function lines() { return Q.open(); }
  function decoText(l) {
    if (l.deco === "none") return "No decoration (blanks)";
    var name = (D.decorations.filter(function (d) { return d.id === l.deco; })[0] || {}).name || l.deco, ds = P.designsOf(l), out = [];
    ds.forEach(function (g) { out.push(g.colours.map(function (c) { return U.colourText(c); }).join(", ") + ": " + g.views.map(function (v) { return v.name; }).join(", ")); });
    var blank = (l.colours || []).filter(function (c) { return !ds.some(function (g) { return g.colours.indexOf(c) > -1; }); });
    if (ds.length && blank.length) out.push(blank.map(function (c) { return U.colourText(c); }).join(", ") + ": blanks");
    return name + (out.length ? ". " + out.join(". ") : "");
  }
  function lineProblems(l, res) {
    var p = [], s = G.lineStatus(l);
    if (res.blocked) p.push({ kind: "blocked", text: res.reason });
    if (l.custom) p.push({ kind: "custom", text: "Your own style. We review it before we confirm a price, so it goes through the written quote, not checkout." });
    if (s.state !== "ok") p.push({ kind: "review", text: s.label + "." });
    return p;
  }
  function blockers() {
    var ls = lines(), o = P.priceOrder(ls, S.d.region || P.destination()), list = [];
    o.items.forEach(function (it) { var pr = lineProblems(it.line, it.res); if (pr.length) list.push({ line: it.line, problems: pr }); });
    return { order: o, list: list, lines: ls };
  }
  function srTitle(t) { document.title = t + " | Threadora"; }
  function focusStep() { el.step.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }

  /* ---------- the side panel (totals) ---------- */
  function drawSide() {
    if (confirmNo) { el.side.innerHTML = ""; el.side.hidden = true; return; }
    el.side.hidden = false;
    var b = blockers(), o = b.order;
    if (!b.lines.length) { el.side.innerHTML = ""; return; }
    var h = '<div class="panel"><h2>Order total</h2><p class="help">' + U.priceTag() + '</p><ul class="sidel">' + o.items.map(function (it) {
      return '<li><span>' + esc(it.line.name) + '<small>' + (it.res.blocked ? "Price not ready" : it.res.qty + " pcs, " + f(it.res.perPiece) + " per piece") + '</small></span><b>' + (it.res.blocked ? "" : f(it.res.total)) + '</b></li>';
    }).join("") + '</ul>';
    h += '<dl class="ordl"><dt>Goods and set-up</dt><dd>' + (o.blocked.length ? "Not complete" : f(o.goods)) + '</dd></dl>';
    if (o.shipping == null) h += '<p class="pbox__sub">Shipping to ' + esc(o.region) + ': ' + esc(P.rates.otherRegionText) + '</p>';
    else if (!o.blocked.length) h += '<dl class="pbox__est"><dt>Shipping to ' + esc(o.region) + '</dt><dd>' + f(o.shipping) + '</dd><dt>Duties and taxes</dt><dd>' + f(o.duties) + '</dd></dl><p class="pbox__sub">' + esc(P.estimateText) + '.</p>';
    if (!o.blocked.length && o.grandTotal != null) h += '<dl class="ordl ordl--big"><dt>With estimates</dt><dd>' + f(o.grandTotal) + '</dd></dl>';
    h += '<p class="pbox__banner">' + esc(P.banner) + '</p></div>';
    el.side.innerHTML = h;
  }

  /* ---------- steps bar ---------- */
  function drawSteps() {
    el.steps.innerHTML = STEPS.map(function (n, i) {
      var cur = S.step === i + 1; return '<li' + (cur ? ' aria-current="step"' : "") + (S.step > i + 1 ? ' class="done"' : "") + '><b>' + (i + 1) + '</b>' + n + '</li>';
    }).join("");
  }

  /* ---------- 1 Review ---------- */
  function viewReview() {
    var b = blockers(), ls = b.lines;
    if (!ls.length) { el.step.innerHTML = '<div class="empty"><h2 style="font-size:30px">Your cart is empty.</h2><p class="mist">Add a style, review its tech pack, then come back to check out.</p><a class="btn" href="category.html?cat=tees">Browse styles</a></div>'; return; }
    var h = '<div class="panel"><h2>1. Review your order</h2><p class="help">Check each line, its price and its tech pack. A line needs a reviewed tech pack to be checked out.</p><ul class="ckl">';
    b.order.items.forEach(function (it) {
      var l = it.line, r = it.res, s = G.lineStatus(l), tp = "techpack.html?sku=" + encodeURIComponent(l.sku) + "&line=" + encodeURIComponent(l.id);
      var cat = D.cat(l.cat) || {}, one = cat.sizes && cat.sizes.length === 1, fab = D.fabrics[l.fabric] || { name: "" };
      h += '<li class="ckl__i"><div class="ckl__h"><h3>' + esc(l.name) + '</h3><span class="mono mist">' + esc(l.sku) + '</span></div>' +
        '<p>' + (l.mode === "sample" ? "Sample" : "Bulk") + ', ' + (r.blocked ? l.total : r.qty) + ' pcs' + (one ? ", one size" : "") + '. ' + esc(fab.name) + ', ' + l.gsm + ' GSM.</p>' +
        '<p>Colours: ' + l.colours.map(U.colourHtml).join("; ") + '</p>' +
        '<p>Decoration by colour: ' + esc(decoText(l)) + '</p>' +
        '<p>' + (l.label === "own" ? "Your own label" : "Plain " + (one ? "main" : "neck") + " label") + ', ' + (l.pack === "poly" ? "poly bag each" : (one ? "cartons" : "folded, cartons")) + '.' + (l.notes ? " Notes: " + esc(l.notes.length > 100 ? l.notes.slice(0, 100) + "..." : l.notes) : "") + '</p>' +
        U.priceBox(r, { compact: true, ship: false });
      if (s.state === "ok") h += '<p class="gate-state gate-state--ok" role="status">' + esc(s.label) + '. <a class="qlink" href="' + tp + '" target="_blank" rel="noopener">Open the tech pack</a></p>';
      else h += '<div class="gate-state gate-state--changed" role="alert"><b>' + esc(s.label) + '.</b> This line cannot be checked out until you review its tech pack. <div class="hbtns" style="margin-top:8px"><button type="button" class="btn btn--sm" data-review="' + esc(l.id) + '">Review tech pack</button><a class="qlink" href="' + tp + '" target="_blank" rel="noopener">Open the tech pack</a></div></div>';
      if (l.custom) h += '<p class="note" role="status">Your own style. We review it before we confirm a price. Send it for a written quote from your cart.</p>';
      h += '</li>';
    });
    h += '</ul>';
    if (b.list.length) {
      var rv = b.list.filter(function (x) { return x.problems.some(function (p) { return p.kind === "review"; }); }).length;
      h += '<div class="note note--bad" role="alert"><b>You cannot continue yet.</b> ' + (rv ? rv + (rv === 1 ? " line has" : " lines have") + ' no valid tech pack review. ' : "") + (b.list.some(function (x) { return x.problems.some(function (p) { return p.kind === "blocked"; }); }) ? "Some lines are not valid orders yet. Fix them in your cart. " : "") + (b.list.some(function (x) { return x.problems.some(function (p) { return p.kind === "custom"; }); }) ? "Own styles go through the written quote. " : "") + '</div>';
    }
    h += '<div class="ckbtns"><a class="btn btn--ghost" href="quote.html">Back to cart</a><button type="button" class="btn" data-next' + (b.list.length ? ' aria-disabled="true"' : "") + '>Continue to details</button></div></div>';
    el.step.innerHTML = h;
  }

  /* ---------- 2 Details ---------- */
  var REGIONS = ["USA", "UK", "EU", "Middle East", "Other"];
  var FIELDS = [
    ["name", "Company or buyer name", "organization", true], ["email", "Email", "email", true], ["phone", "Phone or WhatsApp", "tel", true]
  ];
  function inp(id, label, ac, req, type, hint) {
    var v = S.d[id] == null ? "" : S.d[id];
    return '<div class="field"><label for="d-' + id + '">' + label + (req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="mist">(optional)</span>') + '</label><input class="input" id="d-' + id + '" data-d="' + id + '" autocomplete="' + ac + '" type="' + (type || "text") + '" value="' + esc(v) + '"' + (req ? ' required' : "") + ' aria-describedby="e-' + id + '"><span class="err" id="e-' + id + '" role="alert"></span>' + (hint ? '<span class="mist" style="font-size:13px">' + hint + '</span>' : "") + '</div>';
  }
  function addrBlock(p, title, ac) {
    return '<fieldset class="addr"><legend>' + title + '</legend>' +
      inp(p + "1", "Address line 1", ac + " address-line1", true) + inp(p + "2", "Address line 2", ac + " address-line2", false) +
      '<div class="row2">' + inp(p + "City", "City", ac + " address-level2", true) + inp(p + "State", "State or region", ac + " address-level1", false) + '</div>' +
      '<div class="row2">' + inp(p + "Zip", "Postcode", ac + " postal-code", true) + inp(p + "Country", "Country", ac + " country-name", true) + '</div></fieldset>';
  }
  function viewDetails() {
    var h = '<form class="panel ckform" id="dform" novalidate><h2>2. Your details</h2><p class="help">Saved in this browser as you type. Fields marked * are required.</p>' +
      FIELDS.map(function (x) { return inp(x[0], x[1], x[2], x[3], x[0] === "email" ? "email" : x[0] === "phone" ? "tel" : "text"); }).join("") +
      addrBlock("b", "Billing address", "billing") +
      '<label class="chk ckchk"><input type="checkbox" id="d-same" ' + (S.d.sameAddr ? "checked" : "") + '><span>Deliver to the billing address</span></label>' +
      '<div id="delivery" ' + (S.d.sameAddr ? "hidden" : "") + '>' + addrBlock("s", "Delivery address", "shipping") + '</div>' +
      '<div class="field"><label for="d-region">Destination region <span class="req" aria-hidden="true">*</span></label><select class="input" id="d-region" data-dest>' + REGIONS.map(function (r) { return '<option' + (r === S.d.region ? " selected" : "") + '>' + r + '</option>'; }).join("") + '</select><span class="mist" style="font-size:13px">Used for the shipping and duties estimate. ' + esc(P.estimateText) + '.</span></div>' +
      inp("vat", "VAT or tax ID", "off", false) +
      '<div class="field"><label for="d-notes">Delivery notes <span class="mist">(optional)</span></label><textarea class="input" id="d-notes" data-d="notes" rows="3">' + esc(S.d.notes || "") + '</textarea></div>' +
      '<div class="ckbtns"><button type="button" class="btn btn--ghost" data-back>Back</button><button type="submit" class="btn">Continue to terms</button></div></form>';
    el.step.innerHTML = h;
  }
  var MSG = { name: "Enter your company or buyer name.", email: "Enter an email like name@company.com.", phone: "Enter a phone or WhatsApp number we can reach.",
    b1: "Enter the first line of the billing address.", bCity: "Enter the billing city.", bZip: "Enter the billing postcode.", bCountry: "Enter the billing country.",
    s1: "Enter the first line of the delivery address.", sCity: "Enter the delivery city.", sZip: "Enter the delivery postcode.", sCountry: "Enter the delivery country." };
  function validateDetails() {
    var bad = [], need = ["name", "email", "phone", "b1", "bCity", "bZip", "bCountry"].concat(S.d.sameAddr ? [] : ["s1", "sCity", "sZip", "sCountry"]);
    need.forEach(function (k) {
      var v = String(S.d[k] || "").trim(), err = "";
      if (!v) err = MSG[k];
      else if (k === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) err = MSG.email;
      else if (k === "phone" && (v.replace(/\D/g, "").length < 6)) err = "Enter a phone number with at least 6 digits.";
      if (err) bad.push([k, err]);
    });
    if (REGIONS.indexOf(S.d.region) < 0) bad.push(["region", "Choose a destination region."]);
    return bad;
  }
  function showErrors(bad) {
    [].forEach.call(el.step.querySelectorAll(".err"), function (e) { e.textContent = ""; });
    [].forEach.call(el.step.querySelectorAll("[aria-invalid]"), function (e) { e.removeAttribute("aria-invalid"); });
    bad.forEach(function (b) {
      var e = document.getElementById("e-" + b[0]), i = document.getElementById("d-" + b[0]);
      if (e) e.textContent = b[1]; if (i) i.setAttribute("aria-invalid", "true");
    });
    if (bad.length) { var first = document.getElementById("d-" + bad[0][0]); if (first) first.focus(); }
  }

  /* ---------- 3 Terms ---------- */
  function viewTerms() {
    el.step.innerHTML = '<div class="panel"><h2>3. Terms</h2><p class="terms__tag"><span class="tag tag--warn">Placeholder terms</span></p>' +
      '<div class="terms" tabindex="0" aria-label="Terms, placeholder text"><p><b>Terms to be written and confirmed before launch.</b> The points below are a plain summary of how an order works. They are not the final terms, and they are not legal text.</p><ul>' +
      '<li>A sample comes first, so you can check fit, fabric and decoration before bulk.</li>' +
      '<li>We confirm your order in writing, by email, after we check it.</li>' +
      '<li>Production starts after you approve the tech pack and the sample.</li>' +
      '<li>The minimum for a bulk order is ' + D.rules.moq + ' pieces per style.</li>' +
      '<li>Prices in this preview are placeholders. Shipping and duties are estimates. Final figures are confirmed in the written quote.</li>' +
      '<li>Everything here is test mode: no money is taken and no order is placed with a factory.</li></ul></div>' +
      '<label class="chk ckchk"><input type="checkbox" id="d-terms" ' + (S.terms ? "checked" : "") + '><span>I have read these placeholder terms and want to continue with a test order.</span></label><span class="err" id="e-terms" role="alert"></span>' +
      '<div class="ckbtns"><button type="button" class="btn btn--ghost" data-back>Back</button><button type="button" class="btn" data-next>Continue to payment</button></div></div>';
  }

  /* ---------- 4 Payment (test mode stand-in) ---------- */
  function viewPayment() {
    var b = blockers(), o = b.order, d = S.d;
    el.step.innerHTML = '<div class="panel"><h2>4. Payment</h2>' +
      '<div class="paystub" role="note"><span class="tag tag--warn">Test mode</span><p><b>Payment provider not connected yet. Test mode: no money is taken.</b></p><p class="mist">The button below makes a test order and saves it in this browser. There are no card or bank fields on this site.</p></div>' +
      '<h3 class="ckh">How payment will work</h3><ol class="flow"><li>You check out here, as in these steps.</li><li>You are sent to a secure payment page run by a payment provider. Card details are only ever entered there.</li><li>You come back to your order confirmation.</li></ol>' +
      '<p class="paytbc"><b>Payment terms: to be confirmed.</b> Whether you pay a deposit first and the balance later, or the full amount at once, is not decided yet.</p>' +
      '<dl class="ordl"><dt>Goods and set-up</dt><dd>' + f(o.goods) + '</dd></dl>' +
      (o.shipping == null ? '<p class="pbox__sub">' + esc(P.rates.otherRegionText) + '</p>' : '<dl class="ordl"><dt>Shipping estimate, ' + esc(o.region) + '</dt><dd>' + f(o.shipping) + '</dd></dl><dl class="ordl"><dt>Duties and taxes estimate</dt><dd>' + f(o.duties) + '</dd></dl><dl class="ordl ordl--big"><dt>With estimates</dt><dd>' + f(o.grandTotal) + '</dd></dl>') +
      '<p class="pbox__banner">' + esc(P.banner) + '</p><p class="err" id="e-pay" role="alert"></p>' +
      '<div class="ckbtns"><button type="button" class="btn btn--ghost" data-back>Back</button><button type="button" class="btn" id="pay" data-pay>Create test order</button></div></div>';
  }
  function orderNo() {
    var have = orders().map(function (o) { return o.no; }), no;
    do { no = "THR-TEST-" + (Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)).toUpperCase().slice(-6); } while (have.indexOf(no) > -1);
    return no;
  }
  function createOrder() {
    var b = blockers();
    if (!b.lines.length) { go(1); return; }
    if (b.list.length) { go(1); return; }            /* an approval may have become invalid: back to the review */
    var bad = validateDetails(); if (bad.length) { go(2); showErrors(bad); return; }
    if (!S.terms) { go(3); return; }
    var o = b.order, now = new Date().toISOString(), d = S.d;
    var order = {
      no: orderNo(), t: now, test: true, placeholder: P.placeholder, region: o.region,
      contact: { name: d.name, email: d.email, phone: d.phone, vat: d.vat || "" },
      billing: { l1: d.b1, l2: d.b2 || "", city: d.bCity, state: d.bState || "", zip: d.bZip, country: d.bCountry },
      delivery: d.sameAddr ? { same: true, l1: d.b1, l2: d.b2 || "", city: d.bCity, state: d.bState || "", zip: d.bZip, country: d.bCountry } : { same: false, l1: d.s1, l2: d.s2 || "", city: d.sCity, state: d.sState || "", zip: d.sZip, country: d.sCountry },
      notes: d.notes || "",
      terms: { accepted: true, t: now, text: "Placeholder terms, to be written and confirmed before launch" },
      lines: o.items.map(function (it) {
        var l = it.line; return { id: l.id, sku: l.sku, name: l.name, mode: l.mode, qty: it.res.qty, colours: l.colours.map(U.colourText), deco: decoText(l), approval: l.approval, price: { perPiece: it.res.perPiece, total: it.res.total, setup: it.res.setup, tier: it.res.tierLabel, lines: it.res.lines } };
      }),
      totals: { goods: o.goods, shipping: o.shipping, duties: o.duties, grand: o.grandTotal, region: o.region },
      payment: null
    };
    var btn = document.getElementById("pay"); if (btn) { btn.disabled = true; btn.textContent = "Creating test order..."; }
    D.payment.start(order).then(function (res) {
      order.payment = res;
      var a = orders(); a.unshift(order);
      if (!saveOrders(a)) { var e = document.getElementById("e-pay"); if (e) e.textContent = "Your browser has no room to save this test order."; if (btn) { btn.disabled = false; btn.textContent = "Create test order"; } return; }
      /* the lines stay in storage (the tech pack link needs them) but leave the cart */
      var ids = order.lines.map(function (x) { return x.id; }), all = Q.all();
      all.forEach(function (l) { if (ids.indexOf(l.id) > -1) l.ordered = order.no; });
      Q.save(all);
      try { localStorage.removeItem(CKEY); } catch (e2) { }
      S = { step: 1, d: { region: P.destination(), sameAddr: true }, terms: false };
      location.href = "checkout.html?order=" + encodeURIComponent(order.no);
    });
  }

  /* ---------- confirmation ---------- */
  var confirmNo = U.param("order") || "";
  function viewConfirm() {
    var o = orders().filter(function (x) { return x.no === confirmNo; })[0];
    el.steps.hidden = true;
    if (!o) { el.h1.textContent = "Order not found."; el.lede.textContent = "This test order is not saved in this browser."; el.step.innerHTML = '<div class="empty"><a class="btn" href="orders.html">See test orders</a></div>'; return; }
    el.h1.textContent = "Test order placed."; el.lede.textContent = "Thank you. This is a test order: no money was taken and nothing was sent to a factory.";
    srTitle("Order " + o.no);
    var t = o.totals, ad = function (a) { return [a.l1, a.l2, a.city, a.state, a.zip, a.country].filter(Boolean).map(esc).join(", "); };
    var h = '<div class="panel ord-sum" id="print-area"><p class="mono mist">Order number</p><div class="ref" data-order-no>' + esc(o.no) + '</div>' +
      '<p><span class="tag tag--warn">Test order</span> <span class="mist">' + new Date(o.t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) + '</span></p>' +
      '<div class="cols"><div><h3 class="ckh">Contact</h3><p>' + esc(o.contact.name) + '<br>' + esc(o.contact.email) + '<br>' + esc(o.contact.phone) + (o.contact.vat ? '<br>VAT or tax ID: ' + esc(o.contact.vat) : "") + '</p></div>' +
      '<div><h3 class="ckh">Billing</h3><p>' + ad(o.billing) + '</p></div><div><h3 class="ckh">Delivery' + (o.delivery.same ? " (same as billing)" : "") + '</h3><p>' + ad(o.delivery) + '<br><span class="mist">Region: ' + esc(o.region) + '</span></p></div></div>' +
      (o.notes ? '<p><b>Delivery notes:</b> ' + esc(o.notes) + '</p>' : "") +
      '<h3 class="ckh">Items</h3><ul class="ckl">' + o.lines.map(function (l) {
        return '<li class="ckl__i"><div class="ckl__h"><h3>' + esc(l.name) + '</h3><span class="mono mist">' + esc(l.sku) + '</span></div><p>' + (l.mode === "sample" ? "Sample" : "Bulk") + ', ' + l.qty + ' pcs. ' + esc(l.colours.join("; ")) + '.</p><p>' + esc(l.deco) + '.</p>' +
          '<p>' + f(l.price.perPiece) + ' per piece, ' + f(l.price.total) + ' for the line (' + esc(l.price.tier) + '). ' + (l.approval ? 'Tech pack reviewed on ' + esc(G.when(l.approval.t)) + '.' : "") + '</p>' +
          '<p class="noprint"><a class="btn btn--sm btn--ghost" href="techpack.html?sku=' + encodeURIComponent(l.sku) + '&line=' + encodeURIComponent(l.id) + '" target="_blank" rel="noopener">Open tech pack</a></p></li>';
      }).join("") + '</ul>' +
      '<dl class="ordl"><dt>Goods and set-up</dt><dd>' + f(t.goods) + '</dd></dl>' +
      (t.shipping == null ? '<p class="pbox__sub">' + esc(P.rates.otherRegionText) + '</p>' : '<dl class="ordl"><dt>Shipping estimate, ' + esc(t.region) + '</dt><dd>' + f(t.shipping) + '</dd></dl><dl class="ordl"><dt>Duties and taxes estimate</dt><dd>' + f(t.duties) + '</dd></dl><dl class="ordl ordl--big"><dt>With estimates</dt><dd>' + f(t.grand) + '</dd></dl><p class="pbox__sub">' + esc(P.estimateText) + '.</p>') +
      '<p class="paytbc"><b>Payment terms: to be confirmed.</b> No payment was taken.</p><p class="pbox__banner">' + esc(P.banner) + ' Test mode.</p>' +
      '<h3 class="ckh">What happens next</h3><ol class="flow"><li>We confirm your order by email.</li><li>We check the tech pack with you.</li><li>You approve a sample.</li><li>Production starts after you approve the tech pack and the sample.</li><li>We check the goods (quality control).</li><li>We ship the order.</li></ol>' +
      '<p class="mist" style="font-size:13.5px">Timing is confirmed with you in writing. Nothing here promises a date.</p>' +
      '<div class="ckbtns noprint"><button type="button" class="btn" data-print>Download or print order summary</button><a class="btn btn--ghost" href="orders.html">All test orders</a><a class="btn btn--ghost" href="index.html">Back to home</a></div></div>';
    el.step.innerHTML = h; el.ck.classList.add("ck--done");
  }

  /* ---------- flow ---------- */
  function go(n) { S.step = Math.max(1, Math.min(4, n)); persist(); draw(true); }
  function draw(focus) {
    if (confirmNo) { viewConfirm(); drawSide(); return; }
    drawSteps(); drawSide();
    [null, viewReview, viewDetails, viewTerms, viewPayment][S.step]();
    srTitle("Checkout: " + STEPS[S.step - 1]);
    if (focus) focusStep();
  }

  el.step.addEventListener("input", function (e) {
    var t = e.target, k = t.getAttribute && t.getAttribute("data-d"); if (!k) return;
    S.d[k] = t.value; persist(); var er = document.getElementById("e-" + k); if (er && er.textContent) { er.textContent = ""; t.removeAttribute("aria-invalid"); }
  });
  el.step.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "d-same") { S.d.sameAddr = t.checked; document.getElementById("delivery").hidden = t.checked; persist(); }
    else if (t.id === "d-terms") { S.terms = t.checked; persist(); if (t.checked) document.getElementById("e-terms").textContent = ""; }
    else if (t.id === "d-region") { S.d.region = t.value; persist(); }
  });
  window.addEventListener("thr:dest", function () { S.d.region = P.destination(); persist(); drawSide(); var r = document.getElementById("d-region"); if (r) r.value = S.d.region; });
  el.step.addEventListener("submit", function (e) {
    if (e.target.id !== "dform") return; e.preventDefault();
    var bad = validateDetails(); showErrors(bad); if (!bad.length) go(3);
  });
  el.step.addEventListener("click", function (e) {
    var t = e.target.closest("button, a"); if (!t) return;
    if (t.hasAttribute("data-back")) { go(S.step - 1); return; }
    if (t.hasAttribute("data-print")) { window.print(); return; }
    if (t.hasAttribute("data-pay")) { createOrder(); return; }
    var rv = t.getAttribute("data-review");
    if (rv) {
      var l = Q.all().filter(function (x) { return x.id === rv; })[0]; if (!l) return;
      G.review({ line: l, cta: "Approve this tech pack", techUrl: "techpack.html?sku=" + encodeURIComponent(l.sku) + "&line=" + encodeURIComponent(l.id), onApprove: function () { G.approveLine(rv); draw(false); } });
      return;
    }
    if (t.hasAttribute("data-next")) {
      if (S.step === 1) { var b = blockers(); if (!b.lines.length || b.list.length) { return; } go(2); }
      else if (S.step === 3) { if (!S.terms) { document.getElementById("e-terms").textContent = "Tick the box to continue."; document.getElementById("d-terms").focus(); return; } go(4); }
    }
  });
  draw(false);
})();
