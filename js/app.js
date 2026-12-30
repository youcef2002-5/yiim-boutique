/**
 * YIIM Boutique — Interactive Storefront Logic
 * Bilingual (AR/FR), Promotions Showcase, 3-Way Delivery (Home / Stop Desk / Pickup),
 * and Live SQLite API sync with static GitHub Pages fallback.
 */
(function () {
  "use strict";

  const FALLBACK_DATA = window.YIIM_DATA;
  if (!FALLBACK_DATA) return;

  let DATA = {
    store: FALLBACK_DATA.store,
    settings: FALLBACK_DATA.settings || { low_stock_threshold: "3" },
    categories: FALLBACK_DATA.categories,
    wilayas: FALLBACK_DATA.wilayas,
    products: FALLBACK_DATA.products.map((p) => ({ ...p, stock: p.stock ?? 10 }))
  };

  let isApiConnected = false;

  const I18N = {
    ar: {
      pageTitle: "YIIM Boutique — ملابس نسائية، لانجري وجهاز العروس | معسكر",
      announcement: "توصيل إلى المنزل أو المكتب لـ 69 ولاية واستلام مجاني من معسكر · الدفع عند الاستلام",
      navPromotions: "التخفيضات",
      navCatalog: "التشكيلة",
      navBridal: "جهاز العروس",
      navAbout: "عن المتجر",
      navContact: "تواصل معنا",
      navAdmin: "لوحة الإدارة",
      cart: "السلة",
      heroEyebrow: "معسكر · La Gard D · مفتوح يومياً",
      heroTitle: "أناقة ناعمة تليق بكِ، <em>بأسعار في المتناول</em>",
      heroDesc: "تشكيلة منتقاة بعناية من اللانجري، ملابس النوم الساتان، الفساتين الناعمة، وباقات جهاز العروس الجزائرية — تصفحي الموديلات واطلبي بالتوصيل للمنزل أو المكتب في ثوانٍ.",
      heroCtaCatalog: "تصفحي التشكيلة",
      heroCtaWhatsapp: "اطلبي عبر واتساب",
      statFollowers: "متابعة على فيسبوك",
      statPrice: "1900 دج",
      statPriceLabel: "أسعار تبدأ من",
      statHours: "مفتوح كل أيام الأسبوع",
      floatingTag: "تشكيلة العروس والأناقة اليومية",
      promoKicker: "عروض وتخفيضات · Promotion",
      promoTitle: "تخفيضات حصرية لفترة محدودة",
      promoViewAll: "عرض كل التخفيضات في الكتالوج",
      promoSave: "وفّري {amount}",
      promoBadge: "تخفيض",
      catalogKicker: "التشكيلة المختارة",
      catalogTitle: "أحدث موديلات YIIM Boutique",
      allInCategory: "الكل في {name}",
      subcatPrefix: "اختيارات {name}:",
      emptyCategory: "لا توجد منتجات مضافة في هذه الخانة حالياً.",
      emptyPromo: "لا توجد تخفيضات متوفرة حالياً — ترقّبي عروضنا القادمة!",
      sortLabel: "ترتيب حسب",
      sortFeatured: "الأبرز",
      sortPriceAsc: "السعر: من الأقل للأعلى",
      sortPriceDesc: "السعر: من الأعلى للأقل",
      quickView: "معاينة التفاصيل",
      addMini: "+ للسلة",
      outOfStock: "نفد المخزون",
      lowStockBadge: "تبقى {n} فقط",
      inStockLabel: "متوفر في المخزون ({n} قطعة)",
      addToCart: "أضيفي إلى السلة",
      quickOrderWhatsapp: "طلب سريع عبر واتساب",
      bridalKicker: "جهاز العروس الجزائرية",
      bridalTitle: "جهّزي أناقتكِ بباقات متكاملة وأسعار مدروسة",
      bridalDesc: "نختار لكِ أجمل أطقم الساتان، الدانتيل، وباقات الـ 4 قطع بتناسق راقٍ وتغليف خاص يحفظ خصوصيتكِ — سواء كنتِ عروساً جديدة أو تبحثين عن هدية أنيقة.",
      bridalPerk1: "باقات جاهزة (Pack 4 Pièces) ابتداءً من 1900 دج",
      bridalPerk2: "تغليف أنيق ومحتشم يليق بجهاز العروس",
      bridalPerk3: "استشارة سريعة لاختيار المقاسات والألوان عبر واتساب",
      bridalBtn: "شاهدي تشكيلة العروس",
      bridalWhatsapp: "استشيري فريقنا عبر واتساب",
      aboutKicker: "لماذا YIIM Boutique؟",
      aboutTitle: "تفاصيل تصنع الفرق في كل قطعة",
      feat1Title: "جودة راقية بأسعار مناسبة",
      feat1Desc: "نحرص منذ 2021 على توفير موديلات أنثوية بخامات ناعمة ومريحة وبأسعار معقولة تناسب الجميع.",
      feat2Title: "توصيل للمنزل، للمكتب، أو استلام من المحل",
      feat2Desc: "اختاري التوصيل لباب منزلكِ أو لمكتب شركة التوصيل في 69 ولاية مع الدفع عند الاستلام، أو الاستلام المجاني من محلنا بمعسكر.",
      feat3Title: "معاملة راقية وثقة 30 ألف متابعة",
      feat3Desc: "متابعة سريعة للطلبات والرد على استفسارات المقاسات والألوان بكل لطف واحترافية طيلة أيام الأسبوع.",
      contactKicker: "زورونا أو تواصلوا معنا",
      infoAddressLabel: "العنوان",
      infoAddressVal: "لا غار D، معسكر 29000، الجزائر",
      infoHoursLabel: "أوقات العمل",
      infoHoursVal: "يومياً من الإثنين إلى الأحد · 09:00 – 22:00",
      infoPhoneLabel: "الهاتف والواتساب",
      infoEmailLabel: "البريد الإلكتروني",
      openMap: "عرض الموقع على خرائط Google",
      socialKicker: "مجتمع YIIM",
      socialTitle: "تابعي أحدث الريلز والوصول الجديد يومياً",
      socialDesc: "ننشر يومياً موديلات جديدة وعروضاً حصرية عبر صفحاتنا الرسمية على مواقع التواصل.",
      footerTagline: "ملابس نسائية، لانجري وجهاز العروس بأسعار مناسبة · معسكر، الجزائر",
      footerCopy: "© 2026 YIIM Boutique. جميع الحقوق محفوظة.",
      colorLabel: "اللون:",
      sizeLabel: "المقاس:",
      cartTitle: "سلة المشتريات",
      cartEmpty: "سلتكِ فارغة حالياً — اكتشفي تشكيلتنا الناعمة!",
      checkoutHeading: "معلومات الطلب والتوصيل",
      modeHome: "توصيل للمنزل",
      modeDesk: "للمكتب (Stop Desk)",
      modePickup: "من المحل (مجاني)",
      hintHome: "توصيل مباشر حتى باب المنزل مع الدفع عند الاستلام.",
      hintDesk: "استلام من مكتب شركة التوصيل في ولايتكِ بسعر أقل.",
      hintPickup: "استلام مجاني مباشرة من محلنا في La Gard D، معسكر.",
      fieldName: "الاسم الكامل *",
      fieldPhone: "رقم الهاتف *",
      fieldWilaya: "الولاية *",
      fieldAddressHome: "البلدية والعنوان الكامل (للتوصيل للمنزل) *",
      fieldAddressDesk: "البلدية أو المكتب المفضل (اختياري)",
      namePlaceholder: "مثال: سارة بن علي",
      addressPlaceholderHome: "البلدية / الحي / رقم العمارة",
      addressPlaceholderDesk: "البلدية (اختياري)",
      subtotal: "المجموع الفرعي",
      shippingFee: "التوصيل",
      free: "مجاني",
      total: "الإجمالي",
      confirmOrderBtn: "تأكيد الطلب وتسجيله",
      submittingOrder: "جاري تسجيل الطلب...",
      orderSuccessTitle: "تم تسجيل طلبكِ بنجاح!",
      orderSuccessDesc: "اضغطي على الزر أدناه لإرسال تفاصيل الطلب مباشرة إلى واتساب المتجر لتأكيده فوراً.",
      openWhatsappBtn: "إرسال تأكيد عبر واتساب",
      continueShopping: "متابعة التسوق",
      remove: "حذف",
      currency: "دج",
      toastAdded: "تمت الإضافة إلى السلة ✓",
      toastMaxStock: "وصلتِ للحد الأقصى المتوفر في المخزون",
      errorRequired: "يرجى إدخال الاسم الكامل ورقم هاتف جزائري صحيح.",
      errorAddressRequired: "يرجى إدخال البلدية أو العنوان للتوصيل إلى المنزل.",
      orderRefPrefix: "رقم الطلب:"
    },
    fr: {
      pageTitle: "YIIM Boutique — Lingerie, Vêtements de femme & Trousseau | Mascara",
      announcement: "Livraison à domicile ou Stop Desk (69 wilayas) & retrait gratuit à Mascara · Paiement à la livraison",
      navPromotions: "Promotions",
      navCatalog: "Collection",
      navBridal: "Trousseau Mariée",
      navAbout: "À propos",
      navContact: "Contact",
      navAdmin: "Administration",
      cart: "Panier",
      heroEyebrow: "Mascara · La Gard D · Ouvert 7j/7",
      heroTitle: "Une élégance douce, <em>à prix raisonnables</em>",
      heroDesc: "Une sélection raffinée de lingerie, pyjamas en satin, robes féminines et packs trousseau de mariée — livraison à domicile, Stop Desk ou retrait en boutique.",
      heroCtaCatalog: "Découvrir la collection",
      heroCtaWhatsapp: "Commander sur WhatsApp",
      statFollowers: "Abonnées Facebook",
      statPrice: "1900 DA",
      statPriceLabel: "Prix dès",
      statHours: "Ouvert 7 jours / 7",
      floatingTag: "Trousseau & Élégance au quotidien",
      promoKicker: "Offres Spéciales · Promotion",
      promoTitle: "Promotions exclusives du moment",
      promoViewAll: "Voir toutes les promos",
      promoSave: "Économisez {amount}",
      promoBadge: "Promo",
      catalogKicker: "Sélection du moment",
      catalogTitle: "Nouveautés YIIM Boutique",
      allInCategory: "Tout ({name})",
      subcatPrefix: "Options {name} :",
      emptyCategory: "Aucun article dans cette catégorie pour le moment.",
      emptyPromo: "Aucune promotion en cours pour le moment — restez à l'écoute !",
      sortLabel: "Trier par",
      sortFeatured: "Populaires",
      sortPriceAsc: "Prix : croissant",
      sortPriceDesc: "Prix : décroissant",
      quickView: "Voir les détails",
      addMini: "+ Panier",
      outOfStock: "Rupture de stock",
      lowStockBadge: "Plus que {n}",
      inStockLabel: "En stock ({n} disponibles)",
      addToCart: "Ajouter au panier",
      quickOrderWhatsapp: "Commande rapide WhatsApp",
      bridalKicker: "Trousseau de la Mariée",
      bridalTitle: "Des coffrets harmonieux pour un trousseau inoubliable",
      bridalDesc: "Nous sélectionnons les plus beaux ensembles satin, dentelle et packs 4 pièces avec un emballage discret et soigné — pour la mariée ou pour offrir.",
      bridalPerk1: "Packs 4 pièces complets à partir de 1900 DA",
      bridalPerk2: "Emballage élégant et discret",
      bridalPerk3: "Conseils tailles & coloris rapides sur WhatsApp",
      bridalBtn: "Voir la sélection Mariée",
      bridalWhatsapp: "Nous écrire sur WhatsApp",
      aboutKicker: "Pourquoi YIIM Boutique ?",
      aboutTitle: "Des détails pensés pour votre confort",
      feat1Title: "Qualité soignée à prix doux",
      feat1Desc: "Depuis 2021, nous proposons des pièces féminines agréables à porter à des prix accessibles à toutes.",
      feat2Title: "Domicile, Stop Desk ou retrait boutique",
      feat2Desc: "Livraison à domicile ou en bureau Stop Desk dans les 69 wilayas, ou retrait gratuit à La Gard D (Mascara).",
      feat3Title: "Accueil chaleureux & 30K abonnées",
      feat3Desc: "Une équipe à l'écoute tous les jours pour vous guider sur les coupes, tailles et disponibilités.",
      contactKicker: "Nous visiter ou nous écrire",
      infoAddressLabel: "Adresse",
      infoAddressVal: "La Gard D, Mascara 29000, Algérie",
      infoHoursLabel: "Horaires",
      infoHoursVal: "Lundi au Dimanche · 09:00 – 22:00",
      infoPhoneLabel: "Téléphone & WhatsApp",
      infoEmailLabel: "E-mail",
      openMap: "Ouvrir dans Google Maps",
      socialKicker: "Communauté YIIM",
      socialTitle: "Suivez nos reels et arrivages chaque jour",
      socialDesc: "Découvrez nos nouveaux modèles et offres spéciales en avant-première sur nos réseaux.",
      footerTagline: "Vêtements de femme, lingerie & trousseau à prix raisonnables · Mascara, Algérie",
      footerCopy: "© 2026 YIIM Boutique. Tous droits réservés.",
      colorLabel: "Couleur :",
      sizeLabel: "Taille :",
      cartTitle: "Votre panier",
      cartEmpty: "Votre panier est vide — découvrez notre nouvelle collection !",
      checkoutHeading: "Coordonnées & Livraison",
      modeHome: "À domicile",
      modeDesk: "Stop Desk",
      modePickup: "Boutique (Gratuit)",
      hintHome: "Livraison directe chez vous avec paiement à la réception.",
      hintDesk: "Retrait au bureau de livraison de votre wilaya à tarif réduit.",
      hintPickup: "Retrait gratuit directement à notre boutique La Gard D, Mascara.",
      fieldName: "Nom complet *",
      fieldPhone: "Numéro de téléphone *",
      fieldWilaya: "Wilaya *",
      fieldAddressHome: "Commune & adresse complète (domicile) *",
      fieldAddressDesk: "Commune / bureau souhaité (optionnel)",
      namePlaceholder: "Ex : Sarah Benali",
      addressPlaceholderHome: "Commune / Quartier / Rue",
      addressPlaceholderDesk: "Commune (optionnel)",
      subtotal: "Sous-total",
      shippingFee: "Livraison",
      free: "Gratuit",
      total: "Total",
      confirmOrderBtn: "Confirmer la commande",
      submittingOrder: "Enregistrement en cours...",
      orderSuccessTitle: "Commande enregistrée !",
      orderSuccessDesc: "Cliquez ci-dessous pour envoyer le récapitulatif directement sur le WhatsApp de la boutique.",
      openWhatsappBtn: "Envoyer sur WhatsApp",
      continueShopping: "Continuer mes achats",
      remove: "Retirer",
      currency: "DA",
      toastAdded: "Ajouté au panier ✓",
      toastMaxStock: "Quantité maximale en stock atteinte",
      errorRequired: "Veuillez saisir votre nom complet et un numéro de téléphone valide.",
      errorAddressRequired: "Veuillez saisir votre commune ou adresse pour la livraison à domicile.",
      orderRefPrefix: "Référence :"
    }
  };

  // State
  let lang = "ar";
  let activeCategory = "all";
  let activeSubcategory = null;
  let activeSort = "featured";
  let deliveryMode = "home"; // "home" | "desk" | "pickup"
  let cart = loadCart();

  let modalProduct = null;
  let modalColorIdx = 0;
  let modalSizeIdx = 0;
  let modalQty = 1;

  // DOM References
  const $ = (id) => document.getElementById(id);
  const siteHeader = $("siteHeader");
  const mainNav = $("mainNav");
  const navCatalogDropdown = $("navCatalogDropdown");
  const navCatalogTrigger = $("navCatalogTrigger");
  const navCatalogMenu = $("navCatalogMenu");
  const menuToggle = $("menuToggle");
  const langToggle = $("langToggle");
  const langLabel = $("langLabel");
  const promotionsSection = $("promotions");
  const navPromoLink = $("navPromoLink");
  const promoGrid = $("promoGrid");
  const viewAllPromosBtn = $("viewAllPromosBtn");
  const categoryBar = $("categoryBar");
  const subcategoryBar = $("subcategoryBar");
  const productGrid = $("productGrid");
  const customSort = $("customSort");
  const sortTrigger = $("sortTrigger");
  const sortMenu = $("sortMenu");
  const sortCurrentLabel = $("sortCurrentLabel");
  const filterBridalBtn = $("filterBridalBtn");
  const heroMainImg = $("heroMainImg");
  const bridalBannerImg = $("bridalBannerImg");
  const footerAdminLink = $("footerAdminLink");

  // Modal DOM
  const productModal = $("productModal");
  const closeProductModalBtn = $("closeProductModal");
  const modalProductImg = $("modalProductImg");
  const modalProductBadge = $("modalProductBadge");
  const modalProductTitle = $("modalProductTitle");
  const modalProductPrice = $("modalProductPrice");
  const modalProductOldPrice = $("modalProductOldPrice");
  const modalStockNotice = $("modalStockNotice");
  const modalProductDesc = $("modalProductDesc");
  const modalSelectedColorName = $("modalSelectedColorName");
  const modalColorOptions = $("modalColorOptions");
  const modalSizeOptions = $("modalSizeOptions");
  const modalQtyMinus = $("modalQtyMinus");
  const modalQtyPlus = $("modalQtyPlus");
  const modalQtyValue = $("modalQtyValue");
  const modalAddToCartBtn = $("modalAddToCartBtn");
  const modalQuickWhatsappBtn = $("modalQuickWhatsappBtn");

  // Cart Drawer DOM
  const cartDrawer = $("cartDrawer");
  const openCartBtn = $("openCartBtn");
  const closeCartBtn = $("closeCartBtn");
  const browseFromCartBtn = $("browseFromCartBtn");
  const cartBadge = $("cartBadge");
  const cartEmptyState = $("cartEmptyState");
  const cartItemsList = $("cartItemsList");
  const checkoutForm = $("checkoutForm");
  const drawerFooter = $("drawerFooter");
  const orderSuccessState = $("orderSuccessState");
  const orderRefCode = $("orderRefCode");
  const sendWhatsappOrderLink = $("sendWhatsappOrderLink");
  const newOrderBtn = $("newOrderBtn");
  const customerName = $("customerName");
  const customerPhone = $("customerPhone");
  const customerWilaya = $("customerWilaya");
  const customerAddress = $("customerAddress");
  const addressFieldLabel = $("addressFieldLabel");
  const wilayaFieldWrap = $("wilayaFieldWrap");
  const communeFieldWrap = $("communeFieldWrap");
  const deliveryModeHint = $("deliveryModeHint");
  const formError = $("formError");
  const cartSubtotal = $("cartSubtotal");
  const cartShipping = $("cartShipping");
  const cartTotal = $("cartTotal");
  const submitOrderBtn = $("submitOrderBtn");
  const tabHome = $("tabHome");
  const tabDesk = $("tabDesk");
  const tabPickup = $("tabPickup");
  const toastEl = $("toast");

  function t(key) {
    return I18N[lang][key] || key;
  }

  function formatPrice(amount) {
    return `${Number(amount || 0).toLocaleString("fr-DZ")} ${t("currency")}`;
  }

  function getLowStockThreshold() {
    return Math.max(1, Number(DATA.settings?.low_stock_threshold) || 3);
  }

  function isProductOnPromo(p) {
    const hasDiscount = Number(p.oldPrice) > Number(p.price);
    const hasTag = Array.isArray(p.categories) && p.categories.includes("promo");
    return hasDiscount || hasTag;
  }

  function getDiscountPercent(p) {
    if (!p.oldPrice || Number(p.oldPrice) <= Number(p.price)) return 0;
    return Math.round(((Number(p.oldPrice) - Number(p.price)) / Number(p.oldPrice)) * 100);
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem("yiim_boutique_cart_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("yiim_boutique_cart_v1", JSON.stringify(cart));
    } catch {}
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ========================================================================
     Live Database Sync (/api/storefront)
     ======================================================================== */
  function isStaticOnlyHost() {
    return (
      window.location.protocol === "file:" ||
      window.location.hostname.endsWith("github.io")
    );
  }

  async function syncFromApi() {
    if (window.location.protocol === "file:") {
      return false;
    }

    // On GitHub Pages (static host), load fresh cache-busted data/storefront.json
    if (window.location.hostname.endsWith("github.io")) {
      try {
        const res = await fetch(`data/storefront.json?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return false;
        const json = await res.json();
        if (json && Array.isArray(json.products)) {
          DATA = {
            store: json.store || DATA.store,
            settings: json.settings || DATA.settings,
            categories: json.categories || DATA.categories,
            wilayas: json.wilayas || DATA.wilayas,
            products: json.products
          };
          applyDynamicSiteImages();
          renderWilayas();
          renderCategories();
          renderPromotions();
          renderProducts();
          renderCart();
          return true;
        }
      } catch {
        return false;
      }
      return false;
    }

    try {
      const res = await fetch("/api/storefront", { cache: "no-store" });
      if (!res.ok) return false;
      const json = await res.json();
      if (json && Array.isArray(json.products)) {
        isApiConnected = true;
        if (footerAdminLink) footerAdminLink.hidden = false;
        DATA = {
          store: json.store || DATA.store,
          settings: json.settings || DATA.settings,
          categories: json.categories || DATA.categories,
          wilayas: json.wilayas || DATA.wilayas,
          products: json.products
        };
        applyDynamicSiteImages();
        renderWilayas();
        renderCategories();
        renderPromotions();
        renderProducts();
        renderCart();
        if (modalProduct && productModal.classList.contains("open")) {
          const fresh = DATA.products.find((p) => p.id === modalProduct.id);
          if (fresh) {
            modalProduct = fresh;
            renderProductModalContent();
          }
        }
        return true;
      }
    } catch {
      // Static fallback
    }
    return false;
  }

  function applyDynamicSiteImages() {
    const s = DATA.settings || {};
    if (s.hero_image && heroMainImg) heroMainImg.src = s.hero_image;
    if (s.bridal_image && bridalBannerImg) bridalBannerImg.src = s.bridal_image;
    if (s.logo_image) {
      document.querySelectorAll(".js-brand-logo").forEach((img) => {
        img.src = s.logo_image;
      });
    }
  }

  /* ========================================================================
     Language & i18n
     ======================================================================== */
  function updateDeliveryModeUI() {
    tabHome.classList.toggle("active", deliveryMode === "home");
    tabDesk.classList.toggle("active", deliveryMode === "desk");
    tabPickup.classList.toggle("active", deliveryMode === "pickup");

    const isPickup = deliveryMode === "pickup";
    wilayaFieldWrap.hidden = isPickup;
    communeFieldWrap.hidden = isPickup;

    if (deliveryMode === "home") {
      deliveryModeHint.textContent = t("hintHome");
      addressFieldLabel.textContent = t("fieldAddressHome");
      customerAddress.placeholder = t("addressPlaceholderHome");
    } else if (deliveryMode === "desk") {
      deliveryModeHint.textContent = t("hintDesk");
      addressFieldLabel.textContent = t("fieldAddressDesk");
      customerAddress.placeholder = t("addressPlaceholderDesk");
    } else {
      deliveryModeHint.textContent = t("hintPickup");
    }

    renderWilayas();
    updateCartTotals();
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");
    langLabel.textContent = lang === "ar" ? "FR" : "عربي";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!I18N[lang][key]) return;
      if (key === "heroTitle") {
        el.innerHTML = I18N[lang][key];
      } else {
        el.textContent = I18N[lang][key];
      }
    });

    customerName.placeholder = t("namePlaceholder");
    applyDynamicSiteImages();
    updateDeliveryModeUI();
    updateSortUI();
    renderCategories();
    renderPromotions();
    renderProducts();
    renderCart();

    if (modalProduct && productModal.classList.contains("open")) {
      renderProductModalContent();
    }
  }

  /* ========================================================================
     Promotions Section
     ======================================================================== */
  function renderPromotions() {
    if (!promotionsSection || !promoGrid) return;
    const promoItems = DATA.products.filter(isProductOnPromo);
    const hasPromos = promoItems.length > 0;
    promotionsSection.hidden = !hasPromos;
    if (navPromoLink) navPromoLink.hidden = false;
    if (!hasPromos) {
      promoGrid.innerHTML = "";
      return;
    }

    promoGrid.innerHTML = promoItems
      .map((p) => {
        const stock = Number(p.stock ?? 10);
        const isOut = stock <= 0;
        const pct = getDiscountPercent(p);
        const savings = p.oldPrice && p.oldPrice > p.price ? p.oldPrice - p.price : 0;

        return `
        <article class="promo-card" data-product-id="${p.id}">
          <div class="product-media" data-action="quick-view">
            <img src="${p.image}" onerror="this.onerror=null;this.src='assets/logo.jpg'" alt="${p.name[lang]}" loading="lazy" />
            ${
              isOut
                ? `<span class="product-badge badge-out">${t("outOfStock")}</span>`
                : `<span class="product-badge">${t("promoBadge")}</span>`
            }
            ${pct > 0 ? `<span class="promo-discount-tag" dir="ltr">-${pct}%</span>` : ""}
            <button type="button" class="quick-view-btn" data-action="quick-view">${t("quickView")}</button>
          </div>
          <div class="product-info">
            ${
              savings > 0
                ? `<span class="promo-savings">${t("promoSave").replace("{amount}", formatPrice(savings))}</span>`
                : ""
            }
            <h3 class="product-name" data-action="quick-view">${p.name[lang]}</h3>
            <p class="product-short-desc">${p.shortDesc[lang]}</p>
            <div class="product-footer">
              <div class="price-wrap">
                <span class="price-now">${formatPrice(p.price)}</span>
                ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ""}
              </div>
              <button type="button" class="add-mini-btn" data-action="quick-add" ${isOut ? "disabled" : ""}>
                ${isOut ? t("outOfStock") : t("addMini")}
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     Categories & Product Grid
     ======================================================================== */
  function renderCategories() {
    const visibleCategories = DATA.categories;
    if (!visibleCategories.some((c) => c.id === activeCategory)) {
      activeCategory = "all";
      activeSubcategory = null;
    }

    categoryBar.innerHTML = visibleCategories
      .map((cat) => {
        const hasChildren = Array.isArray(cat.children) && cat.children.length > 0;
        return `
      <button
        type="button"
        role="tab"
        aria-selected="${activeCategory === cat.id}"
        class="cat-pill ${activeCategory === cat.id ? "active" : ""}"
        data-category="${cat.id}"
      >
        ${cat[lang]}${hasChildren ? '<span class="cat-has-sub-dot" aria-hidden="true">▾</span>' : ""}
      </button>
    `;
      })
      .join("");

    renderSubcategories();
    renderNavCatalogMenu();

    // Sync dedicated Bridal nav/banner visibility with whether the 'bridal' category exists
    const hasBridal = DATA.categories.some((c) => c.id === "bridal");
    document.querySelectorAll(".js-bridal-el").forEach((el) => {
      el.hidden = !hasBridal;
    });
  }

  function renderNavCatalogMenu() {
    if (!navCatalogMenu) return;
    navCatalogMenu.innerHTML = DATA.categories
      .filter((cat) => cat.id !== "all" && cat.id !== "promo")
      .map((cat) => {
        const subs = Array.isArray(cat.children) ? cat.children : [];
        const subsHtml = subs.length
          ? `<div class="nav-dd-subwrap">
              ${subs
                .map(
                  (ch) => `
                <button type="button" class="nav-dd-sub" data-nav-cat="${cat.id}" data-nav-sub="${ch.id}">
                  ${ch[lang]}
                </button>
              `
                )
                .join("")}
            </div>`
          : "";

        return `
        <div>
          <button type="button" class="nav-dd-item ${cat.id === "promo" ? "is-promo" : ""}" data-nav-cat="${cat.id}" role="menuitem">
            <span>${cat[lang]}</span>
          </button>
          ${subsHtml}
        </div>
      `;
      })
      .join("");
  }

  function renderSubcategories() {
    if (!subcategoryBar) return;
    const current = DATA.categories.find((c) => c.id === activeCategory);
    const children = current && Array.isArray(current.children) ? current.children : [];

    if (children.length === 0) {
      activeSubcategory = null;
      subcategoryBar.hidden = true;
      subcategoryBar.innerHTML = "";
      return;
    }

    if (activeSubcategory && !children.some((ch) => ch.id === activeSubcategory)) {
      activeSubcategory = null;
    }

    subcategoryBar.hidden = false;
    subcategoryBar.innerHTML = `
      <span class="subcat-label">${t("subcatPrefix").replace("{name}", current[lang])}</span>
      <button
        type="button"
        role="tab"
        aria-selected="${activeSubcategory === null}"
        class="subcat-pill ${activeSubcategory === null ? "active" : ""}"
        data-subcategory=""
      >${t("allInCategory").replace("{name}", current[lang])}</button>
      ${children
        .map(
          (ch) => `
        <button
          type="button"
          role="tab"
          aria-selected="${activeSubcategory === ch.id}"
          class="subcat-pill ${activeSubcategory === ch.id ? "active" : ""}"
          data-subcategory="${ch.id}"
        >${ch[lang]}</button>
      `
        )
        .join("")}
    `;
  }

  function getFilteredProducts() {
    const activeCatObj = DATA.categories.find((c) => c.id === activeCategory);
    const childIds =
      activeCatObj && Array.isArray(activeCatObj.children)
        ? activeCatObj.children.map((ch) => ch.id)
        : [];

    let list = DATA.products.filter((p) => {
      const pCats = p.categories || [];
      if (activeCategory === "all") return true;
      if (activeCategory === "promo") return isProductOnPromo(p);
      if (activeSubcategory) return pCats.includes(activeSubcategory);
      return pCats.includes(activeCategory) || childIds.some((cid) => pCats.includes(cid));
    });

    if (activeSort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (activeSort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }

  function renderProducts() {
    const items = getFilteredProducts();
    const lowThreshold = getLowStockThreshold();

    if (items.length === 0) {
      const msg = activeCategory === "promo" ? t("emptyPromo") : t("emptyCategory");
      productGrid.innerHTML = `<div class="empty-catalog-msg">${msg}</div>`;
      return;
    }

    productGrid.innerHTML = items
      .map((p) => {
        const stock = Number(p.stock ?? 10);
        const isOut = stock <= 0;
        const isLow = stock > 0 && stock <= lowThreshold;
        const pct = getDiscountPercent(p);

        let badgeHtml = "";
        if (isOut) {
          badgeHtml = `<span class="product-badge badge-out">${t("outOfStock")}</span>`;
        } else if (isLow) {
          badgeHtml = `<span class="product-badge badge-low">${t("lowStockBadge").replace("{n}", stock)}</span>`;
        } else if (p.badge && p.badge[lang]) {
          badgeHtml = `<span class="product-badge">${p.badge[lang]}</span>`;
        }

        const swatches = (p.colors || [])
          .map(
            (c) =>
              `<span class="swatch-dot" style="background:${c.hex}" title="${c[lang]}"></span>`
          )
          .join("");

        return `
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-media" data-action="quick-view">
            <img src="${p.image}" onerror="this.onerror=null;this.src='assets/logo.jpg'" alt="${p.name[lang]}" loading="lazy" />
            ${badgeHtml}
            ${pct > 0 ? `<span class="promo-discount-tag" dir="ltr">-${pct}%</span>` : ""}
            <button type="button" class="quick-view-btn" data-action="quick-view">
              ${t("quickView")}
            </button>
          </div>
          <div class="product-info">
            <div class="product-top-row">
              <div class="swatch-dots" aria-label="${t("colorLabel")}">${swatches}</div>
              <span class="product-size-hint">${(p.sizes && p.sizes[0]) || "Standard"}</span>
            </div>
            <h3 class="product-name" data-action="quick-view">${p.name[lang]}</h3>
            <p class="product-short-desc">${p.shortDesc[lang]}</p>
            <div class="product-footer">
              <div class="price-wrap">
                <span class="price-now">${formatPrice(p.price)}</span>
                ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ""}
              </div>
              <button type="button" class="add-mini-btn" data-action="quick-add" ${isOut ? "disabled" : ""}>
                ${isOut ? t("outOfStock") : t("addMini")}
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     Product Quick View Modal
     ======================================================================== */
  function openProductModal(productId) {
    const found = DATA.products.find((p) => p.id === productId);
    if (!found) return;
    modalProduct = found;
    modalColorIdx = 0;
    modalSizeIdx = 0;
    modalQty = 1;
    renderProductModalContent();
    productModal.classList.add("open");
    productModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderProductModalContent() {
    if (!modalProduct) return;
    const p = modalProduct;
    const stock = Number(p.stock ?? 10);
    const isOut = stock <= 0;
    const lowThreshold = getLowStockThreshold();

    modalProductImg.src = p.image;
    modalProductImg.alt = p.name[lang];
    modalProductBadge.textContent = isOut
      ? t("outOfStock")
      : p.badge && p.badge[lang]
      ? p.badge[lang]
      : "";
    modalProductBadge.hidden = !modalProductBadge.textContent;
    modalProductTitle.textContent = p.name[lang];
    modalProductPrice.textContent = formatPrice(p.price);
    modalProductOldPrice.textContent = p.oldPrice ? formatPrice(p.oldPrice) : "";
    modalProductOldPrice.hidden = !p.oldPrice;
    modalProductDesc.textContent = p.description[lang];

    if (isOut) {
      modalStockNotice.textContent = `● ${t("outOfStock")}`;
      modalStockNotice.className = "modal-stock-notice stock-out";
    } else if (stock <= lowThreshold) {
      modalStockNotice.textContent = `● ${t("lowStockBadge").replace("{n}", stock)}`;
      modalStockNotice.className = "modal-stock-notice stock-low";
    } else {
      modalStockNotice.textContent = `● ${t("inStockLabel").replace("{n}", stock)}`;
      modalStockNotice.className = "modal-stock-notice stock-ok";
    }

    modalQty = isOut ? 1 : Math.min(modalQty, stock);
    modalQtyValue.textContent = String(modalQty);
    modalAddToCartBtn.disabled = isOut;
    modalAddToCartBtn.textContent = isOut ? t("outOfStock") : t("addToCart");
    modalQuickWhatsappBtn.disabled = isOut;

    const activeColor = (p.colors && p.colors[modalColorIdx]) || (p.colors && p.colors[0]);
    modalSelectedColorName.textContent = activeColor ? activeColor[lang] : "";

    modalColorOptions.innerHTML = (p.colors || [])
      .map(
        (c, idx) => `
      <button
        type="button"
        class="color-choice ${idx === modalColorIdx ? "active" : ""}"
        style="background:${c.hex}"
        title="${c[lang]}"
        aria-label="${c[lang]}"
        data-color-idx="${idx}"
      ></button>
    `
      )
      .join("");

    modalSizeOptions.innerHTML = (p.sizes || ["Standard"])
      .map(
        (s, idx) => `
      <button
        type="button"
        class="size-choice ${idx === modalSizeIdx ? "active" : ""}"
        data-size-idx="${idx}"
      >${s}</button>
    `
      )
      .join("");
  }

  /* ========================================================================
     Cart, Wilayas (Home / Stop Desk) & Checkout
     ======================================================================== */
  function getProductQtyInCart(productId) {
    return cart
      .filter((i) => i.productId === productId)
      .reduce((sum, i) => sum + i.qty, 0);
  }

  function addToCart(product, colorIdx = 0, sizeIdx = 0, qty = 1) {
    const stock = Number(product.stock ?? 10);
    if (stock <= 0) {
      showToast(t("outOfStock"));
      return;
    }

    if (getProductQtyInCart(product.id) + qty > stock) {
      showToast(t("toastMaxStock"));
      return;
    }

    const colorObj = (product.colors && product.colors[colorIdx]) || {
      ar: "افتراضي",
      fr: "Standard"
    };
    const size = (product.sizes && product.sizes[sizeIdx]) || "Standard";
    const key = `${product.id}__${colorIdx}__${size}`;

    const existing = cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        key,
        productId: product.id,
        colorIdx,
        colorName: colorObj,
        size,
        qty
      });
    }

    saveCart();
    renderCart();
    showToast(t("toastAdded"));
  }

  function updateCartQty(key, delta) {
    const idx = cart.findIndex((i) => i.key === key);
    if (idx === -1) return;
    const item = cart[idx];
    const prod = DATA.products.find((p) => p.id === item.productId);
    const maxStock = prod ? Number(prod.stock ?? 10) : 20;

    if (delta > 0 && getProductQtyInCart(item.productId) + delta > maxStock) {
      showToast(t("toastMaxStock"));
      return;
    }

    item.qty += delta;
    if (item.qty <= 0) cart.splice(idx, 1);
    saveCart();
    renderCart();
  }

  function getWilayaFeeForMode(w, mode) {
    if (!w) return mode === "desk" ? 450 : 650;
    if (mode === "desk") return Number(w.deskFee ?? w.fee ?? 450);
    return Number(w.homeFee ?? w.fee ?? 650);
  }

  function renderWilayas() {
    const previous = customerWilaya.value || "29";
    const modeForLabel = deliveryMode === "desk" ? "desk" : "home";
    customerWilaya.innerHTML = DATA.wilayas
      .map((w) => {
        const fee = getWilayaFeeForMode(w, modeForLabel);
        return `<option value="${w.code}">${w[lang]} (${fee} ${t("currency")})</option>`;
      })
      .join("");
    if (DATA.wilayas.some((w) => w.code === previous)) {
      customerWilaya.value = previous;
    }
  }

  function getSelectedShippingFee() {
    if (cart.length === 0 || deliveryMode === "pickup") return 0;
    const code = customerWilaya.value || "29";
    const found = DATA.wilayas.find((w) => w.code === code);
    return getWilayaFeeForMode(found, deliveryMode);
  }

  function getCartSubtotal() {
    return cart.reduce((sum, item) => {
      const prod = DATA.products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.price * item.qty : 0);
    }, 0);
  }

  function renderCart() {
    cart = cart.filter((item) => DATA.products.some((p) => p.id === item.productId));
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    cartBadge.textContent = String(count);

    if (!orderSuccessState.hidden) return;

    const isEmpty = cart.length === 0;
    cartEmptyState.hidden = !isEmpty;
    cartItemsList.hidden = isEmpty;
    checkoutForm.hidden = isEmpty;
    drawerFooter.hidden = isEmpty;

    if (isEmpty) {
      cartItemsList.innerHTML = "";
      return;
    }

    cartItemsList.innerHTML = cart
      .map((item) => {
        const prod = DATA.products.find((p) => p.id === item.productId);
        if (!prod) return "";
        const colorText = item.colorName ? item.colorName[lang] : "";

        return `
        <div class="cart-item" data-key="${item.key}">
          <img src="${prod.image}" onerror="this.onerror=null;this.src='assets/logo.jpg'" alt="${prod.name[lang]}" class="cart-item-img" />
          <div class="cart-item-body">
            <h4 class="cart-item-title">${prod.name[lang]}</h4>
            <div class="cart-item-meta">${colorText} · ${item.size}</div>
            <div class="cart-item-bottom">
              <span class="cart-item-price">${formatPrice(prod.price * item.qty)}</span>
              <div class="mini-qty">
                <button type="button" data-cart-action="dec" aria-label="−">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-action="inc" aria-label="+">+</button>
              </div>
              <button type="button" class="cart-remove-btn" data-cart-action="remove">${t("remove")}</button>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    updateCartTotals();
  }

  function updateCartTotals() {
    const subtotal = getCartSubtotal();
    const shipping = getSelectedShippingFee();
    const total = subtotal + shipping;

    cartSubtotal.textContent = formatPrice(subtotal);
    cartShipping.textContent =
      deliveryMode === "pickup" ? t("free") : formatPrice(shipping);
    cartTotal.textContent = formatPrice(total);
  }

  function openCartDrawer() {
    orderSuccessState.hidden = true;
    formError.hidden = true;
    renderCart();
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function buildWhatsappUrl(message) {
    return `https://wa.me/${DATA.store.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  async function handleCheckoutSubmit() {
    const name = customerName.value.trim();
    const phone = customerPhone.value.trim();
    const digitsOnly = phone.replace(/\D/g, "");
    const addr = customerAddress.value.trim();

    if (name.length < 2 || digitsOnly.length < 9) {
      formError.textContent = t("errorRequired");
      formError.hidden = false;
      return;
    }

    if (deliveryMode === "home" && addr.length < 3) {
      formError.textContent = t("errorAddressRequired");
      formError.hidden = false;
      return;
    }

    formError.hidden = true;
    const wilayaObj = DATA.wilayas.find((w) => w.code === customerWilaya.value);

    let ref = `YIIM-${Math.floor(1000 + Math.random() * 9000)}`;
    let subtotal = getCartSubtotal();
    let shipping = getSelectedShippingFee();
    let total = subtotal + shipping;

    const cartSnapshot = cart.map((item) => {
      const prod = DATA.products.find((p) => p.id === item.productId);
      const colorText = item.colorName ? item.colorName[lang] : "";
      return {
        productId: item.productId,
        name: prod ? prod.name[lang] : "",
        colorName: colorText,
        size: item.size,
        qty: item.qty,
        price: prod ? prod.price : 0
      };
    });

    if (isApiConnected) {
      submitOrderBtn.disabled = true;
      submitOrderBtn.textContent = t("submittingOrder");
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: name,
            customerPhone: phone,
            deliveryMode,
            wilayaCode: customerWilaya.value,
            address: addr,
            lang,
            items: cartSnapshot.map((i) => ({
              productId: i.productId,
              colorName: i.colorName,
              size: i.size,
              qty: i.qty
            }))
          })
        });
        const data = await res.json();
        if (!res.ok) {
          formError.textContent = data.error || t("errorRequired");
          formError.hidden = false;
          return;
        }
        if (data.order) {
          ref = data.order.orderRef;
          subtotal = data.order.subtotal;
          shipping = data.order.shippingFee;
          total = data.order.total;
        }
      } catch {
        formError.textContent =
          lang === "fr"
            ? "Erreur de connexion au serveur. Veuillez réessayer."
            : "تعذر الاتصال بالخادم، يرجى المحاولة مجدداً.";
        formError.hidden = false;
        return;
      } finally {
        submitOrderBtn.disabled = false;
        submitOrderBtn.textContent = t("confirmOrderBtn");
      }
    }

    const lines = cartSnapshot.map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.colorName} / ${item.size}) × ${item.qty} = ${formatPrice(item.price * item.qty)}`
    );

    const deliverySummaryAr =
      deliveryMode === "pickup"
        ? "الاستلام: من المحل (La Gard D، معسكر) — مجاني"
        : deliveryMode === "desk"
        ? `التوصيل للمكتب (Stop Desk): ${wilayaObj ? wilayaObj.ar : ""}${addr ? " - " + addr : ""} (${formatPrice(shipping)})`
        : `التوصيل إلى المنزل: ${wilayaObj ? wilayaObj.ar : ""} - ${addr} (${formatPrice(shipping)})`;

    const deliverySummaryFr =
      deliveryMode === "pickup"
        ? "Mode : Retrait en boutique (La Gard D, Mascara) — Gratuit"
        : deliveryMode === "desk"
        ? `Livraison Stop Desk : ${wilayaObj ? wilayaObj.fr : ""}${addr ? " - " + addr : ""} (${formatPrice(shipping)})`
        : `Livraison à domicile : ${wilayaObj ? wilayaObj.fr : ""} - ${addr} (${formatPrice(shipping)})`;

    const msg =
      lang === "ar"
        ? [
            `مرحباً YIIM Boutique 🌷`,
            `طلب جديد (${ref}):`,
            "",
            ...lines,
            "",
            `الاسم: ${name}`,
            `الهاتف: ${phone}`,
            deliverySummaryAr,
            `الإجمالي: ${formatPrice(total)}`
          ].join("\n")
        : [
            `Bonjour YIIM Boutique 🌷`,
            `Nouvelle commande (${ref}) :`,
            "",
            ...lines,
            "",
            `Nom : ${name}`,
            `Téléphone : ${phone}`,
            deliverySummaryFr,
            `Total : ${formatPrice(total)}`
          ].join("\n");

    orderRefCode.textContent = `${t("orderRefPrefix")} ${ref}`;
    sendWhatsappOrderLink.href = buildWhatsappUrl(msg);

    cart = [];
    saveCart();
    cartBadge.textContent = "0";
    cartEmptyState.hidden = true;
    cartItemsList.hidden = true;
    checkoutForm.hidden = true;
    drawerFooter.hidden = true;
    orderSuccessState.hidden = false;

    if (isApiConnected) syncFromApi();
  }

  /* ========================================================================
     Event Listeners
     ======================================================================== */
  window.addEventListener(
    "scroll",
    () => {
      siteHeader.classList.toggle("scrolled", window.scrollY > 12);
    },
    { passive: true }
  );

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.addEventListener("click", (e) => {
    if (e.target.matches("a")) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      if (navCatalogDropdown) {
        navCatalogDropdown.classList.remove("open");
        navCatalogTrigger.setAttribute("aria-expanded", "false");
      }
    }
  });

  if (navCatalogTrigger && navCatalogDropdown && navCatalogMenu) {
    navCatalogTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = navCatalogDropdown.classList.toggle("open");
      navCatalogTrigger.setAttribute("aria-expanded", String(open));
    });

    navCatalogMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-nav-cat]");
      if (!btn) return;
      activeCategory = btn.getAttribute("data-nav-cat") || "all";
      activeSubcategory = btn.getAttribute("data-nav-sub") || null;
      renderCategories();
      renderProducts();
      navCatalogDropdown.classList.remove("open");
      navCatalogTrigger.setAttribute("aria-expanded", "false");
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      $("catalog").scrollIntoView({ behavior: "smooth" });
    });

    document.addEventListener("click", (e) => {
      if (!navCatalogDropdown.contains(e.target)) {
        navCatalogDropdown.classList.remove("open");
        navCatalogTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  langToggle.addEventListener("click", () => {
    lang = lang === "ar" ? "fr" : "ar";
    applyLanguage();
  });

  categoryBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    activeCategory = btn.getAttribute("data-category");
    activeSubcategory = null;
    renderCategories();
    renderProducts();
  });

  if (subcategoryBar) {
    subcategoryBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-subcategory]");
      if (!btn) return;
      const val = btn.getAttribute("data-subcategory");
      activeSubcategory = val ? val : null;
      renderSubcategories();
      renderProducts();
    });
  }

  function updateSortUI() {
    if (!sortMenu || !sortCurrentLabel) return;
    const keyMap = {
      featured: "sortFeatured",
      "price-asc": "sortPriceAsc",
      "price-desc": "sortPriceDesc"
    };
    sortCurrentLabel.textContent = t(keyMap[activeSort] || "sortFeatured");
    sortMenu.querySelectorAll("[data-sort-val]").forEach((btn) => {
      const isSelected = btn.getAttribute("data-sort-val") === activeSort;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });
  }

  if (customSort && sortTrigger && sortMenu) {
    sortTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = customSort.classList.toggle("open");
      sortTrigger.setAttribute("aria-expanded", String(open));
    });

    sortMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort-val]");
      if (!btn) return;
      activeSort = btn.getAttribute("data-sort-val");
      updateSortUI();
      renderProducts();
      customSort.classList.remove("open");
      sortTrigger.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("click", (e) => {
      if (!customSort.contains(e.target)) {
        customSort.classList.remove("open");
        sortTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (navPromoLink) {
    navPromoLink.addEventListener("click", (e) => {
      e.preventDefault();
      const hasPromos = DATA.products.some(isProductOnPromo);
      if (hasPromos && promotionsSection && !promotionsSection.hidden) {
        promotionsSection.scrollIntoView({ behavior: "smooth" });
      } else {
        activeCategory = "promo";
        activeSubcategory = null;
        renderCategories();
        renderProducts();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  if (viewAllPromosBtn) {
    viewAllPromosBtn.addEventListener("click", () => {
      activeCategory = "promo";
      renderCategories();
      renderProducts();
      $("catalog").scrollIntoView({ behavior: "smooth" });
    });
  }

  filterBridalBtn.addEventListener("click", () => {
    activeCategory = "bridal";
    renderCategories();
    renderProducts();
    $("catalog").scrollIntoView({ behavior: "smooth" });
  });

  function handleProductCardClick(e) {
    const card = e.target.closest("[data-product-id]");
    if (!card) return;
    const productId = card.getAttribute("data-product-id");
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;

    const action = actionEl.getAttribute("data-action");
    if (action === "quick-view") {
      openProductModal(productId);
    } else if (action === "quick-add") {
      const prod = DATA.products.find((p) => p.id === productId);
      if (prod) addToCart(prod, 0, 0, 1);
    }
  }

  productGrid.addEventListener("click", handleProductCardClick);
  if (promoGrid) promoGrid.addEventListener("click", handleProductCardClick);

  // Modal interactions
  closeProductModalBtn.addEventListener("click", closeProductModal);
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });

  modalColorOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-color-idx]");
    if (!btn) return;
    modalColorIdx = Number(btn.getAttribute("data-color-idx"));
    renderProductModalContent();
  });

  modalSizeOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-size-idx]");
    if (!btn) return;
    modalSizeIdx = Number(btn.getAttribute("data-size-idx"));
    renderProductModalContent();
  });

  modalQtyMinus.addEventListener("click", () => {
    modalQty = Math.max(1, modalQty - 1);
    modalQtyValue.textContent = String(modalQty);
  });

  modalQtyPlus.addEventListener("click", () => {
    const maxStock = modalProduct ? Math.max(1, Number(modalProduct.stock ?? 10)) : 20;
    modalQty = Math.min(maxStock, modalQty + 1);
    modalQtyValue.textContent = String(modalQty);
  });

  modalAddToCartBtn.addEventListener("click", () => {
    if (!modalProduct) return;
    addToCart(modalProduct, modalColorIdx, modalSizeIdx, modalQty);
    closeProductModal();
  });

  modalQuickWhatsappBtn.addEventListener("click", () => {
    if (!modalProduct || Number(modalProduct.stock ?? 10) <= 0) return;
    const color = (modalProduct.colors && modalProduct.colors[modalColorIdx]) || {
      ar: "افتراضي",
      fr: "Standard"
    };
    const size = (modalProduct.sizes && modalProduct.sizes[modalSizeIdx]) || "Standard";
    const msg =
      lang === "ar"
        ? `مرحباً YIIM Boutique 🌷 أرغب في طلب:\n• ${modalProduct.name.ar}\n• اللون: ${color.ar}\n• المقاس: ${size}\n• الكمية: ${modalQty}\n• السعر: ${formatPrice(modalProduct.price * modalQty)}`
        : `Bonjour YIIM Boutique 🌷 Je souhaite commander :\n• ${modalProduct.name.fr}\n• Couleur : ${color.fr}\n• Taille : ${size}\n• Quantité : ${modalQty}\n• Prix : ${formatPrice(modalProduct.price * modalQty)}`;
    window.open(buildWhatsappUrl(msg), "_blank", "noopener,noreferrer");
  });

  // Cart Drawer interactions
  openCartBtn.addEventListener("click", openCartDrawer);
  closeCartBtn.addEventListener("click", closeCartDrawer);
  browseFromCartBtn.addEventListener("click", () => {
    closeCartDrawer();
    $("catalog").scrollIntoView({ behavior: "smooth" });
  });
  cartDrawer.addEventListener("click", (e) => {
    if (e.target === cartDrawer) closeCartDrawer();
  });

  cartItemsList.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-cart-action]");
    if (!actionBtn) return;
    const itemEl = e.target.closest("[data-key]");
    if (!itemEl) return;
    const key = itemEl.getAttribute("data-key");
    const action = actionBtn.getAttribute("data-cart-action");

    if (action === "inc") updateCartQty(key, 1);
    if (action === "dec") updateCartQty(key, -1);
    if (action === "remove") updateCartQty(key, -9999);
  });

  document.querySelectorAll('input[name="deliveryMode"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      deliveryMode = e.target.value;
      updateDeliveryModeUI();
    });
  });

  customerWilaya.addEventListener("change", updateCartTotals);
  submitOrderBtn.addEventListener("click", handleCheckoutSubmit);
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleCheckoutSubmit();
  });

  newOrderBtn.addEventListener("click", () => {
    orderSuccessState.hidden = true;
    closeCartDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (productModal.classList.contains("open")) closeProductModal();
      if (cartDrawer.classList.contains("open")) closeCartDrawer();
      if (customSort && customSort.classList.contains("open")) {
        customSort.classList.remove("open");
        sortTrigger.setAttribute("aria-expanded", "false");
      }
    }
  });

  // Boot: hydrate live SQLite API (localhost) or fresh storefront.json (GitHub Pages) before final render
  (async function boot() {
    if (window.location.protocol !== "file:") {
      await syncFromApi();
    }
    applyLanguage();
  })();
})();
