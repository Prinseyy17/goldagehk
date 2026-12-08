/*

    ____   ___   _      ____      _      ____  _____
   / ___| / _ \ | |    |  _ \    / \    / ___|| ____|
  | |  _ | | | || |    | | | |  / _ \  | |  _ |  _|
  | |_| || |_| || |___ | |_| | / ___ \ | |_| || |___
   \____| \___/ |_____||____/ /_/   \_\ \____||_____|
                            /\
                            \/
  Goldage Jewellery Limited
  Hong Kong fine jewellery, made for trade

  Developer: Prinseyy

*/

// GoldAge catalogue data, shared by the homepage catalogue (script.js) and the manufacturing batch matrix (manufacturing.js).
// source: 'static' — the products below are the catalogue (demo package; works offline). Edit products here.
// To load products from the database instead (Supabase, see SETUP-BACKEND.md), set source: 'database'; the
// products below are then ignored. catalogue-loader.js reads this file and starts the page scripts.
// "setting": the diamond setting (e.g. Halo, Pavé, Claw, Tennis line). Filled in only where the design's own name or notes
// state it; leave it out when not known. It shows in the product details, the shortlist comparison and the catalogue.
// 3D views (iJewel3D): set ijewelFolder near the end of this file, then add "has3d": true to each design whose model
// is in that folder (README-CURRENT.md, "3D view"). Left empty, the site shows no 3D views.
(function (root) {
'use strict';
const signatureProducts = [
  {
    "sku": "GA-RG-001",
    "name": "Aurora Bloom Ring",
    "category": "Ring",
    "stone": "Multicolour accents",
    "theme": "Botanical",
    "photo": "20260929_114310.jpg",
    "shortDescription": "Elongated colourful accents meet sweeping, openwork curves in a floral-inspired statement ring.",
    "description": "A floral-inspired statement ring with elongated accents in blue, purple, pink and pale green tones. Curves lined with clear stones sweep around the colourful centre, creating an airy, sculptural silhouette with a warm golden tone.",
    "designNotes": [
      "Elongated petal-like accents",
      "Curved openwork framework",
      "Clear-stone borders"
    ],
    "tags": [
      "Botanical",
      "Multicolour",
      "Statement"
    ],
    "alt": "Multicoloured floral-style ring with elongated accents and curved openwork borders.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-rg-001.webp",
    "fullImage": "images/catalogue/ga-rg-001-full.webp",
    "imagePosition": "center",
    "views": [
      "images/catalogue/ga-rg-001-alt-1.webp",
      "images/catalogue/ga-rg-001-alt-2.webp"
    ],
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-RG-002",
    "name": "Prism Cascade Ring",
    "category": "Ring",
    "stone": "Multicolour accents",
    "theme": "Statement",
    "photo": "20260929_115724.jpg",
    "shortDescription": "Oval coloured accents and flowing, overlapping bands create a wide-profile cocktail ring.",
    "description": "A wide-profile ring with oval accents in pink, lilac, blue, muted green and golden-yellow tones. Smooth golden-toned borders surround the larger accents, while smaller clear stones trace the overlapping bands. Open spaces between the curves give the design a playful, sculptural character.",
    "designNotes": [
      "Oval accents with smooth borders",
      "Layered wave-like bands",
      "Wide openwork silhouette"
    ],
    "tags": [
      "Contemporary",
      "Multicolour",
      "Cocktail"
    ],
    "alt": "Wide ring with oval multicoloured accents and overlapping, clear-stone wave-like bands.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-rg-002.webp",
    "fullImage": "images/catalogue/ga-rg-002-full.webp",
    "imagePosition": "center",
    "views": [
      "images/catalogue/ga-rg-002-alt-1.webp",
      "images/catalogue/ga-rg-002-alt-2.webp"
    ],
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-NK-001",
    "name": "Starlight Collar Necklace",
    "category": "Necklace",
    "stone": "Clear accents",
    "theme": "Architectural",
    "photo": "20260929_123636.jpg",
    "shortDescription": "Polished golden-toned curves frame an intricate, clear-stone arrangement across a structured collar.",
    "description": "A sculptural collar necklace pairing polished golden-toned curves with an intricate arrangement of clear stones. Sparkling accents extend across the front, while open spaces between the settings give the design an airy, architectural appearance. A distinctive focal point for an open neckline.",
    "designNotes": [
      "Structured collar silhouette",
      "Curved polished framework",
      "Clear-stone openwork front"
    ],
    "tags": [
      "Architectural",
      "Evening",
      "Openwork"
    ],
    "alt": "Golden-toned collar necklace with curved lines and clear accents on a grey display bust.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-nk-001.webp",
    "fullImage": "images/catalogue/ga-nk-001-full.webp",
    "imagePosition": "center",
    "views": [
      "images/catalogue/ga-nk-001-alt-1.webp",
      "images/catalogue/ga-nk-001-alt-2.webp"
    ],
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-BR-001",
    "name": "Lumière Round-Stone Bracelet",
    "category": "Bracelet",
    "stone": "Clear accents",
    "theme": "Classic",
    "photo": "20260929_131631.jpg",
    "shortDescription": "Round clear accents form a graduated line, linked by delicate golden-toned details.",
    "description": "A classic line bracelet with round clear accents in individual claw-style settings. The accents increase in size towards the centre, while delicate golden-toned connections add definition between them. Its balanced silhouette makes a refined finishing touch worn on its own.",
    "designNotes": [
      "Graduated round clear accents",
      "Individual claw-style settings",
      "Golden-toned connecting details"
    ],
    "tags": [
      "Classic",
      "Refined",
      "Graduated"
    ],
    "alt": "Graduated round clear-stone bracelet displayed horizontally on black leather.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-br-001.webp",
    "fullImage": "images/catalogue/ga-br-001-full.webp",
    "imagePosition": "center",
    "views": [
      "images/catalogue/ga-br-001-alt-1.webp",
      "images/catalogue/ga-br-001-alt-2.webp"
    ],
    "setting": "Claw, graduated line",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-ER-001",
    "name": "Celestial Crescent Earrings",
    "category": "Earring",
    "stone": "Clear accents",
    "theme": "Sculptural",
    "photo": "20260929_140150.jpg",
    "shortDescription": "Open circular shapes pair polished golden-toned crescents with clusters of clear accents.",
    "description": "A pair of open-circle earrings combining polished golden-toned arcs with clusters of clear sparkling accents. Sweeping crescent shapes and an irregular arrangement of accents create a distinctive alternative to traditional hoops, balancing smooth curves with decorative detail.",
    "designNotes": [
      "Open circular silhouette",
      "Polished crescent-inspired curves",
      "Clustered clear accents"
    ],
    "tags": [
      "Sculptural",
      "Contemporary",
      "Evening"
    ],
    "alt": "Pair of open-circle earrings with golden-toned crescent curves and clear accents on black leather.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pairs",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-er-001.webp",
    "fullImage": "images/catalogue/ga-er-001-full.webp",
    "imagePosition": "center",
    "views": [],
    "setting": "Cluster",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-ER-002",
    "name": "Stardust Dome Earrings",
    "category": "Earring",
    "stone": "Multicolour accents",
    "theme": "Pavé",
    "photo": "20260929_114628.jpg",
    "shortDescription": "Rounded pavé domes bring a dense, multicolour sparkle to a compact golden-toned hoop.",
    "description": "A compact pair of rounded dome earrings covered with closely set multicolour accents. Polished golden-toned side details frame the pavé surface and give the pair a sculptural profile suitable for statement styling.",
    "designNotes": ["Rounded pavé dome", "Compact hoop profile", "Polished side detailing"],
    "tags": ["Pavé", "Multicolour", "Statement"],
    "alt": "Pair of rounded golden-toned dome earrings with multicolour pavé accents.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pairs",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-er-002.webp",
    "fullImage": "images/catalogue/ga-er-002-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-er-002-alt-1.webp"],
    "setting": "Pavé dome",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-RG-003",
    "name": "Aurora Cluster Ring",
    "category": "Ring",
    "stone": "Multicolour accents",
    "theme": "Cluster",
    "photo": "20260929_121419.jpg",
    "shortDescription": "A colourful central cluster meets a refined split of clear accents along the shoulders.",
    "description": "A golden-toned ring centred on a floral cluster of blue, violet and warm colour accents. A halo of smaller clear details and fine accent lines along the shoulders create a balanced, elevated profile.",
    "designNotes": ["Multicolour floral cluster", "Clear accent halo", "Refined shoulder detailing"],
    "tags": ["Cluster", "Multicolour", "Cocktail"],
    "alt": "Golden-toned cluster ring with blue, violet and warm multicolour accents.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-rg-003.webp",
    "fullImage": "images/catalogue/ga-rg-003-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-rg-003-alt-1.webp", "images/catalogue/ga-rg-003-alt-2.webp"],
    "setting": "Cluster with halo",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-BG-001",
    "name": "East-West Halo Bangle",
    "category": "Bangle",
    "stone": "Clear accents",
    "theme": "Minimal",
    "photo": "20260929_122157.jpg",
    "shortDescription": "A slender open bangle is finished with two contrasting halo-style terminals.",
    "description": "A refined open bangle with a slim clear-accent line and two asymmetrical halo-style terminals. Its restrained silhouette presents a contemporary foundation for stone and metal customisation.",
    "designNotes": ["Open bangle silhouette", "Contrasting halo terminals", "Continuous clear-accent line"],
    "tags": ["Minimal", "Open Bangle", "Refined"],
    "alt": "Slender white-toned open bangle with two halo-style clear-accent terminals.",
    "metal": "To be confirmed",
    "finish": "White tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-bg-001.webp",
    "fullImage": "images/catalogue/ga-bg-001-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-bg-001-alt-1.webp", "images/catalogue/ga-bg-001-alt-2.webp", "images/catalogue/ga-bg-001-alt-3.webp"],
    "setting": "Halo terminals",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-ER-003",
    "name": "Lumière Drop Earrings",
    "category": "Earring",
    "stone": "Clear accents",
    "theme": "Classic",
    "photo": "20260929_132442.jpg",
    "shortDescription": "Graduated round accents form elegant vertical drops with light, fluid movement.",
    "description": "A pair of fine drop earrings composed of graduated round clear accents in articulated settings. The linear construction creates graceful movement while retaining a classic evening silhouette.",
    "designNotes": ["Graduated round accents", "Articulated drop construction", "Light linear silhouette"],
    "tags": ["Classic", "Drop", "Evening"],
    "alt": "Pair of graduated clear-accent drop earrings displayed on a white stand.",
    "metal": "To be confirmed",
    "finish": "White tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pairs",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-er-003.webp",
    "fullImage": "images/catalogue/ga-er-003-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-er-003-alt-1.webp"],
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-BR-002",
    "name": "Spectrum Tennis Bracelet",
    "category": "Bracelet",
    "stone": "Multicolour accents",
    "theme": "Tennis",
    "photo": "20260929_134201.jpg",
    "shortDescription": "Two closely set rows of colour create a vivid, flexible tennis-bracelet profile.",
    "description": "A flexible line bracelet presenting two closely set rows of multicolour accents. The uninterrupted spectrum of red, blue, green, violet and golden tones creates a richly textured statement suitable for collection development.",
    "designNotes": ["Double-row construction", "Continuous colour sequence", "Flexible tennis profile"],
    "tags": ["Tennis", "Multicolour", "Statement"],
    "alt": "Double-row multicolour tennis bracelet displayed on a black stand.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-br-002.webp",
    "fullImage": "images/catalogue/ga-br-002-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-br-002-alt-1.webp", "images/catalogue/ga-br-002-alt-2.webp"],
    "setting": "Tennis line, double row",
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-PD-001",
    "name": "Chromatic Medallion Pendant",
    "category": "Pendant",
    "stone": "Multicolour accents",
    "theme": "Medallion",
    "photo": "20260929_134854.jpg",
    "shortDescription": "A circular openwork medallion combines multicolour accents with a fine golden-toned chain.",
    "description": "A round pendant with an openwork golden-toned structure and a layered arrangement of pink, violet, blue and golden accents. The fine chain keeps the colourful medallion visually light and easy to present as a collection focal point.",
    "designNotes": ["Circular medallion", "Openwork colour arrangement", "Fine chain profile"],
    "tags": ["Medallion", "Multicolour", "Openwork"],
    "alt": "Golden-toned circular medallion pendant with multicolour openwork accents.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-pd-001.webp",
    "fullImage": "images/catalogue/ga-pd-001-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-pd-001-alt-1.webp"],
    "specificationStatus": "To be confirmed"
  },
  {
    "sku": "GA-BG-002",
    "name": "Spectrum Line Bangle",
    "category": "Bangle",
    "stone": "Multicolour accents",
    "theme": "Classic",
    "photo": "20260929_144333.jpg",
    "shortDescription": "A slim hinged bangle traces the wrist with a clean sequence of graduated colour.",
    "description": "A slender hinged bangle with a continuous line of multicolour accents across the upper arc. Its polished golden-toned structure and hidden-style closure create a clean, wearable format for a colour-led collection.",
    "designNotes": ["Slim hinged silhouette", "Continuous colour line", "Polished lower arc"],
    "tags": ["Classic", "Multicolour", "Hinged"],
    "alt": "Slim golden-toned hinged bangle with a line of multicolour accents.",
    "metal": "To be confirmed",
    "finish": "Golden tone",
    "origin": "To be confirmed",
    "quality": "",
    "diamondWeight": "To be confirmed",
    "moq": null,
    "moqUnit": "pieces",
    "leadTime": "To be confirmed",
    "estimate": "Request a quotation",
    "image": "images/catalogue/ga-bg-002.webp",
    "fullImage": "images/catalogue/ga-bg-002-full.webp",
    "imagePosition": "center",
    "views": ["images/catalogue/ga-bg-002-alt-1.webp", "images/catalogue/ga-bg-002-alt-2.webp", "images/catalogue/ga-bg-002-alt-3.webp", "images/catalogue/ga-bg-002-alt-4.webp"],
    "specificationStatus": "To be confirmed"
  }
];

