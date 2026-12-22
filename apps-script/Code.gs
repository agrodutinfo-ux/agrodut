// অগ্রদূত API — Google Sheet-এর Apps Script। প্রথমে একবার setup() চালান।
const COLS = ["settings","sections","posters","courses","competitions","members","events","notices","gallery","hall","stats","challenges","facts","topics","faq","partners","pages","fields","quizzes","resources"];
const PRIVATE = ["submissions","admins","logs"];
const SEC = [["posters","পোস্টার"],["featured","বিশেষ প্রোগ্রাম"],["stats","এক নজরে অগ্রদূত"],["team","আমাদের টিম"],["events","আসন্ন ইভেন্ট"],["notices","সর্বশেষ নোটিশ"],["corner","ইন্টার‌্যাক্টিভ কর্নার"],["hall","হল অফ ফেম"],["partners","সহযোগী"],["faq","সাধারণ জিজ্ঞাসা"]];

function sheet_(n) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); s.getRange("A:B").setNumberFormat("@"); s.appendRow(["id","data"]); }
  return s;
}
// প্রতি সারি: id | JSON — নতুন ফিল্ড যোগ করলে শীট বদলাতে হয় না
function list_(n) { return sheet_(n).getDataRange().getValues().slice(1).map(r => Object.assign(JSON.parse(r[1]), { id: String(r[0]) })); }
function put_(n, item) {
  const s = sheet_(n), id = item.id || Utilities.getUuid();
  const data = JSON.stringify(Object.assign({}, item, { id }));
  const i = s.getDataRange().getValues().findIndex(r => String(r[0]) === id);
  if (i > 0) s.getRange(i + 1, 2).setValue(data); else s.appendRow([id, data]);
  return id;
}
function del_(n, id) { const s = sheet_(n); const i = s.getDataRange().getValues().findIndex(r => String(r[0]) === id); if (i > 0) s.deleteRow(i + 1); }
function hash_(p, salt) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + p)); }
function makeAdmin_(a, password) { a.salt = Utilities.getUuid(); a.hash = hash_(password, a.salt); return a; }

function setup() {
  COLS.concat(PRIVATE).forEach(sheet_);
  if (!list_("admins").length) {
    const pw = Utilities.getUuid().slice(0, 10);
    put_("admins", makeAdmin_({ username: "superadmin", role: "super" }, pw));
    Logger.log("username: superadmin | password: " + pw);
  }
  if (!list_("sections").length) SEC.forEach((s, i) => put_("sections", { key: s[0], title: s[1], order: i + 1, active: true }));
  if (!list_("settings").length) put_("settings", { heroTitle: "তোমার শিখনে সর্বক্ষণ", heroText: "কোর্স, প্রতিযোগিতা ও শিক্ষামূলক কার্যক্রম — সব এক জায়গায়।", active: true });
  if (!list_("fields").length) [["join","পূর্ণ নাম","text"],["join","মোবাইল নম্বর","tel"],["join","ইমেইল","email"],["join","কেন যোগ দিতে চাও?","textarea"],["contact","পূর্ণ নাম","text"],["contact","মোবাইল নম্বর","tel"],["contact","ইমেইল","email"],["contact","বার্তা","textarea"]]
    .forEach((f, i) => put_("fields", { form: f[0], label: f[1], type: f[2], required: true, order: i + 1, active: true }));
}

// পাসওয়ার্ড ভুলে গেলে এডিটর থেকে এটা Run করুন, তারপর Execution log দেখুন
function resetPassword() {
  const a = list_("admins").find(x => x.username === "superadmin") || { username: "superadmin" };
  const pw = Utilities.getUuid().slice(0, 10);
  a.role = "super";
  put_("admins", makeAdmin_(a, pw));
  CacheService.getScriptCache().remove("try_superadmin");
  Logger.log("username: superadmin | password: " + pw);
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() {
  const cache = CacheService.getScriptCache(), hit = cache.get("public");
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const data = {};
  COLS.forEach(c => data[c] = list_(c).filter(x => x.active !== false));
  try { cache.put("public", JSON.stringify({ ok: true, data }), 300); } catch (e) { /* ১০০ KB-এর বেশি হলে ক্যাশ হবে না */ }
  return out_({ ok: true, data });
}
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.action === "login") return out_({ ok: true, data: login_(b) });
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (b.action === "submit") return out_({ ok: true, data: submit_(b) });
      return out_({ ok: true, data: admin_(b) });
    } finally { lock.releaseLock(); }
  } catch (err) { return out_({ ok: false, error: String(err.message || err) }); }
}

