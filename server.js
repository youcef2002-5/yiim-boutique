/**
 * YIIM Boutique — Full-Stack Server (Storefront + SQLite REST API + Image Uploads + Admin Panel)
 * Zero external npm dependencies — powered by Node.js built-ins + node:sqlite.
 */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");
const DB = require("./db/database");

const GH_CLI_PATH =
  "C:\\Users\\ARES\\.gemini\\config\\plugins\\github\\skills\\github\\scripts\\gh.cmd";
const GITHUB_REPO = "youcef2002-5/yiim-boutique";

const ROOT_DIR = __dirname;
const UPLOADS_DIR = path.join(ROOT_DIR, "uploads");
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const SESSION_COOKIE = "yiim_admin_session";
const SETTINGS_COOKIE = "yiim_settings_unlocked";
const SESSION_SECRET = DB.getSessionSecret();
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

/* ==========================================================================
   Session Token Helpers (HMAC-SHA256 signed HttpOnly cookie)
   ========================================================================== */
function createSessionToken(username, ttlMs = 7 * 24 * 60 * 60 * 1000, scope = "admin") {
  const payload = Buffer.from(
    JSON.stringify({ u: username, s: scope, exp: Date.now() + ttlMs })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyScopedToken(token, expectedScope) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.u || !data.exp || Date.now() > data.exp) return null;
    if (expectedScope && data.s && data.s !== expectedScope) return null;
    return { username: data.u };
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const map = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return map;
}

function getAuthenticatedAdmin(req) {
  const cookies = parseCookies(req);
  return verifyScopedToken(cookies[SESSION_COOKIE], "admin");
}

function isSettingsUnlocked(req, username) {
  const cookies = parseCookies(req);
  const verified = verifyScopedToken(cookies[SETTINGS_COOKIE], "settings");
  return Boolean(verified && verified.username === username);
}

/* ==========================================================================
   HTTP Utilities
   ========================================================================== */
function sendJson(res, statusCode, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

function readBuffer(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error("حجم البيانات يتجاوز الحد المسموح.");
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJsonBody(req) {
  const buf = await readBuffer(req, 1024 * 1024);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString("utf8"));
  } catch {
    const err = new Error("تنسيق JSON غير صالح.");
    err.statusCode = 400;
    throw err;
  }
}

function detectImageExtension(buf) {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return ".png";
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return ".gif";
  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return ".webp";
  }
  return null;
}

function serveStaticFile(res, absPath) {
  const resolved = path.resolve(absPath);
  // Protect db/ and server source files from being served publicly
  const relative = path.relative(ROOT_DIR, resolved);
  if (
    relative.startsWith("..") ||
    relative.startsWith("db" + path.sep) ||
    relative === "server.js" ||
    relative === "package.json"
  ) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": [".html", ".css", ".js"].includes(ext) ? "no-cache" : "public, max-age=300"
    });
    res.end(data);
  });
}

/* ==========================================================================
   Main Router
   ========================================================================== */