const manufacturingProducts = [
  {"sku":"GA-RG-4491","sourceJob":"4491","name":"Marquise Diamond Halo Ring","category":"Ring","stone":"Diamond","theme":"Bridal","photo":"Manufacturing job 4491","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 3.09 g. The recorded stone weight is 2.97 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4491","18K Yellow Gold","Recorded metal weight: 3.09 g","Reference size: US 5"],"tags":["Bridal","Diamond","Ring"],"alt":"Marquise Diamond Halo Ring manufacturing reference from job 4491.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"2.97 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4491.jpg","fullImage":"images/catalogue-manufacturing/job-4491.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4491","referenceSize":"US 5","jobSpec":{"weight":3.09,"diamondCt":2.97,"colorstoneCt":0}},
  {"sku":"GA-RG-4495","sourceJob":"4495","name":"Pear Diamond Halo Ring","category":"Ring","stone":"Diamond","theme":"Statement","photo":"Manufacturing job 4495","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 4.96 g. The recorded stone weight is 5.93 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4495","18K Yellow Gold","Recorded metal weight: 4.96 g"],"tags":["Statement","Diamond","Ring"],"alt":"Pear Diamond Halo Ring manufacturing reference from job 4495.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"5.93 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4495.jpg","fullImage":"images/catalogue-manufacturing/job-4495.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4495","referenceSize":"","jobSpec":{"weight":4.96,"diamondCt":5.93,"colorstoneCt":0}},
  {"sku":"GA-RG-4523","sourceJob":"4523","name":"Marquise Diamond Accent Ring","category":"Ring","stone":"Diamond","theme":"Modern","photo":"Manufacturing job 4523","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 3.84 g. The recorded stone weight is 3.30 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4523","18K Yellow Gold","Recorded metal weight: 3.84 g"],"tags":["Modern","Diamond","Ring"],"alt":"Marquise Diamond Accent Ring manufacturing reference from job 4523.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"3.30 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4523.jpg","fullImage":"images/catalogue-manufacturing/job-4523.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4523","referenceSize":"","jobSpec":{"weight":3.84,"diamondCt":3.3,"colorstoneCt":0}},
  {"sku":"GA-RG-4423","sourceJob":"4423","name":"Oval Diamond Halo Ring","category":"Ring","stone":"Diamond","theme":"Classic","photo":"Manufacturing job 4423","shortDescription":"14K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 14K Yellow Gold, with a recorded metal weight of 6.56 g. The recorded stone weight is 2.79 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4423","14K Yellow Gold","Recorded metal weight: 6.56 g"],"tags":["Classic","Diamond","Ring"],"alt":"Oval Diamond Halo Ring manufacturing reference from job 4423.","metal":"14K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"2.79 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4423.jpg","fullImage":"images/catalogue-manufacturing/job-4423.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4423","referenceSize":"","jobSpec":{"weight":6.56,"diamondCt":2.79,"colorstoneCt":0}},
  {"sku":"GA-RG-4425","sourceJob":"4425","name":"White Gold Oval Halo Ring","category":"Ring","stone":"Diamond","theme":"Classic","photo":"Manufacturing job 4425","shortDescription":"14K White Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 14K White Gold, with a recorded metal weight of 6.60 g. The recorded stone weight is 2.74 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4425","14K White Gold","Recorded metal weight: 6.60 g"],"tags":["Classic","Diamond","Ring"],"alt":"White Gold Oval Halo Ring manufacturing reference from job 4425.","metal":"14K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"2.74 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4425.jpg","fullImage":"images/catalogue-manufacturing/job-4425.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4425","referenceSize":"","jobSpec":{"weight":6.6,"diamondCt":2.74,"colorstoneCt":0}},
  {"sku":"GA-RG-4422","sourceJob":"4422","name":"Oval Diamond Band Ring","category":"Ring","stone":"Diamond","theme":"Everyday","photo":"Manufacturing job 4422","shortDescription":"14K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 14K Yellow Gold, with a recorded metal weight of 3.86 g. The recorded stone weight is 1.74 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4422","14K Yellow Gold","Recorded metal weight: 3.86 g","Reference size: US 7"],"tags":["Everyday","Diamond","Ring"],"alt":"Oval Diamond Band Ring manufacturing reference from job 4422.","metal":"14K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"1.74 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4422.jpg","fullImage":"images/catalogue-manufacturing/job-4422.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4422","referenceSize":"US 7","jobSpec":{"weight":3.86,"diamondCt":1.74,"colorstoneCt":0}},
  {"sku":"GA-RG-4421","sourceJob":"4421","name":"Yellow Gold Oval Halo Ring","category":"Ring","stone":"Diamond","theme":"Bridal","photo":"Manufacturing job 4421","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 4.00 g. The recorded stone weight is 1.64 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4421","18K Yellow Gold","Recorded metal weight: 4.00 g","Reference size: US 7"],"tags":["Bridal","Diamond","Ring"],"alt":"Yellow Gold Oval Halo Ring manufacturing reference from job 4421.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"1.64 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4421.jpg","fullImage":"images/catalogue-manufacturing/job-4421.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4421","referenceSize":"US 7","jobSpec":{"weight":4,"diamondCt":1.64,"colorstoneCt":0}},
  {"sku":"GA-RG-4508","sourceJob":"4508","name":"Asscher Diamond Halo Ring","category":"Ring","stone":"Diamond","theme":"Art Deco","photo":"Manufacturing job 4508","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 2.98 g. The recorded stone weight is 1.67 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4508","18K Yellow Gold","Recorded metal weight: 2.98 g","Reference size: US 5.25"],"tags":["Art Deco","Diamond","Ring"],"alt":"Asscher Diamond Halo Ring manufacturing reference from job 4508.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"1.67 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4508.jpg","fullImage":"images/catalogue-manufacturing/job-4508.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4508","referenceSize":"US 5.25","jobSpec":{"weight":2.98,"diamondCt":1.67,"colorstoneCt":0}},
  {"sku":"GA-RG-4489","sourceJob":"4489","name":"Marquise Diamond Cluster Ring","category":"Ring","stone":"Diamond","theme":"Statement","photo":"Manufacturing job 4489","shortDescription":"18K Yellow Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 4.46 g. The recorded stone weight is 2.63 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4489","18K Yellow Gold","Recorded metal weight: 4.46 g","Reference size: US 5"],"tags":["Statement","Diamond","Ring"],"alt":"Marquise Diamond Cluster Ring manufacturing reference from job 4489.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"2.63 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4489.jpg","fullImage":"images/catalogue-manufacturing/job-4489.jpg","imagePosition":"center","views":[],"setting":"Cluster","specificationStatus":"Manufacturing job 4489","referenceSize":"US 5","jobSpec":{"weight":4.46,"diamondCt":2.63,"colorstoneCt":0}},
  {"sku":"GA-RG-4481","sourceJob":"4481","name":"Oval Pavé Diamond Ring","category":"Ring","stone":"Diamond","theme":"Bridal","photo":"Manufacturing job 4481","shortDescription":"14K White Gold ring from the Manufacturing Images job-card archive.","description":"Produced as 14K White Gold, with a recorded metal weight of 2.96 g. The recorded stone weight is 2.12 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4481","14K White Gold","Recorded metal weight: 2.96 g"],"tags":["Bridal","Diamond","Ring"],"alt":"Oval Pavé Diamond Ring manufacturing reference from job 4481.","metal":"14K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"2.12 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4481.jpg","fullImage":"images/catalogue-manufacturing/job-4481.jpg","imagePosition":"center","views":[],"setting":"Pavé","specificationStatus":"Manufacturing job 4481","referenceSize":"","jobSpec":{"weight":2.96,"diamondCt":2.12,"colorstoneCt":0}},
  {"sku":"GA-ER-4454","sourceJob":"4454","name":"Princess Diamond Stud Earrings","category":"Earring","stone":"Diamond","theme":"Classic","photo":"Manufacturing job 4454","shortDescription":"Silver earring from the Manufacturing Images job-card archive.","description":"Produced as Silver, with a recorded metal weight of 1.76 g. The recorded stone weight is 1.90 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4454","Silver","Recorded metal weight: 1.76 g"],"tags":["Classic","Diamond","Earring"],"alt":"Princess Diamond Stud Earrings manufacturing reference from job 4454.","metal":"Silver","finish":"Silver tone","origin":"To be confirmed","quality":"","diamondWeight":"1.90 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4454.jpg","fullImage":"images/catalogue-manufacturing/job-4454.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4454","referenceSize":"","jobSpec":{"weight":1.76,"diamondCt":1.9,"colorstoneCt":0}},
  {"sku":"GA-ER-4420","sourceJob":"4420","name":"Pear Solitaire Earrings","category":"Earring","stone":"Diamond","theme":"Bridal","photo":"Manufacturing job 4420","shortDescription":"18K White Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 3.29 g. The recorded stone weight is 3.29 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4420","18K White Gold","Recorded metal weight: 3.29 g"],"tags":["Bridal","Diamond","Earring"],"alt":"Pear Solitaire Earrings manufacturing reference from job 4420.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.29 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4420.jpg","fullImage":"images/catalogue-manufacturing/job-4420.jpg","imagePosition":"center","views":[],"setting":"Solitaire","specificationStatus":"Manufacturing job 4420","referenceSize":"","jobSpec":{"weight":3.29,"diamondCt":3.29,"colorstoneCt":0}},
  {"sku":"GA-ER-4560","sourceJob":"4560","name":"Pear Diamond Stud Earrings","category":"Earring","stone":"Diamond","theme":"Classic","photo":"Manufacturing job 4560","shortDescription":"18K Yellow Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 2.00 g. The recorded stone weight is 2.02 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4560","18K Yellow Gold","Recorded metal weight: 2.00 g"],"tags":["Classic","Diamond","Earring"],"alt":"Pear Diamond Stud Earrings manufacturing reference from job 4560.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"2.02 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4560.jpg","fullImage":"images/catalogue-manufacturing/job-4560.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4560","referenceSize":"","jobSpec":{"weight":2,"diamondCt":2.02,"colorstoneCt":0}},
  {"sku":"GA-ER-4563","sourceJob":"4563","name":"Pear Diamond Drop Earrings","category":"Earring","stone":"Diamond","theme":"Bridal","photo":"Manufacturing job 4563","shortDescription":"18K Yellow Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 1.84 g. The recorded stone weight is 2.02 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4563","18K Yellow Gold","Recorded metal weight: 1.84 g"],"tags":["Bridal","Diamond","Earring"],"alt":"Pear Diamond Drop Earrings manufacturing reference from job 4563.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"2.02 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4563.jpg","fullImage":"images/catalogue-manufacturing/job-4563.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4563","referenceSize":"","jobSpec":{"weight":1.84,"diamondCt":2.02,"colorstoneCt":0}},
  {"sku":"GA-ER-4543","sourceJob":"4543","name":"Marquise Diamond Earrings","category":"Earring","stone":"Diamond","theme":"Statement","photo":"Manufacturing job 4543","shortDescription":"18K White Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 3.38 g. The recorded stone weight is 4.10 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4543","18K White Gold","Recorded metal weight: 3.38 g"],"tags":["Statement","Diamond","Earring"],"alt":"Marquise Diamond Earrings manufacturing reference from job 4543.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"4.10 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4543.jpg","fullImage":"images/catalogue-manufacturing/job-4543.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4543","referenceSize":"","jobSpec":{"weight":3.38,"diamondCt":4.1,"colorstoneCt":0}},
  {"sku":"GA-ER-4333","sourceJob":"4333","name":"Mixed-Cut Diamond Drop Earrings","category":"Earring","stone":"Diamond","theme":"High Jewellery","photo":"Manufacturing job 4333","shortDescription":"18K White Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.69 g. The recorded stone weight is 3.82 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4333","18K White Gold","Recorded metal weight: 6.69 g"],"tags":["High Jewellery","Diamond","Earring"],"alt":"Mixed-Cut Diamond Drop Earrings manufacturing reference from job 4333.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.82 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4333.jpg","fullImage":"images/catalogue-manufacturing/job-4333.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4333","referenceSize":"","jobSpec":{"weight":6.69,"diamondCt":3.82,"colorstoneCt":0}},
  {"sku":"GA-ER-4515","sourceJob":"4515","name":"Round Diamond Set Earrings","category":"Earring","stone":"Diamond","theme":"Collection Set","photo":"Manufacturing job 4515","shortDescription":"18K White Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 7.16 g. The recorded stone weight is 5.58 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4515","18K White Gold","Recorded metal weight: 7.16 g"],"tags":["Collection Set","Diamond","Earring"],"alt":"Round Diamond Set Earrings manufacturing reference from job 4515.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"5.58 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4515.jpg","fullImage":"images/catalogue-manufacturing/job-4515.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4515","referenceSize":"","jobSpec":{"weight":7.16,"diamondCt":5.58,"colorstoneCt":0}},
  {"sku":"GA-ER-4516","sourceJob":"4516","name":"Diamond Halo Set Earrings","category":"Earring","stone":"Diamond","theme":"Collection Set","photo":"Manufacturing job 4516","shortDescription":"18K White Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 3.88 g. The recorded stone weight is 4.61 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4516","18K White Gold","Recorded metal weight: 3.88 g"],"tags":["Collection Set","Diamond","Earring"],"alt":"Diamond Halo Set Earrings manufacturing reference from job 4516.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"4.61 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4516.jpg","fullImage":"images/catalogue-manufacturing/job-4516.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4516","referenceSize":"","jobSpec":{"weight":3.88,"diamondCt":4.61,"colorstoneCt":0}},
  {"sku":"GA-ER-4519","sourceJob":"4519","name":"Yellow Gold Diamond Set Earrings","category":"Earring","stone":"Diamond","theme":"Collection Set","photo":"Manufacturing job 4519","shortDescription":"18K Yellow Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 7.11 g. The recorded stone weight is 4.89 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4519","18K Yellow Gold","Recorded metal weight: 7.11 g"],"tags":["Collection Set","Diamond","Earring"],"alt":"Yellow Gold Diamond Set Earrings manufacturing reference from job 4519.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"4.89 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4519.jpg","fullImage":"images/catalogue-manufacturing/job-4519.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4519","referenceSize":"","jobSpec":{"weight":7.11,"diamondCt":4.89,"colorstoneCt":0}},
  {"sku":"GA-ER-4517","sourceJob":"4517","name":"Diamond Drop Set Earrings","category":"Earring","stone":"Diamond","theme":"Collection Set","photo":"Manufacturing job 4517","shortDescription":"18K Yellow Gold earring from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 3.68 g. The recorded stone weight is 4.65 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4517","18K Yellow Gold","Recorded metal weight: 3.68 g"],"tags":["Collection Set","Diamond","Earring"],"alt":"Diamond Drop Set Earrings manufacturing reference from job 4517.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"4.65 ct","moq":null,"moqUnit":"pairs","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4517.jpg","fullImage":"images/catalogue-manufacturing/job-4517.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4517","referenceSize":"","jobSpec":{"weight":3.68,"diamondCt":4.65,"colorstoneCt":0}},
  {"sku":"GA-BR-4521","sourceJob":"4521","name":"White Gold Statement Bracelet","category":"Bracelet","stone":"Not specified","theme":"Statement","photo":"Manufacturing job 4521","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 23.88 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4521","18K White Gold","Recorded metal weight: 23.88 g"],"tags":["Statement","Not specified","Bracelet"],"alt":"White Gold Statement Bracelet manufacturing reference from job 4521.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4521.jpg","fullImage":"images/catalogue-manufacturing/job-4521.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4521","referenceSize":"","jobSpec":{"weight":23.88,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BR-4089","sourceJob":"4089","name":"Graduated Diamond Tennis Bracelet","category":"Bracelet","stone":"Diamond","theme":"Tennis","photo":"Manufacturing job 4089","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 11.77 g. The recorded stone weight is 5.00 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4089","18K White Gold","Recorded metal weight: 11.77 g"],"tags":["Tennis","Diamond","Bracelet"],"alt":"Graduated Diamond Tennis Bracelet manufacturing reference from job 4089.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"5.00 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4089.jpg","fullImage":"images/catalogue-manufacturing/job-4089.jpg","imagePosition":"center","views":[],"setting":"Tennis line","specificationStatus":"Manufacturing job 4089","referenceSize":"","jobSpec":{"weight":11.77,"diamondCt":5,"colorstoneCt":0}},
  {"sku":"GA-BR-4568","sourceJob":"4568","name":"Oval Diamond Line Bracelet","category":"Bracelet","stone":"Diamond","theme":"Tennis","photo":"Manufacturing job 4568","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 10.29 g. The recorded stone weight is 3.26 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4568","18K White Gold","Recorded metal weight: 10.29 g"],"tags":["Tennis","Diamond","Bracelet"],"alt":"Oval Diamond Line Bracelet manufacturing reference from job 4568.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.26 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4568.jpg","fullImage":"images/catalogue-manufacturing/job-4568.jpg","imagePosition":"center","views":[],"setting":"Tennis line","specificationStatus":"Manufacturing job 4568","referenceSize":"","jobSpec":{"weight":10.29,"diamondCt":3.26,"colorstoneCt":0}},
  {"sku":"GA-BR-4339","sourceJob":"4339","name":"Heritage Gold Link Bracelet","category":"Bracelet","stone":"Not specified","theme":"Heritage","photo":"Manufacturing job 4339","shortDescription":"22K Yellow Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 16.25 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4339","22K Yellow Gold","Recorded metal weight: 16.25 g"],"tags":["Heritage","Not specified","Bracelet"],"alt":"Heritage Gold Link Bracelet manufacturing reference from job 4339.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4339.jpg","fullImage":"images/catalogue-manufacturing/job-4339.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4339","referenceSize":"","jobSpec":{"weight":16.25,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BR-4376","sourceJob":"4376","name":"White Gold Luxury Bracelet","category":"Bracelet","stone":"Not specified","theme":"Statement","photo":"Manufacturing job 4376","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 22.40 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4376","18K White Gold","Recorded metal weight: 22.40 g"],"tags":["Statement","Not specified","Bracelet"],"alt":"White Gold Luxury Bracelet manufacturing reference from job 4376.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4376.jpg","fullImage":"images/catalogue-manufacturing/job-4376.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4376","referenceSize":"","jobSpec":{"weight":22.4,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BR-4412","sourceJob":"4412","name":"Yellow Gold Luxury Bracelet","category":"Bracelet","stone":"Not specified","theme":"Statement","photo":"Manufacturing job 4412","shortDescription":"18K Yellow Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 35.02 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4412","18K Yellow Gold","Recorded metal weight: 35.02 g"],"tags":["Statement","Not specified","Bracelet"],"alt":"Yellow Gold Luxury Bracelet manufacturing reference from job 4412.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4412.jpg","fullImage":"images/catalogue-manufacturing/job-4412.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4412","referenceSize":"","jobSpec":{"weight":35.02,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BR-4313","sourceJob":"4313","name":"Cushion Diamond Tennis Bracelet","category":"Bracelet","stone":"Diamond","theme":"High Jewellery","photo":"Manufacturing job 4313","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 17.46 g. The recorded stone weight is 18.25 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4313","18K White Gold","Recorded metal weight: 17.46 g","Reference size: 16 cm"],"tags":["High Jewellery","Diamond","Bracelet"],"alt":"Cushion Diamond Tennis Bracelet manufacturing reference from job 4313.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"18.25 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4313.jpg","fullImage":"images/catalogue-manufacturing/job-4313.jpg","imagePosition":"center","views":[],"setting":"Tennis line","specificationStatus":"Manufacturing job 4313","referenceSize":"16 cm","jobSpec":{"weight":17.46,"diamondCt":18.25,"colorstoneCt":0}},
  {"sku":"GA-BR-4201","sourceJob":"4201","name":"Classic Diamond Tennis Bracelet","category":"Bracelet","stone":"Diamond","theme":"Tennis","photo":"Manufacturing job 4201","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.15 g. The recorded stone weight is 3.08 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4201","18K White Gold","Recorded metal weight: 6.15 g"],"tags":["Tennis","Diamond","Bracelet"],"alt":"Classic Diamond Tennis Bracelet manufacturing reference from job 4201.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.08 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4201.jpg","fullImage":"images/catalogue-manufacturing/job-4201.jpg","imagePosition":"center","views":[],"setting":"Tennis line","specificationStatus":"Manufacturing job 4201","referenceSize":"","jobSpec":{"weight":6.15,"diamondCt":3.08,"colorstoneCt":0}},
  {"sku":"GA-BR-4227","sourceJob":"4227","name":"Round Diamond Line Bracelet","category":"Bracelet","stone":"Diamond","theme":"Tennis","photo":"Manufacturing job 4227","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.18 g. The recorded stone weight is 3.05 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4227","18K White Gold","Recorded metal weight: 6.18 g"],"tags":["Tennis","Diamond","Bracelet"],"alt":"Round Diamond Line Bracelet manufacturing reference from job 4227.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.05 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4227.jpg","fullImage":"images/catalogue-manufacturing/job-4227.jpg","imagePosition":"center","views":[],"setting":"Tennis line","specificationStatus":"Manufacturing job 4227","referenceSize":"","jobSpec":{"weight":6.18,"diamondCt":3.05,"colorstoneCt":0}},
  {"sku":"GA-BR-4191","sourceJob":"4191","name":"Mixed-Shape Diamond Bracelet","category":"Bracelet","stone":"Diamond","theme":"High Jewellery","photo":"Manufacturing job 4191","shortDescription":"18K White Gold bracelet from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 15.43 g. The recorded stone weight is 18.34 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4191","18K White Gold","Recorded metal weight: 15.43 g","Reference size: 17 cm"],"tags":["High Jewellery","Diamond","Bracelet"],"alt":"Mixed-Shape Diamond Bracelet manufacturing reference from job 4191.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"18.34 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4191.jpg","fullImage":"images/catalogue-manufacturing/job-4191.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4191","referenceSize":"17 cm","jobSpec":{"weight":15.43,"diamondCt":18.34,"colorstoneCt":0}},
  {"sku":"GA-BG-4399","sourceJob":"4399","name":"Classic 22K Gold Bangle","category":"Bangle","stone":"Not specified","theme":"Heritage","photo":"Manufacturing job 4399","shortDescription":"22K Yellow Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 16.18 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4399","22K Yellow Gold","Recorded metal weight: 16.18 g","Reference size: 15"],"tags":["Heritage","Not specified","Bangle"],"alt":"Classic 22K Gold Bangle manufacturing reference from job 4399.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4399.jpg","fullImage":"images/catalogue-manufacturing/job-4399.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4399","referenceSize":"15","jobSpec":{"weight":16.18,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BG-4330","sourceJob":"4330","name":"Ruby Accent Rose Gold Bangle","category":"Bangle","stone":"Ruby","theme":"Colorstone","photo":"Manufacturing job 4330","shortDescription":"18K Rose Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K Rose Gold, with a recorded metal weight of 5.57 g. The recorded stone weight is 0.28 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4330","18K Rose Gold","Recorded metal weight: 5.57 g"],"tags":["Colorstone","Ruby","Bangle"],"alt":"Ruby Accent Rose Gold Bangle manufacturing reference from job 4330.","metal":"18K Rose Gold","finish":"Rose-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"0.28 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4330.jpg","fullImage":"images/catalogue-manufacturing/job-4330.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4330","referenceSize":"","jobSpec":{"weight":5.57,"diamondCt":0,"colorstoneCt":0.28}},
  {"sku":"GA-BG-4415","sourceJob":"4415","name":"Heritage 22K Gold Bangle","category":"Bangle","stone":"Not specified","theme":"Heritage","photo":"Manufacturing job 4415","shortDescription":"22K Yellow Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 12.21 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4415","22K Yellow Gold","Recorded metal weight: 12.21 g","Reference size: 17"],"tags":["Heritage","Not specified","Bangle"],"alt":"Heritage 22K Gold Bangle manufacturing reference from job 4415.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4415.jpg","fullImage":"images/catalogue-manufacturing/job-4415.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4415","referenceSize":"17","jobSpec":{"weight":12.21,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BG-4385","sourceJob":"4385","name":"Blue Baguette Diamond Bangle","category":"Bangle","stone":"Sapphire","theme":"Colorstone","photo":"Manufacturing job 4385","shortDescription":"18K White Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 8.05 g. The recorded stone weight is 1.24 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4385","18K White Gold","Recorded metal weight: 8.05 g"],"tags":["Colorstone","Sapphire","Bangle"],"alt":"Blue Baguette Diamond Bangle manufacturing reference from job 4385.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"1.24 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4385.jpg","fullImage":"images/catalogue-manufacturing/job-4385.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4385","referenceSize":"","jobSpec":{"weight":8.05,"diamondCt":0,"colorstoneCt":1.24}},
  {"sku":"GA-BG-4416","sourceJob":"4416","name":"Sculpted 22K Gold Bangle","category":"Bangle","stone":"Not specified","theme":"Heritage","photo":"Manufacturing job 4416","shortDescription":"22K Yellow Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 11.47 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4416","22K Yellow Gold","Recorded metal weight: 11.47 g","Reference size: 17"],"tags":["Heritage","Not specified","Bangle"],"alt":"Sculpted 22K Gold Bangle manufacturing reference from job 4416.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4416.jpg","fullImage":"images/catalogue-manufacturing/job-4416.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4416","referenceSize":"17","jobSpec":{"weight":11.47,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-BG-4290","sourceJob":"4290","name":"Blue Diamond Accent Bangle","category":"Bangle","stone":"Sapphire","theme":"Colorstone","photo":"Manufacturing job 4290","shortDescription":"18K White Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 4.94 g. The recorded stone weight is 0.32 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4290","18K White Gold","Recorded metal weight: 4.94 g"],"tags":["Colorstone","Sapphire","Bangle"],"alt":"Blue Diamond Accent Bangle manufacturing reference from job 4290.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"0.32 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4290.jpg","fullImage":"images/catalogue-manufacturing/job-4290.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4290","referenceSize":"","jobSpec":{"weight":4.94,"diamondCt":0,"colorstoneCt":0.32}},
  {"sku":"GA-BG-4331","sourceJob":"4331","name":"Green Stone Accent Bangle","category":"Bangle","stone":"Emerald","theme":"Colorstone","photo":"Manufacturing job 4331","shortDescription":"18K Yellow Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 5.16 g. The recorded stone weight is 0.35 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4331","18K Yellow Gold","Recorded metal weight: 5.16 g"],"tags":["Colorstone","Emerald","Bangle"],"alt":"Green Stone Accent Bangle manufacturing reference from job 4331.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"0.35 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4331.jpg","fullImage":"images/catalogue-manufacturing/job-4331.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4331","referenceSize":"","jobSpec":{"weight":5.16,"diamondCt":0,"colorstoneCt":0.35}},
  {"sku":"GA-BG-4226","sourceJob":"4226","name":"Blue Sapphire Baguette Bangle","category":"Bangle","stone":"Sapphire","theme":"Colorstone","photo":"Manufacturing job 4226","shortDescription":"18K White Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 7.67 g. The recorded stone weight is 1.49 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4226","18K White Gold","Recorded metal weight: 7.67 g"],"tags":["Colorstone","Sapphire","Bangle"],"alt":"Blue Sapphire Baguette Bangle manufacturing reference from job 4226.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"1.49 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4226.jpg","fullImage":"images/catalogue-manufacturing/job-4226.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4226","referenceSize":"","jobSpec":{"weight":7.67,"diamondCt":0,"colorstoneCt":1.49}},
  {"sku":"GA-BG-4217","sourceJob":"4217","name":"Ruby Baguette Rose Gold Bangle","category":"Bangle","stone":"Ruby","theme":"Colorstone","photo":"Manufacturing job 4217","shortDescription":"18K Rose Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 18K Rose Gold, with a recorded metal weight of 7.61 g. The recorded stone weight is 1.58 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4217","18K Rose Gold","Recorded metal weight: 7.61 g"],"tags":["Colorstone","Ruby","Bangle"],"alt":"Ruby Baguette Rose Gold Bangle manufacturing reference from job 4217.","metal":"18K Rose Gold","finish":"Rose-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"1.58 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4217.jpg","fullImage":"images/catalogue-manufacturing/job-4217.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4217","referenceSize":"","jobSpec":{"weight":7.61,"diamondCt":0,"colorstoneCt":1.58}},
  {"sku":"GA-BG-4291","sourceJob":"4291","name":"Sculptural 22K Gold Bangle","category":"Bangle","stone":"Not specified","theme":"Heritage","photo":"Manufacturing job 4291","shortDescription":"22K Yellow Gold bangle from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 18.02 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4291","22K Yellow Gold","Recorded metal weight: 18.02 g"],"tags":["Heritage","Not specified","Bangle"],"alt":"Sculptural 22K Gold Bangle manufacturing reference from job 4291.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4291.jpg","fullImage":"images/catalogue-manufacturing/job-4291.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4291","referenceSize":"","jobSpec":{"weight":18.02,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-NK-4228","sourceJob":"4228","name":"Enamel & Pearl Heritage Necklace","category":"Necklace","stone":"Pearl","theme":"Heritage","photo":"Manufacturing job 4228","shortDescription":"22K Yellow Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 22K Yellow Gold, with a recorded metal weight of 50.90 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4228","22K Yellow Gold","Recorded metal weight: 50.90 g"],"tags":["Heritage","Pearl","Necklace"],"alt":"Enamel & Pearl Heritage Necklace manufacturing reference from job 4228.","metal":"22K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4228.jpg","fullImage":"images/catalogue-manufacturing/job-4228.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4228","referenceSize":"","jobSpec":{"weight":50.9,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-NK-4469","sourceJob":"4469 + 4398","name":"Emerald-Cut Diamond Ball Chain","category":"Necklace","stone":"Diamond","theme":"Statement","photo":"Manufacturing job 4469 + 4398","shortDescription":"18K Yellow Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 22.42 g. The recorded stone weight is 17.50 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4469 + 4398","18K Yellow Gold","Recorded metal weight: 22.42 g","Reference size: 40 cm"],"tags":["Statement","Diamond","Necklace"],"alt":"Emerald-Cut Diamond Ball Chain manufacturing reference from job 4469 + 4398.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"17.50 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4469.jpg","fullImage":"images/catalogue-manufacturing/job-4469.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4469 + 4398","referenceSize":"40 cm","jobSpec":{"weight":22.42,"diamondCt":17.5,"colorstoneCt":0}},
  {"sku":"GA-NK-4522","sourceJob":"4522","name":"Three-Piece Gold Choker Set","category":"Necklace","stone":"Not specified","theme":"Choker","photo":"Manufacturing job 4522","shortDescription":"18K Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K Gold, with a recorded metal weight of 28.03 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4522","18K Gold","Recorded metal weight: 28.03 g"],"tags":["Choker","Not specified","Necklace"],"alt":"Three-Piece Gold Choker Set manufacturing reference from job 4522.","metal":"18K Gold","finish":"Gold tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4522.jpg","fullImage":"images/catalogue-manufacturing/job-4522.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4522","referenceSize":"","jobSpec":{"weight":28.03,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-NK-4565","sourceJob":"4565","name":"Pear Diamond Adjustable Chain","category":"Necklace","stone":"Diamond","theme":"Everyday","photo":"Manufacturing job 4565","shortDescription":"18K Yellow Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 5.64 g. The recorded stone weight is 0.18 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4565","18K Yellow Gold","Recorded metal weight: 5.64 g","Reference size: 18 in"],"tags":["Everyday","Diamond","Necklace"],"alt":"Pear Diamond Adjustable Chain manufacturing reference from job 4565.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"0.18 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4565.jpg","fullImage":"images/catalogue-manufacturing/job-4565.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4565","referenceSize":"18 in","jobSpec":{"weight":5.64,"diamondCt":0.18,"colorstoneCt":0}},
  {"sku":"GA-NK-4564","sourceJob":"4564","name":"Layered Two-Pendant Chain","category":"Necklace","stone":"Not specified","theme":"Everyday","photo":"Manufacturing job 4564","shortDescription":"18K Yellow Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 5.02 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4564","18K Yellow Gold","Recorded metal weight: 5.02 g","Reference size: 16 in"],"tags":["Everyday","Not specified","Necklace"],"alt":"Layered Two-Pendant Chain manufacturing reference from job 4564.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4564.jpg","fullImage":"images/catalogue-manufacturing/job-4564.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4564","referenceSize":"16 in","jobSpec":{"weight":5.02,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-NK-4410","sourceJob":"4410","name":"Twin White Gold Chains","category":"Necklace","stone":"Not specified","theme":"Everyday","photo":"Manufacturing job 4410","shortDescription":"18K White Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 9.53 g. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4410","18K White Gold","Recorded metal weight: 9.53 g"],"tags":["Everyday","Not specified","Necklace"],"alt":"Twin White Gold Chains manufacturing reference from job 4410.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"Not specified","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4410.jpg","fullImage":"images/catalogue-manufacturing/job-4410.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4410","referenceSize":"","jobSpec":{"weight":9.53,"diamondCt":0,"colorstoneCt":0}},
  {"sku":"GA-NK-4299","sourceJob":"4299 + 4053","name":"Emerald Statement Chain Necklace","category":"Necklace","stone":"Emerald","theme":"High Jewellery","photo":"Manufacturing job 4299 + 4053","shortDescription":"18K White Gold / Silver necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold / Silver, with a recorded metal weight of 21.22 g. The recorded stone weight is 14.66 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4299 + 4053","18K White Gold / Silver","Recorded metal weight: 21.22 g"],"tags":["High Jewellery","Emerald","Necklace"],"alt":"Emerald Statement Chain Necklace manufacturing reference from job 4299 + 4053.","metal":"18K White Gold / Silver","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"14.66 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4299.jpg","fullImage":"images/catalogue-manufacturing/job-4299.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4299 + 4053","referenceSize":"","jobSpec":{"weight":21.22,"diamondCt":0,"colorstoneCt":14.66}},
  {"sku":"GA-NK-3656","sourceJob":"3656","name":"Emerald Diamond Statement Necklace","category":"Necklace","stone":"Emerald","theme":"High Jewellery","photo":"Manufacturing job 3656","shortDescription":"18K White Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 32.33 g. The recorded stone weight is 28.20 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 3656","18K White Gold","Recorded metal weight: 32.33 g"],"tags":["High Jewellery","Emerald","Necklace"],"alt":"Emerald Diamond Statement Necklace manufacturing reference from job 3656.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"28.20 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-3656.jpg","fullImage":"images/catalogue-manufacturing/job-3656.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 3656","referenceSize":"","jobSpec":{"weight":32.33,"diamondCt":0,"colorstoneCt":28.2}},
  {"sku":"GA-NK-3810","sourceJob":"3810","name":"Marquise Diamond Necklace","category":"Necklace","stone":"Diamond","theme":"High Jewellery","photo":"Manufacturing job 3810","shortDescription":"18K White Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 17.36 g. The recorded stone weight is 22.39 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 3810","18K White Gold","Recorded metal weight: 17.36 g"],"tags":["High Jewellery","Diamond","Necklace"],"alt":"Marquise Diamond Necklace manufacturing reference from job 3810.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"22.39 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-3810.jpg","fullImage":"images/catalogue-manufacturing/job-3810.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 3810","referenceSize":"","jobSpec":{"weight":17.36,"diamondCt":22.39,"colorstoneCt":0}},
  {"sku":"GA-NK-3658","sourceJob":"3658","name":"Round & Baguette Diamond Necklace","category":"Necklace","stone":"Diamond","theme":"High Jewellery","photo":"Manufacturing job 3658","shortDescription":"18K White Gold necklace from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 21.35 g. The recorded stone weight is 6.54 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 3658","18K White Gold","Recorded metal weight: 21.35 g"],"tags":["High Jewellery","Diamond","Necklace"],"alt":"Round & Baguette Diamond Necklace manufacturing reference from job 3658.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"6.54 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-3658.jpg","fullImage":"images/catalogue-manufacturing/job-3658.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 3658","referenceSize":"","jobSpec":{"weight":21.35,"diamondCt":6.54,"colorstoneCt":0}},
  {"sku":"GA-PD-4430","sourceJob":"4430","name":"Oval Diamond Solitaire Pendant","category":"Pendant","stone":"Diamond","theme":"Solitaire","photo":"Manufacturing job 4430","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 2.27 g. The recorded stone weight is 5.07 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4430","18K White Gold","Recorded metal weight: 2.27 g"],"tags":["Solitaire","Diamond","Pendant"],"alt":"Oval Diamond Solitaire Pendant manufacturing reference from job 4430.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"5.07 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4430.jpg","fullImage":"images/catalogue-manufacturing/job-4430.jpg","imagePosition":"center","views":[],"setting":"Solitaire","specificationStatus":"Manufacturing job 4430","referenceSize":"","jobSpec":{"weight":2.27,"diamondCt":5.07,"colorstoneCt":0}},
  {"sku":"GA-PD-4402","sourceJob":"4402","name":"Round Diamond Halo Pendant","category":"Pendant","stone":"Diamond","theme":"Classic","photo":"Manufacturing job 4402","shortDescription":"18K Yellow Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K Yellow Gold, with a recorded metal weight of 3.86 g. The recorded stone weight is 1.37 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4402","18K Yellow Gold","Recorded metal weight: 3.86 g"],"tags":["Classic","Diamond","Pendant"],"alt":"Round Diamond Halo Pendant manufacturing reference from job 4402.","metal":"18K Yellow Gold","finish":"Golden tone","origin":"To be confirmed","quality":"","diamondWeight":"1.37 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4402.jpg","fullImage":"images/catalogue-manufacturing/job-4402.jpg","imagePosition":"center","views":[],"setting":"Halo","specificationStatus":"Manufacturing job 4402","referenceSize":"","jobSpec":{"weight":3.86,"diamondCt":1.37,"colorstoneCt":0}},
  {"sku":"GA-PD-4364","sourceJob":"4364","name":"Heart Diamond Pendant","category":"Pendant","stone":"Diamond","theme":"Romantic","photo":"Manufacturing job 4364","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 4.58 g. The recorded stone weight is 0.93 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4364","18K White Gold","Recorded metal weight: 4.58 g"],"tags":["Romantic","Diamond","Pendant"],"alt":"Heart Diamond Pendant manufacturing reference from job 4364.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"0.93 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4364.jpg","fullImage":"images/catalogue-manufacturing/job-4364.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4364","referenceSize":"","jobSpec":{"weight":4.58,"diamondCt":0.93,"colorstoneCt":0}},
  {"sku":"GA-PD-4392","sourceJob":"4392","name":"Blue Pear Jewellery-Set Pendant","category":"Pendant","stone":"Sapphire","theme":"Collection Set","photo":"Manufacturing job 4392","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.44 g. The recorded stone weight is 3.82 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4392","18K White Gold","Recorded metal weight: 6.44 g"],"tags":["Collection Set","Sapphire","Pendant"],"alt":"Blue Pear Jewellery-Set Pendant manufacturing reference from job 4392.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"3.82 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4392.jpg","fullImage":"images/catalogue-manufacturing/job-4392.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4392","referenceSize":"","jobSpec":{"weight":6.44,"diamondCt":0,"colorstoneCt":3.82}},
  {"sku":"GA-PD-4417","sourceJob":"4417","name":"Red Oval Jewellery-Set Pendant","category":"Pendant","stone":"Ruby","theme":"Collection Set","photo":"Manufacturing job 4417","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 5.54 g. The recorded stone weight is 2.70 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4417","18K White Gold","Recorded metal weight: 5.54 g"],"tags":["Collection Set","Ruby","Pendant"],"alt":"Red Oval Jewellery-Set Pendant manufacturing reference from job 4417.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"2.70 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4417.jpg","fullImage":"images/catalogue-manufacturing/job-4417.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4417","referenceSize":"","jobSpec":{"weight":5.54,"diamondCt":0,"colorstoneCt":2.7}},
  {"sku":"GA-PD-4378","sourceJob":"4378","name":"Pink & White Pear Diamond Pendant","category":"Pendant","stone":"Pink Diamond","theme":"Statement","photo":"Manufacturing job 4378","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 2.93 g. The recorded stone weight is 2.91 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4378","18K White Gold","Recorded metal weight: 2.93 g"],"tags":["Statement","Pink Diamond","Pendant"],"alt":"Pink & White Pear Diamond Pendant manufacturing reference from job 4378.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"2.91 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4378.jpg","fullImage":"images/catalogue-manufacturing/job-4378.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4378","referenceSize":"","jobSpec":{"weight":2.93,"diamondCt":2.91,"colorstoneCt":0}},
  {"sku":"GA-PD-4413","sourceJob":"4413","name":"Blue Oval Jewellery-Set Pendant","category":"Pendant","stone":"Sapphire","theme":"Collection Set","photo":"Manufacturing job 4413","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.01 g. The recorded stone weight is 2.76 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4413","18K White Gold","Recorded metal weight: 6.01 g"],"tags":["Collection Set","Sapphire","Pendant"],"alt":"Blue Oval Jewellery-Set Pendant manufacturing reference from job 4413.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"2.76 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4413.jpg","fullImage":"images/catalogue-manufacturing/job-4413.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4413","referenceSize":"","jobSpec":{"weight":6.01,"diamondCt":0,"colorstoneCt":2.76}},
  {"sku":"GA-PD-4395","sourceJob":"4395","name":"Red Pear Jewellery-Set Pendant","category":"Pendant","stone":"Ruby","theme":"Collection Set","photo":"Manufacturing job 4395","shortDescription":"18K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold, with a recorded metal weight of 6.52 g. The recorded stone weight is 4.37 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4395","18K White Gold","Recorded metal weight: 6.52 g"],"tags":["Collection Set","Ruby","Pendant"],"alt":"Red Pear Jewellery-Set Pendant manufacturing reference from job 4395.","metal":"18K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"4.37 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4395.jpg","fullImage":"images/catalogue-manufacturing/job-4395.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4395","referenceSize":"","jobSpec":{"weight":6.52,"diamondCt":0,"colorstoneCt":4.37}},
  {"sku":"GA-PD-4424","sourceJob":"4424","name":"White Gold Pavé Diamond Pendant","category":"Pendant","stone":"Diamond","theme":"Everyday","photo":"Manufacturing job 4424","shortDescription":"14K White Gold pendant from the Manufacturing Images job-card archive.","description":"Produced as 14K White Gold, with a recorded metal weight of 3.03 g. The recorded stone weight is 0.38 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4424","14K White Gold","Recorded metal weight: 3.03 g"],"tags":["Everyday","Diamond","Pendant"],"alt":"White Gold Pavé Diamond Pendant manufacturing reference from job 4424.","metal":"14K White Gold","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"0.38 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4424.jpg","fullImage":"images/catalogue-manufacturing/job-4424.jpg","imagePosition":"center","views":[],"setting":"Pavé","specificationStatus":"Manufacturing job 4424","referenceSize":"","jobSpec":{"weight":3.03,"diamondCt":0.38,"colorstoneCt":0}},
  {"sku":"GA-PD-4299","sourceJob":"4299 + 4053","name":"Emerald Coin Pendant","category":"Pendant","stone":"Emerald","theme":"Statement","photo":"Manufacturing job 4299 + 4053","shortDescription":"18K White Gold / Silver pendant from the Manufacturing Images job-card archive.","description":"Produced as 18K White Gold / Silver, with a recorded metal weight of 21.22 g. The recorded stone weight is 14.66 ct. Reference photography and job-card values are retained for buyer quotation review.","designNotes":["Manufacturing job 4299 + 4053","18K White Gold / Silver","Recorded metal weight: 21.22 g"],"tags":["Statement","Emerald","Pendant"],"alt":"Emerald Coin Pendant manufacturing reference from job 4299 + 4053.","metal":"18K White Gold / Silver","finish":"White-gold tone","origin":"To be confirmed","quality":"","diamondWeight":"14.66 ct","moq":null,"moqUnit":"pieces","leadTime":"To be confirmed","estimate":"Request a quotation","image":"images/catalogue-manufacturing/job-4299.jpg","fullImage":"images/catalogue-manufacturing/job-4299.jpg","imagePosition":"center","views":[],"specificationStatus":"Manufacturing job 4299 + 4053","referenceSize":"","jobSpec":{"weight":21.22,"diamondCt":0,"colorstoneCt":14.66}}
];

