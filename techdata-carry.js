/* Threadora tech pack data: caps, beanies, bags and shorts (group "carry").
   Draft starting specs written by Threadora, confirmed on the pre-production sample with the partner factory.
   The numbers match flats-carry.js: the same size M (or one-size) values and the same per-style changes. */
(function () {
  var T = window.TechData, P = T.P, OP = T.OP;
  var L4 = "4-thread overlock (ISO 514)", CS = "Coverstitch (ISO 406)", LS = "Lockstitch (ISO 301)", O3 = "3-thread overlock (ISO 504)";
  var ONE = { list: ["One size"], base: 0 };
  var CARE = ["Care label", "Printed satin care label with fibre content, size and origin", "Sewn into the inside seam"];

  /* ---------------------------------------------------------------- caps */
  T.register("cap", {
    family: "cap", fit: "One size, adjustable strap at the back", sizes: ONE, ext: [],
    pom: [
      P("A", "Crown width", "Straight across the crown at the sweatband edge, cap laid flat, strap closed", 20, 0, 0.5),
      P("B", "Crown height", "From the sweatband edge up to the top of the crown, button not included", 11, 0, 0.5),
      P("C", "Peak width", "Widest point across the peak, in a straight line", 22, 0, 0.5),
      P("D", "Peak length", "From the crown seam at the centre front to the peak edge, in a straight line", 7, 0, 0.3),
      P("E", "Head circumference, largest", "Inside the sweatband, strap fully open", 62, 0, 1),
      P("F", "Head circumference, smallest", "Inside the sweatband, strap fully closed", 54, 0, 1),
      P("G", "Strap length", "Stitched end to strap tip, strap laid flat (snap strip: the strip with the holes)", 16, 0, 0.5),
      P("H", "Strap width", "Finished strap", 2.2, 0, 0.2),
      P("I", "Sweatband height", "Finished sweatband, at the centre back", 3.5, 0, 0.3),
      P("J", "Eyelet diameter", "Outer diameter of the finished eyelet", 1, 0, 0.1),
      P("K", "Top button diameter", "Finished covered button", 2.4, 0, 0.1),
      P("L", "Back opening width", "Gap between the back panels at the sweatband edge, strap closed", 3, 0, 0.3),
      P("M", "Crown depth, front to back", "Along the sweatband edge from the front panel seam to the back, side view", 21, 0, 0.5)
    ],
    ops: [
      OP("Crown panels", LS, "10 to 12 SPI", "Panels joined with a plain seam, pressed open, taped inside, two rows of topstitching on the outside", "Panel count follows the style: six for the six-panel and dad caps, five for the five-panel and trucker. All seams meet at the top button without a gap.", [150, 120]),
      OP("Eyelets", "Eyelet set, machine", "One per panel", "Metal eyelet, 1 cm, set before the sweatband goes in. Painted to match the crown", "Eyelets sit 3.5 cm below the top button. The trucker has eyelets on the foam front only and none on the mesh.", [226, 125]),
      OP("Top button", LS, "10 to 12 SPI", "Covered button, 2.4 cm, sewn through all panels at the crown top", "Button is centred on the seam crossing. Pull test on the sample.", [200, 106]),
      OP("Peak", LS, "10 to 12 SPI", "Peak with a plastic or board insert, covered, three rows of topstitching about 0.6 cm apart", "Flat peak on the five-panel cap, curved on the others. Curve and projection are set on the sample, and the insert is bent to the shape before covering.", [236, 170]),
      OP("Sweatband", LS, "10 to 12 SPI", "Cotton sweatband, 3.5 cm, sewn inside the crown base, taped seam over the panel joins", "Inside seams are taped flat so nothing rubs on the forehead.", [214, 142]),
      OP("Back closure", LS, "10 to 12 SPI", "Strap sewn to one back panel with a bar tack. Metal slide buckle or brass buckle, or plastic snap strips on the trucker", "Strap adjusts across the range on sheet 2. Pull test on the strap, buckle and snap on the sample.", [200, 152], true),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label sewn on four sides inside the crown, at the centre back above the sweatband", "Label lies flat and does not touch the head.", [200, 142], true)
    ],
    trims: [
      ["Front buckram", "Fused woven buckram on the front panels (structured styles). None on the dad cap", "Front panels"],
      ["Peak insert", "Plastic or board insert, covered with the crown fabric", "Peak"],
      ["Sweatband", "Cotton sweatband, 3.5 cm", "Crown base, inside"],
      ["Seam tape", "Self-fabric or cotton tape, 1.2 cm, over the inside seams", "Inside the crown"],
      ["Eyelets", "Metal eyelets, 1 cm, painted to match the crown", "Each panel"],
      ["Top button", "Fabric-covered button, 2.4 cm", "Crown top"],
      ["Strap and closure", "Cloth strap 2.2 cm with a metal slide buckle, brass buckle on the dad cap, plastic snap strips 3 cm on the trucker", "Back"],
      ["Thread", "Polyester core-spun, Tex 27, topstitching Tex 40, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Inside back, above the sweatband"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Sewn into the sweatband"]
    ],
    pack: { fold: "Stack in tens with the peaks aligned, crowns stuffed with paper so they keep their shape, front facing up", ctn: 100 },
    module: [
      ["Crown shape", "Structured crowns use fused buckram on the front panels. Crown height and width are measured with the strap closed (sheet 2)"],
      ["Peak", "Insert is covered and stitched in rows. Curve and projection are set on the sample"],
      ["Strap and closure", "Strap, buckle or snap type is set on the sample. Pull strength is checked against the buyer's own test method"],
      ["Sweatband", "Cotton sweatband with taped seams. Inside seams are checked for comfort on the sample"],
      ["Embroidery", "Front panel embroidery is digitised on the sample. Backing and stitch count are set to suit the buckram or foam"]
    ]
  });
  T.registerStyle("THR-CP01", { notes: ["Structured six-panel crown with a curved peak", "Fused buckram behind the front panels so the crown holds its shape", "Six eyelets, a covered button and an adjustable strap with a metal slide buckle", "Front embroidery runs across the centre seam. Position is set on the sample"] });
  T.registerStyle("THR-CP02", { adj: { B: -1, D: 0.5 }, notes: ["Five-panel crown: one wide front panel with no centre seam", "Flat peak and a lower crown than the six-panel cap", "Clean front panel for embroidery or a patch", "Adjustable strap with a metal slide buckle and a keeper loop"] });
  T.registerStyle("THR-CP03", { adj: { B: -1, G: 1 }, notes: ["Unstructured dad cap: soft crown, no buckram", "Curved peak and a lower crown than the six-panel cap", "Cloth strap with a brass-finish buckle and a longer tail", "Washing or garment dye can be added as a design change"], extra: [["Crown shape", "Soft crown with no buckram. A light interlining can be added as an option", "Front panels"]] });
  T.registerStyle("THR-CP04", { adj: { B: 1, D: 0.5, G: -3, H: 0.8 }, notes: ["Foam front panel, twill side panels and mesh back panels", "Curved peak and a taller front than the six-panel cap", "Plastic snap closure with five positions", "Mesh does not take embroidery well, so the back print area is for a woven patch or heat transfer"], extra: [["Foam front panel", "Foam laminated to the front panel fabric. Foam grade and thickness are set on the sample", "Front panel"], ["Mesh back panels", "Polyester mesh, colour matched to the crown", "Back panels"], ["Snap strips", "Plastic snap strips, 3 cm wide, five snap positions", "Back closure"]] });

  /* ---------------------------------------------------------------- beanies */
  T.register("beanie", {
    family: "beanie", fit: "One size, stretch knit", sizes: ONE, ext: ["A"],
    pom: [
      P("A", "Width, relaxed", "Straight across the cuff, relaxed, beanie laid flat", 22, 0, 1),
      P("B", "Length", "From the crown top straight down to the bottom edge, cuff folded", 22, 0, 1),
      P("C", "Cuff or hem band height", "Finished cuff folded, or the hem band, at the centre front", 7.5, 0, 0.5),
      P("D", "Crown height above the cuff", "From the crown top down to the cuff fold", 14.5, 0, 0.8),
      P("E", "Label width", "Woven label or patch on the cuff, finished", 5, 0, 0.3),
      P("F", "Label height", "Woven label or patch on the cuff, finished", 2.2, 0, 0.2)
    ],
    ops: [
      OP("Crown closure", O3 + " or linking", "Matched to the knit gauge", "Crown closed flat, trimmed and steamed", "Closure at the crown top does not ridge or open when the beanie is stretched.", [200, 130]),
      OP("Body knit", "Rib knit, flat or circular", "Gauge and yarn count set on the sample", "1x1 or 2x2 rib, steamed to set the width", "Rib recovers after a stretch. Yarn is checked for pilling and for colour on the sample.", [160, 160]),
      OP("Cuff or hem band", L4, "Matched to the knit gauge", "Cuff folded double and tacked at the back seam, or a narrow rib hem band on the slouch beanie", "Cuff depth is the same all round. Cuff lies flat and does not roll up.", [160, 200]),
      OP("Cuff label", LS, "10 to 12 SPI", "Woven label or patch, 5 x 2.2 cm, sewn on four sides on the front cuff. Embroidery can replace it", "Label is optional. Position is set on the sample.", [235, 200]),
      OP("Back seam", O3, "Matched to the knit gauge", "Flat seam at the centre back, crown to the bottom edge", "Seam lies flat inside so it does not press on the head.", [200, 160], true),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label sewn on four sides inside the back cuff", "Label is soft-edged and lies flat.", [165, 200], true)
    ],
    trims: [
      ["Yarn", "Acrylic or wool-acrylic, count and gauge set on the sample", "Body and cuff"],
      ["Cuff label or patch", "Woven label or patch, 5 x 2.2 cm, optional", "Front cuff"],
      ["Thread", "Acrylic or polyester matched to the yarn", "Seams"],
      ["Main label", "Woven label", "Inside back cuff"],
      CARE
    ],
    pack: { fold: "Flatten with the cuff up and stack in tens. The crown is not folded", ctn: 200 },
    module: [
      ["Knit and gauge", "Gauge, yarn count and rib are set on the sample. Width is measured relaxed on sheet 2, extended on the sample"],
      ["Stretch and recovery", "Beanie is stretched to fit the head range and must recover its width. Target is set with the buyer"],
      ["Cuff", "Folded cuff with a clean edge. The cuff stays down when worn and washed"],
      ["Yarn", "Fibre content comes from the composition on sheet 4. Pilling is checked on the sample"],
      ["Decoration", "Embroidery on the cuff uses a light backing so the knit does not pucker. Woven labels are sewn on four sides"]
    ]
  });
  T.registerStyle("THR-BN01", { notes: ["Cuffed knit beanie in an acrylic rib", "Folded cuff with a woven label or embroidery on the front", "Crown closed with a flat seam", "One size, stretch to fit"] });
  T.registerStyle("THR-BN02", { adj: { A: 1, B: 6, C: -4, D: 10 }, notes: ["Slouch beanie: longer knit, relaxed fit, no cuff", "Narrow rib hem band in place of a cuff", "Front print area sits just above the hem band", "Length and fit are checked on the sample, as slouch depends on the head"] });
  T.registerStyle("THR-BN03", { adj: { A: -1, B: 1, C: 1.5, D: -0.5 }, notes: ["Ribbed beanie with a deep cuff in a wool-acrylic blend", "Heavier knit and a firmer rib than the acrylic beanies", "Yarn is checked for itch on the sample", "Deep cuff gives a larger front print area"] });

  /* ---------------------------------------------------------------- tote */
  T.register("tote", {
    family: "tote", fit: "Open tote, flat bottom, long handles", sizes: ONE, ext: [],
    pom: [
      P("A", "Bag width", "Straight across the top edge, bag laid flat", 38, 0, 1),
      P("B", "Body height", "Top edge straight down to the bottom seam, handles not included", 40, 0, 1),
      P("C", "Handle drop", "Top edge of the bag to the top of the handle held upright", 22, 0, 1),
      P("D", "Handle length", "Strap end to strap end, before stitching", 63.4, 0, 1),
      P("E", "Base depth", "Across the bottom gusset, bag laid flat", 10, 0, 0.5),
      P("F", "Handle width", "Finished strap width", 2.5, 0, 0.2),
      P("G", "Handle spacing", "Centre of one handle to the centre of the other, at the top edge", 22, 0, 0.5),
      P("H", "Top hem depth", "Finished hem, at the side", 3, 0, 0.3),
      P("I", "Handle overlap on the body", "Strap end to the top edge of the bag", 6, 0, 0.5),
      P("J", "Reinforcement box height", "Height of the box-and-cross stitching on the strap end", 5.5, 0, 0.3)
    ],
    ops: [
      OP("Handles", LS, "10 to 12 SPI", "Cotton webbing or self-fabric strap, 2.5 cm, folded and stitched on both edges", "Both handles are the same length. Strap is not twisted.", [140, 170]),
      OP("Handle reinforcement", LS, "12 to 14 SPI", "Box-and-cross stitch, 2.5 x 5.5 cm, through the strap and the bag", "The stitching holds under a pull test on the sample. Pull load is set with the buyer.", [240, 260]),
      OP("Top hem", LS, "10 to 12 SPI", "Double-turn hem, 3 cm, two rows of stitching", "Hem depth is the same all round and ends overlap at the side seam.", [150, 266]),
      OP("Side seams", L4, "10 to 12 SPI", "Joined with overlock, optional inside seam binding in cotton tape", "Binding is dashed on the drawing. It stops the canvas fraying inside the bag.", [275, 300]),
      OP("Bottom seam", LS, "10 to 12 SPI", "Bottom seam with boxed corners for a flat base, two rows of stitching", "Base is flat and the bag stands up when empty.", [170, 345]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label caught in the left side seam, 5 cm below the top", "Label lies flat. Care label is caught in the same seam.", [120, 285], true)
    ],
    trims: [
      ["Handle webbing", "Cotton webbing or self-fabric strap, 2.5 cm", "Handles"],
      ["Seam binding", "Cotton tape, optional, 1.5 cm", "Inside the side seams"],
      ["Thread", "Polyester core-spun, Tex 40, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Left side seam"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]
    ],
    pack: { fold: "Fold in half along the width, handles tucked in, stack flat in tens", ctn: 100 },
    module: [
      ["Canvas", "Weight is taken on the finished canvas. Canvas is pre-washed or sanforised if the buyer asks"],
      ["Handles", "Strap is cut to one length and sewn with a box-and-cross stitch. Load capacity is set with the buyer and checked on the sample"],
      ["Base", "Boxed corners give a flat base. Base depth is on sheet 2"],
      ["Seams", "Side seams are overlocked or bound. Optional binding is chosen on the sample"],
      ["Decoration", "Screen print or embroidery on a flat panel before the bag is sewn up, so the print area stays flat"]
    ]
  });
  T.registerStyle("THR-BG01", { notes: ["Cotton canvas tote with two long handles", "Handles are stitched with a box-and-cross reinforcement", "Flat bottom with boxed corners", "Large flat front and back for print, with a gusset strip on the side"], extra: [["Seam binding", "Optional inside binding on the side seams", "Side seams"]] });

  /* ---------------------------------------------------------------- drawstring bag */
  T.register("drawstring", {
    family: "drawstring", fit: "Flat sack with a cord closure and a small side gusset", sizes: ONE, ext: [],
    pom: [
      P("A", "Bag width", "Straight across the top edge, bag laid flat", 33, 0, 1),
      P("B", "Bag height", "Top edge straight down to the bottom seam", 42, 0, 1),
      P("C", "Channel height", "Finished cord channel, at the side", 3.5, 0, 0.3),
      P("D", "Side depth", "Across the side gusset, bag laid flat", 6, 0, 0.5),
      P("E", "Eyelet diameter", "Outer diameter of the finished eyelet", 1, 0, 0.1),
      P("F", "Cord diameter", "Round cord, finished", 0.6, 0, 0.1),
      P("G", "Cord length, each", "Cord end to cord end, before the ends are anchored. Not drawn: the cord runs inside the channel", 150, 0, 3),
      P("H", "Bottom corner radius", "Radius of the rounded bottom corner", 6, 0, 1)
    ],
    ops: [
      OP("Cord channel", LS, "10 to 12 SPI", "Channel 3.5 cm, folded and stitched twice", "Channel is wide enough for the cord to slide without catching.", [150, 100]),
      OP("Eyelets", "Eyelet set, machine", "One at each top corner", "Metal eyelet, 1 cm, set through both layers of the channel", "Eyelets are painted to match the bag. No sharp edge on the inside.", [255, 100]),
      OP("Drawcords", "Cord, knotted ends", "Two cords", "Round polyester cord, 0.6 cm, run through the channel and out at the eyelets, ends knotted or tipped", "Cord length is set on the sample so the bag closes fully and wears on the shoulders.", [250, 170]),
      OP("Side and bottom seams", L4, "10 to 12 SPI", "Overlocked and topstitched, rounded bottom corners, side gusset joined into the bottom seam", "Seams are flat and the corners are rounded evenly.", [276, 245]),
      OP("Cord anchors", LS, "12 to 14 SPI", "Cord ends sewn into the bottom corners under a 5.5 cm patch with a box-and-cross stitch", "Anchors hold under a pull test on the sample. Load is set with the buyer.", [264, 262]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label sewn on four sides on the back, below the channel", "Label lies flat.", [200, 190], true)
    ],
    trims: [
      ["Drawcord", "Round polyester cord, 0.6 cm, two cords, ends knotted or tipped", "Channel"],
      ["Eyelets", "Metal eyelets, 1 cm, painted to match", "Top corners"],
      ["Corner patches", "Self-fabric patch, 5.5 cm square", "Bottom corners"],
      ["Thread", "Polyester core-spun, Tex 40, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Back, below the channel"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Side seam"]
    ],
    pack: { fold: "Fold in half along the width, cords tucked in, stack flat in tens", ctn: 200 },
    module: [
      ["Cord and channel", "Cord length and channel width are set on the sample so the bag closes and the cord slides"],
      ["Eyelets", "Metal eyelets set through both layers, no sharp edge. Finish is set on the sample"],
      ["Cord anchors", "Box-and-cross stitch under a corner patch. Pull load is set with the buyer"],
      ["Shape", "Rounded bottom corners and a small side gusset give the bag some depth when filled"],
      ["Decoration", "Screen print or heat transfer on the flat panel before the bag is sewn up"]
    ]
  });
  T.registerStyle("THR-BG02", { notes: ["Drawstring bag in polyester packcloth", "Cord channel at the top with an eyelet at each top corner", "Two cords anchored in the bottom corners, so it wears like a light backpack", "Rounded bottom corners and one main compartment"] });

  /* ---------------------------------------------------------------- backpack */
  T.register("backpack", {
    family: "backpack", fit: "One main compartment, front zip pocket, padded straps", sizes: ONE, ext: [],
    pom: [
      P("A", "Width", "Widest point across the front panel, bag laid flat", 30, 0, 1),
      P("B", "Height", "Bottom seam straight up to the top, handle not included", 44, 0, 1),
      P("C", "Front pocket height", "Top of the pocket zip to the bottom of the pocket, at the centre", 22, 0, 0.5),
      P("D", "Depth", "Across the base gusset, bag laid flat", 15, 0, 1),
      P("E", "Front pocket width", "Straight across the front pocket", 24, 0, 0.5),
      P("F", "Strap width", "Finished padded strap", 6, 0, 0.3),
      P("G", "Top handle drop", "Top edge of the bag to the top of the handle", 4, 0, 0.3),
      P("H", "Side pocket height", "Finished stretch pocket on each side", 18, 0, 0.5),
      P("I", "Back panel height", "Padded back panel, top to bottom", 34, 0, 1),
      P("J", "Back panel width", "Padded back panel, straight across", 19, 0, 0.5),
      P("K", "Top handle width", "Centre of one handle end to the other", 8, 0, 0.3)
    ],
    ops: [
      OP("Top handle", LS, "10 to 12 SPI", "Webbing grab handle, 2 cm, stitched with a box-and-cross at both ends", "Handle lies flat and supports the packed bag on the sample.", [180, 66]),
      OP("Main zip", LS, "10 to 12 SPI", "Coil zip, two pullers, taped and stitched around the top of the main compartment", "Zip runs without snagging. Zip size and puller are set on the sample.", [150, 140]),
      OP("Front pocket and zip", LS, "10 to 12 SPI", "Zip pocket stitched on the front, bar tacks at the zip ends", "Pocket zip is covered by a short flap on the sample if needed.", [180, 240]),
      OP("Side pockets", L4, "10 to 12 SPI", "Stretch pocket sewn into the side seam, elastic top, bar tacks at the corners", "Pocket holds a bottle without bursting the seam.", [130, 235]),
      OP("Back panel", LS, "10 to 12 SPI", "Padded back panel, foam in quilted channels, mesh or fabric face", "Panel is firm enough to hold its shape and breathable on the sample.", [205, 190], true),
      OP("Shoulder straps", LS, "10 to 12 SPI", "Padded straps, foam inside, webbing edge, bar tacked top and bottom", "Straps are the same length when set. Pull test on the sample.", [160, 180], true),
      OP("Strap adjusters", LS, "12 to 14 SPI", "Slide adjuster on each strap, webbing tail, bar tack at the bottom corner", "Adjusters hold the strap in place under load.", [241, 255], true),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label sewn on four sides on the back, above the bottom seam", "Label lies flat.", [200, 245], true)
    ],
    trims: [
      ["Coil zips", "Coil zip, two pullers on the main, one on the front pocket", "Main compartment and front pocket"],
      ["Webbing", "Polypropylene or polyester webbing, 2 to 3 cm", "Handle, straps and tails"],
      ["Strap padding", "Foam, 0.8 to 1 cm, in a cover", "Shoulder straps"],
      ["Back panel padding", "Foam in quilted channels, with a mesh or fabric face", "Back panel"],
      ["Strap adjusters", "Plastic slide adjusters", "Straps"],
      ["Elastic", "Elastic band, 2 cm", "Side pocket tops"],
      ["Lining", "Polyester lining, optional", "Inside"],
      ["Thread", "Polyester core-spun, Tex 40 and Tex 70, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Back, above the bottom seam"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Inside seam"]
    ],
    pack: { fold: "Pack flat with the straps tucked in, one bag per poly bag, stack in fives", ctn: 20 },
    module: [
      ["Zips", "Coil zips with tape stitched in. Zip size, pullers and a cycle test are set on the sample"],
      ["Straps and padding", "Foam is wrapped in a cover and stitched. Strap length range is set on the sample"],
      ["Load", "Bar tacks and box stitching at stress points. Packed load is set with the buyer and checked on the sample"],
      ["Pockets", "Front zip pocket and stretch side pockets. Depth is set on the sample"],
      ["Water", "Polyester packcloth is not waterproof. A coating or a rain cover can be added as an option"]
    ]
  });
  T.registerStyle("THR-BG03", { notes: ["Backpack with one main zip compartment and a front zip pocket", "Padded shoulder straps with slide adjusters", "Stretch side pockets for bottles, a top grab handle", "Padded back panel with a quilted face"] });

  /* ---------------------------------------------------------------- duffel */
  T.register("duffel", {
    family: "duffel", fit: "Box duffel, zip top, two handles, shoulder strap", sizes: ONE, ext: [],
    pom: [
      P("A", "Length", "Straight across the bag at the widest point, bag laid flat", 55, 0, 1.5),
      P("B", "Height", "Bottom seam straight up to the top, handles not included", 28, 0, 1),
      P("C", "Handle drop", "Top edge to the top of the handle held upright", 8, 0, 0.5),
      P("D", "Depth", "Across the end panel, bag laid flat", 25, 0, 1),
      P("E", "Shoulder strap width", "Finished strap", 3.8, 0, 0.2),
      P("F", "Handle width", "Finished handle", 2.5, 0, 0.2),
      P("G", "Handle spacing", "Centre of one handle end to the other", 16, 0, 0.5),
      P("H", "End pocket width", "Straight across the end pocket", 20, 0, 0.5),
      P("I", "End pocket height", "Top of the zip to the bottom of the pocket", 18, 0, 0.5),
      P("J", "Base panel height", "Height of the reinforced base panel", 6, 0, 0.3),
      P("K", "Top zip length", "Zip tape end to end, closed", 49, 0, 1)
    ],
    ops: [
      OP("Top zip", LS, "10 to 12 SPI", "Coil zip along the top, two pullers, taped on both sides", "Zip opens fully without catching on the corners.", [130, 150]),
      OP("Carry handles", LS, "10 to 12 SPI", "Webbing handles, 2.5 cm, box-and-cross stitch at both ends, a hand wrap in the same fabric", "Both handles are the same length. Pull load is set with the buyer.", [175, 130]),
      OP("Shoulder strap and clips", LS, "12 to 14 SPI", "Detachable strap with a padded section, 3.8 cm, swivel clips clipped to metal D-rings", "Clips and rings are checked on the sample. Strap length is adjustable.", [120, 105]),
      OP("End panel", L4, "10 to 12 SPI", "End panel sewn to the body with an overlocked and topstitched seam, zip pocket on the outside", "End pockets are on the sides of the bag. They show on the end view.", [124, 190]),
      OP("Base panel", LS, "10 to 12 SPI", "Reinforced base panel in the same fabric, two rows of stitching", "Base keeps its shape when packed and stands up empty.", [240, 250]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label sewn on four sides on the back, low on the left", "Label lies flat.", [160, 245], true)
    ],
    trims: [
      ["Coil zips", "Coil zip, two pullers, on the top and on each end pocket", "Top and end pockets"],
      ["Webbing", "Cotton or polyester webbing, 2.5 cm for the handles and 3.8 cm for the strap", "Handles and shoulder strap"],
      ["Strap pad", "Foam pad in a cover, on the shoulder strap", "Shoulder strap"],
      ["Clips and D-rings", "Metal swivel clips and D-rings", "Strap ends and end panels"],
      ["Lining", "Polyester lining, optional", "Inside"],
      ["Thread", "Polyester core-spun, Tex 40 and Tex 70, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Back, low on the left"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Inside seam"]
    ],
    pack: { fold: "Fold flat with the strap inside, one bag per poly bag", ctn: 10 },
    module: [
      ["Zips", "Coil zips with tape stitched in. Zip size, pullers and a cycle test are set on the sample"],
      ["Handles and strap", "Box-and-cross stitch at the ends of the handles. Strap clips and rings are checked on the sample"],
      ["Load", "Packed load is set with the buyer and checked on the sample"],
      ["Shape", "Base panel and end panels give the box shape. Depth is on sheet 2"],
      ["Canvas", "Heavy canvas is pre-washed if the buyer asks. Stitch density is lowered a little so the seams lie flat"]
    ]
  });
  T.registerStyle("THR-BG04", { notes: ["Box duffel in heavy cotton canvas with a zip top", "Two carry handles and a detachable shoulder strap with clips", "A zip pocket on each end panel", "Reinforced base panel"] });

  /* ---------------------------------------------------------------- shorts */
  T.register("shorts", {
    family: "shorts", fit: "Straight leg, regular rise", ext: [],
    pom: [
      P("A", "Waist, relaxed", "Straight across the top of the waistband, closed", 40, 2, 1),
      P("B", "Outseam", "Top of the waistband along the side seam to the hem", 48, 1, 1),
      P("C", "Leg opening", "Straight across the hem", 27.5, 0.6, 0.5),
      P("D", "Hip", "Straight across, 18 cm below the top of the waistband", 55, 2, 1),
      P("E", "Front rise", "Crotch seam to the top of the waistband, centre front", 28, 0.5, 0.5),
      P("F", "Back rise", "Crotch seam to the top of the waistband, centre back", 37, 0.5, 0.5),
      P("G", "Thigh", "Straight across, 2.5 cm below the crotch seam", 28.5, 1.2, 0.6),
      P("H", "Inseam", "Crotch seam along the inside leg to the hem", 20, 0.5, 0.6),
      P("I", "Waistband height", "Finished waistband", 3.5, 0, 0.2),
      P("J", "Side pocket opening", "Along the pocket opening, in a straight line", 16, 0.3, 0.5),
      P("K", "Hem depth", "Finished hem", 3, 0, 0.3)
    ],
    ops: [
      OP("Waistband", LS, "10 to 12 SPI", "Woven styles: 3.5 cm interlined waistband with belt loops. Knit styles: folded waistband with 3 to 5 cm elastic stitched in at the side seams", "Waistband lies flat and does not roll. Elastic cannot twist.", [140, 40]),
      OP("Waist closure", LS, "12 to 14 SPI", "Woven styles: zip fly with a J-stitch and one button. Knit styles: flat drawcord with two eyelets at the front", "Zip pulls smoothly on the facing. Drawcord length and eyelet finish are set on the sample.", [214, 40]),
      OP("Side pockets", LS, "10 to 12 SPI", "Woven styles: slanted front pockets. Knit styles: in-seam side pockets. Pocketing bag, bar tacks at both ends of the opening", "Opening lies flat and does not gape.", [130, 100]),
      OP("Side seam", L4, "10 to 12 SPI", "Overlocked, pressed open on woven styles", "Care label caught in the left side seam inside the waistband.", [90, 140]),
      OP("Inseam and crotch", L4, "10 to 12 SPI", "Overlocked and topstitched, crotch seam reinforced with a second row", "Crotch seam has to stay strong under strain.", [200, 130]),
      OP("Hem", LS, "10 to 12 SPI", "Woven styles: turned and blind-stitched, 3 cm. Knit styles: coverstitch, split at the side seam on the training short", "Hem depth is the same on both legs. Split ends in a bar tack.", [140, 218]),
      OP("Back pockets and label", LS, "10 to 12 SPI", "Chino and cargo: two welt pockets with bar tacks. All styles: main label inside the back waistband, centre back", "Fleece and training shorts have the label only, no back pockets.", [200, 66], true)
    ],
    trims: [
      ["Waistband interlining or elastic", "Woven styles: woven or knit interlining, 3.5 cm. Knit styles: woven or knit elastic, 3 to 5 cm", "Waistband"],
      ["Zip and button", "Woven styles only: metal or coil zip, 14 cm, one metal or corozo button", "Fly and waistband"],
      ["Drawcord and eyelets", "Knit styles only: flat drawcord with tipped ends, two eyelets", "Waistband front"],
      ["Pocketing", "Cotton or poly-cotton pocketing, plain white or matched", "Side pockets"],
      ["Belt loops", "Woven styles only: same fabric, 5 loops", "Waistband"],
      ["Thread", "Polyester core-spun, Tex 27 and Tex 40, matched to the fabric", "All seams"],
      ["Main label", "Woven or printed label", "Inside back waistband"],
      ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]
    ],
    pack: { fold: "Fold in half along the crease and again in half, waistband outside", ctn: 40 },
    module: [
      ["Rise", "Front and back rise are measured from the reference points drawn on sheet 2"],
      ["Waistband", "Woven styles: interlined, 3.5 cm, belt loops with bar tacks. Knit styles: elastic 3 to 5 cm with a flat drawcord. Waist is recorded relaxed on sheet 2, and extended on the sample for the knit styles"],
      ["Pockets", "Slanted front pockets and back welt pockets on woven styles, in-seam pockets on knit styles. Bag shape and depth are set on the sample"],
      ["Hem", "Blind hem on woven styles, coverstitch on knit styles. Leg length is the same on both legs"],
      ["Stitch density", "10 to 12 stitches per inch on the seams, finer on the fly"]
    ]
  });
  T.registerStyle("THR-SR01", { notes: ["Straight-leg chino short with a zip fly and button", "Slanted front pockets and two back welt pockets", "Belt loops in the same fabric, hem is blind-stitched", "Outseam is about 48 cm in size M"] });
  T.registerStyle("THR-SR02", { adj: { B: 4, C: 2, D: 1, G: 2, H: 4 }, notes: ["Chino cut with a flap patch pocket on each leg", "Pocket size and flap closure are confirmed on the sample", "Extra bar tacks at the cargo pocket corners and flap", "Longer leg than the chino short, outseam about 52 cm"], extra: [["Cargo pockets", "Patch pocket with flap, 14 cm wide, 15 cm deep, one on each leg", "Outside thigh"]] });
  T.registerStyle("THR-SR03", { adj: { A: -2, B: -2, C: 1, D: 3, E: 1, F: 1, G: 2.5, H: -3, I: 1.5, J: 1, K: 0.5 }, notes: ["Fleece short with an elastic waistband and a flat drawcord", "In-seam side pockets, bar tacked at both ends", "Brushed fleece inside, plain hem with coverstitch", "Extended waist is recorded on the sample"] });
  T.registerStyle("THR-SR04", { adj: { A: -3, B: -3, D: -1, E: -1, F: -1, G: -0.5, H: -2, I: 0.5, J: -1, K: -0.5 }, notes: ["Light training short in a performance knit", "Elastic waistband with a flat drawcord and in-seam side pockets", "Split hem at the side seam, ending in a bar tack", "Check show-through when the fabric is stretched, and choose sublimation or a thin DTF for print"], extra: [["Stretch recovery", "Elastane in the knit and elastic in the waistband. Recovery is checked on the sample", "Whole garment"]] });

  /* ---------------------------------------------------------------- bottoms variants of the built-in trouser */
  T.registerStyle("THR-P06", { adj: { G: 6, H: 6, C: 5, D: 2 }, notes: ["Wide leg in heavier twill, wide from the thigh down", "Thigh, knee and leg opening are well above the straight trousers", "Zip fly and button, slanted front pockets", "Hem is blind-stitched, with extra length allowed for the drop of the wide leg"] });
  T.registerStyle("THR-P07", { notes: ["Straight leg in heavy twill with a flap patch pocket on each leg", "Zip fly, slanted front pockets and two back pockets", "Pocket size and flap closure are confirmed on the sample", "Extra bar tacks at the cargo pockets"], extra: [["Cargo pockets", "Patch pocket with flap, 16 cm wide, 18 cm deep, one on each leg", "Outside thigh"]] });
})();
