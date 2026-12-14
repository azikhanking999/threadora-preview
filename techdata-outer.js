/* Threadora tech pack data: kinds for group "outer": jacket-zip, jacket-coach, coat, parka, sweater, cardigan, sweat-qz.
   Everything here is a DRAFT starting spec written by Threadora. It is confirmed (or changed) on the pre-production sample
   with the partner factory. No test result, certificate or price is implied.
   The cm numbers match the drawings in flats-outer.js: the size M value of each letter is the value drawn, and the
   per-style changes below are the same numbers as the per-style values in that file. */
(function () {
  var T = window.TechData; if (!T) return;
  var P = T.P, OP = T.OP;
  var L4 = "4-thread overlock (ISO 514)", CS = "Coverstitch (ISO 406)", LS = "Lockstitch (ISO 301)", BS = "Blindstitch (ISO 103)";
  var LK = "Linking, loop to loop", SPI = "10 to 12 SPI", FSPI = "12 to 14 SPI";

  var HOW = {
    chest: "Straight across, 2.5 cm below the armhole point, garment laid flat",
    length: "From high point of shoulder (next to the neck) straight down to the hem",
    shoulder: "Shoulder point to shoulder point, across the back",
    armhole: "Shoulder point straight down to the underarm point",
    sleeve: "Shoulder point along the sleeve centre to the sleeve opening",
    bicep: "2.5 cm below the armhole point, across the sleeve",
    hem: "Straight across the finished hem",
    neckw: "Neck seam to neck seam, straight across, relaxed",
    fneck: "High point of shoulder down to the front neck seam"
  };
  var LABEL_MAIN = ["Main label", "Woven or printed neck label, Threadora or the buyer's own", "Centre back, below the collar or neck"];
  var LABEL_CARE = ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"];
  var THREAD = ["Thread", "Polyester core-spun, Tex 27 for seams and Tex 40 for topstitching, matched to the fabric", "All seams"];
  var SEAMS = "Care label caught in the left side seam, 15 cm above the hem.";

  /* ===================== ZIP JACKETS: track JK02, bomber JK03, fleece JK05 ===================== */
  T.register("jacket-zip", {
    family: "jacket-zip",
    fit: "Regular fit, full zip, stand collar (rib collar on the bomber), trim at cuffs and hem",
    pom: [
      P("A", "Chest width, zip closed", HOW.chest, 56, 2.2, 1.2),
      P("B", "Body length", HOW.length, 68, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 47, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 24, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 63, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff or bound edge, relaxed", 9.5, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 21, 0.9, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem or bound hem, relaxed", 50, 2.1, 1),
      P("I", "Neck width", HOW.neckw, 18, 0.3, 0.5),
      P("J", "Collar height", "Neck seam to the top edge of the collar at the shoulder seam, collar standing", 6.5, 0, 0.3),
      P("K", "Hem trim height", "Finished rib band or binding", 6.5, 0, 0.3),
      P("L", "Cuff trim height", "Finished rib band or binding", 6.5, 0, 0.3),
      P("M", "Front zip length", "Zip tape end to end, closed, from the top of the collar to the hem edge", 70.5, 1.5, 0.8),
      P("N", "Hand pocket opening", "Along the pocket opening, in a straight line", 16, 0.3, 0.5)
    ],
    ops: [
      OP("Collar", LS, SPI, "Track and fleece jackets: stand collar in self fabric, interlined, topstitched 0.6 cm from the edge. Bomber: 1x1 rib collar with elastane, joined with overlock", "Collar stands evenly and lies flat at the zip. Rib recovers after a stretch.", [244, 40]),
      OP("Front zip", LS, SPI, "Full-length one-way zip on a zip tape facing, metal or coil, slider with a pull, zip stop at the hem edge", "Zip runs smoothly to the top of the collar and does not catch on the facing. Zip type and pull are confirmed at the sample.", [204, 150]),
      OP("Shoulder seam", L4, SPI, "Overlocked, topstitched 0.6 cm, seam pressed to the back", "Seam sits slightly to the back of the shoulder.", [128, 90]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [100, 130]),
      OP("Side seam", L4, SPI, "Straight, no twist", SEAMS, [90, 260]),
      OP("Hand pockets", LS, SPI, "Track and fleece jackets: zip welt pockets with a pocketing bag. Bomber: slanted welt pockets. Bar tacks at both ends of each opening", "Opening lies flat and does not gape. Pocket bag stays above the hem trim.", [290, 180]),
      OP("Cuff", L4, SPI, "Track jacket and bomber: 1x1 rib cuff with elastane, joined with overlock. Fleece jacket: self-fabric binding, coverstitched", "Rib recovers fully after a stretch. Binding is the same width all round.", [60, 340]),
      OP("Hem", L4, SPI, "Track jacket and bomber: 1x1 rib hem with elastane, joined with overlock. Fleece jacket: self-fabric binding, coverstitched", "Rib is cut shorter than the body so the hem sits close. The zip tape ends flush with the hem edge.", [300, 330]),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the collar seam, sewn on all four sides", "Label sits 1 cm below the collar seam.", [200, 84], true)
    ],
    trims: [
      ["Front zip", "Full-length one-way zip, metal or coil, tape matched to the body, slider with a pull", "Front"],
      ["Collar interlining", "Light fusible interlining", "Collar (track and fleece jackets)"],
      ["Pocketing", "Polyester or cotton pocketing, plain white or matched", "Hand pockets"],
      THREAD, LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F", "H"],
    pack: { fold: "Zip closed, fold the sleeves behind, fold in half lengthwise and then in half, front facing up", ctn: 24 },
    module: [
      ["Front zip", "Full-length one-way zip. Zip type, tooth finish and slider are set on the sample. It opens and closes smoothly flat and on the body"],
      ["Collar", "Stand collar in self fabric with interlining, or a 1x1 rib collar on the bomber. Collar height is measured at the shoulder seam (sheet 2)"],
      ["Rib and binding", "1x1 rib with elastane on the track jacket and bomber, self-fabric binding on the fleece jacket. Relaxed and extended widths are recorded on sheet 2"],
      ["Pockets", "Zip or slanted welt pockets with a pocketing bag. Opening length is measured along the opening (sheet 2). Bag depth stays above the hem trim"],
      ["Fabric behaviour", "Nylon shell is checked for seam slippage at the side seam and the armhole. Fleece and performance knit are weighed after brushing and pre-shrink. Targets are set on the sample"],
      ["Shrinkage and fit", "Shrinkage is a target set from the fabric on sheet 4. Sizes are measured after the wash test, because knit and fleece relax"]
    ]
  });
  T.registerStyle("THR-JK02", {
    extra: [["Rib", "1x1 rib with elastane, matched to the body", "Cuffs and hem"], ["Pocket zips", "Two zips, 16 cm, tape matched to the body", "Hand pockets"]],
    notes: ["Track jacket with a stand collar and a full-length zip", "Zip welt pockets, 1x1 rib cuffs and hem", "Polyester performance knit holds its shape, and sublimation works on light colours", "A contrast panel at the side seam can be added as a design change", "Front print sits on the left chest, beside the zip"]
  });
  T.registerStyle("THR-JK03", {
    adj: { A: 2, B: -8, C: 2, D: 1, E: 1, F: -0.5, H: -4, J: 0.5, L: 0.5, M: -7.5, N: 1 },
    extra: [["Rib", "1x1 rib with elastane, matched to the body", "Collar, cuffs and hem"], ["Body lining", "Polyester taffeta lining, light weight, set at the sample", "Body and sleeves"]],
    notes: ["Bomber jacket in nylon taffeta, shorter body with a blouson drop to the rib hem", "1x1 rib collar, cuffs and hem with elastane", "Slanted welt pockets with bar tacks", "Lined body, lining type set at the sample", "Front print sits on the left chest, beside the zip"]
  });
  T.registerStyle("THR-JK05", {
    adj: { A: 1, B: -1, C: 1, D: 1, E: -1, F: 1.5, H: 4, J: -0.5, K: -4, L: -4, M: -1.5 },
    extra: [["Binding", "Self-fabric binding, 2.5 cm finished, matched to the body", "Cuffs and hem"], ["Pocket zips", "Two zips, 16 cm, tape matched to the body", "Hand pockets"]],
    notes: ["Brushed fleece zip jacket, a layer between a tee and a coat", "Stand collar, full zip and zip welt pockets", "Cuffs and hem are bound in self fabric, no rib", "Weight is taken after brushing and pre-shrink", "Front print sits on the left chest, beside the zip"]
  });

  /* ===================== COACH AND WORK JACKETS: JK01, JK04 ===================== */
  T.register("jacket-coach", {
    family: "jacket-coach",
    fit: "Regular fit, point collar, snap or button front, straight hem",
    pom: [
      P("A", "Chest width, front closed", HOW.chest, 58, 2.3, 1.2),
      P("B", "Body length", HOW.length, 71, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 49, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 25, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 64, 1, 0.8),
      P("F", "Cuff opening", "Straight across the finished cuff. Elastic cuff relaxed, buttoned cuff fastened", 9, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 22, 0.9, 0.5),
      P("H", "Hem width", HOW.hem, 57, 2.3, 1.2),
      P("I", "Neck width", HOW.neckw, 19, 0.3, 0.5),
      P("J", "Collar height", "Neck seam to the top edge of the collar at the shoulder seam", 5.5, 0, 0.3),
      P("K", "Cuff height", "Finished cuff, measured along the sleeve", 5, 0, 0.3),
      P("L", "Hem depth", "Finished turned hem", 3, 0, 0.2),
      P("M", "Hand pocket opening", "Along the pocket opening, in a straight line", 15, 0.3, 0.5),
      P("N", "Collar point length", "Neck seam at the centre front straight down to the collar tip", 6.5, 0.1, 0.3)
    ],
    ops: [
      OP("Collar", LS, SPI, "Point collar on a collar stand, interlined, topstitched 0.6 cm from the edge", "Both points are the same length and lie flat.", [265, 58]),
      OP("Front closure", LS, SPI, "Right-over-left front on a 3 cm placket with five snaps on both jackets", "Snap type, size and pull force are confirmed at the sample. Snaps are set evenly from the collar to the hem.", [194, 190]),
      OP("Shoulder seam", L4, SPI, "Overlocked, topstitched 0.6 cm, seam pressed to the back", "Seam sits slightly to the back of the shoulder.", [120, 90]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [100, 130]),
      OP("Side seam", L4, SPI, "Straight, no twist", SEAMS, [88, 270]),
      OP("Pockets", LS, SPI, "Coach jacket: two slanted welt pockets. Work jacket: two chest flap pockets with a button and two slanted welt hand pockets. Bar tacks at the corners and at both ends of each opening", "Flaps lie flat over the opening. Pocket bags are cut square and sit inside the hem.", [290, 220]),
      OP("Cuff", "4-thread overlock (ISO 514) on the elastic cuff, lockstitch (ISO 301) on the buttoned cuff", SPI, "Coach jacket: 5 cm knit elastic cuff with elastane, joined with overlock. Work jacket: 6.5 cm self-fabric cuff, topstitched, one button", "Elastic cuff recovers after a stretch. Buttoned cuff closes without gaping.", [60, 350]),
      OP("Hem", LS, SPI, "Turned hem, 3 cm (3.5 cm on the work jacket), topstitched: one row on the coach jacket, two rows on the work jacket", "Hem depth is the same all round. Hem ends are finished flat at the front edge.", [300, 350]),
      OP("Back yoke", LS, SPI, "Back yoke seam, topstitched 0.6 cm", "Yoke seam lines up with the notch at the armhole and runs level across the back.", [150, 150], true),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the collar, sewn on all four sides", "Label sits 1 cm below the collar seam.", [200, 96], true)
    ],
    trims: [
      ["Collar interlining", "Light fusible interlining, collar and stand", "Collar"],
      ["Placket interlining", "Fusible interlining, 3 cm", "Front placket"],
      ["Pocketing", "Polyester or cotton pocketing, plain white or matched", "Pockets"],
      THREAD, LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F"],
    pack: { fold: "Fastened, fold the sleeves behind, fold in half and then in thirds, front facing up", ctn: 30 },
    module: [
      ["Front closure", "Five snaps on an interlined placket on both styles. Snap type and pull force are set on the sample, as no published norm applies here"],
      ["Collar", "Point collar. Collar point length is measured from the neck seam at the centre front (sheet 2)"],
      ["Pockets", "Slanted welt pockets on both styles, flap chest pockets on the work jacket. Pocket size and position are measured from the high point of shoulder and centre front"],
      ["Cuffs", "Knit elastic cuff on the coach jacket, buttoned cuff on the work jacket. Relaxed and fastened widths are recorded on sheet 2"],
      ["Fabric behaviour", "Nylon shell is checked for seam slippage at the side seam and the sleeve. Cotton twill is washed before cutting, and shrinkage is set on the sample"],
      ["Bar tacks", "Bar tacks at pocket corners and opening ends, 8 mm, set at the sample"]
    ]
  });
  T.registerStyle("THR-JK01", {
    extra: [["Snaps", "Metal snaps, 15 mm, five on the front, finish matched to the body", "Front placket"], ["Elastic cuff", "5 cm knit elastic cuff with elastane, matched to the body", "Cuffs"]],
    notes: ["Coach jacket in a light nylon shell with a snap front", "Point collar and slanted welt pockets", "Knit elastic cuffs, plain turned hem", "Back yoke seam", "Light shell, so use a thin print or embroidery and test for seam puckering"]
  });
  T.registerStyle("THR-JK04", {
    adj: { A: 2, B: -1, C: 1, D: 1, E: 1, F: 3, H: 1, J: 1, K: 1.5, L: 0.5, M: 2 },
    extra: [["Snaps", "Metal snaps, 15 mm, five on the front, finish matched to the body", "Front placket"], ["Buttons", "Four-hole or shank buttons, 18 mm, matched to the body: one on each chest pocket flap and one on each cuff", "Chest pocket flaps and cuffs"], ["Chest pockets", "Patch pocket with a pointed flap, 13 cm wide, 14.5 cm deep, one on each side", "Left and right chest"], ["Cuff interlining", "Light fusible interlining, 6.5 cm", "Cuffs"]],
    notes: ["Work jacket in a heavy cotton twill with a snap front", "Two chest flap pockets and two hand pockets", "Bar tacks at every pocket corner and at both ends of each opening", "Buttoned cuffs, back yoke seam", "Heavy cloth: washed before cutting, so the finished sizes hold. Front print sits above the chest pocket"]
  });

  /* ===================== COATS: overcoat CT01, trench CT03 ===================== */
  T.register("coat", {
    family: "coat",
    fit: "Long coat, notch lapel collar, back vent",
    pom: [
      P("A", "Chest width, front closed", HOW.chest, 58, 2.3, 1.2),
      P("B", "Body length", HOW.length, 102, 1.5, 1.2),
      P("C", "Across shoulder", HOW.shoulder, 46, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 25, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 64, 1, 0.8),
      P("F", "Sleeve opening", "Straight across the finished sleeve opening", 15, 0.5, 0.5),
      P("G", "Bicep width", HOW.bicep, 22.5, 0.9, 0.5),
      P("H", "Hem width", HOW.hem, 62, 2.3, 1.2),
      P("I", "Neck width", HOW.neckw, 19, 0.3, 0.5),
      P("J", "Lapel width", "Roll line to the lapel edge at the widest point, square to the roll line", 10.5, 0.1, 0.4),
      P("K", "Back vent length", "Top of the vent to the hem edge", 26, 0, 0.5),
      P("L", "Pocket opening", "Along the flap or the welt opening", 18, 0.3, 0.5),
      P("M", "Collar height", "Neck seam to the top edge of the collar at the shoulder seam", 5, 0, 0.3)
    ],
    ops: [
      OP("Collar and lapel", LS, FSPI, "Notch lapel collar: top collar and lapel faced and interlined, under collar in felt, topstitched 0.6 cm from the edge", "Collar and lapel roll along the roll line and lie flat. The notch is the same on both sides.", [260, 76]),
      OP("Front closure", LS, FSPI, "Overcoat: single-breasted front with three buttons. Trench: double-breasted front with six buttons in two columns, overlap on the right", "Front is interlined and edge-stitched. Buttons are sewn with a thread shank and a back button. Button size and finish are confirmed at the sample.", [206, 230]),
      OP("Shoulder seam", L4, SPI, "Overlocked and pressed open. The overcoat has a light shoulder pad", "Seam sits slightly to the back. Pad type is confirmed at the sample.", [125, 95]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body with a sleeve head, seam pressed towards the sleeve", "Match the notch at the shoulder and the underarm. Sleeve head is eased, not stretched.", [96, 140]),
      OP("Side seam", L4, SPI, "Overlocked and pressed open", "Care label caught in the left side seam, inside the lining, 15 cm above the hem.", [86, 300]),
      OP("Pockets", LS, FSPI, "Overcoat: two flap pockets. Trench: two slanted welt pockets. Bar tacks at both ends of each opening", "Flaps lie flat over the opening. Pocket bags are pocketing, cut square.", [290, 270]),
      OP("Cuff", LS, FSPI, "Overcoat: turned hem with four sleeve buttons on a vent. Trench: cuff strap with a buckle. Lining attached at the hem", "Buttons or strap sit the same distance from the sleeve edge on both sleeves.", [50, 360]),
      OP("Hem", BS, "12 to 14 SPI", "Turned hem, 4 cm, blind-stitched. Lining hangs 2 cm above the coat hem", "Hem depth is the same all round. Lining hem is free so the coat hangs straight.", [120, 460]),
      OP("Back vent", LS, FSPI, "Centre back vent, overlap on the right back, vent lined, bar tack at the top of the vent", "Vent hangs closed without pulling. Vent length is measured from the hem (sheet 2).", [210, 420], true),
      OP("Main label", LS, FSPI, "Woven main label, centre back, below the collar, sewn on all four sides", "Label sits 1 cm below the collar seam.", [200, 100], true)
    ],
    trims: [
      ["Interlining", "Fusible and canvas-type interlining at the front, collar and lapel, hem and cuffs", "Front, collar, lapel, hem, cuffs"],
      ["Under collar felt", "Wool-blend felt in a matched colour", "Under collar"],
      ["Pocketing", "Cotton or poly-cotton pocketing", "Pockets"],
      THREAD, LABEL_MAIN, LABEL_CARE
    ],
    ext: [],
    pack: { fold: "Buttoned, fold the sleeves behind, fold in thirds with tissue at the lapels. Hanger pack in a garment bag on request", ctn: 10 },
    module: [
      ["Interlining and structure", "Front, collar, lapel, hem and cuffs are interlined. The lapel roll line is set on the pressing block. Collar and lapel are measured as drawn on sheet 2"],
      ["Lining", "Body lined, sleeves lined on the overcoat. Lining is cut with ease and hangs 2 cm above the coat hem. Lining type is set at the sample"],
      ["Buttons", "Four-hole or shank buttons, sewn with a thread shank and a back button. Buttonholes are straight and set at the sample"],
      ["Pockets", "Flap pockets on the overcoat, slanted welt pockets on the trench, bags in pocketing. Pocket size and height are measured from the high point of shoulder"],
      ["Back vent", "Centre vent with the overlap on the right back, vent lined, bar tack at the top. Length is measured from the hem"],
      ["Pressing and fabric", "Melton is pressed and steamed, never tumble dried. Cotton twill is washed before cutting and shrinkage is set on the sample. Shrinkage is a target, set from the fabric on sheet 4"]
    ]
  });
  T.registerStyle("THR-CT01", {
    extra: [["Body lining", "Polyester or viscose twill lining, body and sleeves, set at the sample", "Inside"], ["Buttons", "Four-hole or shank buttons, 25 mm on the front (three) and 18 mm on the sleeves (four on each cuff), matched to the body", "Front and cuffs"], ["Shoulder pad", "Light shoulder pad, one pair", "Shoulders"]],
    notes: ["Long wool-blend overcoat, about 102 cm in size M", "Notch lapel collar and a single-breasted front with three buttons", "Two flap pockets, centre back vent and four buttons on each cuff", "Lined body and sleeves, lining set at the sample", "Dry clean care. Shrinkage on the melton is checked before cutting"]
  });
  T.registerStyle("THR-CT03", {
    adj: { A: 2, B: -4, C: 1, D: 1, E: 1, F: -1, H: 4, J: 1, K: -2, L: -1, M: 1 },
    extra: [["Lining", "Cotton or poly-cotton lining in the body and yoke, set at the sample", "Body"], ["Buttons", "Four-hole buttons, 25 mm on the double front (six), 18 mm on the epaulettes (two), storm flap (one)", "Front, shoulders and storm flap"], ["Belt and buckles", "Self-fabric belt, 5 cm wide, with a metal buckle. Two cuff straps with metal buckles", "Waist and cuffs"], ["Belt carriers", "Self-fabric carriers at the side seams, bar tacked", "Waist"]],
    notes: ["Long cotton twill trench coat, about 98 cm in size M", "Double-breasted front with six buttons, notch collar and a storm flap on the right chest", "Self-fabric belt with a buckle, epaulettes and cuff straps", "Slanted welt pockets and a centre back vent", "Washed before cutting, so the finished sizes hold"]
  });

  /* ===================== PUFFER COATS: parka CT02, short jacket CT04 ===================== */
  T.register("parka", {
    family: "parka",
    fit: "Relaxed fit, quilted body and sleeves, hood, zip front under a storm flap",
    pom: [
      P("A", "Chest width, zip closed", HOW.chest, 64, 2.4, 1.2),
      P("B", "Body length", HOW.length, 98, 1.5, 1.2),
      P("C", "Across shoulder", HOW.shoulder, 52, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 27, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 66, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished inner rib cuff, relaxed", 10, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 24, 0.9, 0.5),
      P("H", "Hem width", HOW.hem, 66, 2.4, 1.2),
      P("I", "Neck width", HOW.neckw, 20, 0.3, 0.5),
      P("J", "Hood height", "Neck seam at the centre front to the top of the hood, hood folded in half at the centre back", 38, 0.5, 0.6),
      P("K", "Hood width", "Widest point of the hood, hood folded in half", 32, 0.5, 0.5),
      P("L", "Cuff rib height", "Finished inner rib cuff", 5, 0, 0.3),
      P("M", "Front zip length", "Zip tape end to end, closed, from the hood opening to the hem edge", 90, 1.5, 0.8),
      P("N", "Hand pocket opening", "Along the pocket opening, in a straight line", 18, 0.3, 0.5)
    ],
    ops: [
      OP("Hood", L4, SPI, "Two-layer quilted hood, centre back seam, opening finished with a bound edge and topstitched", "Hood lies flat when worn down and does not pull the neck back.", [142, 80]),
      OP("Front zip and storm flap", LS, SPI, "Full-length one-way zip under a storm flap. Flap closed with six snaps on the long parka and four on the short jacket", "Flap is wider than the zip tape on both sides and covers the teeth. Zip and snaps are confirmed at the sample.", [216, 260]),
      OP("Shoulder seam", L4, SPI, "Overlocked through the quilted layers, topstitched 0.6 cm", "Seam sits slightly to the back of the shoulder.", [128, 168]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm. Quilting lines meet at the seam.", [96, 210]),
      OP("Side seam", L4, SPI, "Straight, no twist", SEAMS, [80, 400]),
      OP("Quilting channels", LS, "8 to 10 SPI", "Horizontal channels, 12 cm apart, across the body and square to the sleeve. Fabric is quilted before the pieces are cut", "Channels run straight and meet at the side seams and the armholes. Channel pitch is a draft and is set at the sample.", [160, 300]),
      OP("Pockets", LS, SPI, "Slanted zip welt pockets with a pocketing bag, bar tacks at both ends of each opening", "Opening lies flat and the zip does not catch the quilting.", [290, 340]),
      OP("Cuff", L4, SPI, "Inner 1x1 rib cuff, 5 cm, with elastane, joined with overlock", "Rib recovers fully after a stretch and sits inside the sleeve.", [50, 440]),
      OP("Hem", LS, SPI, "Bound hem, 2 cm finished, topstitched", "Binding is the same width all round. Zip tape and storm flap end flush with the hem edge.", [300, 510]),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the hood seam, sewn on all four sides", "Label sits 1 cm below the hood seam.", [200, 188], true)
    ],
    trims: [
      ["Front zip", "Full-length one-way zip, metal or coil, tape matched to the body, slider with a pull", "Front"],
      ["Storm flap snaps", "Metal or plastic snaps, 15 mm, finish matched to the body", "Storm flap"],
      ["Rib cuffs", "1x1 rib with elastane, matched to the body", "Inner cuffs"],
      ["Pocket zips", "Two zips, tape matched to the body", "Hand pockets"],
      ["Pocketing", "Polyester pocketing, plain or matched", "Pockets"],
      ["Lining", "Nylon or polyester taffeta lining, set at the sample", "Body, sleeves and hood"],
      ["Hood binding", "Self-fabric binding, 1.5 cm finished", "Hood opening and hem"],
      THREAD, LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F"],
    pack: { fold: "Zip closed, fold in half lengthwise and then roll or fold flat, in a poly bag sized for the fill. Do not compress for long", ctn: 8 },
    module: [
      ["Fill and quilting", "Polyester fill held in horizontal channels, 12 cm pitch. Fill weight per panel is set on the sample and is not stated here. Channels are checked for even fill and empty seams"],
      ["Shell and fill leakage", "The shell is checked by hand for fill fibres coming through the stitching and the seams. Seam type and needle size are set on the sample"],
      ["Hood", "Two-layer hood, quilted, with a bound opening. Hood height and width are measured with the hood folded in half (sheet 2)"],
      ["Zip and storm flap", "Full-length zip under a storm flap with snaps. Flap width covers the zip tape on both sides. Zip and snap type are set on the sample"],
      ["Cuffs and hem", "Inner rib cuff with elastane, bound hem. Relaxed and extended cuff widths are recorded on sheet 2"],
      ["Shrinkage and care", "Quilted nylon shrinks little, but the fill can shift in a wash. Care text and the wash test are set on the sample. Shrinkage is a target set from the fabric on sheet 4"]
    ]
  });
  T.registerStyle("THR-CT02", {
    extra: [["Quilting", "Horizontal channels, 12 cm pitch, about nine on the body and four on each sleeve", "Body and sleeves"]],
    notes: ["Long quilted puffer parka, about 98 cm in size M", "Hood, zip front under a storm flap closed with six snaps", "Horizontal quilting channels and slanted zip pockets", "Inner rib cuffs, bound hem", "Fill weight is set at the sample, not stated here"]
  });
  T.registerStyle("THR-CT04", {
    adj: { A: -2, B: -30, C: -1, D: -1, E: -1, H: -4, M: -30, N: -1 },
    extra: [["Quilting", "Horizontal channels, 12 cm pitch, about five on the body and four on each sleeve", "Body and sleeves"]],
    notes: ["Short quilted puffer jacket, about 68 cm in size M", "Same hood, storm flap and channel pitch as the long parka, on a shorter body", "Four snaps on the storm flap, slanted zip pockets", "Inner rib cuffs, bound hem", "Fill weight is set at the sample, not stated here"]
  });

  /* ===================== SWEATERS: crew-neck KN01, chunky KN03, lightweight KN04 ===================== */
  T.register("sweater", {
    family: "sweater",
    fit: "Regular fit, crew neck, set-in sleeve, rib neck, cuffs and hem",
    pom: [
      P("A", "Chest width", HOW.chest, 54, 2.2, 1.2),
      P("B", "Body length", HOW.length, 66, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 44, 1.2, 0.6),
      P("D", "Armhole drop", HOW.armhole, 23, 0.8, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 63, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff, relaxed", 8, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 19.5, 0.8, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 48, 2, 1),
      P("I", "Neck width", HOW.neckw, 18, 0.3, 0.5),
      P("J", "Front neck drop", HOW.fneck, 9, 0.2, 0.3),
      P("K", "Neck rib height", "Finished rib, measured at the centre front", 2.5, 0, 0.2),
      P("L", "Hem rib height", "Finished rib", 6, 0, 0.3),
      P("M", "Cuff rib height", "Finished rib", 6, 0, 0.3),
      P("N", "Back neck drop", "High point of shoulder down to the back neck seam", 2.5, 0, 0.3)
    ],
    ops: [
      OP("Neck rib", LK, "Same gauge as the panels", "1x1 rib neckband knitted to the opening and linked on, with a back neck tape", "Neck recovers after a stretch and does not roll. Stretch test is set on the sample.", [200, 76]),
      OP("Shoulder seam", LK, "Same gauge as the panels", "Linked, flat, seam pressed to the back", "Shoulder shaping is knitted in. Seam sits slightly to the back.", [128, 74]),
      OP("Armhole seam", LK, "Same gauge as the panels", "Fully fashioned armhole: the decreases are knitted in a row inside the seam so the seam stays flat. Sleeve linked into the body", "Armhole shape is the same on both sides. Sleeve head is eased, not stretched.", [96, 118]),
      OP("Side seam", LK, "Same gauge as the panels", "Linked, no twist, one piece with the sleeve underarm seam", SEAMS, [100, 260]),
      OP("Rib cuff", LK, "Same gauge as the panels", "1x1 rib cuff knitted separately with elastane yarn and linked on", "Rib recovers fully after a stretch.", [60, 340]),
      OP("Hem rib", LK, "Same gauge as the panels", "1x1 rib hem knitted separately with elastane yarn and linked on", "Rib is knitted shorter than the body so the hem sits close.", [200, 330]),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the neck rib, sewn on all four sides", "Label sits 1 cm below the neck rib.", [200, 70], true)
    ],
    trims: [
      ["Rib", "1x1 rib knitted in the body yarn, with elastane yarn for recovery", "Neck, cuffs and hem"],
      ["Neck tape", "Self-fabric or woven tape, 1 cm", "Inside the back neck"],
      ["Linking yarn", "Same yarn as the panels, or a matching spun thread", "All seams"],
      LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F", "H", "I"],
    pack: { fold: "Fold in thirds with the sleeves behind, length 30 cm, front facing up, label visible. No hanger", ctn: 40 },
    module: [
      ["Knit structure and gauge", "Draft gauge by style: crew-neck 12 gauge, chunky 5 gauge, lightweight 14 gauge. Courses and wales per 10 cm are counted on the sample and recorded. Yarn count is set with the yarn supplier"],
      ["Fully fashioned shaping", "The armhole and the neck are shaped by decreasing in the knit, so there is no cut edge to fray. The row of marks inside the armhole seam is checked on the sample"],
      ["Linking", "Panels are joined by linking, loop to loop, so the seams are flat. Seams are checked for open loops and ladders"],
      ["Rib", "1x1 rib with elastane yarn. Relaxed and extended widths are recorded on sheet 2"],
      ["Relaxation and measuring", "The knit relaxes in the wash and the steam. Finished sizes are measured after the wash test and a steam relax, so sizes are set after the test"],
      ["Pilling and handle", "Pilling is checked by hand on the sample before the test. Yarn type decides how a style behaves, so the target is set with the buyer"]
    ]
  });
  T.registerStyle("THR-KN01", {
    notes: ["Crew-neck sweater in cotton knit, 12 gauge as a draft", "1x1 rib neck, cuffs and hem", "Fully fashioned armhole with a row of shaping marks", "Embroidery or a woven badge suits the knit better than print"]
  });
  T.registerStyle("THR-KN03", {
    adj: { A: 6, B: 2, C: 3, D: 2, F: 0.5, G: 2, H: 6, I: 1, J: 0.5, K: 0.5, L: 2, M: 1.5, N: 0.5 },
    notes: ["Chunky wool-acrylic sweater, 5 gauge as a draft", "Heavier rib neck, cuffs and hem, dropped shoulder", "Fully fashioned armhole, wide relaxed body", "Wool-acrylic can pill: the yarn and the pilling grade are set with the buyer", "Embroidery or a woven badge suits the knit better than print"]
  });
  T.registerStyle("THR-KN04", {
    adj: { A: -2, B: -2, C: -1, D: -1, F: -0.5, G: -1, H: -2, K: -0.5, L: -1, M: -1 },
    notes: ["Lightweight crew-neck sweater in fine cotton knit, 14 gauge as a draft", "Finer rib neck, cuffs and hem", "Lighter weight, so check that the knit is not sheer in white and sky", "Embroidery or a woven badge suits the knit better than print"]
  });

  /* ===================== CARDIGAN: KN02 ===================== */
  T.register("cardigan", {
    family: "cardigan",
    fit: "Regular fit, V-neck, button front on a rib band, rib cuffs and hem",
    pom: [
      P("A", "Chest width, front closed", HOW.chest, 56, 2.2, 1.2),
      P("B", "Body length", HOW.length, 66, 1.5, 1),
      P("C", "Across shoulder", HOW.shoulder, 45, 1.2, 0.6),
      P("D", "Armhole drop", HOW.armhole, 24, 0.8, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 63, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff, relaxed", 8.5, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 20, 0.8, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 50, 2, 1),
      P("I", "Neck width", HOW.neckw, 18, 0.3, 0.5),
      P("J", "V-neck depth", "High point of shoulder down to the V point at the centre front", 22, 0.3, 0.4),
      P("K", "Front band width", "Finished rib band, measured across the band", 3.5, 0, 0.2),
      P("L", "Hem rib height", "Finished rib", 6, 0, 0.3),
      P("M", "Cuff rib height", "Finished rib", 6, 0, 0.3),
      P("N", "Back neck drop", "High point of shoulder down to the back neck seam", 3, 0, 0.3)
    ],
    ops: [
      OP("Neck band", LK, "Same gauge as the panels", "1x1 rib band, 3.5 cm, around the V and the back neck, mitred at the V point and linked on", "V point is centred and the band lies flat with no pull at the shoulders.", [160, 78]),
      OP("Front band and buttons", LK, "Same gauge as the panels", "1x1 rib front bands, 3.5 cm, linked on. Six buttons on the button band and six buttonholes on the buttonhole band", "Buttons line up with the buttonholes. Button size and spacing are confirmed at the sample. Band is not longer than the front.", [214, 220]),
      OP("Shoulder seam", LK, "Same gauge as the panels", "Linked, flat, seam pressed to the back", "Shoulder shaping is knitted in. Seam sits slightly to the back.", [128, 74]),
      OP("Armhole seam", LK, "Same gauge as the panels", "Fully fashioned armhole: the decreases are knitted in a row inside the seam so the seam stays flat. Sleeve linked into the body", "Armhole shape is the same on both sides. Sleeve head is eased, not stretched.", [96, 118]),
      OP("Side seam", LK, "Same gauge as the panels", "Linked, no twist, one piece with the sleeve underarm seam", SEAMS, [100, 260]),
      OP("Rib cuff", LK, "Same gauge as the panels", "1x1 rib cuff knitted separately with elastane yarn and linked on", "Rib recovers fully after a stretch.", [60, 340]),
      OP("Hem rib", LK, "Same gauge as the panels", "1x1 rib hem knitted separately with elastane yarn and linked on", "Rib is knitted shorter than the body so the hem sits close.", [300, 330]),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the neck band, sewn on all four sides", "Label sits 1 cm below the neck band.", [200, 70], true)
    ],
    trims: [
      ["Rib", "1x1 rib knitted in the body yarn, with elastane yarn for recovery", "Neck, front bands, cuffs and hem"],
      ["Buttons", "Four-hole or shank buttons, 15 mm, matched to the body, six on the front", "Button band"],
      ["Button tape", "Woven stay tape behind the buttons and buttonholes, 1 cm", "Behind the front bands"],
      ["Linking yarn", "Same yarn as the panels, or a matching spun thread", "All seams"],
      LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F", "H"],
    pack: { fold: "Buttoned, fold the sleeves behind and then in thirds, length 30 cm, front facing up. No hanger", ctn: 40 },
    module: [
      ["Knit structure and gauge", "Draft gauge 12. Courses and wales per 10 cm are counted on the sample and recorded. Yarn count is set with the yarn supplier"],
      ["Front bands and buttons", "Rib bands, 3.5 cm, with a woven stay tape behind the buttons. Spacing is measured from the V point and the hem rib (sheet 2)"],
      ["V neck", "V depth is measured from the high point of shoulder. The mitre at the V point is checked flat and on the body"],
      ["Fully fashioned shaping and linking", "The armhole is shaped by decreasing in the knit. Panels are linked loop to loop, so seams are flat. Seams are checked for open loops and ladders"],
      ["Relaxation and measuring", "The knit relaxes in the wash and the steam. Finished sizes are measured after the wash test and a steam relax, with the buttons closed"]
    ]
  });
  T.registerStyle("THR-KN02", {
    extra: [["Pockets", "Optional knit patch pockets, 13 cm wide, 14 cm deep, topstitched, added as a design change", "Lower front"]],
    notes: ["Button cardigan in cotton knit, 12 gauge as a draft", "V-neck with a 3.5 cm rib band that runs into the front bands", "Six buttons, rib cuffs and hem", "Knit patch pockets can be added as a design change", "Embroidery or a woven badge suits the knit better than print"]
  });

  /* ===================== QUARTER-ZIP SWEATSHIRT: THR-S06 ===================== */
  T.register("sweat-qz", {
    family: "sweat-qz",
    fit: "Relaxed fit, dropped shoulder, stand collar with a short front zip, rib cuffs and hem",
    pom: [
      P("A", "Chest width", HOW.chest, 57, 2.3, 1.2),
      P("B", "Body length", HOW.length, 67, 1.5, 1),
      P("C", "Across shoulder (dropped)", HOW.shoulder, 49, 1.3, 0.6),
      P("D", "Armhole drop", HOW.armhole, 26, 0.9, 0.5),
      P("E", "Sleeve length", HOW.sleeve, 62, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff", 8, 0.4, 0.4),
      P("G", "Bicep width", HOW.bicep, 20.5, 0.9, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 48, 2, 1),
      P("I", "Neck width", HOW.neckw, 19, 0.3, 0.5),
      P("J", "Collar height", "Neck seam to the top edge of the collar at the shoulder seam, collar standing", 7, 0, 0.3),
      P("K", "Zip length", "Zip tape end to end, closed, from the top of the collar", 22, 0.5, 0.5),
      P("L", "Hem and cuff rib height", "Finished rib", 6.5, 0, 0.3)
    ],
    ops: [
      OP("Collar", LS, SPI, "Stand collar in self fabric, interlined, topstitched 0.6 cm from the edge", "Collar stands evenly and lies flat at the zip. Collar height is measured at the shoulder seam.", [244, 40]),
      OP("Quarter zip", LS, SPI, "Short one-way zip, 22 cm, on a zip tape facing, metal or coil, slider with a pull, bar tack at the zip end", "Zip pulls smoothly and the facing lies flat. Zip type and pull are confirmed at the sample.", [204, 90]),
      OP("Shoulder seam", L4, SPI, "Self-fabric tape, 1 cm", "Dropped shoulder. Seam sits on top of the shoulder.", [124, 90]),
      OP("Armhole seam", L4, SPI, "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [92, 150]),
      OP("Side seam", L4, SPI, "Straight, no twist", SEAMS, [101, 300]),
      OP("Rib cuff", L4, SPI, "1x1 rib with elastane, joined with overlock", "Rib recovers fully after a stretch.", [60, 380]),
      OP("Hem rib", L4, SPI, "1x1 rib with elastane, joined with overlock", "Rib is cut shorter than the body so the hem sits close.", [300, 390]),
      OP("Main label", LS, SPI, "Woven main label, centre back, below the collar seam", "Label sits 1 cm below the collar seam.", [200, 80], true)
    ],
    trims: [
      ["Rib", "1x1 rib with elastane, matched to the body colour", "Cuffs and hem"],
      ["Front zip", "Short one-way zip, 22 cm, metal or coil, tape matched to the body, slider with a pull", "Front, from the collar"],
      ["Collar interlining", "Light fusible interlining", "Collar"],
      ["Shoulder tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"],
      THREAD, LABEL_MAIN, LABEL_CARE
    ],
    ext: ["F", "H", "I"],
    pack: { fold: "Zip closed, fold in half and then in thirds, 30 x 40 cm, front facing up", ctn: 24 },
    module: [
      ["Fleece structure", "Brushed back, smooth face. Weight is taken after brushing and pre-shrink"],
      ["Collar and zip", "Stand collar in self fabric with interlining. Quarter zip, 22 cm, set on the sample. Collar height is measured at the shoulder seam (sheet 2)"],
      ["Rib", "Cuff and hem rib with elastane. Relaxed and extended widths are recorded on sheet 2"],
      ["Shoulder tape", "Self-fabric tape, 1 cm, dropped shoulder"],
      ["Spirality", "Side seams stay straight after wash. Target within 5 percent (sheet 6)"]
    ]
  });
  T.registerStyle("THR-S06", {
    notes: ["Quarter-zip sweatshirt with a stand collar and a 22 cm zip", "Brushed fleece inside, smooth outside", "Rib cuffs and hem with elastane", "Clean chest area below the zip for a left chest or centre chest print"]
  });
})();