function login_(b) {
  const cache = CacheService.getScriptCache(), k = "try_" + b.username, n = Number(cache.get(k) || 0);
  if (n >= 5) throw new Error("অনেকবার ভুল হয়েছে, ১৫ মিনিট পরে চেষ্টা করুন");
  const a = list_("admins").find(x => x.username === b.username);
  if (!a || a.hash !== hash_(b.password, a.salt)) { cache.put(k, String(n + 1), 900); throw new Error("ভুল ইউজারনেম বা পাসওয়ার্ড"); }
  const token = Utilities.getUuid();
  cache.put("s_" + token, a.id, 21600); // ৬ ঘণ্টার সেশন
  return { token, role: a.role };
}

function folder_(n) { const it = DriveApp.getFoldersByName(n); return it.hasNext() ? it.next() : DriveApp.createFolder(n); }
function log_(me, text) { sheet_("logs").appendRow([Utilities.getUuid(), JSON.stringify({ title: me.username + " — " + text, createdAt: new Date().toISOString() })]); }

function submit_(b) {
  if (["join","contact","newsletter"].indexOf(b.form) < 0) throw new Error("ভুল ফর্ম");
  const values = {}, files = [];
  const fields = b.form === "newsletter" ? [{ label: "ইমেইল", type: "email", required: true }] : list_("fields").filter(f => f.form === b.form && f.active !== false);
  fields.forEach(f => {
    if (f.type === "file") {
      const x = (b.values || {})[f.label];
      if (!x) { if (f.required) throw new Error(f.label + " আবশ্যক"); return; }
      if (!/^(image\/(jpeg|png)|application\/pdf)$/.test(x.type) || x.data.length > 2.8e6 || files.length >= 3) throw new Error("JPG, PNG বা PDF, সর্বোচ্চ ২ MB");
      files.push({ label: f.label, x }); values[f.label] = hash_(x.data, ""); return;
    }
    const v = String((b.values || {})[f.label] || "").trim().slice(0, 3000);
    if (f.required && !v) throw new Error(f.label + " আবশ্যক");
    if (v && f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)) throw new Error("সঠিক ইমেইল দিন");
    if (v && f.type === "tel" && !/^\+?[0-9 -]{10,15}$/.test(v)) throw new Error("সঠিক মোবাইল নম্বর দিন");
    values[f.label] = v;
  });
  const cache = CacheService.getScriptCache(), k = "d_" + hash_(b.form + JSON.stringify(values), "");
  if (cache.get(k)) throw new Error("এটি আগেই জমা হয়েছে");
  if (files.length) {
    const n = Number(cache.get("uploads") || 0);
    if (n + files.length > 60) throw new Error("এই মুহূর্তে ফাইল নেওয়া যাচ্ছে না, পরে চেষ্টা করুন");
    cache.put("uploads", String(n + files.length), 3600);
    // আবেদনকারীর ফাইল প্রাইভেট থাকে — শুধু Drive-এর মালিক/শেয়ার করা অ্যাডমিন দেখবেন
    files.forEach(f => values[f.label] = folder_("Agrodut Applications").createFile(Utilities.newBlob(Utilities.base64Decode(f.x.data), f.x.type, Date.now() + "_" + String(f.x.name).slice(-60))).getUrl());
  }
  put_("submissions", { form: b.form, values, status: "New", createdAt: new Date().toISOString() });
  cache.put(k, "1", 600);
  return true;
}

