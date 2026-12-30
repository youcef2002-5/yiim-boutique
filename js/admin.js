/**
 * YIIM Boutique — Admin Dashboard Controller
 * Manage Orders, Stock, Product Photos, Site Banners, and Security.
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const STATUS_LABELS = {
    new: "جديد",
    confirmed: "مؤكد",
    shipping: "قيد التوصيل",
    delivered: "تم التسليم",
    cancelled: "ملغى"
  };

  let state = {
    authenticated: false,
    settingsUnlocked: false,
    dashboard: null,
    activeTab: "orders",
    orderStatusFilter: "all",
    orderQuery: "",
    productQuery: "",
    shippingQuery: "",
    lowStockOnly: false,
    promoOnly: false,
    quickPhotoProductId: null
  };

  // DOM
  const loginScreen = $("loginScreen");
  const loginForm = $("loginForm");
  const loginUsername = $("loginUsername");
  const loginPassword = $("loginPassword");
  const loginError = $("loginError");
  const adminApp = $("adminApp");

  const kpiNewOrders = $("kpiNewOrders");
  const kpiTotalOrders = $("kpiTotalOrders");
  const kpiRevenue = $("kpiRevenue");
  const kpiStockUnits = $("kpiStockUnits");
  const kpiTotalProducts = $("kpiTotalProducts");
  const kpiStockAlerts = $("kpiStockAlerts");
  const kpiStockAlertsDetail = $("kpiStockAlertsDetail");
  const tabOrdersCount = $("tabOrdersCount");
  const tabProductsCount = $("tabProductsCount");
  const tabCategoriesCount = $("tabCategoriesCount");

  const addMainCategoryForm = $("addMainCategoryForm");
  const newCatNameAr = $("newCatNameAr");
  const newCatNameFr = $("newCatNameFr");
  const categoriesManagerGrid = $("categoriesManagerGrid");

  const ordersList = $("ordersList");
  const orderStatusFilters = $("orderStatusFilters");
  const orderSearch = $("orderSearch");

  const productsAdminGrid = $("productsAdminGrid");
  const productSearch = $("productSearch");
  const lowStockOnlyCheck = $("lowStockOnlyCheck");
  const promoOnlyCheck = $("promoOnlyCheck");
  const addProductBtn = $("addProductBtn");

  const shippingSearch = $("shippingSearch");
  const shippingTableBody = $("shippingTableBody");
  const saveAllShippingBtn = $("saveAllShippingBtn");
  const bulkHomeFee = $("bulkHomeFee");
  const bulkDeskFee = $("bulkDeskFee");
  const applyBulkShippingBtn = $("applyBulkShippingBtn");
  const editPromoPreview = $("editPromoPreview");

  const settingsLockGate = $("settingsLockGate");
  const settingsUnlockForm = $("settingsUnlockForm");
  const settingsUnlockPassword = $("settingsUnlockPassword");
  const settingsUnlockError = $("settingsUnlockError");
  const settingsUnlockedContent = $("settingsUnlockedContent");
  const lockSettingsBtn = $("lockSettingsBtn");

  const previewLogoImg = $("previewLogoImg");
  const previewHeroImg = $("previewHeroImg");
  const previewBridalImg = $("previewBridalImg");
  const lowStockThresholdInput = $("lowStockThresholdInput");
  const saveThresholdBtn = $("saveThresholdBtn");
  const savedAdminPhoneBadge = $("savedAdminPhoneBadge");
  const passwordForm = $("passwordForm");
  const adminPhoneInput = $("adminPhoneInput");
  const currentPassword = $("currentPassword");
  const newPassword = $("newPassword");
  const confirmNewPassword = $("confirmNewPassword");
  const passwordError = $("passwordError");

  // Editor modal DOM
  const productEditorModal = $("productEditorModal");
  const editorModalTitle = $("editorModalTitle");
  const productEditorForm = $("productEditorForm");
  const editProdId = $("editProdId");
  const editProdPreview = $("editProdPreview");
  const editProdFileInput = $("editProdFileInput");
  const editUploadStatus = $("editUploadStatus");
  const editProdImageUrl = $("editProdImageUrl");
  const editNameAr = $("editNameAr");
  const editNameFr = $("editNameFr");
  const editPrice = $("editPrice");
  const editOldPrice = $("editOldPrice");
  const editStock = $("editStock");
  const editShortAr = $("editShortAr");
  const editShortFr = $("editShortFr");
  const editDescAr = $("editDescAr");
  const editDescFr = $("editDescFr");
  const editBadgeAr = $("editBadgeAr");
  const editBadgeFr = $("editBadgeFr");
  const editCategoriesGroup = $("editCategoriesGroup");
  const editSizes = $("editSizes");
  const colorsEditorList = $("colorsEditorList");
  const addColorRowBtn = $("addColorRowBtn");
  const editActive = $("editActive");
  const editFeatured = $("editFeatured");
  const editorError = $("editorError");
  const quickCardFileInput = $("quickCardFileInput");
  const adminToast = $("adminToast");

  let toastTimer = null;
  function showToast(msg) {
    adminToast.textContent = msg;
    adminToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => adminToast.classList.remove("show"), 2600);
  }

  function formatDA(n) {
    return `${Number(n || 0).toLocaleString("fr-DZ")} دج`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== "/api/admin/login" && url !== "/api/admin/settings-unlock") {
      showLogin();
      throw new Error("انتهت الجلسة، يرجى تسجيل الدخول مجدداً.");
    }
    if (!res.ok) {
      throw new Error(data.error || "حدث خطأ غير متوقع.");
    }
    return data;
  }

  async function uploadImageFile(file) {
    if (!file) throw new Error("لم يتم اختيار ملف.");
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": file.type || "application/octet-stream"
      },
      body: file
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "فشل رفع الصورة.");
    return data.url;
  }

  /* ========================================================================
     Auth & Bootstrap
     ======================================================================== */
  function showLogin() {
    state.authenticated = false;
    state.settingsUnlocked = false;
    loginScreen.hidden = false;
    adminApp.hidden = true;
  }

  function showDashboard() {
    state.authenticated = true;
    loginScreen.hidden = true;
    adminApp.hidden = false;
  }

  async function checkSession() {
    try {
      const me = await api("/api/admin/me");
      if (me.authenticated) {
        showDashboard();
        await loadDashboard();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  async function loadDashboard() {
    const data = await api("/api/admin/dashboard");
    state.dashboard = data;
    state.settingsUnlocked = Boolean(data.settingsUnlocked);
    renderKPIs();
    renderOrders();
    renderProducts();
    renderCategoriesManager();
    renderShippingTable();
    renderSettings();
  }

  /* ========================================================================
     KPIs & Settings
     ======================================================================== */
  function renderKPIs() {
    const { stats } = state.dashboard;
    kpiNewOrders.textContent = String(stats.newOrders);
    kpiTotalOrders.textContent = String(stats.totalOrders);
    kpiRevenue.textContent = formatDA(stats.totalRevenue);
    kpiStockUnits.textContent = `${stats.totalStockUnits} قطعة`;
    kpiTotalProducts.textContent = String(stats.totalProducts);
    const totalAlerts = stats.lowStockCount + stats.outOfStockCount;
    kpiStockAlerts.textContent = String(totalAlerts);
    kpiStockAlertsDetail.textContent = `${stats.outOfStockCount} منتهي · ${stats.lowStockCount} منخفض`;
    tabOrdersCount.textContent = String(stats.totalOrders);
    tabProductsCount.textContent = String(stats.totalProducts);
    if (tabCategoriesCount) {
      tabCategoriesCount.textContent = String((state.dashboard.categoriesTree || []).length);
    }
  }

  function renderSettings() {
    const s = state.dashboard.settings || {};
    const adminInfo = state.dashboard.admin || {};
    const phone = adminInfo.phone || "0773649407";

    settingsLockGate.hidden = state.settingsUnlocked;
    settingsUnlockedContent.hidden = !state.settingsUnlocked;

    if (s.logo_image) {
      previewLogoImg.src = s.logo_image;
      document.querySelectorAll(".js-admin-logo").forEach((el) => (el.src = s.logo_image));
    }
    if (s.hero_image) previewHeroImg.src = s.hero_image;
    if (s.bridal_image) previewBridalImg.src = s.bridal_image;
    lowStockThresholdInput.value = s.low_stock_threshold || "3";

    savedAdminPhoneBadge.textContent = phone;
    if (!adminPhoneInput.value) {
      adminPhoneInput.value = phone;
    }
  }

  /* ========================================================================
     Orders Tab
     ======================================================================== */
  function formatCustomerWhatsapp(phone, order) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "213" + digits.slice(1);
    if (!digits.startsWith("213")) digits = "213" + digits;
    const msg = `مرحباً ${order.customerName} 🌷\nنتواصل معكِ من YIIM Boutique لتأكيد طلبكِ رقم (${order.orderRef}) بقيمة ${formatDA(order.total)}.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  }

  function renderOrders() {
    const q = state.orderQuery.trim().toLowerCase();
    const list = (state.dashboard.orders || []).filter((o) => {
      if (state.orderStatusFilter !== "all" && o.status !== state.orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.orderRef.toLowerCase().includes(q) ||
        (o.wilayaName || "").toLowerCase().includes(q)
      );
    });

    if (list.length === 0) {
      ordersList.innerHTML = `<div class="empty-box">لا توجد طلبيات مطابقة حالياً.</div>`;
      return;
    }

    ordersList.innerHTML = list
      .map((o) => {
        const itemsHtml = o.items
          .map(
            (it) => `
          <div class="order-item-line">
            <img src="${escapeHtml(it.productImage || "/assets/logo.jpg")}" onerror="this.onerror=null;this.src='/assets/logo.jpg'" alt="" class="order-item-thumb" />
            <div class="order-item-info">
              <div class="order-item-title">${escapeHtml(it.productNameAr)}</div>
              <div class="order-item-meta">${escapeHtml(it.colorName || "—")} · ${escapeHtml(it.size)} · الكمية: ${it.quantity}</div>
            </div>
            <div class="order-item-price">${formatDA(it.lineTotal)}</div>
          </div>
        `
          )
          .join("");

        const statusOptions = Object.entries(STATUS_LABELS)
          .map(
            ([val, label]) =>
              `<option value="${val}" ${o.status === val ? "selected" : ""}>${label}</option>`
          )
          .join("");

        return `
        <article class="order-card" data-order-id="${o.id}">
          <div class="order-head">
            <div class="order-ref-wrap">
              <span class="order-ref-badge">${escapeHtml(o.orderRef)}</span>
              <span class="status-badge status-${o.status}">${STATUS_LABELS[o.status] || o.status}</span>
            </div>
            <span class="order-date" dir="ltr">${escapeHtml(o.createdAt)}</span>
          </div>

          <div class="order-body-grid">
            <div class="order-customer">
              <div><span>الزبونة: </span><strong>${escapeHtml(o.customerName)}</strong></div>
              <div><span>الهاتف: </span><a href="tel:${escapeHtml(o.customerPhone)}" dir="ltr"><strong>${escapeHtml(o.customerPhone)}</strong></a></div>
              <div><span>الاستلام / الولاية: </span><strong>${escapeHtml(o.wilayaName)}</strong></div>
              ${o.address ? `<div><span>العنوان: </span><strong>${escapeHtml(o.address)}</strong></div>` : ""}
              <div><span>التوصيل: </span><strong>${o.deliveryMode === "pickup" ? "مجاني (استلام من المحل)" : formatDA(o.shippingFee)}</strong></div>
            </div>

            <div class="order-items-box">${itemsHtml}</div>
          </div>

          <div class="order-foot">
            <div class="order-total-box">
              المجموع الفرعي: ${formatDA(o.subtotal)} · الإجمالي:
              <strong>${formatDA(o.total)}</strong>
            </div>
            <div class="order-controls">
              <select class="status-select" data-order-status="${o.id}" aria-label="تغيير حالة الطلب">
                ${statusOptions}
              </select>
              <a href="${formatCustomerWhatsapp(o.customerPhone, o)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-soft btn-sm">
                واتساب الزبونة
              </a>
              <button type="button" class="btn btn-danger-soft btn-sm" data-delete-order="${o.id}">حذف</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     Products & Stock Tab
     ======================================================================== */
  function renderProducts() {
    const q = state.productQuery.trim().toLowerCase();
    const threshold = Math.max(1, Number(state.dashboard.settings?.low_stock_threshold) || 3);

    const list = (state.dashboard.products || []).filter((p) => {
      if (state.lowStockOnly && p.stock > threshold) return false;
      const isPromo =
        (p.oldPrice && Number(p.oldPrice) > Number(p.price)) ||
        (p.categories || []).includes("promo");
      if (state.promoOnly && !isPromo) return false;
      if (!q) return true;
      return (
        p.name.ar.toLowerCase().includes(q) ||
        p.name.fr.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });

    if (list.length === 0) {
      productsAdminGrid.innerHTML = `<div class="empty-box">لا توجد منتجات مطابقة.</div>`;
      return;
    }

    productsAdminGrid.innerHTML = list
      .map((p) => {
        const stockState =
          p.stock === 0
            ? { cls: "out", text: "نفد المخزون" }
            : p.stock <= threshold
            ? { cls: "low", text: `مخزون منخفض (${p.stock})` }
            : { cls: "ok", text: `متوفر (${p.stock})` };

        return `
        <article class="prod-admin-card" data-prod-id="${escapeHtml(p.id)}">
          <div class="prod-admin-media">
            <img src="${escapeHtml(p.image)}" onerror="this.onerror=null;this.src='/assets/logo.jpg'" alt="${escapeHtml(p.name.ar)}" />
            <button type="button" class="quick-photo-btn" data-quick-photo="${escapeHtml(p.id)}">تغيير الصورة</button>
          </div>

          <div class="prod-admin-body">
            <div class="prod-admin-top">
              <div>
                <h3 class="prod-admin-title">${escapeHtml(p.name.ar)}</h3>
                <div class="prod-admin-sub">${escapeHtml(p.name.fr)} ${!p.active ? "· (مخفي)" : ""}</div>
              </div>
              <span class="stock-pill ${stockState.cls}">${stockState.text}</span>
            </div>

            <div class="prod-admin-price">
              ${formatDA(p.price)}
              ${p.oldPrice ? `<del>${formatDA(p.oldPrice)}</del>` : ""}
              ${
                p.oldPrice && p.oldPrice > p.price
                  ? `<span class="promo-tag-admin" dir="ltr">-${Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)}% PROMO</span>`
                  : (p.categories || []).includes("promo")
                  ? `<span class="promo-tag-admin">PROMO</span>`
                  : ""
              }
            </div>

            <div class="stock-control-bar">
              <div class="stock-stepper">
                <button type="button" data-stock-delta="-1" aria-label="إنقاص المخزون">−</button>
                <input type="number" min="0" value="${p.stock}" data-stock-input="${escapeHtml(p.id)}" aria-label="كمية المخزون" />
                <button type="button" data-stock-delta="1" aria-label="زيادة المخزون">+</button>
              </div>
              <div class="prod-admin-actions">
                <button type="button" class="btn btn-outline btn-xs" data-edit-prod="${escapeHtml(p.id)}">تعديل</button>
                <button type="button" class="btn btn-danger-soft btn-xs" data-delete-prod="${escapeHtml(p.id)}">حذف</button>
              </div>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     Shipping Prices Table (58 Wilayas — Home & Stop Desk)
     ======================================================================== */
  function renderShippingTable() {
    if (!shippingTableBody) return;
    const q = state.shippingQuery.trim().toLowerCase();
    const list = (state.dashboard.wilayas || []).filter((w) => {
      if (!q) return true;
      return (
        w.ar.toLowerCase().includes(q) ||
        w.fr.toLowerCase().includes(q) ||
        w.code.includes(q)
      );
    });

    if (list.length === 0) {
      shippingTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:1.5rem;color:var(--ink-muted)">لا توجد ولاية مطابقة.</td></tr>`;
      return;
    }

    shippingTableBody.innerHTML = list
      .map(
        (w) => `
      <tr data-wilaya-code="${escapeHtml(w.code)}">
        <td>
          <strong>${escapeHtml(w.ar)}</strong>
          <div style="font-size:0.76rem;color:var(--ink-subtle)" dir="ltr">${escapeHtml(w.fr)}</div>
        </td>
        <td>
          <input type="number" class="shipping-fee-input js-home-fee" min="0" step="50" value="${Number(w.homeFee)}" aria-label="سعر التوصيل للمنزل ${escapeHtml(w.ar)}" />
        </td>
        <td>
          <input type="number" class="shipping-fee-input js-desk-fee" min="0" step="50" value="${Number(w.deskFee)}" aria-label="سعر التوصيل للمكتب ${escapeHtml(w.ar)}" />
        </td>
        <td>
          <label class="checkbox-pill">
            <input type="checkbox" class="js-wilaya-enabled" ${w.enabled ? "checked" : ""} />
            <span>${w.enabled ? "مفعّل" : "معطّل"}</span>
          </label>
        </td>
        <td>
          <button type="button" class="btn btn-outline btn-xs" data-save-wilaya="${escapeHtml(w.code)}">حفظ</button>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function updatePromoPreview() {
    if (!editPromoPreview) return;
    const price = Number(editPrice.value) || 0;
    const oldPrice = Number(editOldPrice.value) || 0;
    const promoCheckbox = editCategoriesGroup.querySelector('input[value="promo"]');
    if (oldPrice > price && price > 0) {
      const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
      const saved = oldPrice - price;
      editPromoPreview.textContent = `✓ تخفيض نشط (Promotion): خصم ${pct}% — توفر الزبونة ${formatDA(saved)} وسيظهر المنتج تلقائياً في خانة التخفيضات.`;
      editPromoPreview.hidden = false;
      if (promoCheckbox) promoCheckbox.checked = true;
    } else {
      editPromoPreview.hidden = true;
      if (promoCheckbox && !editOldPrice.value.trim()) promoCheckbox.checked = false;
    }
  }

  /* ========================================================================
     Categories & Sub-Categories Manager
     ======================================================================== */
  function renderCategoriesManager() {
    if (!categoriesManagerGrid) return;
    const tree = state.dashboard.categoriesTree || [];
    if (tabCategoriesCount) tabCategoriesCount.textContent = String(tree.length);

    if (tree.length === 0) {
      categoriesManagerGrid.innerHTML = `<div class="empty-box">لا توجد خانات مضافة بعد.</div>`;
      return;
    }

    categoriesManagerGrid.innerHTML = tree
      .map((cat) => {
        const subs = cat.children || [];
        const subsHtml = subs.length
          ? subs
              .map(
                (ch) => `
              <span class="subcat-chip">
                <span>${escapeHtml(ch.ar)}</span>
                <button type="button" data-delete-cat="${escapeHtml(ch.id)}" title="حذف الاختيار">×</button>
              </span>
            `
              )
              .join("")
          : `<span class="subcat-empty-hint">لا توجد اختيارات فرعية داخل هذه الخانة حالياً</span>`;

        return `
        <article class="cat-manager-card" data-parent-cat="${escapeHtml(cat.id)}">
          <div class="cat-manager-head">
            <div>
              <h3 class="cat-manager-title">${escapeHtml(cat.ar)}</h3>
              <div class="cat-manager-fr" dir="ltr">${escapeHtml(cat.fr)}</div>
            </div>
            <button type="button" class="btn btn-danger-soft btn-xs" data-delete-cat="${escapeHtml(cat.id)}">حذف الخانة</button>
          </div>

          <div class="subcat-chips-wrap">${subsHtml}</div>

          <form class="subcat-inline-form" data-add-sub-form="${escapeHtml(cat.id)}">
            <input type="text" required placeholder="أضف اختياراً فرعياً داخل ${escapeHtml(cat.ar)}..." />
            <button type="submit" class="btn btn-outline btn-xs">+ إضافة</button>
          </form>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     Product Add/Edit Modal
     ======================================================================== */
  function renderCategoryCheckboxes(selectedIds) {
    const tree = state.dashboard.categoriesTree || [];
    const htmlParts = [
      `<label class="checkbox-pill">
        <input type="checkbox" value="promo" ${selectedIds.includes("promo") ? "checked" : ""} />
        <span>تخفيضات (Promotion)</span>
      </label>`
    ];

    tree.forEach((cat) => {
      htmlParts.push(`
        <label class="checkbox-pill">
          <input type="checkbox" value="${escapeHtml(cat.id)}" ${selectedIds.includes(cat.id) ? "checked" : ""} />
          <span>${escapeHtml(cat.ar)}</span>
        </label>
      `);
      (cat.children || []).forEach((ch) => {
        htmlParts.push(`
          <label class="checkbox-pill cat-checkbox-sub">
            <input type="checkbox" value="${escapeHtml(ch.id)}" data-parent-id="${escapeHtml(cat.id)}" ${selectedIds.includes(ch.id) ? "checked" : ""} />
            <span>↳ ${escapeHtml(cat.ar)}: ${escapeHtml(ch.ar)}</span>
          </label>
        `);
      });
    });

    editCategoriesGroup.innerHTML = htmlParts.join("");
  }

  function addColorRow(color = { ar: "", fr: "", hex: "#E6B2BC" }) {
    const row = document.createElement("div");
    row.className = "color-editor-row";
    row.innerHTML = `
      <input type="color" value="${escapeHtml(color.hex || "#E6B2BC")}" />
      <input type="text" class="color-ar" value="${escapeHtml(color.ar || "")}" placeholder="الاسم بالعربية (مثال: وردي)" />
      <input type="text" class="color-fr" dir="ltr" value="${escapeHtml(color.fr || "")}" placeholder="Nom FR (ex: Rose)" />
      <button type="button" class="btn btn-danger-soft btn-xs remove-color-btn" aria-label="حذف اللون">×</button>
    `;
    row.querySelector(".remove-color-btn").addEventListener("click", () => row.remove());
    colorsEditorList.appendChild(row);
  }

  function openProductEditor(product = null) {
    editorError.hidden = true;
    editUploadStatus.textContent = "صيغ مدعومة: JPG, PNG, WebP (حتى 8 ميغابايت)";
    colorsEditorList.innerHTML = "";

    if (product) {
      editorModalTitle.textContent = "تعديل المنتج";
      editProdId.value = product.id;
      editProdPreview.src = product.image;
      editProdImageUrl.value = product.image;
      editNameAr.value = product.name.ar;
      editNameFr.value = product.name.fr;
      editPrice.value = product.price;
      editOldPrice.value = product.oldPrice ?? "";
      editStock.value = product.stock;
      editShortAr.value = product.shortDesc.ar;
      editShortFr.value = product.shortDesc.fr;
      editDescAr.value = product.description.ar;
      editDescFr.value = product.description.fr;
      editBadgeAr.value = product.badge?.ar || "";
      editBadgeFr.value = product.badge?.fr || "";
      editSizes.value = (product.sizes || []).join(", ");
      editActive.checked = product.active !== false;
      editFeatured.checked = Boolean(product.featured);
      renderCategoryCheckboxes(product.categories || []);
      (product.colors || []).forEach((c) => addColorRow(c));
    } else {
      editorModalTitle.textContent = "إضافة منتج جديد";
      editProdId.value = "";
      editProdPreview.src = "/assets/logo.jpg";
      editProdImageUrl.value = "/assets/logo.jpg";
      editNameAr.value = "";
      editNameFr.value = "";
      editPrice.value = "2200";
      editOldPrice.value = "";
      editStock.value = "10";
      editShortAr.value = "";
      editShortFr.value = "";
      editDescAr.value = "";
      editDescFr.value = "";
      editBadgeAr.value = "جديد";
      editBadgeFr.value = "Nouveau";
      editSizes.value = "Standard (S–L), M, L";
      editActive.checked = true;
      editFeatured.checked = false;
      renderCategoryCheckboxes(["sleepwear"]);
      addColorRow({ ar: "وردي ناعم", fr: "Rose Poudré", hex: "#E6B2BC" });
    }

    updatePromoPreview();
    productEditorModal.classList.add("open");
    productEditorModal.setAttribute("aria-hidden", "false");
  }

  function closeProductEditor() {
    productEditorModal.classList.remove("open");
    productEditorModal.setAttribute("aria-hidden", "true");
  }

  /* ========================================================================
     Event Wiring
     ======================================================================== */
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    try {
      await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername.value.trim(),
          password: loginPassword.value
        })
      });
      loginPassword.value = "";
      showDashboard();
      await loadDashboard();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.hidden = false;
    }
  });

  $("logoutBtn").addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    showLogin();
  });

  $("refreshBtn").addEventListener("click", async () => {
    await loadDashboard();
    showToast("تم تحديث البيانات ✓");
  });

  const publishLiveBtn = $("publishLiveBtn");
  if (publishLiveBtn) {
    publishLiveBtn.addEventListener("click", async () => {
      const originalText = publishLiveBtn.textContent;
      publishLiveBtn.disabled = true;
      publishLiveBtn.textContent = "جاري النشر...";
      try {
        const res = await api("/api/admin/publish-live", { method: "POST" });
        if (res.published) {
          showToast("تم نشر تعديلاتك على رابط العملاء بنجاح ✓ (تظهر خلال ~30 ثانية)");
        } else {
          showToast(res.message || "تم حفظ التعديلات محلياً");
        }
      } catch (err) {
        showToast(err.message);
      } finally {
        publishLiveBtn.disabled = false;
        publishLiveBtn.textContent = originalText;
      }
    });
  }

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      state.activeTab = target;
      document.querySelectorAll(".tab-btn").forEach((b) => {
        const active = b.getAttribute("data-tab") === target;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.hidden = panel.id !== `tab-${target}`;
      });
    });
  });

  // Order filters & actions
  orderStatusFilters.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-status]");
    if (!pill) return;
    state.orderStatusFilter = pill.getAttribute("data-status");
    orderStatusFilters.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", p === pill);
    });
    renderOrders();
  });

  orderSearch.addEventListener("input", (e) => {
    state.orderQuery = e.target.value;
    renderOrders();
  });

  ordersList.addEventListener("change", async (e) => {
    const select = e.target.closest("[data-order-status]");
    if (!select) return;
    const orderId = select.getAttribute("data-order-status");
    try {
      await api(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: select.value })
      });
      await loadDashboard();
      showToast("تم تحديث حالة الطلب والمخزون ✓");
    } catch (err) {
      showToast(err.message);
      await loadDashboard();
    }
  });

  ordersList.addEventListener("click", async (e) => {
    const delBtn = e.target.closest("[data-delete-order]");
    if (!delBtn) return;
    const orderId = delBtn.getAttribute("data-delete-order");
    if (!confirm("هل أنت متأكد من حذف هذه الطلبية من قاعدة البيانات؟")) return;
    try {
      await api(`/api/admin/orders/${orderId}`, { method: "DELETE" });
      await loadDashboard();
      showToast("تم حذف الطلبية ✓");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Product filters & quick actions
  productSearch.addEventListener("input", (e) => {
    state.productQuery = e.target.value;
    renderProducts();
  });

  lowStockOnlyCheck.addEventListener("change", (e) => {
    state.lowStockOnly = e.target.checked;
    renderProducts();
  });

  if (promoOnlyCheck) {
    promoOnlyCheck.addEventListener("change", (e) => {
      state.promoOnly = e.target.checked;
      renderProducts();
    });
  }

  editPrice.addEventListener("input", updatePromoPreview);
  editOldPrice.addEventListener("input", updatePromoPreview);

  // Auto-check parent category when selecting a sub-category in Product Editor
  editCategoriesGroup.addEventListener("change", (e) => {
    const cb = e.target;
    if (!cb || !cb.matches('input[type="checkbox"][data-parent-id]')) return;
    if (cb.checked) {
      const parentId = cb.getAttribute("data-parent-id");
      const parentCb = editCategoriesGroup.querySelector(`input[value="${parentId}"]`);
      if (parentCb) parentCb.checked = true;
    }
  });

  // Categories & Sub-Categories Manager Events
  if (addMainCategoryForm) {
    addMainCategoryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameAr = newCatNameAr.value.trim();
      const nameFr = newCatNameFr.value.trim() || nameAr;
      if (!nameAr) return;
      try {
        const res = await api("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nameAr, nameFr, parentId: null })
        });
        state.dashboard.categoriesTree = res.categoriesTree;
        state.dashboard.categories = res.categories;
        newCatNameAr.value = "";
        newCatNameFr.value = "";
        renderCategoriesManager();
        showToast("تمت إضافة الخانة الجديدة بنجاح ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if (categoriesManagerGrid) {
    categoriesManagerGrid.addEventListener("submit", async (e) => {
      const form = e.target.closest("[data-add-sub-form]");
      if (!form) return;
      e.preventDefault();
      const parentId = form.getAttribute("data-add-sub-form");
      const input = form.querySelector("input");
      const label = input.value.trim();
      if (!label) return;
      try {
        const res = await api("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nameAr: label, nameFr: label, parentId })
        });
        state.dashboard.categoriesTree = res.categoriesTree;
        state.dashboard.categories = res.categories;
        input.value = "";
        renderCategoriesManager();
        showToast("تمت إضافة الاختيار الفرعي بنجاح ✓");
      } catch (err) {
        showToast(err.message);
      }
    });

    categoriesManagerGrid.addEventListener("click", async (e) => {
      const delBtn = e.target.closest("[data-delete-cat]");
      if (!delBtn) return;
      const catId = delBtn.getAttribute("data-delete-cat");
      if (!confirm("هل تريد حذف هذه الخانة؟")) return;
      try {
        const res = await api(`/api/admin/categories/${encodeURIComponent(catId)}`, {
          method: "DELETE"
        });
        state.dashboard.categoriesTree = res.categoriesTree;
        state.dashboard.categories = res.categories;
        renderCategoriesManager();
        showToast("تم حذف الخانة ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  // Shipping Prices Tab Events
  if (shippingSearch) {
    shippingSearch.addEventListener("input", (e) => {
      state.shippingQuery = e.target.value;
      renderShippingTable();
    });
  }

  if (shippingTableBody) {
    shippingTableBody.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-save-wilaya]");
      if (!btn) return;
      const row = btn.closest("tr[data-wilaya-code]");
      if (!row) return;
      const code = row.getAttribute("data-wilaya-code");
      const homeFee = Number(row.querySelector(".js-home-fee").value) || 0;
      const deskFee = Number(row.querySelector(".js-desk-fee").value) || 0;
      const enabled = row.querySelector(".js-wilaya-enabled").checked;
      try {
        const res = await api("/api/admin/shipping", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wilayas: [{ code, homeFee, deskFee, enabled }] })
        });
        state.dashboard.wilayas = res.wilayas;
        renderShippingTable();
        showToast("تم حفظ سعر التوصيل للولاية ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if (saveAllShippingBtn) {
    saveAllShippingBtn.addEventListener("click", async () => {
      const rows = Array.from(shippingTableBody.querySelectorAll("tr[data-wilaya-code]"));
      const updates = rows.map((row) => ({
        code: row.getAttribute("data-wilaya-code"),
        homeFee: Number(row.querySelector(".js-home-fee").value) || 0,
        deskFee: Number(row.querySelector(".js-desk-fee").value) || 0,
        enabled: row.querySelector(".js-wilaya-enabled").checked
      }));
      if (!updates.length) return;
      try {
        const res = await api("/api/admin/shipping", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wilayas: updates })
        });
        state.dashboard.wilayas = res.wilayas;
        renderShippingTable();
        showToast("تم حفظ جميع أسعار التوصيل بنجاح ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if (applyBulkShippingBtn) {
    applyBulkShippingBtn.addEventListener("click", async () => {
      const hVal = bulkHomeFee.value.trim();
      const dVal = bulkDeskFee.value.trim();
      if (!hVal && !dVal) {
        showToast("أدخل سعر التوصيل للمنزل أو للمكتب أولاً");
        return;
      }
      const updates = (state.dashboard.wilayas || []).map((w) => ({
        code: w.code,
        homeFee: hVal !== "" ? Math.max(0, Number(hVal)) : w.homeFee,
        deskFee: dVal !== "" ? Math.max(0, Number(dVal)) : w.deskFee,
        enabled: w.enabled
      }));
      try {
        const res = await api("/api/admin/shipping", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wilayas: updates })
        });
        state.dashboard.wilayas = res.wilayas;
        bulkHomeFee.value = "";
        bulkDeskFee.value = "";
        renderShippingTable();
        showToast("تم تطبيق الأسعار الجديدة على جميع الولايات ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  addProductBtn.addEventListener("click", () => openProductEditor(null));

  productsAdminGrid.addEventListener("click", async (e) => {
    const card = e.target.closest("[data-prod-id]");
    if (!card) return;
    const prodId = card.getAttribute("data-prod-id");

    const deltaBtn = e.target.closest("[data-stock-delta]");
    if (deltaBtn) {
      const delta = Number(deltaBtn.getAttribute("data-stock-delta"));
      try {
        await api(`/api/admin/products/${encodeURIComponent(prodId)}/stock`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ delta })
        });
        await loadDashboard();
        showToast("تم تحديث المخزون ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const editBtn = e.target.closest("[data-edit-prod]");
    if (editBtn) {
      const prod = state.dashboard.products.find((p) => p.id === prodId);
      if (prod) openProductEditor(prod);
      return;
    }

    const delBtn = e.target.closest("[data-delete-prod]");
    if (delBtn) {
      if (!confirm("هل أنت متأكد من حذف هذا المنتج نهائياً؟")) return;
      try {
        await api(`/api/admin/products/${encodeURIComponent(prodId)}`, { method: "DELETE" });
        await loadDashboard();
        showToast("تم حذف المنتج ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const photoBtn = e.target.closest("[data-quick-photo]");
    if (photoBtn) {
      state.quickPhotoProductId = prodId;
      quickCardFileInput.value = "";
      quickCardFileInput.click();
    }
  });

  productsAdminGrid.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-stock-input]");
    if (!input) return;
    const prodId = input.getAttribute("data-stock-input");
    const stock = Math.max(0, Math.round(Number(input.value) || 0));
    try {
      await api(`/api/admin/products/${encodeURIComponent(prodId)}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock })
      });
      await loadDashboard();
      showToast("تم حفظ المخزون الجديد ✓");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Quick photo upload directly from product card
  quickCardFileInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    const prodId = state.quickPhotoProductId;
    if (!file || !prodId) return;
    try {
      showToast("جاري رفع الصورة...");
      const url = await uploadImageFile(file);
      await api(`/api/admin/products/${encodeURIComponent(prodId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: url })
      });
      await loadDashboard();
      showToast("تم تحديث صورة المنتج بنجاح ✓");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Product Editor Modal handlers
  $("closeEditorModal").addEventListener("click", closeProductEditor);
  $("cancelEditorBtn").addEventListener("click", closeProductEditor);
  productEditorModal.addEventListener("click", (e) => {
    if (e.target === productEditorModal) closeProductEditor();
  });

  addColorRowBtn.addEventListener("click", () => addColorRow());

  editProdImageUrl.addEventListener("input", () => {
    if (editProdImageUrl.value.trim()) {
      editProdPreview.src = editProdImageUrl.value.trim();
    }
  });

  editProdFileInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    editUploadStatus.textContent = "جاري رفع الصورة...";
    try {
      const url = await uploadImageFile(file);
      editProdImageUrl.value = url;
      editProdPreview.src = url;
      editUploadStatus.textContent = "تم رفع الصورة بنجاح ✓";
    } catch (err) {
      editUploadStatus.textContent = err.message;
    }
  });

  productEditorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    editorError.hidden = true;

    const categories = Array.from(
      editCategoriesGroup.querySelectorAll("input:checked")
    ).map((i) => i.value);

    const sizes = editSizes.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const colors = Array.from(colorsEditorList.querySelectorAll(".color-editor-row"))
      .map((row) => ({
        hex: row.querySelector('input[type="color"]').value,
        ar: row.querySelector(".color-ar").value.trim(),
        fr: row.querySelector(".color-fr").value.trim() || row.querySelector(".color-ar").value.trim()
      }))
      .filter((c) => c.ar || c.fr);

    const payload = {
      name: { ar: editNameAr.value.trim(), fr: editNameFr.value.trim() || editNameAr.value.trim() },
      shortDesc: { ar: editShortAr.value.trim(), fr: editShortFr.value.trim() || editShortAr.value.trim() },
      description: {
        ar: editDescAr.value.trim() || editShortAr.value.trim(),
        fr: editDescFr.value.trim() || editShortFr.value.trim()
      },
      price: Number(editPrice.value) || 0,
      oldPrice: editOldPrice.value.trim() ? Number(editOldPrice.value) : null,
      stock: Math.max(0, Math.round(Number(editStock.value) || 0)),
      badge: { ar: editBadgeAr.value.trim(), fr: editBadgeFr.value.trim() },
      image: editProdImageUrl.value.trim() || "/assets/logo.jpg",
      categories: categories.length ? categories : ["sleepwear"],
      sizes: sizes.length ? sizes : ["Standard (S–L)"],
      colors: colors.length ? colors : [{ ar: "وردي ناعم", fr: "Rose Poudré", hex: "#E6B2BC" }],
      active: editActive.checked,
      featured: editFeatured.checked
    };

    try {
      const id = editProdId.value.trim();
      if (id) {
        await api(`/api/admin/products/${encodeURIComponent(id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        showToast("تم حفظ تعديلات المنتج ✓");
      } else {
        await api("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        showToast("تمت إضافة المنتج الجديد بنجاح ✓");
      }
      closeProductEditor();
      await loadDashboard();
    } catch (err) {
      editorError.textContent = err.message;
      editorError.hidden = false;
    }
  });

  // Site Image uploads (Logo, Hero, Bridal Banner)
  document.querySelectorAll("[data-setting-upload]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      const key = input.getAttribute("data-setting-upload");
      if (!file || !key) return;
      try {
        showToast("جاري رفع الصورة وتحديث الموقع...");
        const url = await uploadImageFile(file);
        await api("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [key]: url })
        });
        await loadDashboard();
        showToast("تم تحديث صورة الموقع فوراً ✓");
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  saveThresholdBtn.addEventListener("click", async () => {
    try {
      await api("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ low_stock_threshold: String(Math.max(1, Number(lowStockThresholdInput.value) || 3)) })
      });
      await loadDashboard();
      showToast("تم حفظ حد تنبيه المخزون ✓");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Settings Tab Unlock / Lock handlers
  settingsUnlockForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    settingsUnlockError.hidden = true;
    try {
      await api("/api/admin/settings-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: settingsUnlockPassword.value })
      });
      settingsUnlockPassword.value = "";
      state.settingsUnlocked = true;
      await loadDashboard();
      showToast("تم فتح قسم صور الموقع والإعدادات ✓");
    } catch (err) {
      settingsUnlockError.textContent = err.message;
      settingsUnlockError.hidden = false;
    }
  });

  lockSettingsBtn.addEventListener("click", async () => {
    await api("/api/admin/settings-lock", { method: "POST" }).catch(() => {});
    state.settingsUnlocked = false;
    renderSettings();
    showToast("تم قفل قسم الإعدادات 🔒");
  });

  passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    passwordError.hidden = true;

    const phoneVal = adminPhoneInput.value.trim();
    if (phoneVal.replace(/\D/g, "").length < 9) {
      passwordError.textContent = "يرجى إدخال رقم هاتف صحيح (9 أرقام على الأقل).";
      passwordError.hidden = false;
      return;
    }
    if (newPassword.value !== confirmNewPassword.value) {
      passwordError.textContent = "كلمتا المرور الجديدتان غير متطابقتين.";
      passwordError.hidden = false;
      return;
    }

    try {
      const res = await api("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneVal,
          currentPassword: currentPassword.value,
          newPassword: newPassword.value
        })
      });
      currentPassword.value = "";
      newPassword.value = "";
      confirmNewPassword.value = "";
      if (res.admin && res.admin.phone) {
        savedAdminPhoneBadge.textContent = res.admin.phone;
        adminPhoneInput.value = res.admin.phone;
      }
      showToast("تم تحديث رقم الهاتف وكلمة المرور بنجاح ✓");
    } catch (err) {
      passwordError.textContent = err.message;
      passwordError.hidden = false;
    }
  });

  // Boot
  checkSession();
})();
