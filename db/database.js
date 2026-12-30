/**
 * YIIM Boutique — SQLite Database Layer (Node built-in node:sqlite)
 * Manages products, stock, orders, order items, site settings, and admin auth.
 */
"use strict";

const { DatabaseSync } = require("node:sqlite");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DB_DIR = path.join(ROOT_DIR, "db");
const DB_PATH = path.join(DB_DIR, "yiim.db");
const SECRET_PATH = path.join(DB_DIR, ".session_secret");

fs.mkdirSync(DB_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT_DIR, "uploads"), { recursive: true });

// Load static seed metadata (wilayas, categories, initial products) from data/products.js
function loadSeedData() {
  const vm = require("node:vm");
  const raw = fs.readFileSync(path.join(ROOT_DIR, "data", "products.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(raw, sandbox);
  return sandbox.window.YIIM_DATA;
}

const SEED = loadSeedData();
const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");

// Schema initialization
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT DEFAULT '0773649407',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    short_desc_ar TEXT NOT NULL,
    short_desc_fr TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    description_fr TEXT NOT NULL,
    price INTEGER NOT NULL,
    old_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 10,
    active INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 0,
    badge_ar TEXT DEFAULT '',
    badge_fr TEXT DEFAULT '',
    image TEXT NOT NULL,
    categories_json TEXT NOT NULL,
    sizes_json TEXT NOT NULL,
    colors_json TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_ref TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_mode TEXT NOT NULL,
    wilaya_code TEXT DEFAULT '',
    wilaya_name TEXT DEFAULT '',
    address TEXT DEFAULT '',
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT DEFAULT '',
    lang TEXT DEFAULT 'ar',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    parent_id TEXT DEFAULT NULL REFERENCES categories(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS wilaya_shipping (
    code TEXT PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    desk_fee INTEGER NOT NULL DEFAULT 450,
    home_fee INTEGER NOT NULL DEFAULT 650,
    enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    product_name_ar TEXT NOT NULL,
    product_name_fr TEXT NOT NULL,
    product_image TEXT DEFAULT '',
    color_name TEXT DEFAULT '',
    size TEXT DEFAULT '',
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    line_total INTEGER NOT NULL
  );
`);

/* ==========================================================================
   Password Hashing & Session Secret
   ========================================================================== */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || "").split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function getSessionSecret() {
  if (process.env.YIIM_SESSION_SECRET) return process.env.YIIM_SESSION_SECRET;
  if (fs.existsSync(SECRET_PATH)) {
    return fs.readFileSync(SECRET_PATH, "utf8").trim();
  }
  const secret = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SECRET_PATH, secret, { mode: 0o600 });
  return secret;
}

/* ==========================================================================
   Initial Seeding (Idempotent)
   ========================================================================== */
function seedInitialData() {
  // 1. Default admin user
  const adminCount = db.prepare("SELECT COUNT(*) AS cnt FROM admins").get().cnt;
  if (adminCount === 0) {
    const defaultPass = process.env.YIIM_ADMIN_PASSWORD || "yiim2026";
    db.prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(
      "admin",
      hashPassword(defaultPass)
    );
  }

  // 2. Default site settings
  const defaultSettings = {
    hero_image:
      "https://images.unsplash.com/photo-1769981281734-4d8cf9fe7b75?auto=format&fit=crop&w=1200&q=85",
    bridal_image:
      "https://images.unsplash.com/photo-1783031759708-a91a7e203b7d?auto=format&fit=crop&w=1000&q=85",
    logo_image: "assets/logo.jpg",
    low_stock_threshold: "3"
  };

  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)"
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  // 3. Seed products if table is empty
  const prodCount = db.prepare("SELECT COUNT(*) AS cnt FROM products").get().cnt;
  if (prodCount === 0 && SEED && Array.isArray(SEED.products)) {
    const initialStocks = [12, 8, 5, 14, 3, 10];
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, name_ar, name_fr, short_desc_ar, short_desc_fr,
        description_ar, description_fr, price, old_price, stock,
        active, featured, badge_ar, badge_fr, image,
        categories_json, sizes_json, colors_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    SEED.products.forEach((p, idx) => {
      insertProd.run(
        p.id,
        p.name.ar,
        p.name.fr,
        p.shortDesc.ar,
        p.shortDesc.fr,
        p.description.ar,
        p.description.fr,
        p.price,
        p.oldPrice ?? null,
        initialStocks[idx] ?? 10,
        p.featured ? 1 : 0,
        p.badge ? p.badge.ar : "",
        p.badge ? p.badge.fr : "",
        p.image,
        JSON.stringify(p.categories || []),
        JSON.stringify(p.sizes || ["Standard (S–L)"]),
        JSON.stringify(p.colors || []),
        idx + 1
      );
    });
  }
}

seedInitialData();

// Safe schema migration: ensure admins.phone exists on pre-existing databases
(function ensureAdminPhoneColumn() {
  const cols = db.prepare("PRAGMA table_info(admins)").all();
  if (!cols.some((c) => c.name === "phone")) {
    db.exec("ALTER TABLE admins ADD COLUMN phone TEXT DEFAULT '0773649407'");
    db.exec("UPDATE admins SET phone = '0773649407' WHERE phone IS NULL OR phone = ''");
  }
})();

// Seed & sync default main categories + Lingerie sub-categories (Deux piece, String, Nuiset)
(function seedCategories() {
  const count = db.prepare("SELECT COUNT(*) AS cnt FROM categories").get().cnt;
  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO categories (id, name_ar, name_fr, parent_id, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  if (count === 0) {
    const defaults = [
      { id: "bridal", ar: "جهاز العروس", fr: "Trousseau Mariée", parentId: null, sort: 1 },
      { id: "packs", ar: "باك التوفير", fr: "Packs", parentId: null, sort: 2 },
      { id: "sleepwear", ar: "ملابس النوم", fr: "Nuit & Pyjamas", parentId: null, sort: 3 },
      { id: "lingerie", ar: "لانجري", fr: "Lingerie", parentId: null, sort: 4 },
      { id: "dresses", ar: "فساتين ناعمة", fr: "Robes", parentId: null, sort: 5 }
    ];
    defaults.forEach((c) => insertCat.run(c.id, c.ar, c.fr, c.parentId, c.sort));
  }

  // Always ensure Lingerie sub-options exist on first upgrade
  const hasLingerie = db.prepare("SELECT id FROM categories WHERE id = 'lingerie'").get();
  if (hasLingerie) {
    const subCount = db
      .prepare("SELECT COUNT(*) AS cnt FROM categories WHERE parent_id = 'lingerie'")
      .get().cnt;
    if (subCount === 0) {
      insertCat.run("lingerie-deux-piece", "Deux piece", "Deux piece", "lingerie", 1);
      insertCat.run("lingerie-string", "String", "String", "lingerie", 2);
      insertCat.run("lingerie-nuiset", "Nuiset", "Nuiset", "lingerie", 3);
    }
  }
})();

// Seed & sync all 69 official Algerian wilayas with editable Home & Stop Desk fees
(function seedWilayaShipping() {
  if (SEED && Array.isArray(SEED.wilayas)) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO wilaya_shipping
        (code, name_ar, name_fr, desk_fee, home_fee, enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `);
    SEED.wilayas.forEach((w, idx) => {
      stmt.run(
        w.code,
        w.ar,
        w.fr,
        Math.max(0, Math.round(Number(w.deskFee ?? w.fee ?? 450))),
        Math.max(0, Math.round(Number(w.homeFee ?? w.fee ?? 650))),
        idx + 1
      );
    });
  }
})();