function admin_(b) {
  const me = list_("admins").find(a => a.id === CacheService.getScriptCache().get("s_" + b.token));
  if (!me) throw new Error("SESSION");
  const c = b.collection, isSuper = me.role === "super";
  if (b.action === "logout") { CacheService.getScriptCache().remove("s_" + b.token); return true; }
  if (["save", "delete", "reorder"].indexOf(b.action) >= 0) CacheService.getScriptCache().remove("public");
  if (b.action === "changePassword") {
    const cache = CacheService.getScriptCache(), k = "pw_" + me.id, n = Number(cache.get(k) || 0);
    if (n >= 5) throw new Error("অনেকবার ভুল হয়েছে, ১৫ মিনিট পরে চেষ্টা করুন");
    if (me.hash !== hash_(b.oldPassword, me.salt)) { cache.put(k, String(n + 1), 900); throw new Error("বর্তমান পাসওয়ার্ড ভুল"); }
    if (String(b.newPassword || "").length < 8) throw new Error("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর");
    put_("admins", makeAdmin_(me, b.newPassword)); log_(me, "নিজের পাসওয়ার্ড বদলেছেন");
    return true;
  }
  if (b.action === "file") {
    if (!isSuper && me.role !== "admin") throw new Error("অনুমতি নেই");
    const sub = list_("submissions").find(x => x.id === b.id);
    const m = sub && String(sub.values[b.label]).match(/\/d\/([\w-]+)/);
    if (!m) throw new Error("ফাইল পাওয়া যায়নি");
    const file = DriveApp.getFileById(m[1]), folder = folder_("Agrodut Applications").getId(), parents = file.getParents();
    if (!parents.hasNext() || parents.next().getId() !== folder) throw new Error("অনুমতি নেই");
    const blob = file.getBlob();
    return { type: blob.getContentType(), name: file.getName(), data: Utilities.base64Encode(blob.getBytes()) };
  }
  if (b.action === "upload") {
    if (!/^image\/(jpeg|png|webp)$/.test(b.mimeType) || b.base64.length > 4e6) throw new Error("শুধু ছবি, সর্বোচ্চ ৩ MB");
    const folder = folder_("Agrodut Website Images");
    const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b.base64), b.mimeType, "img_" + Date.now()));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return "https://lh3.googleusercontent.com/d/" + file.getId();
  }
  if (COLS.indexOf(c) < 0 && PRIVATE.indexOf(c) < 0) throw new Error("ভুল সংগ্রহ");
  if (PRIVATE.indexOf(c) >= 0 && !isSuper && !(c === "submissions" && me.role === "admin")) throw new Error("অনুমতি নেই");
  if (c === "logs" && (b.action !== "list" || !isSuper)) throw new Error("অনুমতি নেই");
  if (b.action === "reorder") { const all = list_(c); b.ids.forEach((id, i) => { const x = all.find(y => y.id === id); if (x) put_(c, Object.assign(x, { order: i + 1 })); }); log_(me, "ক্রম বদল: " + c); return true; }
  if (b.action === "list") return (c === "logs" ? list_(c).slice(-100).reverse() : list_(c)).map(x => { delete x.hash; delete x.salt; return x; });
  if (b.action === "delete") { if (c === "admins" && b.id === me.id) throw new Error("নিজেকে মুছতে পারবেন না"); del_(c, b.id); log_(me, "মুছেছেন: " + c); return true; }
  if (b.action === "save") {
    const item = b.item;
    if (c === "admins") {
      const old = list_("admins").find(a => a.id === item.id);
      if (list_("admins").some(a => a.username === item.username && a.id !== item.id)) throw new Error("ইউজারনেম আছে");
      if (item.id === me.id && item.role !== "super") throw new Error("নিজের রোল কমানো যাবে না");
      if (item.password) { if (item.password.length < 8) throw new Error("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর"); makeAdmin_(item, item.password); }
      else if (old) { item.hash = old.hash; item.salt = old.salt; }
      else throw new Error("পাসওয়ার্ড দিন");
      delete item.password;
    }
    log_(me, "সেভ: " + c); return put_(c, item);
  }
  throw new Error("অজানা অনুরোধ");
}
