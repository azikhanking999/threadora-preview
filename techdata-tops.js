/* Threadora tech pack data: kinds for group "tops" (polo, henley, tank, shirt, shirt-os, shirt-camp) and the per-style
   changes for the built-in kinds. Everything here is a DRAFT starting spec written by Threadora. It is confirmed (or changed)
   on the pre-production sample with the partner factory. No test result, certificate or price is implied.
   The cm numbers match the drawings in flats-tops.js: the size M value of each letter is the value drawn. */
(function () {
  var T = window.TechData; if (!T) return;
  var P = T.P, OP = T.OP;
  var L4 = "4-thread overlock (ISO 514)", CS = "Coverstitch (ISO 406)", LS = "Lockstitch (ISO 301)", FL = "Flatlock (ISO 607)";
  var BTN = "Button sewing and buttonhole machine";
  var SPI = "10 to 12 SPI", WSPI = "14 to 16 SPI";

  var HOW = {
    chest: "Straight across, 2.5 cm below the armhole point, garment laid flat",
    length: "From high point of shoulder (next to the neck) straight down to the hem",
    shoulder: "Shoulder point to shoulder point, across the back",
    armhole: "Shoulder point straight down to the underarm point",
    sleeve: "Shoulder point along the sleeve centre to the sleeve opening",
    bicep: "2.5 cm below the armhole point, across the sleeve",
    hem: "Straight across the finished hem, relaxed",
    neckw: "Neck seam to neck seam, straight across, relaxed",
    fneck: "High point of shoulder down to the front neck seam",
    bneck: "High point of shoulder down to the back neck seam"
  };
  var LABEL = [["Main label", "Woven or printed neck label, Threadora or the buyer's own", "Centre back neck"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]];
  var THREAD = ["Thread", "Polyester core-spun, Tex 27 for overlock and coverstitch, matched to the fabric", "All seams"];
  var WTHREAD = ["Thread", "Polyester core-spun, Tex 27, matched to the fabric. Tex 40 for topstitching on heavier cloth", "All seams"];

  /* ===================== POLO ===================== */
  T.register("polo", {
    family: "polo",
    fit: "Regular fit, folded collar, two-button placket, side vents",
    pom: [
      P("A", "Chest width", HOW.chest, 54, 2, 1),
      P("B", "Body length", HOW.length, 72, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 46, 1.2, 0.5),
      P("D", "Armhole drop", HOW.armhole, 24, 0.8, 0.5),
      P("E", "Sleeve length", "Shoulder point along the sleeve centre to the sleeve opening, rib cuff included", 22, 0.8, 0.5),
      P("F", "Sleeve opening, relaxed", "Straight across the finished rib cuff or sleeve hem", 17.5, 0.7, 0.5),
      P("G", "Bicep width", HOW.bicep, 19.5, 0.8, 0.5),
      P("H", "Hem width", HOW.hem, 54, 2, 1),
      P("I", "Neck width", "Neck seam to neck seam, straight across, collar not included", 18, 0.3, 0.5),
      P("J", "Front neck drop", HOW.fneck + " at the centre front", 7.5, 0.2, 0.3),
      P("K", "Placket length", "Neck seam at the centre front down to the end of the placket", 17, 0, 0.3),
      P("L", "Collar height at back", "Neck seam at the centre back up to the top of the collar, collar standing", 8, 0, 0.3),
      P("M", "Cuff or sleeve hem height", "Finished rib cuff, or finished sleeve hem on the performance polo", 2.5, 0, 0.2),
      P("N", "Side vent height", "From the hem up to the top of the vent, along the side seam", 8, 0, 0.5)
    ],
    ops: [
      OP("Collar", L4, SPI, "Flat-knit collar or self-fabric collar, set to the neck opening with overlock and taped inside the neck", "Collar points are even and lie flat when buttoned. The collar does not curl or twist.", [150, 110]),
      OP("Placket", LS, SPI, "Two-button placket, 3 cm wide, topstitched on both edges with a box stitch at the lower end", "Placket is straight, not twisted, and the two sides are equal. Length is on sheet 2.", [206, 150]),
      OP("Buttons", BTN, "Per machine", "Two 4-hole buttons, thread shank, buttonholes bar-tacked at the ends", "Button size, colour and finish are confirmed at the sample.", [200, 170]),
      OP("Shoulder seam", L4, SPI, "Self-fabric tape, 1 cm, taped from neck point to shoulder point. Flatlock (ISO 607), seam to the outside, on the performance polo (THR-PL02)", "Seam sits slightly to the back. Tape is stitched in the same operation.", [128, 108]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm. Dropped shoulder on the boxy polo (THR-PL04).", [96, 150]),
      OP("Side seam and vent", L4, SPI, "Straight side seam. Vent of 8 cm: edges turned and topstitched, bar tack at the top of the vent. Flatlock, seam to the outside, on THR-PL02", "Vent lies flat and does not gape. Care label caught in the left side seam, 15 cm above the hem.", [101, 330]),
      OP("Sleeve cuff", "4-thread overlock (ISO 514) for rib, coverstitch (ISO 406) for a hem", SPI, "Rib cuff, 1x1 rib with elastane, joined with overlock. The performance polo (THR-PL02) has a hemmed sleeve, coverstitch on the outside, and no rib", "Rib recovers fully after a stretch. The long-sleeve polo (THR-PL03) has a 6 cm rib cuff.", [330, 190]),
      OP("Body hem", CS, SPI, "Single turn, 2.5 cm, coverstitch on the outside, stopped at the side vents", "Hem ends overlap 1 cm at the vent and are finished flat.", [250, 360]),
      OP("Main label", LS, SPI, "Woven main label, centre back neck, sewn on all four sides", "Label sits under the collar, 1 cm below the neck seam.", [200, 110], true)
    ],
    trims: [["Collar", "Flat-knit collar or self-fabric collar, matched to the body colour, with a light interlining in the collar stand", "Neck"], ["Cuff rib", "1x1 rib with elastane, matched to the body colour. Not used on the performance polo, which has a hemmed sleeve", "Sleeve cuffs"], ["Neck tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"], ["Placket interlining", "Light knit or fusible interlining, 3 cm", "Placket"], ["Buttons", "Two 4-hole buttons, colour matched, finish confirmed at the sample", "Placket"], THREAD, LABEL[0], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    ext: ["F"],
    pack: { fold: "Button the placket, fold in thirds with the collar flat, front facing up, length 30 cm", ctn: 40 },
    module: [["Collar", "Collar height and collar spread are checked on the sample. The collar must lie flat and not curl after a wash"], ["Placket", "Placket length is on sheet 2. Buttonholes are cut in line with the placket, and the box stitch holds at the lower end"], ["Buttons", "Two 4-hole buttons. The button strength and fastness are checked on the sample, with the method set by the buyer"], ["Cuff and collar rib", "1x1 rib with elastane. Relaxed and extended cuff widths are recorded on sheet 2"], ["Side vents", "Vent edges are turned and topstitched, with a bar tack at the top of the vent"], ["Piqué or performance knit", "Piqué is measured relaxed after the wash. Performance knit is checked for flatlock seam alignment"]]
  });
  T.registerStyle("THR-PL01", {
    notes: ["Classic piqué polo with a folded collar and a two-button placket", "Short sleeve with 2.5 cm rib cuffs and 8 cm side vents", "Left chest print sits to the right of the placket", "Piqué collar is set to lie flat and keeps its shape after the wash"]
  });
  T.registerStyle("THR-PL02", {
    adj: { A: -1, H: -1, F: 1.5, M: -0.5 },
    notes: ["Light performance knit polo for teams and golf", "Flatlock seams at the shoulders and the sides, hemmed sleeve with no rib", "Slimmer body than the piqué polo", "Moisture-wicking finish is requested on the fabric", "Sublimation suits light colours on this polyester cloth. Check the collar and placket for show-through"],
    extra: [["Flatlock seams", "Flatlock (ISO 607) on the shoulder seams and the side seams, seam to the outside", "Shoulders and sides"]]
  });
  T.registerStyle("THR-PL03", {
    adj: { E: 40, F: -9, G: 0.5, M: 3.5 },
    notes: ["Piqué polo with long sleeves and 6 cm rib cuffs", "Sleeve length is graded by 0.8 cm per size, checked in the size set", "Same collar, placket and side vents as the short-sleeve polo"],
    extra: [["Long-sleeve rib cuff", "1x1 rib with elastane, 6 cm finished, opening 8.5 cm relaxed", "Sleeve cuffs"]]
  });
  T.registerStyle("THR-PL04", {
    adj: { A: 4, H: 4, C: 4, B: -3, D: 2, E: 1, F: 2, G: 1.5 },
    notes: ["Boxy fashion polo: dropped shoulder, wider body and a shorter length", "Heavier piqué holds the boxy shape", "Rib cuffs and side vents as on the classic polo", "Left chest print sits to the right of the placket"]
  });

  /* ===================== HENLEY ===================== */
  T.register("henley", {
    family: "henley",
    fit: "Regular fit, straight body, round neck with a three-button placket",
    pom: [
      P("A", "Chest width", HOW.chest, 52, 2, 1),
      P("B", "Body length", HOW.length, 71, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 45, 1.2, 0.5),
      P("D", "Armhole drop", HOW.armhole, 23, 0.8, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 21, 0.7, 0.5),
      P("F", "Sleeve opening, relaxed", "Straight across the finished sleeve hem", 17.5, 0.7, 0.5),
      P("G", "Bicep width", HOW.bicep, 18.5, 0.8, 0.5),
      P("H", "Hem width", HOW.hem, 52, 2, 1),
      P("I", "Neck width", HOW.neckw, 18, 0.3, 0.5),
      P("J", "Front neck drop", HOW.fneck + " at the centre front, to the end of the rib", 8.5, 0.2, 0.3),
      P("K", "Back neck drop", HOW.bneck, 2.2, 0, 0.3),
      P("L", "Neck rib height", "Finished rib, measured at the centre front", 2, 0, 0.2),
      P("M", "Placket length", "Front neck seam at the centre front down to the end of the placket", 12, 0, 0.3),
      P("N", "Placket width", "Finished placket, edge to edge", 3, 0, 0.2)
    ],
    ops: [
      OP("Neck rib", L4, SPI, "Rib attached with overlock, topstitched on the inside neck tape with coverstitch", "Rib cut 85 to 88 percent of the neck opening so it lies flat. The rib ends on each side of the placket.", [200, 100]),
      OP("Placket", LS, SPI, "Self-fabric placket, 3 cm wide and 12 cm long, facing on the inside, topstitched on both edges, box stitch at the lower end", "Placket is straight and the two sides are equal. Light interlining keeps it flat.", [194, 120]),
      OP("Buttons", BTN, "Per machine", "Three 4-hole buttons, thread shank, buttonholes bar-tacked at the ends", "Button size, colour and finish are confirmed at the sample.", [200, 130]),
      OP("Shoulder seam", L4, SPI, "Self-fabric tape, 1 cm, taped from neck point to shoulder point", "Seam sits slightly to the back. Tape is stitched in the same operation.", [128, 100]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [96, 150]),
      OP("Side seam", L4, SPI, "One piece with the sleeve underarm seam, straight, no twist", "Care label caught in the left side seam, 15 cm above the hem.", [101, 300]),
      OP("Sleeve hem", CS, SPI, "Single turn, 2 cm, coverstitch on the outside", "Even hem depth. No tunnelling or skipped stitches.", [350, 190]),
      OP("Body hem", CS, SPI, "Single turn, 2.5 cm, coverstitch on the outside", "Hem ends overlap 1 cm at the side seam and are finished flat.", [200, 380]),
      OP("Main label", LS, SPI, "Woven main label, centre back neck, sewn on all four sides", "Label sits 1 cm below the rib.", [200, 90], true)
    ],
    trims: [["Neck rib", "Self-fabric 1x1 rib, 2 cm finished", "Neck"], ["Neck tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"], ["Placket interlining", "Light knit or fusible interlining, 3 cm", "Placket"], ["Buttons", "Three 4-hole buttons, colour matched, finish confirmed at the sample", "Placket"], THREAD, LABEL[0], LABEL[1]],
    ext: ["I"],
    pack: { fold: "Button the placket, fold in thirds, length 30 cm, front facing up, label visible", ctn: 60 },
    module: [["Neck rib", "1x1 rib, 2 cm finished, cut 85 to 88 percent of the neck opening, with elastane for recovery"], ["Placket", "Placket is 12 cm long and 3 cm wide. It must lie flat and not pull the rib"], ["Buttons", "Three 4-hole buttons. Fastness of the buttons is checked on the sample"], ["Neck stretch test", "Head opening is stretched to its limit on the sample and must recover. With the placket open the opening is measured separately"], ["Spirality", "Side seams stay straight after wash. Target within 5 percent (sheet 6)"]]
  });
  T.registerStyle("THR-T12", {
    notes: ["Round neck with a 12 cm placket and three buttons", "Rib neck is cut to lie flat on both sides of the placket", "Short sleeve with a plain hem", "Chest print sits to the right of the placket"]
  });

  /* ===================== CROPPED SHERPA HOODIE ===================== */
  T.register("hoodie-sherpa", {
    family: "hoodie-sherpa",
    fit: "Cropped fit, dropped shoulder, balloon sleeve",
    /* draft numbers read off the client's drawing at 8 drawing units to 1 cm, then confirmed on the sample */
    pom: [
      P("A", "Chest width", HOW.chest, 50, 2, 1.2),
      P("B", "Body length", HOW.length, 52, 1.2, 1),
      P("C", "Across shoulder (dropped)", HOW.shoulder, 56, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 29, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 67, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff", 11, 0.4, 0.4),
      P("G", "Sleeve width, widest point", "Straight across the sleeve at its widest point, flat", 18, 0.8, 0.6),
      P("H", "Hem width, cord loose", "Straight across the finished hem casing, drawcord loose", 50, 2, 1),
      P("I", "Hood height", "Neck seam at centre front to the top of the hood, flat", 36, 0.5, 0.6),
      P("J", "Hood width", "Widest point of the hood, flat", 29, 0.5, 0.5),
      P("K", "Hem casing height", "Finished casing, edge to edge", 5, 0, 0.3),
      P("L", "Cuff rib height", "Finished rib", 10, 0, 0.3)
    ],
    ops: [
      OP("Hood", L4, SPI, "Two-layer hood, outer and lining, centre seam taped, front panels folded to cross over at the centre", "Lining is the same pile fabric. Crossover panels are folded and held in the neck seam.", [232, 262]),
      OP("Drop shoulder seam", L4, SPI, "Self-fabric tape, 1 cm. The sleeve is set straight onto the body", "Dropped shoulder. The seam sits on the upper arm, not on the shoulder point.", [140, 412]),
      OP("Side seam", L4, SPI, "Straight, no twist", "Care label caught in the left side seam, 15 cm above the casing.", [166, 560]),
      OP("Sleeve gather", L4, SPI, "Sleeve gathered evenly over the rib cuff", "Gathers are even on both sleeves and do not pucker the pile.", [82, 866]),
      OP("Rib cuff", L4, SPI, "1x1 rib with elastane, joined with overlock", "Rib recovers fully after a stretch.", [640, 912]),
      OP("Hem casing", LS, SPI, "Casing turned and topstitched on both edges, hem gathered by the drawcord", "Casing is stitched flat so the drawcord runs freely.", [481, 690]),
      OP("Drawcord", LS, SPI, "Round drawcord threaded through the casing, cord, toggle and loop at the centre front", "Cord length, toggle and end finish are confirmed at the sample.", [364, 735])
    ],
    trims: [["Rib", "1x1 rib with elastane, matched to the body colour", "Cuffs"], ["Hood lining", "Same pile fabric as the body", "Hood"], ["Drawcord", "Round cotton or polyester cord with a toggle, length confirmed at the sample", "Hem casing"], ["Thread", "Polyester core-spun, Tex 27 and Tex 40 for topstitching, matched to the fabric", "All seams"], ["Main label", "Woven or printed neck label", "Centre back, inside hood seam"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    ext: ["F"],
    pack: { fold: "Fold in half and then in thirds, 30 x 40 cm, hood tucked, pile outwards, front facing up", ctn: 16 },
    module: [["Pile fabric", "Pile height and weight are set on the approved sample. Weight is taken on the finished fabric"], ["Pile direction", "Pile runs the same way on every piece. Direction is marked on the pattern and checked at cutting"], ["Hood", "Two-layer hood, lining in the same fabric, front panels folded to cross over. Hood height is measured with the hood folded in half (sheet 2)"], ["Hem casing and drawcord", "Casing is 5 cm finished. Cord length, toggle and end finish are set on the sample, as no published norm exists"], ["Cuff rib", "1x1 rib with elastane. Relaxed and extended widths are recorded on sheet 2"], ["Shedding and pilling", "Loose fibres are checked after sewing and after wash. Pilling is graded on the pile face"]]
  });
  T.registerStyle("THR-H11", {
    notes: ["The back view is drawn plain, assumed from the front, until the sample shows more", "Cropped body, 52 cm long in size M, so the hem sits near the waist", "Pile fleece (sherpa style) for body, sleeves and hood, with the pile running the same way on every piece", "Dropped shoulder and a full balloon sleeve gathered over a rib cuff", "Hem casing gathered by a drawcord with a toggle at the centre front. There is no pocket on this style", "Fabric weight, pile height and the finished look are set on the approved sample"],
    extra: [["Pile direction", "All pieces are cut with the pile running the same way. Direction is marked on the pattern and checked at cutting", "All panels"]]
  });

  /* ===================== TANK ===================== */
  T.register("tank", {
    family: "tank",
    fit: "Regular fit, straight body, sleeveless, wide straps",
    pom: [
      P("A", "Chest width", HOW.chest, 50, 2, 1),
      P("B", "Body length", HOW.length, 68, 1.5, 1),
      P("C", "Across strap, outer edges", "Outer edge of one strap to the outer edge of the other, at the shoulder seam", 35, 0.7, 0.5),
      P("D", "Armhole drop", "High point of shoulder straight down to the underarm point", 25, 0.8, 0.5),
      P("E", "Strap width", "Across the strap at the shoulder seam", 8, 0.2, 0.3),
      P("F", "Neck width", HOW.neckw, 19, 0.3, 0.5),
      P("G", "Front neck drop", HOW.fneck, 9, 0.2, 0.3),
      P("H", "Hem width", HOW.hem, 50, 2, 1),
      P("I", "Back neck drop", HOW.bneck, 2.5, 0, 0.3),
      P("J", "Neck rib height", "Finished rib, measured at the centre front", 1.5, 0, 0.2),
      P("K", "Armhole binding width", "Finished binding", 1.2, 0, 0.2),
      P("L", "Hem depth", "Finished hem, single turn", 2.5, 0, 0.2)
    ],
    ops: [
      OP("Neck rib", L4, SPI, "Rib attached with overlock, topstitched on the inside neck tape with coverstitch", "Rib cut 85 to 88 percent of the neck opening so it lies flat. Neck rib recovers after stretching.", [200, 100]),
      OP("Armhole binding", CS, SPI, "Self-fabric binding, 1.2 cm finished, folded and attached with a coverstitch binder", "Binding lies flat and is not stretched in, so the armhole does not gape or pull.", [130, 150]),
      OP("Shoulder seam", L4, SPI, "Self-fabric tape, 1 cm, taped across the strap from neck to armhole", "Seam sits slightly to the back. Tape is stitched in the same operation.", [150, 100]),
      OP("Side seam", L4, SPI, "Straight, from the armhole binding to the hem, no twist", "Care label caught in the left side seam, 15 cm above the hem.", [100, 300]),
      OP("Body hem", CS, SPI, "Single turn, 2.5 cm, coverstitch on the outside", "Hem ends overlap 1 cm at the side seam and are finished flat.", [200, 370]),
      OP("Main label", LS, SPI, "Woven main label, centre back neck, sewn on all four sides", "Label sits 1 cm below the rib.", [200, 90], true)
    ],
    trims: [["Neck rib", "Self-fabric 1x1 rib, 1.5 cm finished", "Neck"], ["Armhole binding", "Self-fabric binding, 1.2 cm finished", "Armholes"], ["Neck tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"], THREAD, LABEL[0], LABEL[1]],
    ext: ["F"],
    pack: { fold: "Fold in thirds, length 28 cm, front facing up, label visible", ctn: 80 },
    module: [["Neck rib", "1x1 rib, 1.5 cm finished, cut 85 to 88 percent of the neck opening, with elastane for recovery"], ["Armhole binding", "Binding is 1.2 cm finished. It must lie flat and not stretch out after the wash"], ["Straps", "Strap width is set on sheet 2. Wide straps keep the neck and armhole edges away from the skin line"], ["Neck stretch test", "Head opening is stretched to its limit on the sample and must recover"], ["Spirality", "Side seams stay straight after wash. Target within 5 percent (sheet 6)"]]
  });
  T.registerStyle("THR-T08", {
    notes: ["Crew neck tank with 8 cm straps", "Rib neck and self-fabric armhole binding", "Straps are small print areas, about 4.5 x 9 cm. Use the front, the back or the left chest for bigger prints", "Combed single jersey, regular body"]
  });

  /* ===================== SHIRTS (woven) ===================== */
  var SHIRT_PACK = { fold: "Button the placket and the collar button, fold the sleeves behind, fold in thirds with a collar support, front facing up, 28 x 38 cm", ctn: 30 };
  var SHIRT_MODULE = [["Collar", "Collar height, collar points and the stand are measured on sheet 2. Interlining is fused flat, with no bubbles after the wash"], ["Placket", "Placket width is 3.2 cm on the banded placket. Buttonholes are cut along the placket and bar-tacked"], ["Buttons", "4-hole buttons spaced about 9.5 cm apart. Button strength and fastness are checked on the sample, with the method set by the buyer"], ["Cuffs and sleeve placket", "Cuff is interlined and topstitched all round. The sleeve placket has a bar tack at the top"], ["Seams", "Felled or overlocked and pressed. No puckering at the yoke, the armhole or the collar"], ["Woven fabric", "Shrinkage, shade and weight are checked per roll. Seam slippage is checked on the sample"]];
  var SHIRT_FIT = "Regular fit, point collar, long sleeve with a cuff";
  var WOVEN_TRIMS = function (extraButtons) { return [["Interlining", "Fusible interlining, light, in the collar leaves, the stand, the cuffs and the placket", "Collar, stand, cuffs, placket"], ["Buttons", extraButtons, "Placket, collar stand and cuffs"], WTHREAD, ["Main label", "Woven or printed neck label", "Inside back neck, under the collar"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"], ["Spare buttons", "One spare button on a card, in the pack", "Inside pack"]]; };
  var BTN_TXT = "4-hole buttons, colour matched, finish confirmed at the sample";
  var SHIRT_OPS = function (hemText) {
    return [
      OP("Collar", LS, WSPI, "Collar leaves with interlining, turned and topstitched 0.5 cm from the edge. A button-down collar (THR-SH01) has a button and buttonhole at each point", "Collar points are equal and lie flat. Collar stays are optional and sit in hidden pockets.", [140, 110]),
      OP("Collar stand and button", LS, WSPI, "Interlined collar stand set to the neck with the collar leaves, top button and buttonhole on the stand", "Stand sits at the same height all round and the collar button fastens without pulling.", [200, 102]),
      OP("Front placket", LS, WSPI, "Banded placket, 3.2 cm, folded and topstitched on both edges. THR-SH02 has a concealed placket, with the buttons hidden under a fold", "Placket is straight, not twisted, and the two sides are equal.", [206, 200]),
      OP("Buttons and buttonholes", BTN, "Per machine", "4-hole buttons spaced 9.5 cm apart, vertical buttonholes on the placket, bar-tacked", "Button size, colour and finish are confirmed at the sample.", [200, 260]),
      OP("Shoulder seam", LS, WSPI, "Back yoke joined to the front, seam topstitched 0.6 cm", "Seam sits slightly to the back. Dropped shoulder on the oversized shirts.", [130, 106]),
      OP("Armhole seam", LS, WSPI, "Sleeve set into the armhole, felled seam, 1 cm", "Match the notch at the shoulder and the underarm.", [96, 170]),
      OP("Side seam", LS, WSPI, "Felled side seam, 1 cm, no raw edge inside", "Care label caught in the left side seam, 18 cm above the hem.", [101, 300]),
      OP("Cuff", LS, WSPI, "Cuff, 6 cm finished, interlined and topstitched all round, one button and one buttonhole", "Cuff is wider and taller on the oversized shirts.", [60, 330]),
      OP("Sleeve placket", LS, WSPI, "Sleeve placket (slit), 10 cm, bar tack at the top", "Placket lies flat and the slit does not gape.", [90, 330]),
      OP("Back yoke", LS, WSPI, "Yoke in two layers, seam topstitched 0.6 cm", "Yoke grain runs straight across the back.", [150, 130], true)
    ].concat([OP("Hem", LS, WSPI, hemText.finish, hemText.note, [250, 390])]);
  };
  var SHIRT_BOX = OP("Box pleat", LS, WSPI, "Centre back box pleat, 5 cm wide in all, stitched down for 14 cm and bar-tacked at the bottom", "Pleat folds are even and lie flat.", [200, 190], true);
  var SHIRT_LABEL = OP("Main label", LS, WSPI, "Woven main label, centre back, under the collar, sewn on all four sides", "Label sits 1 cm below the neck seam.", [200, 100], true);

  var shirtOps = SHIRT_OPS({ finish: "Narrow hem, 1 cm, double turn, topstitched. Curved shirt-tail hem", note: "Hem depth is even all round. The side seam is 5 cm shorter than the centre." });
  shirtOps.push(SHIRT_BOX, SHIRT_LABEL);
  T.register("shirt", {
    family: "shirt", fit: SHIRT_FIT, ext: [],
    pom: [
      P("A", "Chest width", HOW.chest, 54, 2, 1),
      P("B", "Body length", "From high point of shoulder straight down to the lowest point of the hem, centre back", 76, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 45, 1.2, 0.5),
      P("D", "Armhole drop", HOW.armhole, 24, 0.8, 0.5),
      P("E", "Sleeve length", "Shoulder point along the sleeve centre to the end of the cuff", 63, 1, 0.8),
      P("F", "Cuff width, closed", "Straight across the finished cuff, buttoned", 12, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 20, 0.8, 0.5),
      P("H", "Hem width", "Straight across the hem at the side seams", 54, 2, 1),
      P("I", "Neck width", "Neck seam to neck seam, straight across, collar not included", 17.5, 0.3, 0.5),
      P("J", "Front neck drop", "High point of shoulder down to the collar seam at the centre front", 6.5, 0.2, 0.3),
      P("K", "Collar height at back", "Neck seam at the centre back up to the top of the collar, stand and leaf", 7, 0, 0.3),
      P("L", "Collar point length", "From the collar stand edge to the tip of the point, along the front edge", 8, 0.2, 0.3),
      P("M", "Cuff height", "Finished cuff", 6, 0, 0.2),
      P("N", "Back yoke height", "Neck seam at the centre back down to the yoke seam", 9, 0, 0.3),
      P("O", "Hem curve rise", "Centre of the hem to the side seam hem point, vertical", 5, 0, 0.5)
    ],
    ops: shirtOps, trims: WOVEN_TRIMS(BTN_TXT), pack: SHIRT_PACK, module: SHIRT_MODULE
  });
  T.registerStyle("THR-SH01", {
    notes: ["Oxford button-down shirt in a cotton basket weave", "Button-down collar with a button at each point", "One patch pocket on the left chest, topstitched on three sides", "Back yoke and a centre box pleat, curved hem", "Long sleeve with a single-button cuff and a sleeve placket"],
    extra: [["Chest pocket", "Self-fabric patch pocket, 11 cm wide, 12.5 cm deep, pointed, topstitched on three sides", "Left chest, 16.5 cm below the shoulder seam"], ["Collar buttons", "Two small 4-hole buttons and buttonholes, one at each collar point", "Collar points"]]
  });
  T.registerStyle("THR-SH02", {
    notes: ["Classic poplin shirt with a point collar and a concealed placket", "No pocket, so the chest is clear for a small print", "Back yoke and a centre box pleat, curved hem", "Collar stays are optional and sit in hidden pockets under the collar points"],
    extra: [["Collar stays", "Removable stays, optional, in hidden pockets under the collar points", "Collar points"]]
  });

  /* ---- oversized shirts ---- */
  var osOps = SHIRT_OPS({ finish: "Narrow hem, 1 cm, double turn, topstitched. Curved hem on THR-SH03 and THR-SH04, straight hem on THR-SH06", note: "Hem depth is even all round. On the curved hem the side seam is 6 cm shorter than the centre." });
  osOps.push(SHIRT_LABEL);
  T.register("shirt-os", {
    family: "shirt", fit: "Oversized fit, dropped shoulder, wide body, long sleeve with a wide cuff", ext: [],
    pom: [
      P("A", "Chest width", HOW.chest, 62, 2.2, 1.2),
      P("B", "Body length", "From high point of shoulder straight down to the lowest point of the hem, centre back", 78, 1.5, 1),
      P("C", "Across shoulder (dropped)", HOW.shoulder, 54, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 30, 0.9, 0.5),
      P("E", "Sleeve length", "Shoulder point along the sleeve centre to the end of the cuff", 60, 1, 0.8),
      P("F", "Cuff width, closed", "Straight across the finished cuff, buttoned", 13, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 24, 0.9, 0.5),
      P("H", "Hem width", "Straight across the hem at the side seams", 62, 2.2, 1.2),
      P("I", "Neck width", "Neck seam to neck seam, straight across, collar not included", 18.5, 0.3, 0.5),
      P("J", "Front neck drop", "High point of shoulder down to the collar seam at the centre front", 7, 0.2, 0.3),
      P("K", "Collar height at back", "Neck seam at the centre back up to the top of the collar, stand and leaf", 7.5, 0, 0.3),
      P("L", "Collar point length", "From the collar stand edge to the tip of the point, along the front edge", 9, 0.2, 0.3),
      P("M", "Cuff height", "Finished cuff", 7, 0, 0.2),
      P("N", "Back yoke height", "Neck seam at the centre back down to the yoke seam", 10, 0, 0.3),
      P("O", "Hem curve rise", "Centre of the hem to the side seam hem point, vertical. Zero on a straight hem", 6, 0, 0.5)
    ],
    ops: osOps, trims: WOVEN_TRIMS(BTN_TXT), pack: SHIRT_PACK, module: SHIRT_MODULE
  });
  T.registerStyle("THR-SH03", {
    notes: ["Oversized poplin shirt with a dropped shoulder and a wide body", "Long sleeve with a wide 7 cm cuff and a sleeve placket", "Curved hem, no pocket and no back pleat", "Light poplin drapes, so choose print and embroidery with care"]
  });
  T.registerStyle("THR-SH04", {
    adj: { A: -1, H: -1, C: -1 },
    notes: ["Oversized shirt in a light linen-cotton cloth", "Body is 1 cm narrower than the oversized poplin shirt, with a slightly smaller shoulder drop", "Linen creases and relaxes. Creases are part of the look", "Garment is washed before measuring, as linen shrinks and softens"],
    extra: [["Pre-wash", "Garment washed once before finishing to relax the linen. Shrinkage is measured after the wash", "Whole garment"]]
  });
  T.registerStyle("THR-SH06", {
    adj: { A: 2, H: 2, C: 1, B: -2, D: 1, O: -6 },
    notes: ["Heavyweight twill overshirt, oversized with a dropped shoulder", "Two chest flap pockets, each with a button", "Heavier topstitching: two rows on the pockets and seams, three rows at the hem", "Straight hem, long sleeve with a wide cuff"],
    extra: [["Chest flap pockets", "Patch pocket with a pointed flap and a button, 12.5 cm wide, 14 cm deep, topstitched on three sides, one on each side of the chest", "Chest, 15.5 cm below the shoulder seam"], ["Heavy topstitch thread", "Polyester, Tex 40, for topstitching on twill", "Pockets, placket, cuffs, seams and hem"]]
  });

  /* ---- camp collar shirt ---- */
  T.register("shirt-camp", {
    family: "shirt", fit: "Relaxed fit, open camp collar, short sleeve, straight hem", ext: [],
    pom: [
      P("A", "Chest width", HOW.chest, 56, 2.2, 1.2),
      P("B", "Body length", HOW.length, 72, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 47, 1.2, 0.5),
      P("D", "Armhole drop", HOW.armhole, 25, 0.8, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 24, 0.7, 0.5),
      P("F", "Sleeve opening", "Straight across the finished sleeve hem", 21, 0.7, 0.5),
      P("G", "Bicep width", HOW.bicep, 21, 0.8, 0.5),
      P("H", "Hem width", HOW.hem, 56, 2.2, 1.2),
      P("I", "Neck width", HOW.neckw, 19, 0.3, 0.5),
      P("J", "Front neck drop", "High point of shoulder down to the top button, at the centre front", 14, 0.2, 0.3),
      P("K", "Collar height at back", "Neck seam at the centre back up to the top of the collar", 7, 0, 0.3),
      P("L", "Collar spread", "Tip of one collar point to the tip of the other, collar lying flat", 28, 0.4, 0.5),
      P("M", "Sleeve hem depth", "Finished sleeve hem", 2, 0, 0.2),
      P("N", "Back yoke height", "Neck seam at the centre back down to the yoke seam", 9, 0, 0.3)
    ],
    ops: [
      OP("Collar", LS, WSPI, "Open one-piece camp collar with a notch, no stand, interlined, turned and topstitched 0.5 cm from the edge", "Collar sits flat and the two points are equal. The notch is cut clean and does not fray.", [140, 120]),
      OP("Front placket", LS, WSPI, "Banded placket, 3.2 cm, folded and topstitched on both edges, straight to the hem", "Placket is straight, not twisted, and the two sides are equal.", [206, 200]),
      OP("Buttons and buttonholes", BTN, "Per machine", "4-hole buttons spaced 9.5 cm apart, the top button at the notch, vertical buttonholes, bar-tacked", "Button size, colour and finish are confirmed at the sample.", [200, 260]),
      OP("Shoulder seam", LS, WSPI, "Back yoke joined to the front, seam topstitched 0.6 cm", "Seam sits slightly to the back.", [130, 106]),
      OP("Armhole seam", LS, WSPI, "Sleeve set into the armhole, felled seam, 1 cm", "Match the notch at the shoulder and the underarm.", [96, 150]),
      OP("Side seam", LS, WSPI, "Felled side seam, 1 cm, no raw edge inside", "Care label caught in the left side seam, 18 cm above the hem.", [101, 300]),
      OP("Sleeve hem", LS, WSPI, "Single turn, 2 cm, topstitched", "Even hem depth on both sleeves.", [350, 190]),
      OP("Body hem", LS, WSPI, "Narrow hem, 1 cm, double turn, topstitched, straight", "Hem depth is even all round.", [250, 385]),
      OP("Back yoke", LS, WSPI, "Yoke in two layers, seam topstitched 0.6 cm", "Yoke grain runs straight across the back.", [150, 130], true),
      OP("Main label", LS, WSPI, "Woven main label, centre back, under the collar, sewn on all four sides", "Label sits 1 cm below the neck seam.", [200, 100], true)
    ],
    trims: [["Interlining", "Fusible interlining, light, in the collar and the placket", "Collar, placket"], ["Buttons", BTN_TXT, "Placket"], WTHREAD, ["Main label", "Woven or printed neck label", "Inside back neck, under the collar"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"], ["Spare buttons", "One spare button on a card, in the pack", "Inside pack"]],
    pack: SHIRT_PACK, module: SHIRT_MODULE
  });
  T.registerStyle("THR-SH05", {
    notes: ["Camp collar shirt with an open, flat, notched collar", "Short sleeve with a 2 cm hem and a straight body hem", "No collar stand and no collar button: the top button sits at the notch", "One chest pocket, optional, set to the right of the placket"],
    extra: [["Chest pocket (optional)", "Patch pocket, 11 cm wide, 12 cm deep, topstitched on three sides, no flap", "Left chest, 17.5 cm below the shoulder seam"]]
  });

  /* ===================== BUILT-IN KINDS: per-style changes ===================== */
  T.registerStyle("THR-T09", {
    adj: { B: -16 },
    notes: ["Short boxy body, 53 cm long in size M, with a dropped shoulder", "Heavier cloth holds the cropped shape", "Hem sits near the waist, so keep prints on the upper front", "Wider neck rib, as on the boxy tee"]
  });
  T.registerStyle("THR-T10", {
    adj: { A: 5, H: 5, C: 5, B: 3, E: 2 },
    notes: ["Oversized fit: 62 cm chest width, 55 cm across the dropped shoulder, 72 cm long", "Long drop at the shoulder, wide body and a longer sleeve", "Heavy jersey drapes and holds its shape", "Best with large front and back prints"]
  });
  T.registerStyle("THR-T11", {
    notes: ["Ringer tee: contrast rib bands on the neck and on both sleeve hems", "Band colour is a second lab dip, set at the sample", "The sleeve hem is a rib band joined with overlock, not a coverstitch hem", "Neck is the same width as the standard tee"],
    extra: [["Contrast bands", "Self-fabric 1x1 rib in the contrast colour: neck rib 2 cm, sleeve bands 2.5 cm", "Neck and both sleeve hems"]]
  });
  T.registerStyle("THR-H07", {
    adj: { A: 6, H: 6, C: 5, B: 3, E: 2 },
    notes: ["Oversized fit: 64 cm chest width, 55 cm across the dropped shoulder, 72 cm long", "Double-layer hood and kangaroo pocket as on the pullover hoodie", "Heavy cloth needs a firmer rib and a stiffer drawcord", "Pocket sits inside the hem rib so the print area stays clear"]
  });
  T.registerStyle("THR-H08", {
    adj: { B: -12 },
    notes: ["Shorter body, 57 cm long in size M, pullover with a drawcord hood", "Kangaroo pocket is smaller and sits inside the hem rib", "Hem sits near the waist, so keep prints on the upper front", "Same hood, cuffs and rib as the pullover hoodie"]
  });
  T.registerStyle("THR-H09", {
    adj: { A: 4, H: 4, C: 4, B: -3 },
    notes: ["Boxy fit: 62 cm chest width, 54 cm across the wide shoulder, 66 cm long", "Heavy cotton fleece, firm rib and a stiffer drawcord", "Stitch density is lowered a little on this weight so seams lie flat", "Pocket sits inside the hem rib so the print area stays clear"]
  });
  T.registerStyle("THR-H10", {
    notes: ["Garment-washed fleece for a worn-in look", "Shade and size move a little in the wash, so the approved sample sets the range", "Finished sizes are measured after the wash", "Same pattern as the pullover hoodie"],
    extra: [["Garment wash", "Garment washed and softened after sewing for a worn-in look. Shade varies a little between pieces, so tolerance is set by the approved sample", "Whole garment"]]
  });
  T.registerStyle("THR-S05", {
    adj: { A: 6, H: 6, C: 5, B: 3, E: 2 },
    notes: ["Oversized fit: 63 cm chest width, 54 cm across the dropped shoulder, 70 cm long", "Heavy cotton fleece crew with a wide, firm neck rib", "Seams are flat-pressed so the heavy cloth does not ridge", "Clean chest area for large prints"]
  });
  T.registerStyle("THR-S07", {
    adj: { B: -10 },
    notes: ["Shorter body, 57 cm long in size M, ribbed crew neck, cuffs and hem", "Hem sits near the waist, so keep prints on the upper front", "Brushed fleece inside, smooth outside"]
  });
  T.registerStyle("THR-S08", {
    notes: ["Garment-washed fleece for a worn-in look", "Shade and size move a little in the wash, so the approved sample sets the range", "Finished sizes are measured after the wash", "Same pattern as the crew sweatshirt"],
    extra: [["Garment wash", "Garment washed and softened after sewing for a worn-in look. Shade varies a little between pieces, so tolerance is set by the approved sample", "Whole garment"]]
  });
})();