const products = [...manufacturingProducts, ...signatureProducts];

/* Pricing specification per design.
   EXAMPLE JOB-CARD VALUES for the indicative price calculator (grams per piece,
   carats per piece). Replace with confirmed job-card data before quoting buyers. */
const pricingSpecs = {
  'GA-RG-001': { weight: 6.2, diamondCt: 0.45, colorstoneCt: 0.80 },
  'GA-RG-002': { weight: 7.8, diamondCt: 0.60, colorstoneCt: 1.20 },
  'GA-NK-001': { weight: 14.5, diamondCt: 1.10, colorstoneCt: 0 },
  'GA-BR-001': { weight: 11.0, diamondCt: 0.90, colorstoneCt: 0 },
  'GA-ER-001': { weight: 5.4, diamondCt: 0.50, colorstoneCt: 0.30 }
};
products.forEach((product) => { product.pricingSpec = product.jobSpec || pricingSpecs[product.sku] || null; });

/* 3D views: the iJewel3D Drive folder holding GoldAge's public 3D models — its ID or its address
   (https://ijewel3d.com/drive/folders/…). Each model is tagged in iJewel with its design's SKU (e.g. GA-RG-001), so no
   model links are kept here. '' = 3D views off. */
const ijewelFolder = '';

root.GoldAgeCatalogueData = Object.freeze({ source: 'static', products, pricingSpecs, ijewelFolder });
})(window);
