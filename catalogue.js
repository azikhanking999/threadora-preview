/* The four photo-catalogue groups, built from the data files (jackets-data.js, hoodies-data.js,
   pants-data.js, sets-data.js). Used by the home hero (random styles + "See all" button)
   and by collection.html (one page per group). Names are plain descriptions: no SKU, fabric or
   number is claimed. Look and fabric are agreed on the sample, and the tech pack comes next.
   `related` points at the existing ready-style categories in data.js that sit closest to the group. */
(function () {
  function def(id, name, items, dye, blurb, related) {
    items = items || [];
    items.forEach(function (it) { it.gid = id; });
    return { id: id, name: name, group: items.length ? items[0].group : name.toLowerCase(), items: items, dye: dye, blurb: blurb, related: related || [] };
  }
  window.THR_GROUPS = [
    def("jackets", "Jackets and coats", window.THR_JACKETS, "#1B2A2B",
      "Cropped jackets, bombers, wraps, trenches, a plush vest and more. Every style is shown from the front and the back.",
      [["jackets", "Jackets"], ["coats", "Coats"]]),
    def("hoodies", "Hoodies and zip-ups", window.THR_HOODIES, "#221E33",
      "Pullover hoodies, zip hoodies and half-zips, with contrast linings, sherpa and colour blocking. Every style is shown from the front and the back.",
      [["hoodies", "Hoodies"], ["sweatshirts", "Sweatshirts"]]),
    def("pants", "Pants and jeans", window.THR_PANTS, "#2A2619",
      "Barrel, wide-leg and wrap jeans, joggers and sweatpants, and tailored wide trousers. Every style is shown from the front and the back.",
      [["trousers", "Trousers"], ["sweatpants", "Sweatpants"]]),
    def("sets", "Jumpsuits and sets", window.THR_SETS, "#25211A",
      "A hooded jumpsuit and a matching knit set. Every style is shown from the front and the back.",
      [["knitwear", "Sweaters and knits"]])
  ];
  window.THR_GROUP = function (id) { return window.THR_GROUPS.filter(function (g) { return g.id === id; })[0] || null; };
})();
