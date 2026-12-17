/* Threadora store prototype: all the content and options in one place.
   Only MOQ 100 pcs is a confirmed number. Fabric and GSM lists, sample quantities and
   upload limits are PLACEHOLDERS until the partner factories confirm what they run
   (see README "What is a placeholder"). Every price is a PLACEHOLDER rate (see pricing.js and rates.html). */
window.THR = (function () {
  var TOPS = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

  /* Colour range. `pms` is the Pantone code SanMar lists for its nearest garment colour (read from sanmar.com product data
     for the PC54 tee, Dec 2026; coated "C" references). `sanmar` is that SanMar colour name. The swatch `hex` is only a screen
     preview and is NOT a Pantone value. Final shade is matched to a lab dip approved by the buyer (placeholder process,
     confirmed with the partner factories). White has no PMS listed by SanMar. */
  var colours = [
    { id: "black",    name: "Black",        hex: "#17191B", pms: "Black C",        sanmar: "Jet Black",           group: "Neutrals" },
    { id: "white",    name: "White",        hex: "#F6F5F1", pms: "",               sanmar: "White",               group: "Neutrals" },
    { id: "cream",    name: "Cream",        hex: "#EDE6DC", pms: "",               sanmar: "",                    group: "Neutrals" },
    { id: "charcoal", name: "Charcoal",     hex: "#4A4D52", pms: "Cool Gray 11 C", sanmar: "Charcoal",            group: "Neutrals" },
    { id: "grey",     name: "Heather grey", hex: "#B8BABB", pms: "Cool Gray 7 C",  sanmar: "Athletic Heather",    group: "Neutrals" },
    { id: "silver",   name: "Silver",       hex: "#CDD0D4", pms: "435 C",          sanmar: "Silver",              group: "Neutrals" },
    { id: "navy",     name: "Navy",         hex: "#222E4D", pms: "533 C",          sanmar: "True Navy",           group: "Blues" },
    { id: "royal",    name: "Royal blue",   hex: "#1F4FA8", pms: "7687 C",         sanmar: "True Royal",          group: "Blues" },
    { id: "sky",      name: "Sky",          hex: "#8DB1D6", pms: "7682 C",         sanmar: "Carolina Blue",       group: "Blues" },
    { id: "lightblue",name: "Light blue",   hex: "#A9C6EA", pms: "278 C",          sanmar: "Light Blue",          group: "Blues" },
    { id: "steel",    name: "Steel blue",   hex: "#5F7B94", pms: "2376 C",         sanmar: "Steel Blue",          group: "Blues" },
    { id: "teal",     name: "Teal",         hex: "#0F7A82", pms: "2224 C",         sanmar: "Teal",                group: "Blues" },
    { id: "forest",   name: "Forest",       hex: "#244E3C", pms: "560 C",          sanmar: "Dark Green",          group: "Greens" },
    { id: "kelly",    name: "Kelly green",  hex: "#00875A", pms: "340 C",          sanmar: "Kelly",               group: "Greens" },
    { id: "olive",    name: "Olive",        hex: "#5E6342", pms: "5743 C",         sanmar: "Olive",               group: "Greens" },
    { id: "olivedrab",name: "Olive drab",   hex: "#6B6B4A", pms: "7771 C",         sanmar: "Olive Drab Green",    group: "Greens" },
    { id: "lime",     name: "Lime",         hex: "#A4D65E", pms: "367 C",          sanmar: "Lime",                group: "Greens" },
    { id: "red",      name: "Red",          hex: "#C8102E", pms: "200 C",          sanmar: "Red",                 group: "Reds and pinks" },
    { id: "cardinal", name: "Cardinal",     hex: "#8E1B2C", pms: "7638 C",         sanmar: "Cardinal",            group: "Reds and pinks" },
    { id: "burgundy", name: "Burgundy",     hex: "#6E2230", pms: "209 C",          sanmar: "Athletic Maroon",     group: "Reds and pinks" },
    { id: "coral",    name: "Coral",        hex: "#F2605E", pms: "178 C",          sanmar: "Coral",               group: "Reds and pinks" },
    { id: "pink",     name: "Pink",         hex: "#F6A9C2", pms: "189 C",          sanmar: "Candy Pink",          group: "Reds and pinks" },
    { id: "orange",   name: "Orange",       hex: "#F2551C", pms: "172 C",          sanmar: "Orange",              group: "Warm" },
    { id: "gold",     name: "Gold",         hex: "#F5A21A", pms: "137 C",          sanmar: "Gold",                group: "Warm" },
    { id: "yellow",   name: "Yellow",       hex: "#F2DC6B", pms: "127 C",          sanmar: "Yellow",              group: "Warm" },
    { id: "sand",     name: "Sand",         hex: "#D6C7A4", pms: "2312 C",         sanmar: "Sand",                group: "Warm" },
    { id: "coyote",   name: "Coyote brown", hex: "#8A6F4E", pms: "2326 C",         sanmar: "Coyote Brown",        group: "Warm" },
    { id: "chocolate",name: "Chocolate",    hex: "#4A2F2A", pms: "412 C",          sanmar: "Dark Chocolate Brown",group: "Warm" },
    { id: "purple",   name: "Purple",       hex: "#4B2C83", pms: "7672 C",         sanmar: "Purple",              group: "Purples" },
    { id: "teampurple",name: "Team purple", hex: "#4B306A", pms: "669 C",          sanmar: "Team Purple",         group: "Purples" },
    { id: "lavender", name: "Lavender",     hex: "#B8A8DE", pms: "2071 C",         sanmar: "Lavender",            group: "Purples" }
  ];
  /* A buyer's own Pantone colour is carried inside its id so it survives reloads and quotes without a registry:
     "pms:<code>:<hex or empty>:<label or empty>", each part encodeURIComponent'ed. */
  function customColour(id) {
    var p = String(id).split(":");
    if (p[0] !== "pms" || !p[1]) return null;
    var code = decodeURIComponent(p[1]), hex = decodeURIComponent(p[2] || ""), label = decodeURIComponent(p[3] || "");
    return { id: id, name: label || code, hex: /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#9AA0AA", pms: code, custom: true, group: "Your own Pantone", noHex: !/^#[0-9a-f]{6}$/i.test(hex) };
  }
  function makeCustomColour(code, hex, label) {
    return "pms:" + encodeURIComponent(String(code).trim()) + ":" + encodeURIComponent(hex || "") + ":" + encodeURIComponent(label || "");
  }

  /* fibre: cotton | blend | poly  (used by the combination rules) */
  var fabrics = {
    "cj":      { id: "cj",      name: "Single jersey, combed cotton", comp: "100% combed cotton", fibre: "cotton", gsm: [160, 180, 200] },
    "cj-hvy":  { id: "cj-hvy",  name: "Heavyweight jersey",           comp: "100% cotton",        fibre: "cotton", gsm: [220, 240] },
    "cvc":     { id: "cvc",     name: "CVC jersey",                   comp: "60% cotton, 40% polyester", fibre: "blend", gsm: [160, 180] },
    "pc":      { id: "pc",      name: "Poly-cotton jersey",           comp: "50% cotton, 50% polyester", fibre: "blend", gsm: [150, 170] },
    "fleece":  { id: "fleece",  name: "Brushed fleece",               comp: "80% cotton, 20% polyester", fibre: "blend", gsm: [280, 320, 360, 400] },
    "fleece-h":{ id: "fleece-h",name: "Heavy brushed fleece",         comp: "100% cotton",        fibre: "cotton", gsm: [400, 450] },
    "terry":   { id: "terry",   name: "French terry",                 comp: "100% cotton",        fibre: "cotton", gsm: [280, 320] },
    "sherpa":  { id: "sherpa",  name: "Sherpa pile fleece",           comp: "100% polyester",     fibre: "poly",   gsm: [300, 340, 380] },
    "perf":    { id: "perf",    name: "Performance knit",             comp: "100% polyester",     fibre: "poly",   gsm: [140, 160, 180] },
    "pe-el":   { id: "pe-el",   name: "Polyester-elastane",           comp: "88% polyester, 12% elastane", fibre: "poly", gsm: [220, 260] },
    "ny-el":   { id: "ny-el",   name: "Nylon-elastane",               comp: "75% nylon, 25% elastane", fibre: "poly", gsm: [240, 280, 320] },
    "twill":   { id: "twill",   name: "Cotton twill",                 comp: "98% cotton, 2% elastane", fibre: "cotton", gsm: [240, 280, 320] },
    "pique":   { id: "pique",   name: "Cotton piqué",                 comp: "100% cotton",        fibre: "cotton", gsm: [200, 220] },
    "poplin":  { id: "poplin",  name: "Cotton poplin",                comp: "100% cotton",        fibre: "cotton", gsm: [110, 120, 130] },
    "oxford":  { id: "oxford",  name: "Cotton oxford",                comp: "100% cotton",        fibre: "cotton", gsm: [140, 150, 160] },
    "linen":   { id: "linen",   name: "Linen-cotton blend",           comp: "55% linen, 45% cotton", fibre: "blend", gsm: [140, 150, 160] },
    "nylon":   { id: "nylon",   name: "Nylon taffeta shell",          comp: "100% nylon",         fibre: "poly",   gsm: [70, 90] },
    "wool":    { id: "wool",    name: "Wool-blend melton",            comp: "70% wool, 30% polyester", fibre: "blend", gsm: [420, 480, 540] },
    "quilt":   { id: "quilt",   name: "Quilted nylon, polyester fill", comp: "Shell 100% nylon, fill 100% polyester", fibre: "poly", gsm: [180, 200, 240] },
    "knit-c":  { id: "knit-c",  name: "Cotton knit",                  comp: "100% cotton",        fibre: "cotton", gsm: [260, 300, 320] },
    "knit-w":  { id: "knit-w",  name: "Wool-acrylic knit",            comp: "50% wool, 50% acrylic", fibre: "blend", gsm: [300, 360] },
    "acrylic": { id: "acrylic", name: "Acrylic rib knit",             comp: "100% acrylic",       fibre: "poly",   gsm: [240, 300] },
    "canvas":  { id: "canvas",  name: "Cotton canvas",                comp: "100% cotton",        fibre: "cotton", gsm: [280, 340, 400] },
    "pack":    { id: "pack",    name: "Polyester packcloth",          comp: "100% polyester",     fibre: "poly",   gsm: [200, 260, 300] }
  };

  var placementsTop = [
    { id: "chest-left", name: "Left chest" },
    { id: "front",      name: "Full front" },
    { id: "back",       name: "Back" },
    { id: "sleeve-left",  name: "Left sleeve" },
    { id: "sleeve-right", name: "Right sleeve" },
    { id: "neck",       name: "Inside neck" }
  ];
  var placementsBottom = [
    { id: "thigh-left",  name: "Left thigh" },
    { id: "thigh-right", name: "Right thigh" },
    { id: "hip-back",    name: "Back hip" },
    { id: "waistband",   name: "Waistband" }
  ];

  /* headwear, beanies and bags have their own print places (the drawing engine draws them per kind) */
  var placementsCap = [
    { id: "cap-front", name: "Front panel" }, { id: "cap-left", name: "Left side" },
    { id: "cap-right", name: "Right side" }, { id: "cap-back", name: "Back" }
  ];
  var placementsBeanie = [{ id: "beanie-front", name: "Front cuff" }, { id: "beanie-back", name: "Back" }];
  var placementsBag = [{ id: "bag-front", name: "Front" }, { id: "bag-back", name: "Back" }, { id: "bag-side", name: "Side" }];
  var ONE = ["One size"];

  /* Each category owns one beige tint ("dye"). dyeText is the readable text colour on that tint (espresso on all of them). */
  var categories = [
    { id: "tees", name: "T-shirts", kind: "tee", dye: "#1B2233", dyeText: "#F3F4F6",
      blurb: "Crew and long-sleeve tees in jersey cotton and blends.",
      what: "The everyday piece. Crew-neck tees from light jersey to heavyweight, in regular, boxy and long-sleeve cuts.",
      uses: "Brand merch, staff and team wear, retail drops.",
      fabrics: ["cj", "cj-hvy", "cvc", "pc"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "hoodies", name: "Hoodies", kind: "hoodie", dye: "#221E33", dyeText: "#F3F4F6",
      blurb: "Pullover and zip hoodies in brushed fleece and terry.",
      what: "Lined hood, drawcord and pocket. Pullover or zip, in mid or heavyweight fleece.",
      uses: "Retail collections, merch, team and school wear.",
      fabrics: ["fleece", "fleece-h", "terry", "sherpa"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "sweatshirts", name: "Sweatshirts", kind: "sweat", dye: "#172A2F", dyeText: "#F3F4F6",
      blurb: "Crew-neck sweatshirts in fleece and French terry.",
      what: "Ribbed crew neck, cuffs and hem. Brushed fleece for warmth, French terry for a lighter feel.",
      uses: "Capsule collections, uniforms, club and campus wear.",
      fabrics: ["fleece", "fleece-h", "terry"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "activewear", name: "Activewear", kind: "active", dye: "#1F2A1C", dyeText: "#F3F4F6",
      blurb: "Training tops and leggings in performance knits.",
      what: "Training tops and leggings in stretch performance knits with flatlock seams.",
      uses: "Gym and studio brands, sports clubs, team kits.",
      fabrics: ["perf", "pe-el", "ny-el"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "trousers", name: "Trousers", kind: "trouser", dye: "#2A2619", dyeText: "#F3F4F6",
      blurb: "Straight and tapered trousers in cotton twill.",
      what: "Straight and relaxed trousers in cotton twill, with pockets and a zip fly.",
      uses: "Workwear, uniforms, ready-to-wear ranges.",
      fabrics: ["twill", "pe-el"], sizes: TOPS, placements: placementsBottom, top: false },
    { id: "sweatpants", name: "Sweatpants", kind: "jogger", dye: "#2C1E22", dyeText: "#F3F4F6",
      blurb: "Joggers and straight sweatpants in fleece and terry.",
      what: "Tapered joggers with ribbed cuffs and drawcord waist, in fleece or French terry.",
      uses: "Matching sets with hoodies, merch, loungewear.",
      fabrics: ["fleece", "terry", "fleece-h"], sizes: TOPS, placements: placementsBottom, top: false },
    { id: "polos", name: "Polo shirts", kind: "polo", dye: "#1A2431", dyeText: "#F3F4F6",
      blurb: "Piqué and performance polos with a collar and placket.",
      what: "Collared polos with a two or three button placket and ribbed cuffs. Cotton piqué for retail, performance knit for teams.",
      uses: "Corporate wear, hospitality, golf and club teams, retail.",
      fabrics: ["pique", "perf", "cvc"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "shirts", name: "Shirts", kind: "shirt", dye: "#241F2B", dyeText: "#F3F4F6",
      blurb: "Button shirts, camp collar and oversized fashion shirts.",
      what: "Woven shirts from classic button-downs to oversized fashion cuts and camp collar shirts, in poplin, oxford, linen blend and twill.",
      uses: "Fashion labels, uniforms, resort and workwear ranges.",
      fabrics: ["poplin", "oxford", "linen", "twill"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "jackets", name: "Jackets", kind: "jacket-zip", dye: "#1B2A2B", dyeText: "#F3F4F6",
      blurb: "Coach, track, bomber and work jackets.",
      what: "Light and mid-weight jackets with zip or snap fronts, in nylon shell, twill and fleece.",
      uses: "Street and sports labels, team wear, workwear, merch.",
      fabrics: ["nylon", "twill", "fleece", "perf"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "coats", name: "Coats", kind: "coat", dye: "#2B2220", dyeText: "#F3F4F6",
      blurb: "Wool-blend overcoats, trench coats and puffer parkas.",
      what: "Longer, warmer outerwear: tailored overcoats, trench coats in cotton twill and quilted puffer coats.",
      uses: "Fashion and outerwear labels, winter ranges.",
      fabrics: ["wool", "twill", "quilt"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "knitwear", name: "Sweaters and knits", kind: "sweater", dye: "#25211A", dyeText: "#F3F4F6",
      blurb: "Crew sweaters and cardigans in cotton and wool-blend knit.",
      what: "Knitted crew sweaters and cardigans with ribbed neck, cuffs and hem.",
      uses: "Fashion labels, uniforms, gifting and seasonal ranges.",
      fabrics: ["knit-c", "knit-w"], sizes: TOPS, placements: placementsTop, top: true },
    { id: "caps", name: "Caps", kind: "cap", dye: "#1E2330", dyeText: "#F3F4F6",
      blurb: "Six-panel, five-panel, dad and trucker caps.",
      what: "Structured and unstructured caps in cotton twill, with embroidery on the front, sides and back, and an adjustable strap.",
      uses: "Brand merch, team and event wear, retail drops.",
      fabrics: ["twill"], sizes: ONE, placements: placementsCap, top: false },
    { id: "beanies", name: "Beanies", kind: "beanie", dye: "#1D2527", dyeText: "#F3F4F6",
      blurb: "Cuffed, slouch and ribbed knit beanies.",
      what: "Knitted beanies with a folded cuff, with a woven label or embroidery on the cuff.",
      uses: "Winter merch, outdoor and street labels, team wear.",
      fabrics: ["acrylic", "knit-w"], sizes: ONE, placements: placementsBeanie, top: false },
    { id: "bags", name: "Bags", kind: "tote", dye: "#2A2325", dyeText: "#F3F4F6",
      blurb: "Totes, drawstring bags, backpacks and duffels.",
      what: "Bags in cotton canvas and polyester packcloth, with print or embroidery on the front, back or side.",
      uses: "Merch, events, retail, gifting and sports teams.",
      fabrics: ["canvas", "pack"], sizes: ONE, placements: placementsBag, top: false },
    { id: "shorts", name: "Shorts", kind: "shorts", dye: "#262B1F", dyeText: "#F3F4F6",
      blurb: "Chino, cargo, fleece and training shorts.",
      what: "Shorts in cotton twill, fleece and performance knit, with side pockets and an elastic or button waist.",
      uses: "Summer ranges, team kits, leisurewear, merch.",
      fabrics: ["twill", "fleece", "terry", "perf"], sizes: TOPS, placements: placementsBottom, top: false }
  ];

  /* Categories that so far hold style previews only (catalogue.js), with no ready styles, SKUs or prices yet.
     Kept apart from `categories` on purpose: pricing, rates, the studio and quotes read `categories`, and none
     of them has numbers for these lines. `glyph` borrows the closest silhouette for the products menu. */
  var extraCategories = [
    { id: "jeans", name: "Jeans", glyph: "trousers", dye: "#1A2433", dyeText: "#F3F4F6",
      blurb: "Barrel, wide-leg and wrap jeans in washed, light and raw denim." },
    { id: "vests", name: "Vests", glyph: "jackets", dye: "#2B2622", dyeText: "#F3F4F6",
      blurb: "Sleeveless layers, from plush panelled vests to other warm styles." },
    { id: "sets", name: "Jumpsuits and sets", glyph: "hoodies", dye: "#25211A", dyeText: "#F3F4F6",
      blurb: "Hooded jumpsuits and matching sets, made as one piece or as a pair." }
  ];

  /* Fixed-style items. Names are plain descriptions, not brand names. */
  var styles = [
    { sku: "THR-T01", cat: "tees", kind: "tee",      name: "Classic crew tee",        desc: "Crew neck, short sleeve, regular fit.", fabric: "cj", gsm: 180, colours: ["black", "white", "navy", "grey"] },
    { sku: "THR-T02", cat: "tees", kind: "tee-boxy", name: "Heavyweight boxy tee",    desc: "Crew neck, short sleeve, boxy fit, heavier cloth.", fabric: "cj-hvy", gsm: 240, colours: ["sand", "black", "forest", "white"] },
    { sku: "THR-T03", cat: "tees", kind: "tee-long", name: "Long-sleeve crew tee",    desc: "Crew neck, long sleeve, regular fit.", fabric: "cj", gsm: 180, colours: ["white", "black", "charcoal", "navy"] },
    { sku: "THR-T04", cat: "tees", kind: "tee", name: "Pocket tee", desc: "Crew neck, short sleeve, chest pocket, regular fit.", fabric: "cj", gsm: 180, colours: ["white", "black", "navy", "grey"] },
    { sku: "THR-T05", cat: "tees", kind: "tee", name: "Garment-dyed heavyweight tee", desc: "Crew neck, short sleeve, washed heavy cotton for a worn-in look.", fabric: "cj-hvy", gsm: 220, colours: ["sand", "forest", "charcoal", "olive"] },
    { sku: "THR-T06", cat: "tees", kind: "tee", name: "Soft blend tee", desc: "Crew neck, short sleeve, soft cotton-polyester feel.", fabric: "cvc", gsm: 160, colours: ["grey", "navy", "black", "sky"] },
    { sku: "THR-T07", cat: "tees", kind: "tee-long", name: "Heavyweight long-sleeve tee", desc: "Crew neck, long sleeve, heavier cloth.", fabric: "cj-hvy", gsm: 220, colours: ["black", "white", "sand", "charcoal"] },
    { sku: "THR-H01", cat: "hoodies", kind: "hoodie",     name: "Pullover hoodie",     desc: "Lined hood, drawcord, kangaroo pocket, ribbed cuffs and hem.", fabric: "fleece", gsm: 320, colours: ["black", "charcoal", "navy", "grey"] },
    { sku: "THR-H02", cat: "hoodies", kind: "hoodie-zip", name: "Zip hoodie",          desc: "Full zip, lined hood, side pockets, ribbed cuffs and hem.", fabric: "fleece", gsm: 320, colours: ["black", "forest", "burgundy", "grey"] },
    { sku: "THR-H03", cat: "hoodies", kind: "hoodie",     name: "Heavyweight hoodie",  desc: "Pullover hoodie in a heavy cotton fleece.", fabric: "fleece-h", gsm: 450, colours: ["black", "sand", "olive", "charcoal"] },
    { sku: "THR-H04", cat: "hoodies", kind: "hoodie", name: "Lightweight terry hoodie", desc: "Pullover hoodie in French terry, lighter than fleece.", fabric: "terry", gsm: 280, colours: ["sand", "sky", "grey", "forest"] },
    { sku: "THR-H05", cat: "hoodies", kind: "hoodie-zip", name: "Heavyweight zip hoodie", desc: "Full zip hoodie in heavy cotton fleece.", fabric: "fleece-h", gsm: 400, colours: ["black", "charcoal", "olive", "sand"] },
    { sku: "THR-H06", cat: "hoodies", kind: "hoodie", name: "Everyday fleece hoodie", desc: "Mid-weight pullover hoodie for large runs.", fabric: "fleece", gsm: 280, colours: ["grey", "black", "navy", "burgundy"] },
    { sku: "THR-S01", cat: "sweatshirts", kind: "sweat", name: "Crew sweatshirt",     desc: "Ribbed crew neck, cuffs and hem.", fabric: "fleece", gsm: 320, colours: ["grey", "black", "navy", "burgundy"] },
    { sku: "THR-S02", cat: "sweatshirts", kind: "sweat", name: "French terry sweatshirt", desc: "Looped-back terry, lighter than fleece.", fabric: "terry", gsm: 280, colours: ["sand", "sky", "grey", "forest"] },
    { sku: "THR-S03", cat: "sweatshirts", kind: "sweat", name: "Heavyweight crew sweatshirt", desc: "Ribbed crew neck in heavy cotton fleece.", fabric: "fleece-h", gsm: 400, colours: ["black", "sand", "olive", "charcoal"] },
    { sku: "THR-S04", cat: "sweatshirts", kind: "sweat", name: "Everyday fleece crew", desc: "Mid-weight crew sweatshirt for large runs.", fabric: "fleece", gsm: 280, colours: ["grey", "navy", "black", "forest"] },
    { sku: "THR-A01", cat: "activewear", kind: "active",   name: "Training tee",      desc: "Slim fit, raglan sleeve, flatlock seams.", fabric: "perf", gsm: 160, colours: ["black", "navy", "sky", "charcoal"] },
    { sku: "THR-A02", cat: "activewear", kind: "leggings", name: "Training leggings", desc: "High waist, stretch knit, flatlock seams.", fabric: "pe-el", gsm: 260, colours: ["black", "navy", "forest", "burgundy"] },
    { sku: "THR-A03", cat: "activewear", kind: "active", name: "Lightweight performance tee", desc: "Light polyester knit, raglan sleeve, flatlock seams.", fabric: "perf", gsm: 140, colours: ["white", "black", "sky", "navy"] },
    { sku: "THR-A04", cat: "activewear", kind: "leggings", name: "Compression leggings", desc: "Firm nylon-elastane stretch, high waist.", fabric: "ny-el", gsm: 280, colours: ["black", "charcoal", "forest", "navy"] },
    { sku: "THR-P01", cat: "trousers", kind: "trouser", name: "Straight trousers",   desc: "Straight leg, side pockets, zip fly.", fabric: "twill", gsm: 280, colours: ["sand", "black", "olive", "navy"] },
    { sku: "THR-P02", cat: "trousers", kind: "trouser", name: "Relaxed trousers",    desc: "Relaxed leg, side pockets, zip fly.", fabric: "twill", gsm: 240, colours: ["black", "olive", "sand", "charcoal"] },
    { sku: "THR-P03", cat: "trousers", kind: "trouser", name: "Cargo trousers", desc: "Straight leg, side pockets, zip fly, cotton twill.", fabric: "twill", gsm: 280, colours: ["olive", "black", "sand", "charcoal"] },
    { sku: "THR-P04", cat: "trousers", kind: "trouser", name: "Stretch work trousers", desc: "Straight leg with stretch for movement, zip fly.", fabric: "pe-el", gsm: 260, colours: ["black", "navy", "charcoal", "olive"] },
    { sku: "THR-P05", cat: "trousers", kind: "trouser", name: "Tapered trousers", desc: "Tapered leg, side pockets, zip fly, lighter twill.", fabric: "twill", gsm: 240, colours: ["sand", "navy", "black", "olive"] },
    { sku: "THR-J01", cat: "sweatpants", kind: "jogger", name: "Jogger sweatpants",  desc: "Tapered leg, ribbed cuffs, drawcord waist, side pockets.", fabric: "fleece", gsm: 320, colours: ["grey", "black", "navy", "charcoal"] },
    { sku: "THR-J02", cat: "sweatpants", kind: "jogger", name: "Terry joggers",      desc: "French terry joggers with ribbed cuffs.", fabric: "terry", gsm: 280, colours: ["sand", "sky", "black", "forest"] },
    { sku: "THR-J03", cat: "sweatpants", kind: "jogger", name: "Heavyweight joggers", desc: "Tapered joggers in heavy cotton fleece.", fabric: "fleece-h", gsm: 400, colours: ["black", "charcoal", "sand", "olive"] },
    { sku: "THR-J04", cat: "sweatpants", kind: "jogger", name: "Everyday fleece joggers", desc: "Mid-weight joggers for large runs.", fabric: "fleece", gsm: 280, colours: ["grey", "navy", "black", "forest"] },

    /* ---- catalogue expansion ---- */
    { sku: "THR-T08", cat: "tees", kind: "tank", name: "Tank top", desc: "Crew neck, sleeveless, regular fit.", fabric: "cj", gsm: 160, colours: ["white", "black", "grey", "navy"] },
    { sku: "THR-T09", cat: "tees", kind: "tee-boxy", name: "Cropped boxy tee", desc: "Short boxy body, dropped shoulder, heavier cloth.", fabric: "cj-hvy", gsm: 220, colours: ["sand", "black", "white", "sky"] },
    { sku: "THR-T10", cat: "tees", kind: "tee-boxy", name: "Oversized dropped-shoulder tee", desc: "Oversized fashion fit, wide body, long dropped shoulder.", fabric: "cj-hvy", gsm: 240, colours: ["black", "white", "charcoal", "sand"] },
    { sku: "THR-T11", cat: "tees", kind: "tee", name: "Ringer tee", desc: "Crew neck with contrast bands on the neck and sleeves.", fabric: "cj", gsm: 180, colours: ["white", "navy", "burgundy", "forest"] },
    { sku: "THR-T12", cat: "tees", kind: "henley", name: "Henley tee", desc: "Round neck with a three-button placket, short sleeve.", fabric: "cj", gsm: 180, colours: ["grey", "black", "sand", "navy"] },

    { sku: "THR-H07", cat: "hoodies", kind: "hoodie", name: "Oversized hoodie", desc: "Oversized fashion fit, wide body, long dropped shoulder.", fabric: "fleece-h", gsm: 400, colours: ["black", "charcoal", "sand", "olive"] },
    { sku: "THR-H08", cat: "hoodies", kind: "hoodie", name: "Cropped hoodie", desc: "Shorter body, pullover, drawcord hood.", fabric: "fleece", gsm: 320, colours: ["grey", "black", "sky", "burgundy"] },
    { sku: "THR-H09", cat: "hoodies", kind: "hoodie", name: "Boxy heavyweight hoodie", desc: "Boxy fit, heavy cotton fleece, wide shoulder.", fabric: "fleece-h", gsm: 450, colours: ["black", "sand", "forest", "charcoal"] },
    { sku: "THR-H10", cat: "hoodies", kind: "hoodie", name: "Washed vintage hoodie", desc: "Garment-washed fleece for a worn-in look.", fabric: "fleece", gsm: 360, colours: ["charcoal", "sand", "olive", "burgundy"] },
    { sku: "THR-H11", cat: "hoodies", kind: "hoodie-sherpa", name: "Cropped sherpa hoodie", desc: "Cropped pullover in soft sherpa pile fleece. Drawcord hem, drop shoulders and balloon sleeves into rib cuffs.", fabric: "sherpa", gsm: 340, colours: ["cream", "black", "sand", "grey"], photo: "img/hoodies/hd03-front-m.jpg", photoNote: "Style preview" },

    { sku: "THR-S05", cat: "sweatshirts", kind: "sweat", name: "Oversized crew sweatshirt", desc: "Oversized fashion fit, wide body, long dropped shoulder.", fabric: "fleece-h", gsm: 400, colours: ["black", "grey", "sand", "forest"] },
    { sku: "THR-S06", cat: "sweatshirts", kind: "sweat-qz", name: "Quarter-zip sweatshirt", desc: "Short zip at the neck, ribbed cuffs and hem.", fabric: "fleece", gsm: 320, colours: ["navy", "grey", "black", "forest"] },
    { sku: "THR-S07", cat: "sweatshirts", kind: "sweat", name: "Cropped crew sweatshirt", desc: "Shorter body, ribbed crew neck, cuffs and hem.", fabric: "fleece", gsm: 320, colours: ["grey", "sky", "black", "burgundy"] },
    { sku: "THR-S08", cat: "sweatshirts", kind: "sweat", name: "Washed vintage sweatshirt", desc: "Garment-washed fleece for a worn-in look.", fabric: "fleece", gsm: 360, colours: ["charcoal", "sand", "olive", "burgundy"] },

    { sku: "THR-PL01", cat: "polos", kind: "polo", name: "Classic piqué polo", desc: "Piqué collar polo, two-button placket, ribbed cuffs.", fabric: "pique", gsm: 200, colours: ["white", "navy", "black", "forest"] },
    { sku: "THR-PL02", cat: "polos", kind: "polo", name: "Performance polo", desc: "Light performance knit polo for teams and golf.", fabric: "perf", gsm: 160, colours: ["navy", "white", "black", "sky"] },
    { sku: "THR-PL03", cat: "polos", kind: "polo", name: "Long-sleeve piqué polo", desc: "Piqué polo with long sleeves and ribbed cuffs.", fabric: "pique", gsm: 220, colours: ["navy", "black", "sand", "forest"] },
    { sku: "THR-PL04", cat: "polos", kind: "polo", name: "Boxy fashion polo", desc: "Boxy fit, dropped shoulder, heavier piqué.", fabric: "pique", gsm: 220, colours: ["sand", "black", "olive", "white"] },

    { sku: "THR-SH01", cat: "shirts", kind: "shirt", name: "Oxford button-down shirt", desc: "Button-down collar, chest pocket, long sleeve.", fabric: "oxford", gsm: 150, colours: ["white", "sky", "navy", "sand"] },
    { sku: "THR-SH02", cat: "shirts", kind: "shirt", name: "Poplin shirt", desc: "Classic collar, concealed placket, long sleeve.", fabric: "poplin", gsm: 120, colours: ["white", "sky", "black", "sand"] },
    { sku: "THR-SH03", cat: "shirts", kind: "shirt-os", name: "Oversized poplin shirt", desc: "Oversized fashion fit, wide body, dropped shoulder.", fabric: "poplin", gsm: 120, colours: ["white", "black", "sky", "sand"] },
    { sku: "THR-SH04", cat: "shirts", kind: "shirt-os", name: "Oversized linen-blend shirt", desc: "Oversized fit in a light linen-cotton cloth.", fabric: "linen", gsm: 150, colours: ["sand", "white", "olive", "sky"] },
    { sku: "THR-SH05", cat: "shirts", kind: "shirt-camp", name: "Camp collar shirt", desc: "Open camp collar, short sleeve, straight hem.", fabric: "poplin", gsm: 120, colours: ["sand", "white", "forest", "navy"] },
    { sku: "THR-SH06", cat: "shirts", kind: "shirt-os", name: "Heavyweight twill overshirt", desc: "Oversized overshirt in heavy twill with two chest pockets.", fabric: "twill", gsm: 280, colours: ["olive", "black", "sand", "charcoal"] },

    { sku: "THR-JK01", cat: "jackets", kind: "jacket-coach", name: "Coach jacket", desc: "Snap front, collar, two pockets, elastic cuffs.", fabric: "nylon", gsm: 70, colours: ["black", "navy", "olive", "sand"] },
    { sku: "THR-JK02", cat: "jackets", kind: "jacket-zip", name: "Track jacket", desc: "Full zip, stand collar, zip pockets, ribbed cuffs and hem.", fabric: "perf", gsm: 180, colours: ["black", "navy", "burgundy", "forest"] },
    { sku: "THR-JK03", cat: "jackets", kind: "jacket-zip", name: "Bomber jacket", desc: "Full zip, ribbed collar, cuffs and hem, slanted pockets.", fabric: "nylon", gsm: 90, colours: ["black", "olive", "navy", "sand"] },
    { sku: "THR-JK04", cat: "jackets", kind: "jacket-coach", name: "Work jacket", desc: "Snap front, collar, chest and hand pockets, in cotton twill.", fabric: "twill", gsm: 320, colours: ["sand", "olive", "black", "navy"] },
    { sku: "THR-JK05", cat: "jackets", kind: "jacket-zip", name: "Fleece zip jacket", desc: "Full zip, stand collar, zip pockets, brushed fleece.", fabric: "fleece", gsm: 320, colours: ["grey", "black", "navy", "forest"] },

    { sku: "THR-CT01", cat: "coats", kind: "coat", name: "Wool-blend overcoat", desc: "Long tailored coat, notch collar, button front, flap pockets.", fabric: "wool", gsm: 480, colours: ["charcoal", "black", "navy", "sand"] },
    { sku: "THR-CT02", cat: "coats", kind: "parka", name: "Puffer parka", desc: "Long quilted coat with a fill, hood and zip front.", fabric: "quilt", gsm: 240, colours: ["black", "olive", "navy", "sand"] },
    { sku: "THR-CT03", cat: "coats", kind: "coat", name: "Trench coat", desc: "Long cotton twill coat, double front, belt and storm flap.", fabric: "twill", gsm: 280, colours: ["sand", "black", "navy", "olive"] },
    { sku: "THR-CT04", cat: "coats", kind: "parka", name: "Quilted puffer jacket", desc: "Short quilted jacket with a fill, hood and zip front.", fabric: "quilt", gsm: 200, colours: ["black", "navy", "forest", "sand"] },

    { sku: "THR-KN01", cat: "knitwear", kind: "sweater", name: "Crew-neck sweater", desc: "Knitted crew neck with ribbed neck, cuffs and hem.", fabric: "knit-c", gsm: 300, colours: ["navy", "sand", "black", "forest"] },
    { sku: "THR-KN02", cat: "knitwear", kind: "cardigan", name: "Button cardigan", desc: "Knitted cardigan, V-neck, button front, ribbed trims.", fabric: "knit-c", gsm: 300, colours: ["grey", "navy", "sand", "burgundy"] },
    { sku: "THR-KN03", cat: "knitwear", kind: "sweater", name: "Chunky wool-blend sweater", desc: "Heavy knit crew neck sweater in wool-acrylic.", fabric: "knit-w", gsm: 360, colours: ["sand", "charcoal", "forest", "burgundy"] },
    { sku: "THR-KN04", cat: "knitwear", kind: "sweater", name: "Lightweight knit sweater", desc: "Fine knit crew neck sweater in cotton.", fabric: "knit-c", gsm: 260, colours: ["white", "sky", "black", "sand"] },

    { sku: "THR-CP01", cat: "caps", kind: "cap", name: "Six-panel cap", desc: "Structured crown, curved peak, adjustable strap.", fabric: "twill", gsm: 280, colours: ["black", "navy", "white", "olive"] },
    { sku: "THR-CP02", cat: "caps", kind: "cap", name: "Five-panel cap", desc: "Flat front panel, flat peak, adjustable strap.", fabric: "twill", gsm: 280, colours: ["black", "sand", "navy", "forest"] },
    { sku: "THR-CP03", cat: "caps", kind: "cap", name: "Dad cap", desc: "Unstructured soft crown, curved peak, adjustable strap.", fabric: "twill", gsm: 240, colours: ["sand", "navy", "black", "burgundy"] },
    { sku: "THR-CP04", cat: "caps", kind: "cap", name: "Trucker cap", desc: "Foam front panel, mesh back, curved peak, snap closure.", fabric: "twill", gsm: 240, colours: ["white", "black", "navy", "olive"] },

    { sku: "THR-BN01", cat: "beanies", kind: "beanie", name: "Cuffed beanie", desc: "Knitted beanie with a folded cuff.", fabric: "acrylic", gsm: 240, colours: ["black", "charcoal", "navy", "burgundy"] },
    { sku: "THR-BN02", cat: "beanies", kind: "beanie", name: "Slouch beanie", desc: "Longer knit, relaxed fit, no cuff.", fabric: "acrylic", gsm: 240, colours: ["grey", "black", "sand", "forest"] },
    { sku: "THR-BN03", cat: "beanies", kind: "beanie", name: "Ribbed wool-blend beanie", desc: "Ribbed knit with a deep cuff, wool-acrylic.", fabric: "knit-w", gsm: 300, colours: ["charcoal", "sand", "navy", "olive"] },

    { sku: "THR-BG01", cat: "bags", kind: "tote", name: "Canvas tote bag", desc: "Cotton canvas, long handles, flat bottom.", fabric: "canvas", gsm: 340, colours: ["sand", "black", "white", "navy"] },
    { sku: "THR-BG02", cat: "bags", kind: "drawstring", name: "Drawstring bag", desc: "Cord closure, corner eyelets, one main compartment.", fabric: "pack", gsm: 200, colours: ["black", "navy", "grey", "forest"] },
    { sku: "THR-BG03", cat: "bags", kind: "backpack", name: "Backpack", desc: "Main compartment, front pocket, padded straps.", fabric: "pack", gsm: 300, colours: ["black", "navy", "charcoal", "olive"] },
    { sku: "THR-BG04", cat: "bags", kind: "duffel", name: "Duffel bag", desc: "Zip top, two handles, detachable shoulder strap.", fabric: "canvas", gsm: 400, colours: ["black", "olive", "sand", "navy"] },

    { sku: "THR-SR01", cat: "shorts", kind: "shorts", name: "Chino shorts", desc: "Straight leg, side and back pockets, zip fly and button.", fabric: "twill", gsm: 240, colours: ["sand", "navy", "olive", "black"] },
    { sku: "THR-SR02", cat: "shorts", kind: "shorts", name: "Cargo shorts", desc: "Straight leg, flap cargo pockets, zip fly and button.", fabric: "twill", gsm: 280, colours: ["olive", "sand", "black", "navy"] },
    { sku: "THR-SR03", cat: "shorts", kind: "shorts", name: "Fleece shorts", desc: "Elastic waist with drawcord, side pockets, brushed fleece.", fabric: "fleece", gsm: 320, colours: ["grey", "black", "navy", "forest"] },
    { sku: "THR-SR04", cat: "shorts", kind: "shorts", name: "Training shorts", desc: "Light performance knit, elastic waist, side pockets.", fabric: "perf", gsm: 140, colours: ["black", "navy", "sky", "charcoal"] },

    { sku: "THR-P06", cat: "trousers", kind: "trouser", name: "Wide-leg trousers", desc: "Wide leg, side pockets, zip fly, heavier twill.", fabric: "twill", gsm: 280, colours: ["black", "sand", "olive", "charcoal"] },
    { sku: "THR-P07", cat: "trousers", kind: "trouser", name: "Utility trousers", desc: "Straight leg, flap cargo pockets, zip fly, heavy twill.", fabric: "twill", gsm: 320, colours: ["olive", "black", "sand", "navy"] }
  ];

  var decorations = [
    { id: "none",        name: "Plain, no decoration", note: "" },
    { id: "screen",      name: "Screen print",   note: "One screen per colour and placement. A set-up cost applies." },
    { id: "embroidery",  name: "Embroidery",     note: "Priced by stitch count. A one-off digitising cost applies." },
    { id: "dtf",         name: "DTF transfer",   note: "Good for many colours or photos. Little set-up." },
    { id: "sublimation", name: "Sublimation",    note: "Polyester fabrics only." }
  ];

  var labels = [
    { id: "blank", name: "Plain neck label" },
    { id: "own",   name: "Your own label (woven or printed)" }
  ];
  var packs = [
    { id: "poly", name: "Each piece in a poly bag" },
    { id: "fold", name: "Folded, packed in cartons" }
  ];

  var routes = [
    { id: "pattern", name: "I have a tech pack or cutting pattern", text: "Upload it and we review it before we quote." }
  ];


  /* ---- PLACEHOLDERS: not real data. The preview shows them with a visible stamp. ----
     proof.brands: the number of brands Threadora has worked with. null until Nasir gives the real figure.
     topSellers: a SAMPLE order of styles, replaced by real order data. */
  var proof = { brands: null, logos: [] };
  var topSellers = { placeholder: true, skus: ["THR-H01", "THR-T01", "THR-J01", "THR-S01", "THR-T02", "THR-H03", "THR-T04", "THR-P01"] };

  /* The tech pack service. Price and time are the service terms. Working hours and the time zone are added before launch. */
  var techpackService = { price: 50, currency: "USD", hours: "24 to 48 hours", per: "one tech pack", workingHours: null };

  var process = [
    { t: "Pick a style or bring your own", p: "Start from a ready style, bring your own tech pack, or order a tech pack from us." },
    { t: "Set the spec", p: "Colours, fabric, weight, sizes, print or embroidery. One place for every choice." },
    { t: "Get your written quote", p: "You see a placeholder price as you build the order. The final price follows your quantity and spec, and is confirmed in writing." },
    { t: "Approve a sample", p: "Check fit, fabric and decoration on a real piece before you commit." },
    { t: "Bulk, checked and shipped", p: "Production runs at our partner factories in Lahore, Faisalabad and Multan. We check the goods, then ship." }
  ];

  var faq = [
    { q: "What is the minimum order?", a: "Bulk orders start at 100 pcs. Samples come first, in small quantities, so you can check fit and fabric before you commit." },
    { q: "Do you own the factories?", a: "No. Threadora is a network. We work with partner factories in Lahore, Faisalabad and Multan, manage the sampling and checks, and ship the order." },
    { q: "What does it cost?", a: "Prices follow your quantity, colours, fabric, weight, sizes and decoration. The order page shows a price as you build it (placeholder rates in this preview). The final price for your exact spec is confirmed in a written quote." },
    { q: "Can I add my own print or embroidery?", a: "Yes. Screen print, embroidery, DTF transfer and sublimation are available, depending on the fabric. Use the studio to place your design, or upload artwork on the style page." },
    { q: "Can you make a style I designed myself?", a: "Yes. If you have a tech pack, upload it on the own-style page and we review it before we quote. If you only have an idea or a reference picture, order a tech pack from us for $" + techpackService.price + ". A real graphic designer contacts you and prepares it in " + techpackService.hours + "." },
    { q: "Where do you ship?", a: "We make for brands in the USA, UK, EU and the Middle East. Shipping terms and timing are confirmed in your quote." }
  ];


  var rules = {
    moq: 100,
    sampleMax: 10,           // placeholder: most pieces in one sample order
    maxColours: 0, /* 0 = no limit: a buyer can add as many colours as they need (owner decision) */
    uploadExt: ["ai", "tif", "tiff", "eps", "svg", "pdf", "png", "jpg", "jpeg", "dxf", "dwg", "dst", "pes"],
    uploadMaxMB: 25,         // placeholder
    uploadMaxFiles: 10       // placeholder
  };

  return {
    brand: { name: "Threadora", moq: 100 },
    colours: colours, fabrics: fabrics, categories: categories, styles: styles,
    decorations: decorations, labels: labels, packs: packs, routes: routes, rules: rules,
    proof: proof, topSellers: topSellers, process: process, faq: faq, techpackService: techpackService,
    extraCategories: extraCategories,
    cat: function (id) { return categories.filter(function (c) { return c.id === id; })[0]; },
    extraCat: function (id) { return extraCategories.filter(function (c) { return c.id === id; })[0]; },
    style: function (sku) { return styles.filter(function (s) { return s.sku === sku; })[0]; },
    colour: function (id) { return colours.filter(function (c) { return c.id === id; })[0] || customColour(id); },
    customColour: makeCustomColour,
    isCustomColour: function (id) { return String(id).indexOf("pms:") === 0; },
    /* "PMS 2380 C" style label for any colour; "" when none is known (white) */
    pmsLabel: function (c) { return c && c.pms ? (c.custom ? c.pms : "PMS " + c.pms) : ""; }
  };
})();

/* Big solid garment shapes for the "What we make" cards (window.THR_GLYPH).
   Our own flat silhouettes, 256 x 256. Each glyph has four layers, all flat fills, no outlines:
   m = the garment (main tone), s = shaded parts (collar, cuffs, hem, pockets), h = lighter parts (cords, buttons, zips),
   l = hairline seams and knit ribs (stroked). The card CSS sets the tones. Keyed by category id; the "what we can make"
   tiles use the id from can-make.js. */
window.THR_GLYPH = (function () {
  function mir(d) { /* mirror a simple absolute path left to right (x -> 256 - x); only M L C H V Z with absolute coordinates */
    var t = d.match(/[MLCHVZ]|-?[\d.]+/g), out = [], cmd = "", i = 0;
    while (i < t.length) {
      if (/[MLCHVZ]/.test(t[i])) { cmd = t[i]; out.push(cmd); i++; if (cmd === "Z") continue; }
      if (cmd === "H") { out.push(+(256 - t[i]).toFixed(1)); i++; }
      else if (cmd === "V") { out.push(t[i]); i++; }
      else if (cmd === "C") { for (var k = 0; k < 3; k++) { out.push(+(256 - t[i]).toFixed(1), t[i + 1]); i += 2; } }
      else { out.push(+(256 - t[i]).toFixed(1), t[i + 1]); i += 2; }
    }
    return out.join(" ");
  }
  function both(d) { return [d, mir(d)]; }
  function circle(cx, cy, r) { return "M" + (cx - r) + " " + cy + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + (-2 * r) + " 0Z"; }
  function ribs(x0, x1, step, y0, y1) { var o = []; for (var x = x0; x <= x1; x += step) o.push("M" + x + " " + y0 + "V" + y1); return o; }

  /* long-sleeve body used by sweatshirt, hoodie, sweater, shirt, jacket */
  var LS = "M86 34L52 50C44 54 40 59 37 66L6 176C5 180 7 183 11 184L40 194C44 195 48 193 49 189L58 152V222C58 225 60 227 63 227H193C196 227 198 225 198 222V152L207 189C208 193 212 195 216 194L245 184C249 183 251 180 250 176L219 66C216 59 212 54 204 50L170 34C160 58 96 58 86 34Z";
  var CUFF_L = "M8 164L44 177L40 194L11 184C7 183 5 180 6 176Z";
  var HEM = "M58 210H198V222C198 225 196 227 193 227H63C60 227 58 225 58 222Z";
  var CREW = "M86 34C96 58 160 58 170 34L163 31C154 48 102 48 93 31Z";

  var tee = {
    m: ["M92 26L52 40C44 43 38 47 33 53L8 96C6 100 8 104 12 106L44 124C48 126 52 124 54 120L60 108V220C60 224 62 226 66 226H190C194 226 196 224 196 220V108L202 120C204 124 208 126 212 124L244 106C248 104 250 100 248 96L223 53C218 47 212 43 204 40L164 26C158 52 98 52 92 26Z"],
    s: ["M92 26C98 52 158 52 164 26L157 24C151 42 105 42 99 24Z", "M60 208H196V220C196 224 194 226 190 226H66C62 226 60 224 60 220Z"].concat(
      ["M16 94L50 116L44 124L12 106C8 104 7 100 8 96Z", "M240 94L206 116L212 124L244 106C248 104 249 100 248 96Z"]),
    h: [], l: ["M60 108L66 112M196 108L190 112"]
  };
  var hoodie = {
    m: [LS, "M82 62C66 14 98 2 128 2C158 2 190 14 174 62C160 78 96 78 82 62Z"],
    s: ["M94 62C92 36 164 36 162 62C150 74 106 74 94 62Z", "M80 146H176L188 196H68Z", HEM].concat(both(CUFF_L)),
    h: ["M114 74h5v38h-5Z", "M137 74h5v38h-5Z"],
    l: ["M96 150L88 176M160 150L168 176"]
  };
  var sweat = {
    m: [LS],
    s: [CREW, HEM].concat(both(CUFF_L)),
    h: [],
    l: ["M58 70V152M198 70V152"].concat(["M128 58V96"])
  };
  var activew = {
    m: ["M88 28L60 40C52 44 48 50 46 58L38 150C38 154 41 157 45 156L66 152C66 152 60 176 60 222C60 225 62 227 65 227H191C194 227 196 225 196 222C196 176 190 152 190 152L211 156C215 157 218 154 218 150L210 58C208 50 204 44 196 40L168 28C162 54 94 54 88 28Z"],
    s: ["M88 28C94 54 162 54 168 28L162 26C156 44 100 44 94 26Z", "M60 214H196V222C196 225 194 227 191 227H65C62 227 60 225 60 222Z"],
    h: [],
    l: ["M88 28C96 76 74 120 66 152M168 28C160 76 182 120 190 152", "M128 56V120"]
  };
  var trous = {
    m: ["M70 22H186L212 232C212 234 211 235 209 235H145C143 235 142 234 142 232L128 100L114 232C114 234 113 235 111 235H47C45 235 44 234 44 232Z"],
    s: ["M70 22H186V46H70Z"],
    h: ["M82 22h5v16h-5Z", "M125 22h6v16h-6Z", "M169 22h5v16h-5Z"],
    l: ["M128 46V100", "M76 50C84 70 88 90 90 104", "M180 50C172 70 168 90 166 104", "M100 112L88 224M156 112L168 224"]
  };
  var jog = {
    m: ["M70 22H186L214 192C216 200 214 204 210 206L200 236H150L146 206C144 190 134 130 128 100C122 130 112 190 110 206L106 236H56L46 206C42 204 40 200 42 192Z"],
    s: ["M70 22H186V48H70Z", "M46 206L56 236H106L110 206Z", "M210 206L200 236H150L146 206Z"],
    h: ["M116 48h4v34h-4Z", "M136 48h4v34h-4Z"],
    l: ["M76 54C84 74 88 94 90 108", "M180 54C172 74 168 94 166 108", ["M54 214H108", "M148 214H202"].join("")]
  };
  var polo = {
    m: ["M92 26L52 40C44 43 38 47 33 53L8 96C6 100 8 104 12 106L44 124C48 126 52 124 54 120L60 108V220C60 224 62 226 66 226H190C194 226 196 224 196 220V108L202 120C204 124 208 126 212 124L244 106C248 104 250 100 248 96L223 53C218 47 212 43 204 40L164 26C158 52 98 52 92 26Z",
      "M90 26L110 8L132 46L120 58Z", "M166 26L146 8L124 46L136 58Z"],
    s: ["M123 50H133V132H123Z", "M60 208H196V220C196 224 194 226 190 226H66C62 226 60 224 60 220Z", "M16 94L50 116L44 124L12 106C8 104 7 100 8 96Z", "M240 94L206 116L212 124L244 106C248 104 249 100 248 96Z"],
    h: [circle(128, 68, 3), circle(128, 90, 3), circle(128, 112, 3)], l: []
  };
  var shirt = {
    m: [LS, "M84 32L100 8L132 52L118 64Z", "M172 32L156 8L124 52L138 64Z"],
    s: [HEM, "M126 56H130V227H126Z"].concat(both("M8 166L44 180L40 198L10 188C6 187 4 183 6 178Z")),
    h: [circle(128, 80, 3), circle(128, 108, 3), circle(128, 136, 3), circle(128, 164, 3), circle(128, 192, 3)],
    l: ["M150 96H182V128H150Z"]
  };
  var jacket = {
    m: [LS, "M90 34L94 10C108 3 148 3 162 10L166 34C158 54 98 54 90 34Z"],
    s: [HEM, "M96 30C104 46 152 46 160 30L156 12C146 8 110 8 100 12Z"].concat(both(CUFF_L)),
    h: ["M125 46H131V227H125Z", "M122 44h12v14h-12Z"],
    l: ["M80 150L84 192M176 150L172 192"]
  };
  var coat = {
    m: ["M88 24L48 40C40 44 36 49 33 56L4 196C3 200 5 203 9 204L40 214C44 215 48 213 49 209L56 168V246C56 249 58 251 61 251H195C198 251 200 249 200 246V168L207 209C208 213 212 215 216 214L247 204C251 203 253 200 252 196L223 56C220 49 216 44 208 40L168 24L128 80Z"],
    s: ["M88 24L128 80L106 100L70 52Z", "M168 24L128 80L150 100L186 52Z", "M60 236H196V246C196 249 194 251 191 251H65C62 251 60 249 60 246Z"].concat(both("M6 184L44 196L40 214L9 204C5 203 3 200 4 196Z")),
    h: [circle(112, 126, 4), circle(144, 126, 4), circle(112, 158, 4), circle(144, 158, 4), circle(112, 190, 4), circle(144, 190, 4)],
    l: ["M72 178H104M152 178H184"]
  };
  var knit = {
    m: [LS],
    s: [CREW, HEM].concat(both(CUFF_L)),
    h: [],
    l: ribs(66, 190, 8, 212, 226).concat(ribs(0, 0, 1, 0, 0), ["M108 74C100 86 116 96 108 108C100 120 116 130 108 142C100 154 116 164 108 176", "M148 74C140 86 156 96 148 108C140 120 156 130 148 142C140 154 156 164 148 176"])
  };
  var cap = {
    m: ["M30 160C26 80 80 34 134 36C190 38 218 90 212 160Z", "M200 148C226 146 250 156 252 170C228 164 206 164 196 168Z"],
    s: ["M32 150H212V168H32Z", "M196 150C222 150 246 158 252 170C226 166 204 166 196 168Z"],
    h: [circle(130, 34, 7)],
    l: ["M130 38C112 80 108 120 112 150", "M130 38C152 80 160 120 162 150", "M130 38C86 60 62 100 58 150", "M130 38C176 56 198 100 206 150"]
  };
  var beanie = {
    m: ["M44 150C42 62 84 30 128 30C172 30 214 62 212 150Z", "M36 148H220V198C220 205 214 212 206 212H50C42 212 36 205 36 198Z", circle(128, 20, 22)],
    s: ["M36 148H220V162H36Z"],
    h: [],
    l: ribs(52, 204, 10, 166, 206).concat(["M128 32C104 70 94 110 96 148", "M128 32C152 70 162 110 160 148", "M128 32C84 60 66 100 68 148", "M128 32C172 60 190 100 188 148"])
  };
  var bag = {
    m: ["M48 92H208L226 236H30Z", "M88 94V74C88 30 168 30 168 74V94H152V74C152 52 104 52 104 74V94Z"],
    s: ["M48 92H208L210 110H46Z", "M82 150H174V206H82Z"],
    h: [],
    l: ["M88 156H168M88 200H168", "M52 220H204"]
  };
  var shorts = {
    m: ["M68 28H188L216 190C217 196 213 200 208 200H146C140 200 136 196 135 190L128 118L121 190C120 196 116 200 110 200H48C43 200 39 196 40 190Z"],
    s: ["M68 28H188V52H68Z", "M40 188L48 200H110C116 200 120 196 121 190Z", "M216 188L208 200H146C140 200 136 196 135 190Z"],
    h: ["M116 52h4v30h-4Z", "M136 52h4v30h-4Z"],
    l: ["M76 56C84 78 88 98 90 112", "M180 56C172 78 168 98 166 112"]
  };

  return {
    tees: tee, hoodies: hoodie, sweatshirts: sweat, activewear: activew, trousers: trous, sweatpants: jog,
    polos: polo, shirts: shirt, jackets: jacket, coats: coat, knitwear: knit, caps: cap, beanies: beanie, bags: bag, shorts: shorts,
    /* what we can make: ids from can-make.js that are not catalogue categories */
    "more-tops": tee, "more-hoodies": hoodie, "shorts-bottoms": shorts, knits: knit
  };
})();
/* svg markup of a category's big solid silhouette (cards on the home page, products menu). id = category id. */
window.THR.glyph = function (id, cls) {
  var g = (window.THR_GLYPH || {})[id];
  if (!g) return "";
  function grp(c, list) { return list && list.length ? '<g class="' + c + '">' + list.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</g>" : ""; }
  return '<svg class="' + (cls || "mkc__glyph") + '" viewBox="0 0 256 256" aria-hidden="true" focusable="false">' + grp("m", g.m) + grp("s", g.s) + grp("h", g.h) + grp("l", g.l) + "</svg>";
};
