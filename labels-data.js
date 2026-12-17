/* Labels, patches and tags gallery list (draft). Sizes are typical ranges. The real range, sizes and prices come from
   the vendor. Colour options are sample ground colours (gallery-colours.js). Drawings: gallery-art.js. */
(function () {
  var G = (window.THR_GALLERY = window.THR_GALLERY || {}), PAL = window.THR_PAL;

  var GROUPS = [
    { id: "woven", name: "Woven labels",         blurb: "Brand labels woven in thread. The weave and the fold decide how fine and how it sits." },
    { id: "print", name: "Printed labels",       blurb: "Care, size and neck labels printed on tape or straight onto the garment." },
    { id: "patch", name: "Patches and badges",   blurb: "Raised and flat badges for sleeves, chests, caps and bags." },
    { id: "tags",  name: "Hang tags and extras", blurb: "What goes on the garment when it ships: tags, pins and side-seam flags." }
  ];

  var GROUND = ["black", "white", "navy", "charcoal", "grey", "cream", "sand", "olive", "wine", "red", "royal", "mustard"];
  var METAL = ["nickel", "brass", "gunmetal", "bnickel", "gold", "copper", "silver"];
  var CARD = ["white", "cream", "black", "navy", "olive", "sand", "wine", "mocha"];

  function l(id, group, name, comp, pat, cols, chips, spec, good, make, hand, note, extra) {
    var o = { id: id, group: group, kind: "label", name: name, comp: comp, pat: pat, colours: PAL.make(cols), colourLabel: cols === METAL ? "Finishes" : "Ground colours",
      chips: chips, spec: spec, good: good, make: make, hand: hand, note: note };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var ALL = ["tees", "hoodies", "sweatshirts", "polos", "shirts", "jackets", "coats", "knitwear", "jeans", "trousers", "activewear", "bags"];

  var ITEMS = [
    l("damask", "woven", "Damask woven label", "Fine polyester yarn woven on a jacquard loom", "lw-fine", GROUND, ["Fine detail", "Damask"],
      [["Sizes (typical)", "About 15 to 60 mm wide"], ["Material", "Polyester yarn, high thread count"], ["Detail", "Fine text and small logos hold well"], ["Feel", "Smooth, slightly shiny, soft edge"]],
      ALL, ["Neck labels", "Brand labels", "Waistband labels"], "Smooth, fine and soft",
      "The finest woven label. Small text and detailed logos stay sharp."),
    l("taffeta", "woven", "Taffeta woven label", "Polyester yarn in a plain weave", "lw", GROUND, ["Plain weave", "Taffeta"],
      [["Sizes (typical)", "About 15 to 60 mm wide"], ["Material", "Polyester yarn, plain weave"], ["Detail", "Good for bold logos and short text"], ["Feel", "Flat, firm, a little coarser"]],
      ALL, ["Brand labels", "Size labels", "Pocket labels"], "Flat, firm and economical",
      "A simple, firm woven label that suits bold logos and short text."),
    l("end-fold", "woven", "End-fold woven label", "Woven label folded under at both ends", "lw-end", GROUND, ["End fold", "Flat"],
      [["Sizes (typical)", "About 20 to 80 mm wide"], ["Fold", "Both ends turned under and sewn into the seam"], ["Use", "Labels at the back of the neck or on a pocket"], ["Feel", "Neat flat edge, ends are hidden"]],
      ALL, ["Back neck labels", "Pocket labels", "Hem labels"], "Neat flat edge",
      "Both ends fold under and get sewn into the seam, so the label lies flat and hides raw edges."),
    l("centre-fold", "woven", "Centre-fold woven label (loop)", "Woven label folded in half to make a loop", "lw-centre", GROUND, ["Centre fold", "Loop"],
      [["Sizes (typical)", "About 10 to 30 mm wide, folded in half"], ["Fold", "Folded in the middle, ends sewn into the seam"], ["Use", "A hanging loop or a brand tab on a seam"], ["Feel", "Reads from both sides"]],
      ALL, ["Neck loop labels", "Seam tabs", "Pocket tabs"], "Reads from both sides",
      "Folds in half to make a loop with the brand on both faces. Often used at a side seam or a pocket edge."),
    l("mitre-fold", "woven", "Mitre-fold woven label", "Woven label with the ends folded at an angle", "lw-mitre", GROUND, ["Mitre fold", "Angled"],
      [["Sizes (typical)", "About 20 to 60 mm wide"], ["Fold", "Ends folded at 45 degrees and sewn in"], ["Use", "Neck labels that sit under the collar"], ["Feel", "Angled ends look cut and finished"]],
      ALL, ["Neck labels", "Waistband labels"], "Angled and finished",
      "The ends fold at an angle, which gives a sharp, finished shape at the neckline."),

    l("heat", "print", "Heat-transfer neck label", "Print applied straight to the garment with heat", "heat", ["black", "white", "grey", "navy", "red", "olive"], ["Tagless", "Print"],
      [["Sizes (typical)", "About 50 to 100 mm wide"], ["Material", "Heat-transfer print, no tape"], ["Print colour", "Set by your artwork"], ["Feel", "Soft, no scratch at the neck"]],
      ["tees", "polos", "hoodies", "sweatshirts", "activewear"], ["Tagless tees", "Sportswear", "Kidswear"], "Soft, no scratch",
      "The brand and size printed straight onto the neck. No tape to scratch, so it is comfortable."),
    l("care", "print", "Printed care and content label", "Satin or cotton tape printed with care symbols and fibre content", "care", ["white", "cream", "black", "grey", "navy", "sand"], ["Care and content", "Printed tape"],
      [["Sizes (typical)", "About 25 to 50 mm wide, cut to length"], ["Material", "Printed polyester satin or cotton tape"], ["Content", "Fibre content, care symbols, country of origin"], ["Feel", "Soft satin, or natural cotton"]],
      ALL, ["Care labels", "Content labels", "Size labels"], "Soft and clear",
      "Carries fibre content, care symbols and origin. Most markets need these on the garment, and the rules differ by country, so we confirm them with you per order."),
    l("size", "print", "Size label", "Woven or printed size tab", "lw", GROUND, ["Size tab", "Woven or printed"],
      [["Sizes (typical)", "About 10 to 25 mm wide"], ["Material", "Woven label or printed tape"], ["Use", "Sewn at the neck, in a seam or at the waist"], ["Feel", "Small and flat"]],
      ALL, ["Neck size tabs", "Waist size tabs", "Hem size tabs"], "Small and flat",
      "A small tab that shows the size. It can be woven in the same style as the brand label or printed."),

    l("emb", "patch", "Embroidered patch", "Embroidered on twill, with a merrowed edge", "pemb", GROUND, ["Embroidered", "Merrowed edge"],
      [["Sizes (typical)", "About 30 to 120 mm across"], ["Edge", "Thick overlocked (merrowed) border"], ["Backing", "Sew-on, iron-on or hook-and-loop"], ["Feel", "Raised, textured, hard-wearing"]],
      ["jackets", "hoodies", "caps", "bags", "jeans", "coats"], ["Sleeves", "Chest badges", "Caps", "Bags"], "Raised and textured",
      "A classic stitched badge. Any shape, with a heavy border that keeps it from fraying."),
    l("woven-patch", "patch", "Woven patch", "Jacquard-woven badge, cut to shape", "pwoven", GROUND, ["Woven", "Flat"],
      [["Sizes (typical)", "About 30 to 100 mm across"], ["Edge", "Cut and heat-sealed, or folded"], ["Backing", "Sew-on, iron-on or hook-and-loop"], ["Detail", "Finer detail than embroidery"]],
      ["jackets", "hoodies", "caps", "bags", "jeans"], ["Chest badges", "Sleeves", "Caps"], "Flat, fine and detailed",
      "A thin, flat badge that holds fine detail better than embroidery."),
    l("pvc", "patch", "PVC or rubber patch", "Moulded PVC or rubber badge", "ppvc", ["black", "white", "navy", "grey", "olive", "red", "royal", "orange", "mustard"], ["Moulded", "Rubber"],
      [["Sizes (typical)", "About 30 to 120 mm across"], ["Material", "PVC or rubber, moulded in layers"], ["Backing", "Sew-on, heat-press or glue"], ["Feel", "Soft, raised, waterproof"]],
      ["jackets", "activewear", "bags", "caps", "coats"], ["Outdoor jackets", "Bags", "Caps"], "Raised, soft and waterproof",
      "A raised, waterproof badge with sharp edges. The colours come from a Pantone match."),
    l("silicone", "patch", "Silicone patch", "Moulded silicone badge", "ppvc", ["black", "white", "navy", "grey", "olive", "red", "royal", "orange"], ["Silicone", "Soft"],
      [["Sizes (typical)", "About 20 to 100 mm across"], ["Material", "Silicone, moulded"], ["Backing", "Heat-press or sew-on"], ["Feel", "Very soft, flexible, stretches with the cloth"]],
      ["activewear", "tees", "hoodies", "sweatshirts", "jackets"], ["Sportswear", "Stretch tops", "Caps"], "Very soft and flexible",
      "A softer, more flexible badge than PVC. A good fit for stretch fabric."),
    l("chenille", "patch", "Chenille patch", "Fuzzy loop-pile stitching on a felt base", "pchen", ["red", "royal", "navy", "forest", "black", "wine", "mustard", "grey"], ["Chenille", "Varsity"],
      [["Sizes (typical)", "About 60 to 200 mm across"], ["Material", "Chenille yarn on felt or twill"], ["Backing", "Sew-on"], ["Feel", "Fluffy, thick, retro"]],
      ["jackets", "hoodies", "sweatshirts", "coats"], ["Varsity jackets", "Hoodies", "Sweatshirts"], "Fluffy, thick, retro",
      "The thick, fuzzy letters on a varsity jacket. It suits big shapes and letters."),
    l("leather-patch", "patch", "Leather patch", "Leather or leather-look badge, debossed or printed", "pleather", ["tan", "camel", "mocha", "espresso", "black", "wine", "olive"], ["Leather", "Debossed"],
      [["Sizes (typical)", "About 30 to 100 mm"], ["Material", "Leather or leather-look"], ["Logo", "Debossed, foil or printed"], ["Backing", "Sewn on, riveted or glued"]],
      ["jeans", "trousers", "jackets", "bags", "caps"], ["Jeans waistbands", "Bags", "Caps"], "Warm and premium",
      "A patch with a premium feel. The logo is pressed or foil-stamped into the surface."),
    l("metal-badge", "patch", "Metal badge or logo plate", "Die-cast or stamped metal plate", "pmetal", METAL, ["Metal", "Plate"],
      [["Sizes (typical)", "About 15 to 80 mm"], ["Material", "Plated zinc alloy or brass"], ["Fixing", "Riveted, screwed or sewn on"], ["Logo", "Embossed, engraved or enamelled"]],
      ["bags", "jackets", "jeans", "caps", "coats"], ["Bag plates", "Jacket badges", "Cap plates"], "Heavy, solid and exact",
      "A metal logo plate. It takes engraved, embossed or enamelled detail."),

    l("hangtag", "tags", "Paper hang tag", "Card tag with a hole and a string or loop", "htag", CARD, ["Card tag", "With string"],
      [["Sizes (typical)", "About 40 x 90 mm to 60 x 120 mm"], ["Material", "Card stock, matt or gloss laminate"], ["String", "Cotton, nylon or elastic loop"], ["Print", "Full colour, foil or embossing"]],
      ALL, ["Brand tags", "Price tags", "Care tags"], "Light and printable",
      "The tag that hangs from the garment. Printed with your brand, price and care details."),
    l("tag-pin", "tags", "Plastic tag pin", "Plastic loop or barb that fixes a tag to the garment", "hpin", ["white", "black", "navy", "grey", "red"], ["Barb", "Fastener"],
      [["Sizes (typical)", "About 15 to 100 mm long"], ["Material", "Nylon or polypropylene"], ["Use", "Fixes the hang tag through the cloth"], ["Feel", "Small, secure, cheap"]],
      ALL, ["Tag fixings"], "Small and secure",
      "The thin plastic fastener that holds a hang tag to the garment. Comes in loop and barb forms."),
    l("flag", "tags", "Side-seam flag label", "Small woven label folded into a side seam", "hflag", GROUND, ["Flag", "Side seam"],
      [["Sizes (typical)", "About 15 to 25 mm, folded"], ["Fold", "Sewn into a seam so it sticks out as a flag"], ["Material", "Woven label"], ["Use", "A small brand mark on the outside of a seam"]],
      ["jeans", "trousers", "hoodies", "jackets", "activewear", "bags"], ["Pocket flags", "Seam flags", "Hem flags"], "Small brand mark",
      "A small brand tab sewn into a seam and left sticking out. A subtle way to show the brand.")
  ];

  /* the first colour is the one the card shows */
  var FIRST = { "damask": "navy", "taffeta": "wine", "end-fold": "olive", "centre-fold": "royal", "mitre-fold": "mustard", "size": "sand", "emb": "red", "woven-patch": "mustard", "flag": "red", "pvc": "orange", "silicone": "royal", "chenille": "royal", "hangtag": "cream" };
  ITEMS.forEach(function (it) {
    var f = FIRST[it.id]; if (!f) return;
    var at = -1; it.colours.forEach(function (c, i) { if (c.id === f) at = i; });
    if (at > 0) it.colours.unshift(it.colours.splice(at, 1)[0]);
  });

  G.labels = {
    id: "labels", title: "Labels, patches and tags", status: "draft", unit: "piece", groups: GROUPS, items: ITEMS,
    ui: { drawing: "Drawing", photos: "Real photos are added from vendor samples.", noun: "labels and tags", pick: "Pick a group, or search by name, garment or use.",
      make: "Used on", good: "Good for", fine: "Draft details. Sizes, backings and prices are confirmed with the vendor before they are shown as available." }
  };
})();