/* ==========================================================================
   Row Mappers
   ========================================================================== */
function mapProductRow(row) {
  if (!row) return null;
  let categories = [];
  let sizes = [];
  let colors = [];
  try { categories = JSON.parse(row.categories_json); } catch {}
  try { sizes = JSON.parse(row.sizes_json); } catch {}
  try { colors = JSON.parse(row.colors_json); } catch {}

  return {
    id: row.id,
    categories,
    price: Number(row.price),
    oldPrice: row.old_price !== null && row.old_price !== undefined ? Number(row.old_price) : null,
    stock: Number(row.stock),
    active: Boolean(row.active),
    featured: Boolean(row.featured),
    image: row.image,
    badge: row.badge_ar || row.badge_fr ? { ar: row.badge_ar || "", fr: row.badge_fr || "" } : null,
    name: { ar: row.name_ar, fr: row.name_fr },
    shortDesc: { ar: row.short_desc_ar, fr: row.short_desc_fr },
    description: { ar: row.description_ar, fr: row.description_fr },
    sizes,
    colors,
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getSettingsMap() {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

function listCategoriesTree() {
  const rows = db
    .prepare("SELECT * FROM categories ORDER BY sort_order ASC, rowid ASC")
    .all();

  const mains = rows
    .filter((r) => !r.parent_id)
    .map((r) => ({
      id: r.id,
      ar: r.name_ar,
      fr: r.name_fr,
      parentId: null,
      sortOrder: Number(r.sort_order || 0),
      children: []
    }));

  const byId = new Map(mains.map((m) => [m.id, m]));
  for (const r of rows) {
    if (r.parent_id && byId.has(r.parent_id)) {
      byId.get(r.parent_id).children.push({
        id: r.id,
        ar: r.name_ar,
        fr: r.name_fr,
        parentId: r.parent_id,
        sortOrder: Number(r.sort_order || 0)
      });
    }
  }

  return mains;
}

function listStorefrontCategories() {
  return [
    { id: "all", ar: "الكل", fr: "Tout voir", system: true, children: [] },
    { id: "promo", ar: "تخفيضات", fr: "Promotions", system: true, children: [] },
    ...listCategoriesTree()
  ];
}

function createCategory({ nameAr, nameFr, parentId = null }) {
  const ar = String(nameAr || "").trim();
  const fr = String(nameFr || ar).trim();
  if (!ar) {
    const err = new Error("يرجى إدخال اسم الخانة.");
    err.statusCode = 400;
    throw err;
  }

  let cleanParent = parentId ? String(parentId).trim() : null;
  if (cleanParent) {
    const parentRow = db
      .prepare("SELECT id, parent_id FROM categories WHERE id = ?")
      .get(cleanParent);
    if (!parentRow) {
      const err = new Error("الخانة الرئيسية غير موجودة.");
      err.statusCode = 404;
      throw err;
    }
    if (parentRow.parent_id) {
      cleanParent = parentRow.parent_id;
    }
  }

  const slug = (fr || ar)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24) || "cat";
  const prefix = cleanParent ? `${cleanParent}-` : "";
  const id = `${prefix}${slug}-${crypto.randomBytes(2).toString("hex")}`;

  const maxSort = cleanParent
    ? db
        .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories WHERE parent_id = ?")
        .get(cleanParent).m
    : db
        .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories WHERE parent_id IS NULL")
        .get().m;

  db.prepare(
    "INSERT INTO categories (id, name_ar, name_fr, parent_id, sort_order) VALUES (?, ?, ?, ?, ?)"
  ).run(id, ar, fr, cleanParent, Number(maxSort) + 1);

  return listCategoriesTree();
}

function deleteCategory(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId || cleanId === "all" || cleanId === "promo") {
    const err = new Error("لا يمكن حذف هذه الخانة.");
    err.statusCode = 400;
    throw err;
  }
  const info = db.prepare("DELETE FROM categories WHERE id = ?").run(cleanId);
  if (info.changes === 0) return null;
  return listCategoriesTree();
}

function normalizeStaticAssetPath(url) {
  const s = String(url || "").trim();
  if (s.startsWith("/uploads/") || s.startsWith("/assets/")) {
    return s.slice(1);
  }
  return s;
}

function exportStaticProductsJs() {
  const rawSettings = getSettingsMap();
  const settings = { ...rawSettings };
  ["hero_image", "bridal_image", "logo_image"].forEach((k) => {
    if (settings[k]) settings[k] = normalizeStaticAssetPath(settings[k]);
  });

  const products = listProducts({ includeInactive: false }).map((p) => ({
    ...p,
    image: normalizeStaticAssetPath(p.image)
  }));

  const payload = {
    store: SEED.store,
    settings,
    categories: listStorefrontCategories(),
    products,
    wilayas: listWilayas({ includeDisabled: false }),
    exportedAt: new Date().toISOString()
  };

  const jsonContent = JSON.stringify(payload, null, 2);
  const jsContent = `/**
 * YIIM Boutique — بيانات المتجر (متزامنة تلقائياً مع قاعدة البيانات SQLite)
 */
window.YIIM_DATA = ${jsonContent};
`;
  fs.writeFileSync(path.join(ROOT_DIR, "data", "products.js"), jsContent, "utf8");
  fs.writeFileSync(path.join(ROOT_DIR, "data", "storefront.json"), jsonContent, "utf8");
  return payload;
}

function listWilayas({ includeDisabled = false } = {}) {
  const sql = includeDisabled
    ? "SELECT * FROM wilaya_shipping ORDER BY sort_order ASC, code ASC"
    : "SELECT * FROM wilaya_shipping WHERE enabled = 1 ORDER BY sort_order ASC, code ASC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({
      code: r.code,
      ar: r.name_ar,
      fr: r.name_fr,
      deskFee: Number(r.desk_fee),
      homeFee: Number(r.home_fee),
      fee: Number(r.home_fee),
      enabled: Boolean(r.enabled)
    }));
}

