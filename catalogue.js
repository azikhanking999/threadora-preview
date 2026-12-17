/* The photo catalogue sorted into product categories.
   The four data files (jackets-data.js, hoodies-data.js, pants-data.js, sets-data.js) hold the 40 styles
   as they were found. Here each style is filed under the category that matches what the garment is:
   a denim trucker is a jacket, a knit zip jacket is knitwear, barrel jeans are jeans, and so on.
   Categories that already exist in data.js (jackets, coats, hoodies, knitwear, trousers, sweatpants) get
   the previews on their own page. Jeans, vests and jumpsuits and sets are new (D.extraCategories).
   Used by the home hero (random styles + "See all" button), the home category cards and category.html.
   Names are plain descriptions: no SKU, fabric or number is claimed. Look and fabric are agreed on the
   sample, and the tech pack comes next. */
(function () {
  var D = window.THR || {};
  var ALL = [].concat(window.THR_JACKETS || [], window.THR_HOODIES || [], window.THR_PANTS || [], window.THR_SETS || []);

  /* style id -> category id */
  var CAT = {
    jk01: "jackets", jk02: "jackets", jk03: "jackets", jk04: "jackets", jk05: "knitwear", jk06: "jackets",
    jk07: "jackets", jk08: "jackets", jk09: "jackets", jk10: "knitwear", jk11: "jackets", jk12: "jackets",
    jk13: "vests", jk14: "knitwear", jk15: "coats", jk16: "jackets", jk17: "jackets", jk18: "jackets",
    hd01: "hoodies", hd02: "hoodies", hd03: "hoodies", hd04: "hoodies", hd05: "hoodies", hd06: "hoodies", hd07: "hoodies", hd08: "hoodies",
    pt01: "jeans", pt02: "jeans", pt03: "jeans", pt04: "sweatpants", pt05: "sweatpants", pt06: "trousers",
    pt07: "trousers", pt08: "trousers", pt09: "jeans", pt10: "jeans", pt11: "jeans", pt12: "jeans",
    st01: "sets", st02: "sets"
  };
  /* order the categories appear in: the data.js order first, then the new ones */
  var ORDER = ["hoodies", "trousers", "sweatpants", "jackets", "coats", "knitwear", "jeans", "vests", "sets"];

  function meta(id) { return (D.cat && D.cat(id)) || (D.extraCat && D.extraCat(id)) || null; }

  window.THR_GROUPS = ORDER.map(function (id) {
    var m = meta(id) || { name: id, dye: "#1B2233", blurb: "" };
    /* a preview that has its own listing (it.sku is a ready style in data.js) shows as that listing, not as a preview */
    var items = ALL.filter(function (it) { return CAT[it.id] === id && !(it.sku && D.style && D.style(it.sku)); });
    items.forEach(function (it) { it.gid = id; it.group = m.name.toLowerCase(); });
    return { id: id, name: m.name, group: m.name.toLowerCase(), items: items, dye: m.dye, blurb: m.blurb, extra: !(D.cat && D.cat(id)) };
  }).filter(function (g) { return g.items.length; });

  window.THR_GROUP = function (id) { return window.THR_GROUPS.filter(function (g) { return g.id === id; })[0] || null; };

  /* the picture on each "What we make" card: [front, back], from the found styles where one fits,
     otherwise from our own plain renders in img/cats/. */
  function found(folder, id) { return ["img/" + folder + "/" + id + "-front-m.jpg", "img/" + folder + "/" + id + "-back-m.jpg"]; }
  function own(id) { return ["img/cats/" + id + "-front-m.jpg", "img/cats/" + id + "-back-m.jpg"]; }
  window.THR_CARDPHOTO = {
    tees: own("tees"), hoodies: found("hoodies", "hd08"), sweatshirts: own("sweatshirts"), activewear: own("activewear"),
    trousers: found("pants", "pt07"), sweatpants: found("pants", "pt05"), polos: own("polos"), shirts: own("shirts"),
    jackets: found("jackets", "jk08"), coats: found("jackets", "jk15"), knitwear: own("knitwear"), caps: own("caps"),
    beanies: own("beanies"), bags: own("bags"), shorts: own("shorts"),
    jeans: found("pants", "pt01"), vests: found("jackets", "jk13"), sets: found("sets", "st01")
  };

  /* One style preview card (front and back of the same style), used on category.html.
     The styles are previews: look and fabric are confirmed on the sample. */
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  window.THR_PREVIEW_CARD = function (it, dye) {
    return '<article class="card cph" id="' + it.id + '" style="--dye:' + dye + '"><div class="card__art cph__art">' +
      '<img class="cph__img cph__img--f" src="' + it.frontM + '" alt="' + esc(it.name + ", " + it.colour + ", front view") + '" width="720" height="900" loading="lazy" decoding="async">' +
      '<img class="cph__img cph__img--b" src="' + it.backM + '" alt="' + esc(it.name + ", " + it.colour + ", back view") + '" width="720" height="900" loading="lazy" decoding="async">' +
      '<div class="cph__seg" role="group" aria-label="View of ' + esc(it.name) + '"><button type="button" aria-pressed="true" data-v="f">Front</button><button type="button" aria-pressed="false" data-v="b">Back</button></div></div>' +
      '<div class="card__body"><span class="tag tag--dye">Style preview</span><h3>' + esc(it.name) + '</h3><p>' + esc(it.colour) + '</p>' +
      '<div class="card__meta"><span>' + esc(it.line) + '</span></div></div></article>';
  };
  /* front/back switch: the two buttons, or a click on the picture */
  window.THR_BIND_PREVIEWS = function (root) {
    function setView(card, back) {
      card.classList.toggle("is-back", back);
      [].forEach.call(card.querySelectorAll(".cph__seg button"), function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-v") === "b") === back)); });
    }
    root.addEventListener("click", function (e) {
      var card = e.target.closest(".cph"); if (!card) return;
      var b = e.target.closest(".cph__seg button");
      if (b) { setView(card, b.getAttribute("data-v") === "b"); return; }
      if (e.target.closest(".cph__art")) setView(card, !card.classList.contains("is-back"));
    });
  };
})();
