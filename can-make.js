/* What Threadora can make beyond the ready styles in data.js.
   These are made to order through partner factories and sampled before bulk. They are NOT in the catalogue:
   no stock, no ready tech pack, no price. The home page shows them in "What we can make".
   Fields: id, name, note (one plain line, no claim of stock or proof), kind (a Flats drawing kind, or null).
   When a drawing exists for `kind` the home page shows it, otherwise the tile is typographic.
   An item is hidden on the home page once a category with the same id is added to data.js (it is then a ready style). */
/* OWNER CLAIM, NOT YET PROVEN. "First and only" was asked for by the owner and has no evidence behind it yet.
   It is used in ONE place only (the home page hero line). To drop the superlative, replace `claim` with the `fallback` text.
   Do not repeat it elsewhere on the site: say "our design service" or "Threadora". */
window.THR_POSITION = {
  claim: "Pakistan's first and only hub that designs new garment styles for brands at every level",
  fallback: "A Pakistan-based hub that designs new garment styles for brands at every level"
};

window.THR_CAN = [
  { id: "caps",           name: "Caps",                         note: "Cap styles built to your spec, with embroidery or your own label.", kind: null },
  { id: "beanies",        name: "Beanies",                      note: "Knit beanies in your colours, with a woven label or embroidery.", kind: null },
  { id: "polos",          name: "Polo shirts",                  note: "Collared polos for brands, teams and uniforms.", kind: null },
  { id: "shirts",         name: "Shirts",                       note: "Including oversized fashion shirts, made to your pattern.", kind: null },
  { id: "jackets",        name: "Jackets",                      note: "Developed from your brief, then sampled before bulk.", kind: null },
  { id: "coats",          name: "Coats",                        note: "Heavier outerwear, developed from your brief and sampled first.", kind: null },
  { id: "knits",          name: "Sweaters and knits",           note: "Sweaters, cardigans and other knitwear to your spec.", kind: null },
  { id: "shorts-bottoms", name: "Shorts and more bottoms",      note: "Made to your pattern or tech pack.", kind: null },
  { id: "more-tops",      name: "More tops",                    note: "Other top styles from a sketch, a photo or a sample.", kind: null },
  { id: "more-hoodies",   name: "More hoodies and sweatshirts", note: "Oversized, cropped and other cuts, built from your pattern.", kind: null },
  { id: "bags",           name: "Bags",                         note: "Totes, backpacks and duffels, made to your design.", kind: null }
];
