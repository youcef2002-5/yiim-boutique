/**
 * YIIM Boutique — بيانات المتجر والمنتجات والولايات (التوصيل للمنزل وللمكتب)
 * يمكنكِ تعديل المنتجات أو الأسعار أو أرقام التواصل هنا بسهولة (أو مباشرة عبر /admin).
 */
window.YIIM_DATA = {
  store: {
    name: "YIIM Boutique",
    phoneDisplay: "0773 64 94 07",
    whatsappNumber: "213773649407",
    email: "boukaaberi@gmail.com",
    facebookUrl: "https://www.facebook.com/profile.php?id=100071050211711",
    instagramHandle: "@yiim30",
    instagramUrl: "https://www.instagram.com/yiim30",
    tiktokHandle: "@boutique.yiim",
    tiktokUrl: "https://www.tiktok.com/@boutique.yiim",
    address: {
      ar: "لا غار D، معسكر 29000، الجزائر",
      fr: "La Gard D, Mascara 29000, Algérie"
    },
    hours: {
      ar: "يومياً من 09:00 إلى 22:00",
      fr: "Tous les jours · 09:00 – 22:00"
    },
    followers: "30K+"
  },

  categories: [
    { id: "all", ar: "الكل", fr: "Tout voir" },
    { id: "promo", ar: "تخفيضات", fr: "Promotions" },
    { id: "bridal", ar: "جهاز العروس", fr: "Trousseau Mariée" },
    { id: "packs", ar: "باك التوفير", fr: "Packs" },
    { id: "sleepwear", ar: "ملابس النوم", fr: "Nuit & Pyjamas" },
    { id: "lingerie", ar: "لانجري", fr: "Lingerie" },
    { id: "dresses", ar: "فساتين ناعمة", fr: "Robes" }
  ],

  products: [
    {
      id: "pack-4-pieces",
      categories: ["packs", "bridal", "lingerie", "promo"],
      price: 1900,
      oldPrice: 2400,
      image: "https://images.unsplash.com/photo-1783031759708-a91a7e203b7d?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "الأكثر طلباً", fr: "Best-seller" },
      name: {
        ar: "باك 4 قطع — جهاز العروس",
        fr: "Pack 4 Pièces — Trousseau Mariée"
      },
      shortDesc: {
        ar: "طقم متكامل من 4 قطع ساتان ودانتيل ناعم لتجهيز العروس بسعر مميز.",
        fr: "Coffret complet 4 pièces en satin doux et dentelle fine, idéal pour le trousseau."
      },
      description: {
        ar: "باك 4 قطع فائق النعومة يجمع بين الأناقة والراحة، مصمم خصيصاً لجهاز العروس الجزائرية بلمسة ساتان حريرية وتفاصيل دانتيل راقية مع تغليف أنيق.",
        fr: "Un pack 4 pièces ultra-doux mêlant élégance et confort, pensé pour le trousseau de la mariée avec un satin fluide, de délicates finitions en dentelle et un emballage soigné."
      },
      sizes: ["Standard (S–L)", "XL"],
      colors: [
        { ar: "كريمي عاجي", fr: "Ivoire Crème", hex: "#F5ECE2" },
        { ar: "وردي بودري", fr: "Rose Poudré", hex: "#ECC2CC" },
        { ar: "بيج شامبانيا", fr: "Champagne", hex: "#E3CEBA" }
      ],
      featured: true
    },
    {
      id: "nuisette-bordeaux",
      categories: ["sleepwear", "bridal"],
      price: 2200,
      oldPrice: null,
      image: "https://images.unsplash.com/photo-1621415673442-2225cff4de26?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "جديد", fr: "Nouveau" },
      name: {
        ar: "فستان ساتان كريمي ناعم",
        fr: "Nuisette Satin Ivoire Drapée"
      },
      shortDesc: {
        ar: "قماش ساتان انسيابي بلون كريمي دافئ وقصّة أنثوية راقية تليق بكل الأوقات.",
        fr: "Satin fluide couleur ivoire à col drapé élégant pour une allure douce et féminine."
      },
      description: {
        ar: "تصميم أنثوي رقيق بقصّة منسدلة ومريحة تمنحكِ إطلالة ناعمة ومرتبة، خامة ساتان باردة وخفيفة على البشرة ومناسبة لجهاز العروس.",
        fr: "Une coupe féminine et fluide dans un satin léger et agréable sur la peau, idéale pour le quotidien ou le trousseau de la mariée."
      },
      sizes: ["Standard (S–L)", "M", "L"],
      colors: [
        { ar: "كريمي وعنابي", fr: "Crème & Bordeaux", hex: "#F4EBE1" },
        { ar: "وردي ناعم", fr: "Rose Tendre", hex: "#EABAC5" }
      ],
      featured: true
    },
    {
      id: "ensemble-noir-rose",
      categories: ["lingerie", "sleepwear"],
      price: 2200,
      oldPrice: null,
      image: "https://images.unsplash.com/photo-1623580674393-edf6eb7090f8?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "سحر الأسود", fr: "Coup de cœur" },
      name: {
        ar: "فستان ساتان أسود ساحر",
        fr: "Nuisette Satin Noir Chic"
      },
      shortDesc: {
        ar: "الأسود عنده سحر خاص — تصميم ساتان انسيابي بحمالات رفيعة ولمسة فخمة.",
        fr: "Le charme intemporel du satin noir fluide avec fines bretelles et coupe raffinée."
      },
      description: {
        ar: "قطعة فاخرة تجمع بين فخامة اللون الأسود ونعومة الساتان الحريري بأسلوب عصري جذاب، خامة مريحة وثابتة بعد الغسل.",
        fr: "Une pièce chic alliant l'élégance du satin noir à une coupe fluide et flatteuse. Confort absolu et tenue impeccable."
      },
      sizes: ["Standard (S–L)", "S", "M", "L"],
      colors: [
        { ar: "أسود ووردي", fr: "Noir & Rose", hex: "#1F1B1D" },
        { ar: "عنابي داكن", fr: "Bordeaux", hex: "#6F2536" }
      ],
      featured: true
    },
    {
      id: "robe-lilas-2p",
      categories: ["dresses", "promo"],
      price: 2200,
      oldPrice: 2600,
      image: "https://images.unsplash.com/photo-1790502041571-76b6246cd03b?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "تخفيض", fr: "Promo" },
      name: {
        ar: "فستان لافندر باستيل ناعم",
        fr: "Robe Satin Lilas Pastel"
      },
      shortDesc: {
        ar: "فستان بلون اللافندر الهادئ وحزام ساتان ناعم لإطلالة أنثوية راقية.",
        fr: "Robe fluide lilas pastel soulignée d'une ceinture satinée pour une silhouette douce."
      },
      description: {
        ar: "إطلالة حالمة وأنيقة بقماش خفيف ومنسدل ولون لافندر باستيل هادئ يليق بالسهرات المنزلية أو المناسبات الخاصة.",
        fr: "Une silhouette romantique et légère en teinte lilas pastel, rehaussée d'une taille marquée en satin."
      },
      sizes: ["Standard (S–L)", "M", "L"],
      colors: [
        { ar: "لافندر ناعم", fr: "Lilas Doux", hex: "#C8B3D8" },
        { ar: "بيج دافئ", fr: "Beige Chaud", hex: "#DECBB8" }
      ],
      featured: true
    },
    {
      id: "robe-velours-bleu",
      categories: ["dresses", "bridal"],
      price: 2400,
      oldPrice: null,
      image: "https://images.unsplash.com/photo-1612878569417-a62601be8d7d?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "إصدار محدود", fr: "Édition limitée" },
      name: {
        ar: "فستان ساتان أزرق ملكي",
        fr: "Robe Portefeuille Satin Bleu Royal"
      },
      shortDesc: {
        ar: "ساتان ناعم بلون أزرق ملكي جذاب وقصّة أنثوية عصرية تبرز الأناقة.",
        fr: "Satin soyeux bleu royal à coupe portefeuille moderne, chic et agréable à porter."
      },
      description: {
        ar: "فستان راقٍ من الساتان الفاخر بلمعة هادئة وقصّة مريحة تبرز الأنوثة بكل رقي، مثالي للسهرات الخاصة أو جهاز العروس.",
        fr: "Robe en satin doux au tombé élégant et coupe portefeuille flatteuse, parfaite pour une touche raffinée."
      },
      sizes: ["Standard (S–L)", "M", "L"],
      colors: [
        { ar: "أزرق ملكي", fr: "Bleu Royal", hex: "#234179" },
        { ar: "أسود", fr: "Noir", hex: "#1F1B1D" },
        { ar: "عنابي", fr: "Bordeaux", hex: "#6F2536" }
      ],
      featured: false
    },
    {
      id: "pyjama-satin-rose",
      categories: ["sleepwear", "bridal", "promo"],
      price: 2500,
      oldPrice: 2900,
      image: "https://images.unsplash.com/photo-1768696082668-411638a55476?auto=format&fit=crop&w=900&q=80",
      badge: { ar: "جهاز العروس", fr: "Trousseau" },
      name: {
        ar: "طقم بيجاما وردي ناعم بحواف بيضاء",
        fr: "Pyjama Rose Poudré à Passepoil Blanc"
      },
      shortDesc: {
        ar: "بيجاما قطعتين بأكمام طويلة وأزرار ناعمة مع تفاصيل حواف بيضاء أنيقة.",
        fr: "Pyjama 2 pièces à manches longues, boutons délicats et finition passepoil blanc."
      },
      description: {
        ar: "طقم بيجاما كلاسيكي فخم بلون وردي بودري هادئ يجمع بين النعومة الفائقة والتفاصيل المتقنة لراحة مثالية في المنزل.",
        fr: "Un ensemble pyjama chic rose poudré rehaussé de passepoils blancs, pensé pour un confort irréprochable."
      },
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { ar: "وردي بودري", fr: "Rose Poudré", hex: "#E5B0BC" },
        { ar: "كريمي", fr: "Crème", hex: "#F5ECE2" },
        { ar: "لافندر", fr: "Lavande", hex: "#CBB9D9" }
      ],
      featured: true
    }
  ],

  // 69 ولاية جزائرية مع سعر التوصيل للمكتب (deskFee) وللمنزل (homeFee) — قابلة للتعديل من لوحة الإدارة
  wilayas: [
    { code: "29", ar: "29 - معسكر", fr: "29 - Mascara", deskFee: 250, homeFee: 400 },
    { code: "01", ar: "01 - أدرار", fr: "01 - Adrar", deskFee: 750, homeFee: 1100 },
    { code: "02", ar: "02 - الشلف", fr: "02 - Chlef", deskFee: 450, homeFee: 650 },
    { code: "03", ar: "03 - الأغواط", fr: "03 - Laghouat", deskFee: 600, homeFee: 850 },
    { code: "04", ar: "04 - أم البواقي", fr: "04 - Oum El Bouaghi", deskFee: 500, homeFee: 750 },
    { code: "05", ar: "05 - باتنة", fr: "05 - Batna", deskFee: 500, homeFee: 750 },
    { code: "06", ar: "06 - بجاية", fr: "06 - Béjaïa", deskFee: 450, homeFee: 700 },
    { code: "07", ar: "07 - بسكرة", fr: "07 - Biskra", deskFee: 550, homeFee: 850 },
    { code: "08", ar: "08 - بشار", fr: "08 - Béchar", deskFee: 700, homeFee: 1000 },
    { code: "09", ar: "09 - البليدة", fr: "09 - Blida", deskFee: 450, homeFee: 650 },
    { code: "10", ar: "10 - البويرة", fr: "10 - Bouira", deskFee: 450, homeFee: 700 },
    { code: "11", ar: "11 - تمنراست", fr: "11 - Tamanrasset", deskFee: 950, homeFee: 1350 },
    { code: "12", ar: "12 - تبسة", fr: "12 - Tébessa", deskFee: 550, homeFee: 800 },
    { code: "13", ar: "13 - تلمسان", fr: "13 - Tlemcen", deskFee: 400, homeFee: 600 },
    { code: "14", ar: "14 - تيارت", fr: "14 - Tiaret", deskFee: 400, homeFee: 600 },
    { code: "15", ar: "15 - تيزي وزو", fr: "15 - Tizi Ouzou", deskFee: 450, homeFee: 700 },
    { code: "16", ar: "16 - الجزائر العاصمة", fr: "16 - Alger", deskFee: 450, homeFee: 650 },
    { code: "17", ar: "17 - الجلفة", fr: "17 - Djelfa", deskFee: 550, homeFee: 800 },
    { code: "18", ar: "18 - جيجل", fr: "18 - Jijel", deskFee: 500, homeFee: 750 },
    { code: "19", ar: "19 - سطيف", fr: "19 - Sétif", deskFee: 450, homeFee: 700 },
    { code: "20", ar: "20 - سعيدة", fr: "20 - Saïda", deskFee: 350, homeFee: 550 },
    { code: "21", ar: "21 - سكيكدة", fr: "21 - Skikda", deskFee: 500, homeFee: 750 },
    { code: "22", ar: "22 - سيدي بلعباس", fr: "22 - Sidi Bel Abbès", deskFee: 350, homeFee: 550 },
    { code: "23", ar: "23 - عنابة", fr: "23 - Annaba", deskFee: 500, homeFee: 750 },
    { code: "24", ar: "24 - قالمة", fr: "24 - Guelma", deskFee: 500, homeFee: 750 },
    { code: "25", ar: "25 - قسنطينة", fr: "25 - Constantine", deskFee: 450, homeFee: 700 },
    { code: "26", ar: "26 - المدية", fr: "26 - Médéa", deskFee: 450, homeFee: 700 },
    { code: "27", ar: "27 - مستغانم", fr: "27 - Mostaganem", deskFee: 350, homeFee: 550 },
    { code: "28", ar: "28 - المسيلة", fr: "28 - M'Sila", deskFee: 500, homeFee: 750 },
    { code: "30", ar: "30 - ورقلة", fr: "30 - Ouargla", deskFee: 700, homeFee: 1000 },
    { code: "31", ar: "31 - وهران", fr: "31 - Oran", deskFee: 350, homeFee: 550 },
    { code: "32", ar: "32 - البيض", fr: "32 - El Bayadh", deskFee: 550, homeFee: 850 },
    { code: "33", ar: "33 - إليزي", fr: "33 - Illizi", deskFee: 950, homeFee: 1350 },
    { code: "34", ar: "34 - برج بوعريريج", fr: "34 - Bordj Bou Arréridj", deskFee: 450, homeFee: 700 },
    { code: "35", ar: "35 - بومرداس", fr: "35 - Boumerdès", deskFee: 450, homeFee: 700 },
    { code: "36", ar: "36 - الطارف", fr: "36 - El Tarf", deskFee: 550, homeFee: 800 },
    { code: "37", ar: "37 - تندوف", fr: "37 - Tindouf", deskFee: 950, homeFee: 1350 },
    { code: "38", ar: "38 - تيسمسيلت", fr: "38 - Tissemsilt", deskFee: 450, homeFee: 650 },
    { code: "39", ar: "39 - الوادي", fr: "39 - El Oued", deskFee: 650, homeFee: 950 },
    { code: "40", ar: "40 - خنشلة", fr: "40 - Khenchela", deskFee: 550, homeFee: 800 },
    { code: "41", ar: "41 - سوق أهراس", fr: "41 - Souk Ahras", deskFee: 550, homeFee: 800 },
    { code: "42", ar: "42 - تيبازة", fr: "42 - Tipaza", deskFee: 450, homeFee: 650 },
    { code: "43", ar: "43 - ميلة", fr: "43 - Mila", deskFee: 500, homeFee: 750 },
    { code: "44", ar: "44 - عين الدفلى", fr: "44 - Aïn Defla", deskFee: 450, homeFee: 650 },
    { code: "45", ar: "45 - النعامة", fr: "45 - Naâma", deskFee: 550, homeFee: 850 },
    { code: "46", ar: "46 - عين تموشنت", fr: "46 - Aïn Témouchent", deskFee: 400, homeFee: 600 },
    { code: "47", ar: "47 - غرداية", fr: "47 - Ghardaïa", deskFee: 650, homeFee: 950 },
    { code: "48", ar: "48 - غليزان", fr: "48 - Relizane", deskFee: 350, homeFee: 550 },
    { code: "49", ar: "49 - تيميمون", fr: "49 - Timimoun", deskFee: 800, homeFee: 1150 },
    { code: "50", ar: "50 - برج باجي مختار", fr: "50 - Bordj Badji Mokhtar", deskFee: 950, homeFee: 1350 },
    { code: "51", ar: "51 - أولاد جلال", fr: "51 - Ouled Djellal", deskFee: 600, homeFee: 900 },
    { code: "52", ar: "52 - بني عباس", fr: "52 - Béni Abbès", deskFee: 800, homeFee: 1150 },
    { code: "53", ar: "53 - عين صالح", fr: "53 - In Salah", deskFee: 900, homeFee: 1250 },
    { code: "54", ar: "54 - عين قزام", fr: "54 - In Guezzam", deskFee: 950, homeFee: 1350 },
    { code: "55", ar: "55 - تقرت", fr: "55 - Touggourt", deskFee: 650, homeFee: 950 },
    { code: "56", ar: "56 - جانت", fr: "56 - Djanet", deskFee: 950, homeFee: 1350 },
    { code: "57", ar: "57 - المغير", fr: "57 - El M'Ghair", deskFee: 650, homeFee: 950 },
    { code: "58", ar: "58 - المنيعة", fr: "58 - El Meniaa", deskFee: 750, homeFee: 1050 },
    { code: "59", ar: "59 - آفلو", fr: "59 - Aflou", deskFee: 600, homeFee: 850 },
    { code: "60", ar: "60 - بريكة", fr: "60 - Barika", deskFee: 500, homeFee: 750 },
    { code: "61", ar: "61 - القنطرة", fr: "61 - El Kantara", deskFee: 550, homeFee: 850 },
    { code: "62", ar: "62 - بئر العاتر", fr: "62 - Bir El Ater", deskFee: 550, homeFee: 800 },
    { code: "63", ar: "63 - العريشة", fr: "63 - El Aricha", deskFee: 450, homeFee: 650 },
    { code: "64", ar: "64 - قصر الشلالة", fr: "64 - Ksar Chellala", deskFee: 450, homeFee: 650 },
    { code: "65", ar: "65 - عين وسارة", fr: "65 - Aïn Ouessara", deskFee: 550, homeFee: 800 },
    { code: "66", ar: "66 - مسعد", fr: "66 - Messaad", deskFee: 550, homeFee: 800 },
    { code: "67", ar: "67 - قصر البخاري", fr: "67 - Ksar El Boukhari", deskFee: 450, homeFee: 700 },
    { code: "68", ar: "68 - بوسعادة", fr: "68 - Bou Saâda", deskFee: 500, homeFee: 750 },
    { code: "69", ar: "69 - الأبيض سيدي الشيخ", fr: "69 - El Abiodh Sidi Cheikh", deskFee: 550, homeFee: 850 }
  ]
};
