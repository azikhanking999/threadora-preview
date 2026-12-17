/* Fabric and leather gallery list (draft). Weights and thicknesses are typical ranges for each cloth.
   Optional fields per item: avail (weights in gsm), width (cm), price, currency, photo. Units are set in UNITS below. */
(function () {
  var G = (window.THR_GALLERY = window.THR_GALLERY || {});

  var UNITS = { knit: "metre", woven: "metre", leather: "sq ft" };

  var GROUPS = [
    { id: "leather",   name: "Leather",                  blurb: "Genuine, synthetic and other leathers for jackets, bags and trims." },
    { id: "tees",      name: "T-shirts and casual knits", blurb: "Jersey, piqué and rib for tees, polos and everyday tops." },
    { id: "hoodies",   name: "Hoodies and sweatshirts",  blurb: "Fleece and terry in the weights hoodies and sweats are made from." },
    { id: "bottoms",   name: "Trousers, shorts and denim", blurb: "Twill, drill, canvas, denim and cord for bottoms and work-style pieces." },
    { id: "active",    name: "Sports and activewear",    blurb: "Stretch and moisture-moving knits for training and sports wear." },
    { id: "outer",     name: "Coats and outerwear",      blurb: "Shells, wool coating and warm layers for jackets and coats." },
    { id: "knitwear",  name: "Sweaters and knits",       blurb: "Knitted cloth for sweaters, beanies and scarves." },
    { id: "shirting",  name: "Shirts and light woven",   blurb: "Light woven cloth for shirts, overshirts and summer wear." }
  ];

  /* leather sub-types, shown when Leather is chosen */
  var SUBS = [
    { id: "genuine",   name: "Genuine leather", short: "Genuine", blurb: "Made from animal hide." },
    { id: "synthetic", name: "Synthetic",       short: "Synthetic", blurb: "Man-made coatings on a fabric base." },
    { id: "other",     name: "Other",           short: "Other", blurb: "Bonded and plant-based materials." }
  ];

  var T = { /* swatch tones for the drawings; the colour options each cloth shows are the sample sets below */
    sand: "#D9C6A5", oat: "#E3D2B8", clay: "#C9A27A", walnut: "#8A5630", mocha: "#6B4A33", espresso: "#3A281B", khaki: "#B8A57A",
    olive: "#8C8A5A", stone: "#CFC6B6", cream: "#EFE3CF", rust: "#A5603A", denim: "#6F7F95", denimD: "#4D5B70", sage: "#A9B08A",
    grey: "#A8A39A", charcoal: "#55504A", wine: "#7A3B3B", navy: "#3F4A5E", camel: "#B58B5A", tan: "#C79B66", black: "#2E2823", sky: "#A9B9C4"
  };

  /* ---------- sample colour options ----------
     Every cloth shows a set of sample colours (the first is the one its swatch is drawn in). These are examples of the
     kind of range such a cloth comes in. The real range, and any Pantone match, comes from the vendor. */
  var P = {
    white: ["White", "#F4F2EC"], cream: ["Cream", T.cream], oat: ["Oat", T.oat], sand: ["Sand", T.sand], stone: ["Stone", T.stone],
    khaki: ["Khaki", T.khaki], olive: ["Olive", T.olive], sage: ["Sage", T.sage], forest: ["Forest green", "#3F5846"],
    grey: ["Heather grey", T.grey], charcoal: ["Charcoal", T.charcoal], black: ["Black", T.black], wblack: ["Washed black", "#4A4947"],
    navy: ["Navy", T.navy], denim: ["Mid blue", T.denim], denimD: ["Indigo", T.denimD], sky: ["Sky blue", T.sky], royal: ["Royal blue", "#3A5FA0"],
    teal: ["Teal", "#3F7C7A"], wine: ["Burgundy", T.wine], red: ["Red", "#B3342F"], rust: ["Rust", T.rust], mustard: ["Mustard", "#C79A2E"],
    pink: ["Dusty pink", "#D9A7A0"], camel: ["Camel", T.camel], tan: ["Tan", T.tan], clay: ["Clay", T.clay], walnut: ["Walnut", T.walnut],
    mocha: ["Mocha", T.mocha], espresso: ["Espresso", T.espresso]
  };
  var SETS = {
    tee:      ["white", "black", "grey", "charcoal", "navy", "cream", "sand", "olive", "wine", "sky"],
    fleece:   ["black", "grey", "charcoal", "navy", "cream", "oat", "sage", "olive", "wine", "forest"],
    pile:     ["cream", "oat", "sand", "black", "grey", "charcoal", "sage", "wine", "navy"],
    knitwear: ["black", "white", "grey", "charcoal", "navy", "cream", "olive", "wine", "rust", "mustard"],
    active:   ["black", "white", "charcoal", "grey", "navy", "royal", "red", "teal", "olive", "wine"],
    bottoms:  ["black", "khaki", "stone", "sand", "olive", "navy", "charcoal", "tan", "cream", "wine"],
    denim:    ["black", "wblack", "denimD", "denim", "sky", "grey", "cream"],
    cord:     ["black", "camel", "tan", "olive", "rust", "navy", "cream", "wine", "forest"],
    shell:    ["black", "navy", "olive", "khaki", "charcoal", "sand", "stone", "forest", "red"],
    wool:     ["charcoal", "camel", "navy", "black", "grey", "oat", "wine", "forest", "stone"],
    wax:      ["olive", "mocha", "navy", "black", "tan", "forest"],
    shirting: ["white", "sky", "cream", "navy", "stone", "sage", "pink", "sand", "black"],
    flannel:  ["rust", "navy", "forest", "wine", "charcoal", "mustard", "grey"],
    hide:     ["black", "espresso", "mocha", "walnut", "tan", "camel", "rust", "wine", "olive", "cream"],
    suede:    ["sand", "camel", "tan", "walnut", "mocha", "black", "olive", "grey", "wine", "navy"],
    syn:      ["black", "charcoal", "cream", "tan", "camel", "mocha", "wine", "olive", "red", "navy"],
    plant:    ["tan", "mocha", "black", "olive", "sand", "wine"]
  };
  var SET_BY_GROUP = { leather: "hide", tees: "tee", hoodies: "fleece", bottoms: "bottoms", active: "active", outer: "shell", knitwear: "knitwear", shirting: "shirting" };
  var SET_BY_ID = { denim: "denim", stdenim: "denim", chambray: "denim", cord: "cord", wool: "wool", wax: "wax", sherpa: "pile", polar: "pile", gab: "bottoms", flannel: "flannel",
    "lt-suede": "suede", "lt-nub": "suede", "lt-split": "suede", "lt-fsuede": "suede", "lt-pu": "syn", "lt-pvc": "syn", "lt-micro": "syn", "lt-bonded": "plant", "lt-plant": "plant" };
  function coloursFor(it) {
    var keys = (SETS[SET_BY_ID[it.id] || SET_BY_GROUP[it.group]] || SETS.tee).slice(), tk = null, k;
    for (k in P) if (P[k][1] === it.tone) { tk = k; break; }
    if (tk) { var at = keys.indexOf(tk); if (at > -1) keys.splice(at, 1); keys.unshift(tk); }
    return keys.map(function (c) { return { id: c, name: P[c][0], hex: P[c][1] }; });
  }

  /* f(id, group, kind, name, composition, gsm [min, max], pattern, tone, good (site category ids), make (plain words), feel, note, extra) */
  function f(id, group, kind, name, comp, gsm, pat, tone, good, make, hand, note, extra) {
    var o = { id: id, group: group, kind: kind, name: name, comp: comp, gsm: gsm, pat: pat, tone: T[tone] || tone, good: good, make: make, hand: hand, note: note || "", price: null, avail: null, width: null };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  /* l(...) is the same for leather: thickness in mm instead of gsm, plus a sub-type */
  function l(id, sub, name, comp, thick, pat, tone, good, make, hand, note) {
    var o = f(id, "leather", "leather", name, comp, null, pat, tone, good, make, hand, note); o.sub = sub; o.thick = thick; return o;
  }

  var ITEMS = [
    /* ---------- leather: genuine ---------- */
    l("lt-full", "genuine", "Full-grain leather", "Cow hide, natural grain kept", [0.9, 1.6], "pebble", "walnut", ["jackets", "bags", "vests"], ["Jackets", "Bags", "Belts and trims"], "Firm, strong, ages well", "The top of the hide with the surface left whole. Shows natural marks. Hardest-wearing."),
    l("lt-top", "genuine", "Top-grain leather", "Cow hide, surface lightly sanded", [0.8, 1.4], "pebble", "mocha", ["jackets", "bags", "vests"], ["Jackets", "Bags", "Vests"], "Smooth and even", "Sanded and finished for a more even look than full-grain. A common choice for jackets."),
    l("lt-lamb", "genuine", "Lambskin", "Lamb or sheep skin", [0.5, 1.0], "smooth", "espresso", ["jackets", "vests"], ["Fashion jackets", "Biker jackets", "Vests"], "Very soft and light", "The soft, light leather used for close-fitting jackets. Marks more easily than cow hide."),
    l("lt-goat", "genuine", "Goatskin", "Goat skin", [0.6, 1.1], "pebble", "rust", ["jackets", "bags", "vests"], ["Jackets", "Bags", "Gloves"], "Soft but tough", "Finer grain than cow hide and stronger than lambskin for its weight."),
    l("lt-buff", "genuine", "Buffalo leather", "Buffalo hide", [1.2, 2.0], "pebble", "mocha", ["bags", "jackets"], ["Bags", "Heavy jackets", "Belts"], "Thick and firm", "Heavier and thicker than cow hide. Suits structured bags and rugged jackets."),
    l("lt-suede", "genuine", "Suede", "Hide with the inner side brushed to a nap", [0.6, 1.2], "suede", "camel", ["jackets", "vests", "bags"], ["Jackets", "Vests", "Bags"], "Soft, brushed, matt", "The flesh side is buffed. Marks and stains show easily, so it is usually treated."),
    l("lt-nub", "genuine", "Nubuck", "Cow hide, outer side buffed to a fine nap", [0.8, 1.4], "suede", "clay", ["jackets", "bags"], ["Jackets", "Bags", "Caps trims"], "Velvety, tougher than suede", "Buffed on the grain side, so it is stronger than suede with a similar soft look."),
    l("lt-split", "genuine", "Split leather", "Lower layers of the hide, coated or embossed", [1.0, 2.0], "pebble", "tan", ["bags"], ["Bags", "Linings", "Trims"], "Stiffer, less even", "Cut from under the top layer and usually coated. Lower cost, lower wear."),
    /* ---------- leather: synthetic ---------- */
    l("lt-pu", "synthetic", "PU leather", "Polyurethane coating on a woven or knit base", [0.6, 1.2], "smooth", "black", ["jackets", "vests", "bags", "caps"], ["Jackets", "Vests", "Bags", "Caps"], "Smooth, easy to cut", "Man-made. Wide range of colours and finishes, lower cost than hide, no two hides to match."),
    l("lt-pvc", "synthetic", "PVC leather", "Vinyl coating on a fabric base", [0.5, 1.0], "smooth", "charcoal", ["bags"], ["Bags", "Covers", "Rainwear trims"], "Stiffer, wipes clean", "Tougher and more water-resistant than PU, less soft."),
    l("lt-micro", "synthetic", "Microfibre PU leather", "PU on a microfibre base", [0.8, 1.4], "pebble", "walnut", ["jackets", "bags", "vests"], ["Jackets", "Bags", "Vests"], "Closer to real hide", "A finer base gives a more leather-like feel and better wear than standard PU."),
    l("lt-fsuede", "synthetic", "Faux suede", "Polyester microfibre with a brushed surface", [0.5, 1.0], "suede", "sand", ["jackets", "vests", "bags"], ["Jackets", "Vests", "Bags"], "Soft, brushed", "The suede look from polyester. Easier to care for than real suede."),
    /* ---------- leather: other ---------- */
    l("lt-bonded", "other", "Bonded leather", "Leather fibres bonded with a PU layer", [0.8, 1.5], "pebble", "tan", ["bags"], ["Covers", "Bags", "Trims"], "Uniform, less durable", "Made from leather scraps pressed with a binder. Lower cost, shorter life."),
    l("lt-plant", "other", "Plant-based leather", "Bio-based material on a fabric base (apple, cactus, cork and others)", [0.5, 1.2], "smooth", "olive", ["bags", "jackets", "caps"], ["Bags", "Caps", "Trims"], "Varies by material", "A range of materials. Many still contain PU, so the exact make-up is confirmed with the vendor before any claim is made."),

    /* ---------- T-shirts and casual knits ---------- */
    f("cj", "tees", "knit", "Single jersey, combed cotton", "100% combed cotton", [140, 220], "jersey", "cream", ["tees", "polos", "sets"], ["T-shirts", "Long-sleeve tees", "Tops"], "Smooth, light, breathable", "The everyday tee cloth. Combed cotton is smoother and stronger than carded.", { ref: "cj" }),
    f("cj-hvy", "tees", "knit", "Heavyweight jersey", "100% cotton", [220, 280], "jersey", "oat", ["tees", "sweatshirts"], ["Boxy tees", "Heavy tees", "Long-sleeve tees"], "Dense, structured, holds shape", "Thick cotton jersey for the heavy, boxy tee look.", { ref: "cj-hvy" }),
    f("cvc", "tees", "knit", "CVC jersey", "Cotton-rich blend, typically 60% cotton, 40% polyester", [140, 200], "jersey", "grey", ["tees", "polos"], ["T-shirts", "Team wear"], "Soft, resists shrinking", "Chief value cotton: mostly cotton with polyester for stability.", { ref: "cvc" }),
    f("pc", "tees", "knit", "Poly-cotton jersey", "Typically 50% cotton, 50% polyester", [130, 190], "jersey", "stone", ["tees", "polos"], ["Workwear tees", "Uniform tops"], "Light, dries fast, low crease", "Good for uniforms and promo wear where easy care matters.", { ref: "pc" }),
    f("slub", "tees", "knit", "Slub jersey", "100% cotton, uneven yarn", [120, 180], "slub", "sand", ["tees", "vests"], ["Casual tees", "Tanks", "Henleys"], "Textured, relaxed", "Uneven yarn gives a slightly rough, vintage look."),
    f("pique", "tees", "knit", "Cotton piqué", "100% cotton", [180, 240], "pique", "navy", ["polos", "tees"], ["Polo shirts", "Golf wear"], "Textured, breathable", "The raised honeycomb texture used for polo shirts.", { ref: "pique" }),
    f("inter", "tees", "knit", "Cotton interlock", "100% cotton", [180, 260], "jerseyf", "cream", ["tees", "polos", "sets"], ["Fitted tees", "Polos", "Kids wear"], "Fine, smooth on both sides", "A double-layer knit. Stable, smooth, does not curl at the edges."),
    f("rib", "tees", "knit", "1x1 rib", "Cotton with 3 to 5% elastane", [180, 280], "rib", "oat", ["tees", "sets", "hoodies"], ["Fitted tops", "Neckbands", "Cuffs and hems"], "Stretchy, snug", "Stretches across the width and recovers. Used for fitted tops and for collars, cuffs and hems."),
    f("waffle", "tees", "knit", "Waffle knit", "Cotton or cotton-polyester", [180, 280], "waffle", "khaki", ["tees", "sweatshirts", "sets"], ["Thermal tops", "Long-sleeve tees", "Loungewear"], "Textured, warm for its weight", "A grid texture that traps air. Light and warm."),

    /* ---------- hoodies and sweatshirts ---------- */
    f("fleece", "hoodies", "knit", "Brushed fleece", "Cotton-polyester, typically 80% cotton, 20% polyester", [260, 380], "fleece", "grey", ["hoodies", "sweatshirts", "sweatpants", "sets"], ["Hoodies", "Sweatshirts", "Joggers"], "Soft and warm inside", "Smooth outside, brushed inside. The standard hoodie cloth.", { ref: "fleece" }),
    f("fleece-h", "hoodies", "knit", "Heavy brushed fleece", "100% cotton", [380, 480], "fleece", "espresso", ["hoodies", "sweatshirts", "sweatpants"], ["Heavy hoodies", "Zip hoodies", "Heavy joggers"], "Thick, heavy, holds shape", "A premium weight for boxy, structured hoodies.", { ref: "fleece-h" }),
    f("terry", "hoodies", "knit", "French terry", "100% cotton, or cotton with a little elastane", [240, 340], "terry", "sage", ["hoodies", "sweatshirts", "sweatpants", "shorts", "sets"], ["Light hoodies", "Sweatshirts", "Shorts", "Joggers"], "Smooth outside, loops inside", "Looped back, not brushed. Lighter than fleece. Also called loopback.", { ref: "terry" }),
    f("scuba", "hoodies", "knit", "Scuba and ponte", "Polyester-viscose with elastane", [250, 380], "jerseyf", "charcoal", ["hoodies", "sweatshirts", "sets", "jackets"], ["Structured sweatshirts", "Track jackets", "Sets"], "Smooth, firm, holds a clean shape", "A thick, stable double knit. Gives a sleek look with no brushed surface."),

    /* ---------- trousers, shorts and denim ---------- */
    f("twill", "bottoms", "woven", "Cotton twill", "Cotton, often with 2% elastane", [240, 340], "twill", "khaki", ["trousers", "shorts", "caps", "jackets"], ["Chinos", "Work trousers", "Shorts", "Caps"], "Smooth, firm, diagonal weave", "A strong diagonal weave. The base cloth for chinos and cargo trousers.", { ref: "twill" }),
    f("drill", "bottoms", "woven", "Cotton drill", "100% cotton", [200, 300], "twillf", "tan", ["trousers", "shorts", "jackets"], ["Workwear trousers", "Shorts", "Uniforms"], "Hard-wearing, plain", "A tougher, plainer twill used for uniforms and work wear."),
    f("canvas", "bottoms", "woven", "Cotton canvas", "100% cotton", [280, 500], "plain", "sand", ["bags", "trousers", "jackets", "caps"], ["Tote bags", "Workwear", "Jackets", "Aprons"], "Stiff, heavy, very tough", "Plain, dense weave. Softens with washing.", { ref: "canvas" }),
    f("denim", "bottoms", "woven", "Denim", "100% cotton, indigo-dyed warp", [270, 475], "denim", "denim", ["jeans", "jackets", "shorts", "vests"], ["Jeans", "Denim jackets", "Shorts"], "Sturdy, rigid at first", "Sold in ounces per square yard (8 to 14 oz is about 270 to 475 gsm)."),
    f("stdenim", "bottoms", "woven", "Stretch denim", "Cotton with 1 to 3% elastane", [270, 400], "denim", "denimD", ["jeans", "shorts"], ["Slim jeans", "Skinny jeans", "Shorts"], "Comfortable, moves with you", "Denim with elastane for stretch and recovery."),
    f("cord", "bottoms", "woven", "Corduroy", "100% cotton, or cotton with elastane", [200, 350], "cord", "rust", ["trousers", "jackets", "shorts", "caps"], ["Trousers", "Shirt jackets", "Caps"], "Soft ribbed pile", "A cut pile in ridges, called wales. Thicker wales are warmer and heavier."),
    f("techw", "bottoms", "woven", "Stretch tech woven", "Nylon or polyester with elastane", [120, 220], "twillf", "olive", ["trousers", "shorts", "jackets"], ["Travel trousers", "Joggers", "Shorts"], "Light, stretchy, dries fast", "A woven that stretches. Used for light trousers and shorts."),

    /* ---------- sports and activewear ---------- */
    f("perf", "active", "knit", "Performance knit", "100% polyester", [120, 180], "jerseyf", "navy", ["activewear", "tees", "polos", "shorts"], ["Training tees", "Team shirts", "Shorts"], "Light, moves moisture", "Polyester knit that moves sweat away from the skin and dries fast.", { ref: "perf" }),
    f("mesh", "active", "knit", "Polyester mesh", "100% polyester", [100, 160], "mesh", "grey", ["activewear", "shorts", "tees"], ["Jerseys", "Panels", "Linings"], "Open, airy", "An open knit for ventilation. Often used in panels and linings."),
    f("pe-el", "active", "knit", "Polyester-elastane", "Typically 88% polyester, 12% elastane", [200, 280], "jerseyf", "charcoal", ["activewear", "sets"], ["Leggings", "Sports tops", "Shorts"], "Smooth, stretchy", "Four-way stretch. Holds its shape after wash.", { ref: "pe-el" }),
    f("ny-el", "active", "knit", "Nylon-elastane", "Typically 75% nylon, 25% elastane", [180, 320], "jerseyf", "black", ["activewear", "sets", "shorts"], ["Leggings", "Yoga wear", "Sports bras"], "Smooth, firm, strong stretch", "A strong stretch with good recovery. Used for leggings and fitted wear.", { ref: "ny-el" }),
    f("pe-soft", "active", "knit", "Brushed soft-touch polyester", "Polyester with elastane, brushed face", [200, 300], "fleece", "wine", ["activewear", "sets"], ["Leggings", "Studio wear", "Lounge sets"], "Soft, buttery, slightly warm", "A brushed face for a soft, matt feel."),
    f("ct-el", "active", "knit", "Cotton-elastane jersey", "Typically 95% cotton, 5% elastane", [180, 240], "jersey", "sage", ["activewear", "tees", "sets"], ["Yoga wear", "Fitted tees", "Leggings"], "Soft, natural, light stretch", "Cotton comfort with some stretch. Less moisture-moving than polyester."),

    /* ---------- coats and outerwear ---------- */
    f("wool", "outer", "woven", "Wool-blend melton", "Typically 70% wool, 30% polyester", [380, 600], "felt", "charcoal", ["coats", "jackets"], ["Overcoats", "Varsity jackets", "Winter coats"], "Dense, felted, warm", "A thick wool cloth with a felted surface that does not fray. Used for coats.", { ref: "wool" }),
    f("nylon", "outer", "woven", "Nylon taffeta shell", "100% nylon", [30, 90], "smooth", "navy", ["jackets", "coats", "vests"], ["Puffer jackets", "Windbreakers", "Vests"], "Smooth, light, crisp", "A light, smooth nylon shell for padded and windproof jackets.", { ref: "nylon" }),
    f("quilt", "outer", "woven", "Quilted nylon, polyester fill", "Shell nylon, polyester fill", [180, 260], "quilt", "olive", ["jackets", "coats", "vests"], ["Quilted jackets", "Puffer coats", "Vests"], "Light, puffy, warm", "Shell, fill and lining stitched in a pattern to hold the warmth.", { ref: "quilt" }),
    f("ripstop", "outer", "woven", "Ripstop nylon", "100% nylon with reinforcing threads", [40, 120], "ripstop", "khaki", ["jackets", "vests", "bags", "shorts"], ["Light jackets", "Bags", "Shorts"], "Crisp and light", "Thicker threads in a grid stop tears from spreading."),
    f("softs", "outer", "woven", "Softshell", "Polyester woven bonded to a fleece or membrane", [200, 350], "plain", "black", ["jackets", "vests"], ["Jackets", "Vests", "Outdoor wear"], "Stretchy, wind and shower resistant", "A woven face bonded to a soft inner layer."),
    f("pack", "outer", "woven", "Polyester packcloth", "100% polyester, often coated", [200, 300], "plain", "charcoal", ["bags", "jackets"], ["Backpacks", "Duffel bags", "Utility jackets"], "Tough, stiff, water-shedding", "A strong, plain polyester used for bags and rugged shells.", { ref: "pack" }),
    f("sherpa", "outer", "knit", "Sherpa fleece", "Typically 100% polyester", [250, 420], "sherpa", "cream", ["jackets", "coats", "hoodies", "vests"], ["Teddy jackets", "Linings", "Collars"], "Fluffy, warm", "A curly pile that looks like sheepskin wool. Used as a lining or as the outside."),
    f("polar", "outer", "knit", "Polar fleece", "100% polyester, anti-pill", [150, 300], "fleece", "sage", ["jackets", "vests", "hoodies"], ["Fleece jackets", "Vests", "Linings"], "Light, warm, soft", "A light, warm polyester pile that dries fast."),
    f("wax", "outer", "woven", "Waxed cotton", "Cotton with a wax coating", [250, 400], "smooth", "mocha", ["jackets", "coats", "bags"], ["Field jackets", "Coats", "Bags"], "Stiff, water-shedding", "A coated cotton that sheds rain. Gets character with age."),
    f("gab", "outer", "woven", "Cotton gabardine", "Cotton, or cotton-polyester", [200, 320], "twillf", "camel", ["coats", "jackets", "trousers"], ["Trench coats", "Light coats", "Trousers"], "Dense, smooth, shower-resistant", "A tight twill weave used for trench coats."),

    /* ---------- sweaters and knits ---------- */
    f("knit-c", "knitwear", "knit", "Cotton knit", "100% cotton", [260, 320], "knit", "oat", ["knitwear", "beanies"], ["Sweaters", "Cardigans", "Beanies"], "Soft, breathable, relaxed", "A yarn-knitted cloth for sweaters. Lighter and cooler than wool.", { ref: "knit-c" }),
    f("knit-w", "knitwear", "knit", "Wool-acrylic knit", "Typically 50% wool, 50% acrylic", [300, 380], "knit", "wine", ["knitwear", "beanies"], ["Sweaters", "Beanies", "Scarves"], "Warm, springy", "Wool for warmth with acrylic for easier care and lower cost.", { ref: "knit-w" }),
    f("acrylic", "knitwear", "knit", "Acrylic rib knit", "100% acrylic", [240, 320], "rib", "rust", ["beanies", "knitwear"], ["Beanies", "Scarves", "Gloves"], "Soft, stretchy, wool-like", "A stretchy rib used for beanies and accessories.", { ref: "acrylic" }),

    /* ---------- shirts and light woven ---------- */
    f("poplin", "shirting", "woven", "Cotton poplin", "100% cotton", [90, 140], "plain", "cream", ["shirts", "polos"], ["Dress shirts", "Blouses", "Summer shirts"], "Light, smooth, crisp", "A fine plain weave with a smooth face.", { ref: "poplin" }),
    f("oxford", "shirting", "woven", "Cotton oxford", "100% cotton", [120, 200], "plain", "sky", ["shirts"], ["Button-down shirts", "Overshirts"], "Textured, durable", "A basket-type weave. Sturdier than poplin.", { ref: "oxford" }),
    f("linen", "shirting", "woven", "Linen and linen-cotton", "Linen, or linen-cotton blend", [120, 200], "slub", "sand", ["shirts", "shorts", "trousers"], ["Summer shirts", "Shorts", "Trousers"], "Airy, textured, creases easily", "Cool and breathable. Blends with cotton crease less.", { ref: "linen" }),
    f("flannel", "shirting", "woven", "Cotton flannel", "100% cotton, brushed", [130, 220], "plaid", "rust", ["shirts", "jackets"], ["Check shirts", "Overshirts", "Linings"], "Soft, brushed, warm", "Brushed on one or both sides for a soft, warm feel."),
    f("chambray", "shirting", "woven", "Chambray", "100% cotton", [100, 160], "plain", "denim", ["shirts"], ["Casual shirts", "Overshirts"], "Light, soft, denim look", "A light cotton with a denim-like look but a plain weave.")
  ];

  ITEMS.forEach(function (it) { it.colours = coloursFor(it); });

  G.fabrics = {
    id: "fabrics",
    title: "Fabrics and leather",
    status: "draft",
    units: UNITS,
    groups: GROUPS,
    subs: SUBS,
    items: ITEMS
  };
})();
