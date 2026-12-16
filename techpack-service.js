/* Tech pack service order page (TEST MODE). One form, one price, one confirmation.
   The price and time come from THR.techpackService. Payment is the same stand-in the checkout uses (THR.payment.start):
   no money moves and no card or bank fields exist. Orders are saved in this browser only (key thr.tporders). */
(function () {
  "use strict";
  var D = window.THR, U = window.ThrUI, S = D.techpackService, R = D.rules;
  var KEY = "thr.tporders", DRAFT = "thr.tpdraft";
  var $ = function (id) { return document.getElementById(id); };
  var esc = U.esc;
  var form = $("tps-form"), files = [];

  function money(n) { return (S.currency === "USD" ? "$" : S.currency + " ") + n; }
  document.querySelectorAll("[data-tp=price]").forEach(function (e) { e.textContent = money(S.price); });
  document.querySelectorAll("[data-tp=hours]").forEach(function (e) { e.textContent = S.hours; });
  $("tps-pay").textContent = "Pay " + money(S.price) + " and send";
  if ($("ar-tp") && U.arrow) $("ar-tp").innerHTML = U.arrow;
  $("files-rules").textContent = R.uploadExt.join(", ").toUpperCase() + ". Up to " + R.uploadMaxMB + " MB each, " + R.uploadMaxFiles + " files.";

  /* the category list: every product line, plus "something else" */
  $("f-cat").innerHTML = '<option value="">Choose one</option>' + D.categories.concat(D.extraCategories || []).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + "</option>"; }).join("") + '<option value="other">Something else</option>';
  var q = U.param && U.param("cat"); if (q) $("f-cat").value = q;

  /* ---------- files (names only in the preview) ---------- */
  function ext(n) { var m = /\.([a-z0-9]+)$/i.exec(n); return m ? m[1].toLowerCase() : ""; }
  function addFiles(list) {
    var err = [];
    [].forEach.call(list || [], function (f) {
      if (files.length >= R.uploadMaxFiles) { err.push("You can add up to " + R.uploadMaxFiles + " files."); return; }
      if (R.uploadExt.indexOf(ext(f.name)) < 0) { err.push(f.name + " is not a supported file type."); return; }
      if (f.size > R.uploadMaxMB * 1048576) { err.push(f.name + " is larger than " + R.uploadMaxMB + " MB."); return; }
      if (files.some(function (x) { return x.name === f.name && x.size === f.size; })) return;
      files.push({ name: f.name, size: f.size });
    });
    $("e-files").textContent = err.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" ");
    drawFiles();
  }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function drawFiles() {
    $("tps-files").innerHTML = files.map(function (f, i) {
      return '<li><span>' + esc(f.name) + "<small>" + kb(f.size) + '</small></span><button type="button" class="linkbtn" data-rm="' + i + '" aria-label="Remove ' + esc(f.name) + '">Remove</button></li>';
    }).join("");
  }
  var dz = $("tps-dz");
  ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("over"); }); });
  dz.addEventListener("drop", function (e) { addFiles(e.dataTransfer.files); });
  $("in-files").addEventListener("change", function (e) { addFiles(e.target.files); e.target.value = ""; });
  $("tps-files").addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (!b) return; files.splice(+b.getAttribute("data-rm"), 1); drawFiles(); $("e-files").textContent = ""; });

  /* ---------- the draft (text fields only, kept in this browser) ---------- */
  var FIELDS = ["cat", "idea", "links", "fabric", "colours", "sizes", "deco", "name", "email", "phone", "country", "brand"];
  function val(k) { return (form.elements[k].value || "").replace(/[ \t]+/g, " ").trim(); }
  function saveDraft() { try { var d = {}; FIELDS.forEach(function (k) { d[k] = form.elements[k].value; }); localStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { } }
  try { var dr = JSON.parse(localStorage.getItem(DRAFT) || "null"); if (dr) FIELDS.forEach(function (k) { if (dr[k] && !(k === "cat" && q)) form.elements[k].value = dr[k]; }); } catch (e) { }
  form.addEventListener("input", function (e) { saveDraft(); var id = e.target.id; if (id && $("e-" + id.slice(2))) { $("e-" + id.slice(2)).textContent = ""; e.target.removeAttribute("aria-invalid"); } $("e-form").textContent = ""; });

  /* ---------- check, then pay (stand-in), then confirm ---------- */
  function check() {
    var bad = [];
    function need(k, msg) { if (!val(k)) { $("e-" + k).textContent = msg; form.elements[k].setAttribute("aria-invalid", "true"); bad.push(form.elements[k]); } }
    need("cat", "Choose what you are making.");
    need("idea", "Describe your idea so the designer knows where to start.");
    need("name", "Enter your name.");
    need("country", "Enter your country.");
    if (!val("email")) { $("e-email").textContent = "Enter your email."; form.elements.email.setAttribute("aria-invalid", "true"); bad.push(form.elements.email); }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) { $("e-email").textContent = "Enter an email like name@example.com."; form.elements.email.setAttribute("aria-invalid", "true"); bad.push(form.elements.email); }
    return bad;
  }
  function orders() { try { return JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; } }
  function catName(id) { var c = D.cat(id) || (D.extraCat && D.extraCat(id)); return c ? c.name : id === "other" ? "Something else" : id; }

  var busy = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (busy) return;
    var bad = check();
    if (bad.length) { $("e-form").textContent = "Check the " + (bad.length === 1 ? "field" : bad.length + " fields") + " marked above."; bad[0].focus(); return; }
    busy = true; var btn = $("tps-pay"); btn.disabled = true; btn.textContent = "Creating test order...";
    var no = "TP-" + Date.now().toString(36).toUpperCase().slice(-6);
    var order = { no: no, t: Date.now(), price: S.price, currency: S.currency, cat: val("cat"), catName: catName(val("cat")), idea: val("idea"), links: val("links"), files: files.slice(), details: { fabric: val("fabric"), colours: val("colours"), sizes: val("sizes"), deco: val("deco") }, contact: { name: val("name"), email: val("email"), phone: val("phone"), country: val("country"), brand: val("brand") }, payment: null };
    D.payment.start(order).then(function (res) {
      order.payment = res;
      var a = orders(); a.push(order);
      try { localStorage.setItem(KEY, JSON.stringify(a)); localStorage.removeItem(DRAFT); } catch (er) { busy = false; btn.disabled = false; btn.innerHTML = "Pay " + money(S.price) + " and send"; $("e-form").textContent = "Your browser has no room to save this test order."; return; }
      showDone(order);
    });
  });

  function showDone(o) {
    var done = $("tps-done");
    $("tps").hidden = true; document.querySelector(".tps-flow").hidden = true;
    done.hidden = false;
    done.innerHTML = '<span class="tag tag--warn">Test order</span><h2 id="done-h">Your tech pack order is in.</h2>' +
      '<p class="tps-ref">Order <b>' + esc(o.no) + '</b>. ' + esc(money(o.price)) + ' for ' + esc(S.per) + ". No money was taken.</p>" +
      '<h3>What happens next</h3><ol class="tps-next">' +
      '<li><b>A graphic designer contacts you.</b> They write to <b>' + esc(o.contact.email) + '</b> and reply in working hours. They may ask about fabric, fit or details.</li>' +
      '<li><b>They prepare your tech pack.</b> It is ready in ' + esc(S.hours) + '.</li>' +
      '<li><b>You use it.</b> Send it as your own tech pack for a sample or a bulk order. Bulk starts at ' + D.rules.moq + ' pcs per style.</li></ol>' +
      '<p class="tps-note">Working hours and time zone are added before launch.</p>' +
      '<dl class="tps-sum"><div><dt>Making</dt><dd>' + esc(o.catName) + '</dd></div><div><dt>Idea</dt><dd>' + esc(o.idea).replace(/\n/g, "<br>") + '</dd></div>' +
      (o.files.length ? '<div><dt>Files</dt><dd>' + o.files.map(function (f) { return esc(f.name); }).join(", ") + '</dd></div>' : "") +
      '</dl><div class="tps-btns"><a class="btn" href="design.html#own">Order with your tech pack</a><a class="btn btn--paper" href="techpack-service.html">Order another tech pack</a><a class="btn btn--ghost" href="orders.html">See test orders</a></div>';
    window.scrollTo({ top: 0 }); done.focus({ preventScroll: true });
    document.title = "Tech pack ordered | Threadora";
  }
})();