async function handleRequest(req, res) {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(urlObj.pathname);
  const method = req.method || "GET";

  try {
    // --- Public Storefront API ---
    if (method === "GET" && pathname === "/api/storefront") {
      return sendJson(res, 200, {
        store: DB.SEED.store,
        settings: DB.getSettingsMap(),
        categories: DB.listStorefrontCategories(),
        wilayas: DB.listWilayas({ includeDisabled: false }),
        products: DB.listProducts({ includeInactive: false })
      });
    }

    if (method === "POST" && pathname === "/api/orders") {
      const body = await readJsonBody(req);
      const order = DB.createOrder(body);
      return sendJson(res, 201, { order });
    }

    // --- Admin Authentication API ---
    if (method === "POST" && pathname === "/api/admin/login") {
      const body = await readJsonBody(req);
      const admin = DB.authenticateAdmin(body.username, body.password);
      if (!admin) {
        return sendJson(res, 401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
      }
      const token = createSessionToken(admin.username);
      const cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`;
      return sendJson(res, 200, { ok: true, admin }, { "Set-Cookie": cookie });
    }

    if (method === "POST" && pathname === "/api/admin/logout") {
      const cookies = [
        `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
        `${SETTINGS_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
      ];
      return sendJson(res, 200, { ok: true }, { "Set-Cookie": cookies });
    }

    if (method === "GET" && pathname === "/api/admin/me") {
      const session = getAuthenticatedAdmin(req);
      const adminInfo = session ? DB.getAdminByUsername(session.username) : null;
      return sendJson(res, 200, {
        authenticated: Boolean(adminInfo),
        admin: adminInfo,
        settingsUnlocked: adminInfo ? isSettingsUnlocked(req, adminInfo.username) : false
      });
    }

    // --- Protected Admin Endpoints ---
    if (pathname.startsWith("/api/admin/")) {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        return sendJson(res, 401, { error: "يرجى تسجيل الدخول أولاً." });
      }

      // Unlock / Lock Settings Tab with Password
      if (method === "POST" && pathname === "/api/admin/settings-unlock") {
        const body = await readJsonBody(req);
        const verified = DB.authenticateAdmin(admin.username, body.password);
        if (!verified) {
          return sendJson(res, 403, { error: "كلمة المرور غير صحيحة." });
        }
        const token = createSessionToken(admin.username, 30 * 60 * 1000, "settings");
        const cookie = `${SETTINGS_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 60}`;
        return sendJson(
          res,
          200,
          { unlocked: true, admin: verified },
          { "Set-Cookie": cookie }
        );
      }

      if (method === "POST" && pathname === "/api/admin/settings-lock") {
        const cookie = `${SETTINGS_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
        return sendJson(res, 200, { unlocked: false }, { "Set-Cookie": cookie });
      }

      // Dashboard overview
      if (method === "GET" && pathname === "/api/admin/dashboard") {
        const adminInfo = DB.getAdminByUsername(admin.username);
        return sendJson(res, 200, {
          ...DB.getDashboardSummary(),
          admin: adminInfo,
          settingsUnlocked: isSettingsUnlocked(req, admin.username)
        });
      }

      // Image Upload (raw binary image body)
      if (method === "POST" && pathname === "/api/admin/upload") {
        const buf = await readBuffer(req, MAX_UPLOAD_BYTES);
        const ext = detectImageExtension(buf);
        if (!ext) {
          return sendJson(res, 400, {
            error: "يرجى رفع صورة صالحة بصيغة JPG أو PNG أو WebP (الحد الأقصى 8 ميغابايت)."
          });
        }
        const filename = `yiim-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);
        return sendJson(res, 201, { url: `/uploads/${filename}` });
      }

      // Products CRUD
      if (method === "POST" && pathname === "/api/admin/products") {
        const body = await readJsonBody(req);
        if (!body.name?.ar && !body.name?.fr) {
          return sendJson(res, 400, { error: "اسم المنتج مطلوب." });
        }
        const created = DB.createProduct(body);
        return sendJson(res, 201, { product: created });
      }

      const stockMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)\/stock$/);
      if (method === "PATCH" && stockMatch) {
        const body = await readJsonBody(req);
        const updated = DB.adjustProductStock(stockMatch[1], {
          stock: body.stock !== undefined ? Number(body.stock) : undefined,
          delta: body.delta !== undefined ? Number(body.delta) : undefined
        });
        if (!updated) return sendJson(res, 404, { error: "المنتج غير موجود." });
        return sendJson(res, 200, { product: updated });
      }

      const prodMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)$/);
      if (prodMatch) {
        const prodId = prodMatch[1];
        if (method === "PUT") {
          const body = await readJsonBody(req);
          const updated = DB.updateProduct(prodId, body);
          if (!updated) return sendJson(res, 404, { error: "المنتج غير موجود." });
          return sendJson(res, 200, { product: updated });
        }
        if (method === "DELETE") {
          const ok = DB.deleteProduct(prodId);
          if (!ok) return sendJson(res, 404, { error: "المنتج غير موجود." });
          return sendJson(res, 200, { ok: true });
        }
      }

      // Orders Management
      const orderMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)$/);
      if (orderMatch) {
        const orderId = Number(orderMatch[1]);
        if (method === "PATCH") {
          const body = await readJsonBody(req);
          const updated = DB.updateOrder(orderId, body);
          if (!updated) return sendJson(res, 404, { error: "الطلب غير موجود." });
          return sendJson(res, 200, { order: updated });
        }
        if (method === "DELETE") {
          const ok = DB.deleteOrder(orderId);
          if (!ok) return sendJson(res, 404, { error: "الطلب غير موجود." });
          return sendJson(res, 200, { ok: true });
        }
      }

      // Export SQLite state & publish directly to GitHub Pages
      if (method === "POST" && pathname === "/api/admin/publish-live") {
        const exported = DB.exportStaticProductsJs();
        const filesToSync = ["data/products.js", "data/storefront.json"];

        // Include any locally uploaded images referenced by active products or site settings
        const candidateUrls = [
          exported.settings?.hero_image,
          exported.settings?.bridal_image,
          exported.settings?.logo_image,
          ...(exported.products || []).map((p) => p.image)
        ];
        for (const u of candidateUrls) {
          if (typeof u === "string" && u.startsWith("uploads/")) {
            const fullImg = path.join(ROOT_DIR, u);
            if (fs.existsSync(fullImg) && !filesToSync.includes(u)) {
              filesToSync.push(u);
            }
          }
        }

        const runGh = (args) =>
          new Promise((resolve, reject) => {
            execFile(
              "cmd.exe",
              ["/c", GH_CLI_PATH, ...args],
              { windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
              (err, stdout, stderr) => {
                if (err) return reject(new Error((stderr || err.message || "").trim()));
                resolve(String(stdout || "").trim());
              }
            );
          });

        try {
          if (!fs.existsSync(GH_CLI_PATH)) {
            throw new Error("أداة النشر GitHub CLI غير متوفرة حالياً.");
          }
          const tmpJson = path.join(ROOT_DIR, "db", ".publish_payload.json");
          const ghApiPost = async (endpoint, obj, methodName = "POST") => {
            fs.writeFileSync(tmpJson, JSON.stringify(obj), "utf8");
            const out = await runGh([
              "api",
              "-X",
              methodName,
              endpoint,
              "--input",
              tmpJson
            ]);
            return JSON.parse(out);
          };

          // Atomic single commit via GitHub Git Data API (triggers only 1 GitHub Pages build!)
          const refInfo = JSON.parse(
            await runGh(["api", `repos/${GITHUB_REPO}/git/ref/heads/main`])
          );
          const headSha = refInfo.object.sha;
          const headCommit = JSON.parse(
            await runGh(["api", `repos/${GITHUB_REPO}/git/commits/${headSha}`])
          );
          const baseTreeSha = headCommit.tree.sha;

          const treeEntries = [];
          for (const relPath of filesToSync) {
            const absFile = path.join(ROOT_DIR, relPath);
            const b64 = fs.readFileSync(absFile).toString("base64");
            const blob = await ghApiPost(`repos/${GITHUB_REPO}/git/blobs`, {
              content: b64,
              encoding: "base64"
            });
            treeEntries.push({
              path: relPath,
              mode: "100644",
              type: "blob",
              sha: blob.sha
            });
          }

          const newTree = await ghApiPost(`repos/${GITHUB_REPO}/git/trees`, {
            base_tree: baseTreeSha,
            tree: treeEntries
          });
          const newCommit = await ghApiPost(`repos/${GITHUB_REPO}/git/commits`, {
            message: "Publish live YIIM Boutique storefront update",
            tree: newTree.sha,
            parents: [headSha]
          });
          await ghApiPost(
            `repos/${GITHUB_REPO}/git/refs/heads/main`,
            { sha: newCommit.sha },
            "PATCH"
          );

          try { fs.unlinkSync(tmpJson); } catch {}
          return sendJson(res, 200, {
            ok: true,
            published: true,
            commit: newCommit.sha,
            files: filesToSync,
            url: "https://youcef2002-5.github.io/yiim-boutique/"
          });
        } catch (pubErr) {
          return sendJson(res, 200, {
            ok: true,
            published: false,
            message:
              "تم تحديث الملفات المحلية (data/products.js و storefront.json)، لكن تعذر الرفع التلقائي إلى GitHub: " +
              (pubErr.message || "")
          });
        }
      }

      // Dynamic Categories & Sub-Categories CRUD
      if (method === "POST" && pathname === "/api/admin/categories") {
        const body = await readJsonBody(req);
        const categoriesTree = DB.createCategory({
          nameAr: body.nameAr,
          nameFr: body.nameFr,
          parentId: body.parentId || null
        });
        return sendJson(res, 201, {
          categoriesTree,
          categories: DB.listStorefrontCategories()
        });
      }

      const catMatch = pathname.match(/^\/api\/admin\/categories\/([^/]+)$/);
      if (method === "DELETE" && catMatch) {
        const categoriesTree = DB.deleteCategory(catMatch[1]);
        if (!categoriesTree) return sendJson(res, 404, { error: "الخانة غير موجودة." });
        return sendJson(res, 200, {
          categoriesTree,
          categories: DB.listStorefrontCategories()
        });
      }

      // Editable 69-Wilaya Shipping Rates (Home Delivery & Stop Desk)
      if (method === "PUT" && pathname === "/api/admin/shipping") {
        const body = await readJsonBody(req);
        const wilayas = DB.updateWilayaShipping(body.wilayas || body);
        return sendJson(res, 200, { wilayas });
      }

      // Site Settings (Hero, Bridal Banner, Logo, Low Stock Threshold) — Requires Settings Unlock
      if (method === "PUT" && pathname === "/api/admin/settings") {
        if (!isSettingsUnlocked(req, admin.username)) {
          return sendJson(res, 403, { error: "يرجى إدخال كلمة المرور لفتح قسم الإعدادات أولاً." });
        }
        const body = await readJsonBody(req);
        const settings = DB.updateSettings(body);
        return sendJson(res, 200, { settings });
      }

      // Change Admin Password & Phone — Requires Settings Unlock
      if (method === "POST" && pathname === "/api/admin/password") {
        if (!isSettingsUnlocked(req, admin.username)) {
          return sendJson(res, 403, { error: "يرجى إدخال كلمة المرور لفتح قسم الإعدادات أولاً." });
        }
        const body = await readJsonBody(req);
        const updated = DB.changeAdminPassword(
          admin.username,
          body.currentPassword,
          body.newPassword,
          body.phone
        );
        return sendJson(res, 200, { ok: true, admin: updated });
      }

      return sendJson(res, 404, { error: "Endpoint not found." });
    }

    // --- Static Routes ---
    if (pathname === "/" || pathname === "/index.html") {
      return serveStaticFile(res, path.join(ROOT_DIR, "index.html"));
    }
    if (pathname === "/admin" || pathname === "/admin/" || pathname === "/admin.html") {
      return serveStaticFile(res, path.join(ROOT_DIR, "admin.html"));
    }

    const safeRel = pathname.replace(/^\/+/, "");
    return serveStaticFile(res, path.join(ROOT_DIR, safeRel));
  } catch (err) {
    const code = err.statusCode || 500;
    return sendJson(res, code, { error: err.message || "حدث خطأ غير متوقع في الخادم." });
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res);
});

server.listen(PORT, HOST, () => {
  console.log(`YIIM Boutique full-stack server running:`);
  console.log(`  Storefront : http://localhost:${PORT}`);
  console.log(`  Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`  SQLite DB  : ${DB.DB_PATH}`);
});