function updateWilayaShipping(updates) {
  const list = Array.isArray(updates) ? updates : [updates];
  const stmt = db.prepare(`
    UPDATE wilaya_shipping
    SET desk_fee = ?, home_fee = ?, enabled = ?
    WHERE code = ?
  `);

  db.exec("BEGIN IMMEDIATE");
  try {
    for (const item of list) {
      if (!item || !item.code) continue;
      const existing = db
        .prepare("SELECT * FROM wilaya_shipping WHERE code = ?")
        .get(String(item.code));
      if (!existing) continue;
      const deskFee =
        item.deskFee !== undefined
          ? Math.max(0, Math.round(Number(item.deskFee) || 0))
          : Number(existing.desk_fee);
      const homeFee =
        item.homeFee !== undefined
          ? Math.max(0, Math.round(Number(item.homeFee) || 0))
          : Number(existing.home_fee);
      const enabled =
        item.enabled !== undefined ? (item.enabled ? 1 : 0) : Number(existing.enabled);
      stmt.run(deskFee, homeFee, enabled, String(item.code));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return listWilayas({ includeDisabled: true });
}

function listProducts({ includeInactive = false } = {}) {
  const sql = includeInactive
    ? "SELECT * FROM products ORDER BY sort_order ASC, created_at DESC"
    : "SELECT * FROM products WHERE active = 1 ORDER BY sort_order ASC, created_at DESC";
  return db.prepare(sql).all().map(mapProductRow);
}

function getProductById(id) {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  return mapProductRow(row);
}

function createProduct(payload) {
  const slugBase = String(payload.name?.fr || payload.name?.ar || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28) || "item";
  const id = `${slugBase}-${crypto.randomBytes(3).toString("hex")}`;

  const maxSort = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM products").get().m;

  db.prepare(`
    INSERT INTO products (
      id, name_ar, name_fr, short_desc_ar, short_desc_fr,
      description_ar, description_fr, price, old_price, stock,
      active, featured, badge_ar, badge_fr, image,
      categories_json, sizes_json, colors_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(payload.name?.ar || "").trim(),
    String(payload.name?.fr || payload.name?.ar || "").trim(),
    String(payload.shortDesc?.ar || "").trim(),
    String(payload.shortDesc?.fr || payload.shortDesc?.ar || "").trim(),
    String(payload.description?.ar || payload.shortDesc?.ar || "").trim(),
    String(payload.description?.fr || payload.shortDesc?.fr || "").trim(),
    Math.max(0, Math.round(Number(payload.price) || 0)),
    payload.oldPrice ? Math.max(0, Math.round(Number(payload.oldPrice))) : null,
    Math.max(0, Math.round(Number(payload.stock) || 0)),
    payload.active === false ? 0 : 1,
    payload.featured ? 1 : 0,
    String(payload.badge?.ar || "").trim(),
    String(payload.badge?.fr || "").trim(),
    String(payload.image || "assets/logo.jpg").trim(),
    JSON.stringify(Array.isArray(payload.categories) && payload.categories.length ? payload.categories : ["sleepwear"]),
    JSON.stringify(Array.isArray(payload.sizes) && payload.sizes.length ? payload.sizes : ["Standard (S–L)"]),
    JSON.stringify(
      Array.isArray(payload.colors) && payload.colors.length
        ? payload.colors
        : [{ ar: "وردي ناعم", fr: "Rose Poudré", hex: "#E6B2BC" }]
    ),
    maxSort + 1
  );

  return getProductById(id);
}

function updateProduct(id, payload) {
  const existing = getProductById(id);
  if (!existing) return null;

  db.prepare(`
    UPDATE products SET
      name_ar = ?,
      name_fr = ?,
      short_desc_ar = ?,
      short_desc_fr = ?,
      description_ar = ?,
      description_fr = ?,
      price = ?,
      old_price = ?,
      stock = ?,
      active = ?,
      featured = ?,
      badge_ar = ?,
      badge_fr = ?,
      image = ?,
      categories_json = ?,
      sizes_json = ?,
      colors_json = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    String(payload.name?.ar ?? existing.name.ar).trim(),
    String(payload.name?.fr ?? existing.name.fr).trim(),
    String(payload.shortDesc?.ar ?? existing.shortDesc.ar).trim(),
    String(payload.shortDesc?.fr ?? existing.shortDesc.fr).trim(),
    String(payload.description?.ar ?? existing.description.ar).trim(),
    String(payload.description?.fr ?? existing.description.fr).trim(),
    Math.max(0, Math.round(Number(payload.price ?? existing.price))),
    payload.oldPrice === null || payload.oldPrice === ""
      ? null
      : Math.max(0, Math.round(Number(payload.oldPrice ?? existing.oldPrice))),
    Math.max(0, Math.round(Number(payload.stock ?? existing.stock))),
    payload.active === undefined ? (existing.active ? 1 : 0) : payload.active ? 1 : 0,
    payload.featured === undefined ? (existing.featured ? 1 : 0) : payload.featured ? 1 : 0,
    String(payload.badge?.ar ?? existing.badge?.ar ?? "").trim(),
    String(payload.badge?.fr ?? existing.badge?.fr ?? "").trim(),
    String(payload.image ?? existing.image).trim(),
    JSON.stringify(payload.categories ?? existing.categories),
    JSON.stringify(payload.sizes ?? existing.sizes),
    JSON.stringify(payload.colors ?? existing.colors),
    id
  );

  return getProductById(id);
}

function adjustProductStock(id, { stock, delta }) {
  const existing = getProductById(id);
  if (!existing) return null;
  let nextStock = existing.stock;
  if (typeof stock === "number" && Number.isFinite(stock)) {
    nextStock = Math.max(0, Math.round(stock));
  } else if (typeof delta === "number" && Number.isFinite(delta)) {
    nextStock = Math.max(0, existing.stock + Math.round(delta));
  }
  db.prepare("UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
    nextStock,
    id
  );
  return getProductById(id);
}

function deleteProduct(id) {
  const info = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return info.changes > 0;
}

/* ==========================================================================
   Orders & Transactional Stock Management
   ========================================================================== */
const VALID_STATUSES = ["new", "confirmed", "shipping", "delivered", "cancelled"];

function listOrders() {
  const orders = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  const itemsStmt = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC");

  return orders.map((o) => ({
    id: o.id,
    orderRef: o.order_ref,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    deliveryMode: o.delivery_mode,
    wilayaCode: o.wilaya_code,
    wilayaName: o.wilaya_name,
    address: o.address,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    total: Number(o.total),
    status: o.status,
    notes: o.notes,
    lang: o.lang,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    items: itemsStmt.all(o.id).map((it) => ({
      id: it.id,
      productId: it.product_id,
      productNameAr: it.product_name_ar,
      productNameFr: it.product_name_fr,
      productImage: it.product_image,
      colorName: it.color_name,
      size: it.size,
      unitPrice: Number(it.unit_price),
      quantity: Number(it.quantity),
      lineTotal: Number(it.line_total)
    }))
  }));
}

function getOrderById(id) {
  const o = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!o) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC").all(id);
  return {
    id: o.id,
    orderRef: o.order_ref,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    deliveryMode: o.delivery_mode,
    wilayaCode: o.wilaya_code,
    wilayaName: o.wilaya_name,
    address: o.address,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    total: Number(o.total),
    status: o.status,
    notes: o.notes,
    lang: o.lang,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    items: items.map((it) => ({
      id: it.id,
      productId: it.product_id,
      productNameAr: it.product_name_ar,
      productNameFr: it.product_name_fr,
      productImage: it.product_image,
      colorName: it.color_name,
      size: it.size,
      unitPrice: Number(it.unit_price),
      quantity: Number(it.quantity),
      lineTotal: Number(it.line_total)
    }))
  };
}

function createOrder(payload) {
  const customerName = String(payload.customerName || "").trim();
  const customerPhone = String(payload.customerPhone || "").trim();
  const rawMode = String(payload.deliveryMode || "home");
  const deliveryMode =
    rawMode === "pickup" ? "pickup" : rawMode === "desk" ? "desk" : "home";
  const wilayaCode = String(payload.wilayaCode || "29").trim();
  const address = String(payload.address || "").trim();
  const lang = payload.lang === "fr" ? "fr" : "ar";
  const rawItems = Array.isArray(payload.items) ? payload.items : [];

  if (customerName.length < 2 || customerPhone.replace(/\D/g, "").length < 9) {
    const err = new Error(
      lang === "fr"
        ? "Nom complet ou numéro de téléphone invalide."
        : "يرجى إدخال الاسم الكامل ورقم هاتف جزائري صحيح."
    );
    err.statusCode = 400;
    throw err;
  }

  if (deliveryMode === "home" && address.length < 3) {
    const err = new Error(
      lang === "fr"
        ? "Veuillez indiquer votre commune ou adresse pour la livraison à domicile."
        : "يرجى إدخال البلدية أو العنوان للتوصيل إلى المنزل."
    );
    err.statusCode = 400;
    throw err;
  }

  if (rawItems.length === 0) {
    const err = new Error(lang === "fr" ? "Le panier est vide." : "السلة فارغة.");
    err.statusCode = 400;
    throw err;
  }

  const allWilayas = listWilayas({ includeDisabled: true });
  const wilayaObj = allWilayas.find((w) => w.code === wilayaCode);
  const shippingFee =
    deliveryMode === "pickup"
      ? 0
      : deliveryMode === "desk"
      ? wilayaObj
        ? wilayaObj.deskFee
        : 450
      : wilayaObj
      ? wilayaObj.homeFee
      : 650;

  const modeTag =
    deliveryMode === "pickup"
      ? ""
      : deliveryMode === "desk"
      ? lang === "fr"
        ? " (Stop Desk)"
        : " (توصيل للمكتب)"
      : lang === "fr"
      ? " (À domicile)"
      : " (توصيل للمنزل)";

  const wilayaName =
    deliveryMode === "pickup"
      ? lang === "fr"
        ? "Retrait boutique (Mascara)"
        : "استلام من المحل (معسكر)"
      : `${wilayaObj ? wilayaObj[lang] : wilayaCode}${modeTag}`;

  db.exec("BEGIN IMMEDIATE");
  try {
    // Aggregate requested quantities per product to check stock accurately
    const neededByProduct = new Map();
    const resolvedItems = [];

    for (const item of rawItems) {
      const qty = Math.max(1, Math.min(50, Math.round(Number(item.qty || item.quantity) || 1)));
      const row = db
        .prepare("SELECT * FROM products WHERE id = ? AND active = 1")
        .get(String(item.productId || ""));

      if (!row) {
        const err = new Error(
          lang === "fr"
            ? "Un produit de votre panier n'est plus disponible."
            : "أحد المنتجات في سلتكِ لم يعد متوفراً حالياً."
        );
        err.statusCode = 409;
        throw err;
      }

      const prevNeeded = neededByProduct.get(row.id) || 0;
      const totalNeeded = prevNeeded + qty;
      if (totalNeeded > Number(row.stock)) {
        const prodName = lang === "fr" ? row.name_fr : row.name_ar;
        const err = new Error(
          lang === "fr"
            ? `Stock insuffisant pour "${prodName}" (disponible : ${row.stock}).`
            : `الكمية المطلوبة من «${prodName}» تتجاوز المخزون المتوفر (المتاح: ${row.stock}).`
        );
        err.statusCode = 409;
        throw err;
      }
      neededByProduct.set(row.id, totalNeeded);

      const unitPrice = Number(row.price);
      resolvedItems.push({
        productId: row.id,
        productNameAr: row.name_ar,
        productNameFr: row.name_fr,
        productImage: row.image,
        colorName: String(item.colorName || "").trim(),
        size: String(item.size || "Standard").trim(),
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty
      });
    }

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const total = subtotal + shippingFee;
    const orderRef = `YIIM-${Math.floor(1000 + Math.random() * 9000)}-${crypto
      .randomBytes(1)
      .toString("hex")
      .toUpperCase()}`;

    const orderResult = db
      .prepare(`
        INSERT INTO orders (
          order_ref, customer_name, customer_phone, delivery_mode,
          wilaya_code, wilaya_name, address, subtotal, shipping_fee,
          total, status, lang
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
      `)
      .run(
        orderRef,
        customerName,
        customerPhone,
        deliveryMode,
        deliveryMode === "pickup" ? "29" : wilayaCode,
        wilayaName,
        address,
        subtotal,
        shippingFee,
        total,
        lang
      );

    const orderId = Number(orderResult.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name_ar, product_name_fr,
        product_image, color_name, size, unit_price, quantity, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const it of resolvedItems) {
      insertItem.run(
        orderId,
        it.productId,
        it.productNameAr,
        it.productNameFr,
        it.productImage,
        it.colorName,
        it.size,
        it.unitPrice,
        it.quantity,
        it.lineTotal
      );
    }

    // Deduct stock
    const deductStmt = db.prepare(
      "UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    );
    for (const [prodId, qty] of neededByProduct.entries()) {
      deductStmt.run(qty, prodId);
    }

    db.exec("COMMIT");
    return getOrderById(orderId);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function updateOrder(id, { status, notes }) {
  const existing = getOrderById(id);
  if (!existing) return null;

  const nextStatus = status && VALID_STATUSES.includes(status) ? status : existing.status;
  const nextNotes = notes !== undefined ? String(notes).trim() : existing.notes;

  db.exec("BEGIN IMMEDIATE");
  try {
    // Stock sync on cancellation / reactivation
    if (existing.status !== "cancelled" && nextStatus === "cancelled") {
      const restoreStmt = db.prepare(
        "UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
      );
      for (const it of existing.items) {
        restoreStmt.run(it.quantity, it.productId);
      }
    } else if (existing.status === "cancelled" && nextStatus !== "cancelled") {
      const checkStmt = db.prepare("SELECT stock, name_ar FROM products WHERE id = ?");
      const deductStmt = db.prepare(
        "UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
      );
      for (const it of existing.items) {
        const prod = checkStmt.get(it.productId);
        if (prod && Number(prod.stock) < it.quantity) {
          const err = new Error(
            `المخزون غير كافٍ لإعادة تفعيل الطلب للمنتج «${prod.name_ar}» (المتاح: ${prod.stock}).`
          );
          err.statusCode = 409;
          throw err;
        }
      }
      for (const it of existing.items) {
        deductStmt.run(it.quantity, it.productId);
      }
    }

    db.prepare(
      "UPDATE orders SET status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(nextStatus, nextNotes, id);

    db.exec("COMMIT");
    return getOrderById(id);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function deleteOrder(id) {
  const existing = getOrderById(id);
  if (!existing) return false;

  db.exec("BEGIN IMMEDIATE");
  try {
    // If deleting a pending/new order, restore its stock automatically
    if (existing.status === "new") {
      const restoreStmt = db.prepare(
        "UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
      );
      for (const it of existing.items) {
        restoreStmt.run(it.quantity, it.productId);
      }
    }
    db.prepare("DELETE FROM orders WHERE id = ?").run(id);
    db.exec("COMMIT");
    return true;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function updateSettings(updates) {
  const allowed = new Set([
    "hero_image",
    "bridal_image",
    "logo_image",
    "low_stock_threshold"
  ]);
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  for (const [key, val] of Object.entries(updates || {})) {
    if (allowed.has(key) && val !== undefined && val !== null) {
      upsert.run(key, String(val).trim());
    }
  }
  return getSettingsMap();
}

function authenticateAdmin(username, password) {
  const row = db
    .prepare("SELECT * FROM admins WHERE username = ?")
    .get(String(username || "").trim());
  if (!row) return null;
  if (!verifyPassword(String(password || ""), row.password_hash)) return null;
  return { id: row.id, username: row.username, phone: row.phone || "0773649407" };
}

function getAdminByUsername(username) {
  const row = db
    .prepare("SELECT id, username, phone FROM admins WHERE username = ?")
    .get(String(username || "").trim());
  if (!row) return null;
  return { id: row.id, username: row.username, phone: row.phone || "0773649407" };
}

function changeAdminPassword(username, currentPassword, newPassword, phone) {
  const admin = authenticateAdmin(username, currentPassword);
  if (!admin) {
    const err = new Error("كلمة المرور الحالية غير صحيحة.");
    err.statusCode = 400;
    throw err;
  }
  const cleanPhone = String(phone || "").trim();
  if (cleanPhone.replace(/\D/g, "").length < 9) {
    const err = new Error("يرجى إدخال رقم هاتف صحيح (9 أرقام على الأقل).");
    err.statusCode = 400;
    throw err;
  }
  if (String(newPassword || "").length < 6) {
    const err = new Error("يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.");
    err.statusCode = 400;
    throw err;
  }
  db.prepare("UPDATE admins SET password_hash = ?, phone = ? WHERE id = ?").run(
    hashPassword(String(newPassword)),
    cleanPhone,
    admin.id
  );
  return { username: admin.username, phone: cleanPhone };
}

function getDashboardSummary() {
  const products = listProducts({ includeInactive: true });
  const orders = listOrders();
  const settings = getSettingsMap();
  const threshold = Math.max(1, Number(settings.low_stock_threshold) || 3);

  const newOrdersCount = orders.filter((o) => o.status === "new").length;
  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const totalStockUnits = products.reduce((s, p) => s + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= threshold).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return {
    stats: {
      totalOrders: orders.length,
      newOrders: newOrdersCount,
      totalRevenue,
      totalProducts: products.length,
      totalStockUnits,
      lowStockCount,
      outOfStockCount
    },
    settings,
    categories: listStorefrontCategories(),
    categoriesTree: listCategoriesTree(),
    wilayas: listWilayas({ includeDisabled: true }),
    products,
    orders
  };
}

module.exports = {
  SEED,
  DB_PATH,
  getSessionSecret,
  getSettingsMap,
  listCategoriesTree,
  listStorefrontCategories,
  createCategory,
  deleteCategory,
  exportStaticProductsJs,
  listWilayas,
  updateWilayaShipping,
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  adjustProductStock,
  deleteProduct,
  listOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
  updateSettings,
  authenticateAdmin,
  getAdminByUsername,
  changeAdminPassword,
  getDashboardSummary
};
