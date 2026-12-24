import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import ThemeToggle from "./Theme";
import Loader from "./components/Loader";
import { call, img } from "./lib/api";
import { fileToDataUrl, compressImage } from "./lib/image";
import { DEFAULTS } from "./Arena";
import { SCHEMA } from "./schema";

const BASE = "/system-3212/admin-panel";
const session = () => JSON.parse(sessionStorage.getItem("agrodut_admin") || "null");
const btn = "rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-bold text-white disabled:opacity-50";
const STATUS = ["New", "Under Review", "Contacted", "Accepted", "Rejected", "Read", "Replied", "Archived"];

export function Login() {
  const nav = useNavigate();
  const [f, setF] = useState({}), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function go(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { sessionStorage.setItem("agrodut_admin", JSON.stringify(await call({ action: "login", ...f }))); nav(BASE); }
    catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <form onSubmit={go} className="mx-auto mt-24 max-w-sm space-y-3 p-4">
      <h1 className="font-display text-2xl font-bold">অগ্রদূত অ্যাডমিন</h1>
      <img src="/images/logo.png" alt="" className="h-20 w-20 rounded-full" />
      <ThemeToggle />
      <input className="input" placeholder="ইউজারনেম" required onChange={(e) => setF({ ...f, username: e.target.value })} />
      <input className="input" type="password" placeholder="পাসওয়ার্ড" required onChange={(e) => setF({ ...f, password: e.target.value })} />
      {err && <p className="text-[var(--color-redpen)]">{err}</p>}
      <button className={btn} disabled={busy}>{busy ? "যাচাই হচ্ছে…" : "লগইন"}</button>
    </form>
  );
}

function PasswordForm({ run, busy }) {
  const [f, setF] = useState({}), [msg, setMsg] = useState("");
  async function save(e) {
    e.preventDefault(); setMsg("");
    if (f.newPassword !== f.again) return setMsg("নতুন পাসওয়ার্ড দুটো মেলেনি");
    if (await run({ action: "changePassword", oldPassword: f.oldPassword, newPassword: f.newPassword })) { e.target.reset(); setF({}); setMsg("✓ পাসওয়ার্ড বদলানো হয়েছে"); }
  }
  return <form onSubmit={save} className="max-w-sm space-y-3 rounded-2xl bg-white p-4">
    {[["oldPassword", "বর্তমান পাসওয়ার্ড"], ["newPassword", "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"], ["again", "নতুন পাসওয়ার্ড আবার"]].map(([k, l]) => <label key={k} className="block text-sm font-bold">{l}<input className="input" type="password" required minLength={k === "oldPassword" ? undefined : 8} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
    <button className={btn} disabled={busy}>পাসওয়ার্ড বদলান</button>{msg && <p role="status">{msg}</p>}
  </form>;
}

function Attachment({ run, id, label }) {
  const [f, setF] = useState(null), [busy, setBusy] = useState(false);
  if (!f) return <button type="button" disabled={busy} className={btn} onClick={async () => { setBusy(true); setF(await run({ action: "file", id, label })); setBusy(false); }}>{busy ? "আনা হচ্ছে…" : "ফাইল দেখুন"}</button>;
  const src = `data:${f.type};base64,${f.data}`;
  return <span className="block">{f.type.startsWith("image/") && <img src={src} alt={label} className="my-2 max-h-72 rounded-xl" />}<a href={src} download={f.name} className="underline">ডাউনলোড</a></span>;
}

export default function Admin() {
  const s = session(), nav = useNavigate();
  const [tab, setTab] = useState(() => window.location.hash.slice(1) || "dash"), [rows, setRows] = useState(null), [edit, setEdit] = useState(null), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [counts, setCounts] = useState({});
  const out = () => { call({ action: "logout", token: s.token }).catch(() => {}); sessionStorage.removeItem("agrodut_admin"); nav(BASE + "/login"); };
  const run = async (body) => {
    setBusy(true);
    try { return await call({ token: s.token, ...body }); }
    catch (x) { if (x.message === "SESSION") out(); else alert(x.message); }
    finally { setBusy(false); }
  };
  const isSub = ["join", "contact"].includes(tab);
  const collection = isSub ? "submissions" : tab;
  const seq = useRef(0);
  const load = async () => {
    const id = ++seq.current;
    setRows(null);
    if (tab === "password") return setRows([]);
    if (tab === "dash") {
      const d = await call().catch(() => ({}));
      const subs = s.role === "editor" ? [] : (await run({ action: "list", collection: "submissions" })) || [];
      const of = (f) => subs.filter((x) => x.form === f);
      setCounts({ সদস্য: d.members?.length, কোর্স: d.courses?.length, প্রতিযোগিতা: d.competitions?.length, ইভেন্ট: d.events?.length, আবেদন: of("join").length, "নতুন আবেদন": of("join").filter((x) => x.status === "New").length, বার্তা: of("contact").length, "অপঠিত বার্তা": of("contact").filter((x) => x.status === "New").length });
      return id === seq.current && setRows(subs.slice(-5).reverse());
    }
    const list = (await run({ action: "list", collection })) || [];
    if (id === seq.current) setRows(isSub ? list.filter((x) => x.form === tab).reverse() : list.sort((a, b) => (a.order || 0) - (b.order || 0)));
  };
  useEffect(() => { const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); return () => m.remove(); }, []);
  useEffect(() => { if (s) { setEdit(null); setQ(""); load(); } }, [tab]);
  useEffect(() => { window.history.replaceState(window.history.state, "", "#" + tab); }, [tab]);
  if (!s) return <Navigate to={BASE + "/login"} replace />;

  const fields = SCHEMA[tab]?.[1];
  const set = (k, v) => setEdit((e) => ({ ...e, [k]: v }));
  const save = async (item) => { if (await run({ action: "save", collection, item })) { setEdit(null); load(); } };
  const remove = async (id) => { if (confirm("নিশ্চিত মুছবেন?") && (await run({ action: "delete", collection, id }))) load(); };
  async function upload(k, file) {
    if (!file) return;
    const data = await compressImage(await fileToDataUrl(file));
    const url = await run({ action: "upload", mimeType: data.slice(5, data.indexOf(";")), base64: data.split(",")[1] });
    if (url) set(k, url);
  }
  async function uploadMany(k, files) {
    for (const file of files) {
      const data = await compressImage(await fileToDataUrl(file));
      const url = await run({ action: "upload", mimeType: data.slice(5, data.indexOf(";")), base64: data.split(",")[1] });
      if (url) setEdit((e) => ({ ...e, [k]: [e[k], url].filter(Boolean).join("\n") }));
    }
  }
  async function move(i, d) {
    const ids = rows.map((r) => r.id);
    [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    if (await run({ action: "reorder", collection, ids })) load();
  }
  function preview() {
    localStorage.setItem("agrodut_preview", JSON.stringify({ collection, item: { ...edit, id: edit.id || "preview", active: true } }));
    const path = ["courses", "competitions", "members", "events", "notices", "gallery", "resources", "works"].includes(tab) ? tab : tab === "pages" ? edit.slug || "about" : tab === "quizzes" ? "arena" : "";
    window.open(`/${path}?preview`, "_blank");
  }
  async function importDefaults() {
    const have = new Set(rows.map((r) => r.title));
    for (const [i, q] of DEFAULTS.filter((q) => !have.has(q.title)).entries())
      if (!(await run({ action: "save", collection: "quizzes", item: { ...q, options: q.options.join("\n"), order: rows.length + i + 1, active: true } }))) break;
    load();
  }
  function exportCsv() {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const keys = [...new Set(rows.flatMap((r) => Object.keys(r.values)))];
    const csv = [["তারিখ", "অবস্থা", ...keys], ...rows.map((r) => [r.createdAt, r.status, ...keys.map((k) => r.values[k])])].map((r) => r.map(cell).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = tab + ".csv"; a.click();
  }
  const menu = [["dash", "ড্যাশবোর্ড"], ...(s.role !== "editor" ? [["join", "Join আবেদন"], ["contact", "যোগাযোগ বার্তা"]] : []), ["password", "আমার পাসওয়ার্ড"], ...Object.entries(SCHEMA).filter(([k]) => k !== "admins" || s.role === "super").map(([k, v]) => [k, v[0]]), ...(s.role === "super" ? [["logs", "অ্যাক্টিভিটি লগ"]] : [])];
  const shown = (rows || []).filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen md:flex font-body">
      <aside className="flex gap-1 overflow-x-auto bg-[var(--color-ink)] p-3 text-white md:w-60 md:shrink-0 md:flex-col">
        <ThemeToggle />
        {menu.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm ${tab === k ? "bg-[var(--color-marigold)] text-[var(--color-ink-dark)] font-bold" : ""}`}>{l}</button>)}
        <a href="/" target="_blank" className="px-3 py-2 text-sm">সাইট দেখুন ↗</a>
        <button onClick={out} className="px-3 py-2 text-left text-sm">লগআউট</button>
      </aside>
      <main className="flex-1 space-y-4 p-4">
        {busy && <p className="text-sm font-bold text-[var(--color-marigold-dark)]">অপেক্ষা করুন…</p>}
        {tab === "dash" && <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Object.entries(counts).map(([k, v]) => <div key={k} className="rounded-2xl bg-white p-4"><b className="text-2xl">{v ?? 0}</b><p>{k}</p></div>)}</div>}
        {tab === "password" && <PasswordForm run={run} busy={busy} />}
        {tab !== "dash" && tab !== "password" && !edit && <div className="flex gap-2"><input className="input" placeholder="খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />{fields && !(tab === "settings" && (rows === null || rows.length)) && <button className={btn} onClick={() => setEdit({ active: true })}>+ নতুন</button>}{isSub && rows?.length > 0 && <button className={btn} onClick={exportCsv}>CSV</button>}</div>}
        {tab === "quizzes" && !edit && rows && <button className={btn} disabled={busy} onClick={importDefaults}>ডিফল্ট প্রশ্নগুলো আনুন (এডিট করার জন্য)</button>}
        {edit ? (
          <form onSubmit={(e) => { e.preventDefault(); save(edit); }} className="max-w-2xl space-y-3 rounded-2xl bg-white p-4">
            {fields.map(({ k, l, t, o }) => <label key={k} className="block text-sm font-bold">{l}
              {t === "textarea" ? <textarea className="input" rows="4" value={edit[k] || ""} onChange={(e) => set(k, e.target.value)} />
              : t === "images" ? <><textarea className="input" rows="3" placeholder="প্রতি লাইনে একটি Drive লিংক" value={edit[k] || ""} onChange={(e) => set(k, e.target.value)} /><input type="file" accept="image/*" multiple onChange={(e) => uploadMany(k, [...e.target.files])} /></>
              : k === "answer" ? <select className="input" required value={edit[k] || ""} onChange={(e) => set(k, e.target.value)}><option value="">অপশন থেকে বাছুন</option>{(edit.options || "").split("\n").map((x) => x.trim()).filter(Boolean).map((x, i) => <option key={i}>{x}</option>)}</select>
              : t === "check" ? <input type="checkbox" className="ml-2" checked={!!edit[k]} onChange={(e) => set(k, e.target.checked)} />
              : t === "select" ? <select className="input" required={!["season", "intensity"].includes(k)} value={edit[k] || ""} onChange={(e) => set(k, e.target.value)}><option value="">বাছুন</option>{o.map((x) => <option key={x}>{x}</option>)}</select>
              : t === "image" ? <><input className="input" placeholder="Drive লিংক" value={edit[k] || ""} onChange={(e) => set(k, e.target.value)} /><input type="file" accept="image/*" onChange={(e) => upload(k, e.target.files[0])} />{edit[k] && <img src={img(edit[k])} alt="প্রিভিউ" className="mt-2 h-32 rounded-lg object-contain" />}</>
              : <input className="input" type={t} value={edit[k] || ""} onChange={(e) => set(k, e.target.value)} />}
            </label>)}
            <button className={btn} disabled={busy}>সেভ</button> {!["fields", "admins", "sections"].includes(tab) && <button type="button" onClick={preview} className="px-3 font-bold">প্রিভিউ</button>} <button type="button" onClick={() => setEdit(null)} className="px-3">বাতিল</button>
          </form>
        ) : tab === "password" ? null : rows === null ? <Loader /> : shown.length === 0 ? <p>কোনো তথ্য নেই।</p> : shown.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
            {r.values ? <>
              <details className="flex-1"><summary>{Object.values(r.values)[0]} · {new Date(r.createdAt).toLocaleString("bn-BD")}</summary>{Object.entries(r.values).map(([k, v]) => <div key={k} className="whitespace-pre-wrap"><b>{k}:</b> {String(v).startsWith("https://drive.google.com/") ? <Attachment run={run} id={r.id} label={k} /> : v}</div>)}</details>
              {tab !== "dash" && <><select value={r.status} onChange={(e) => save({ ...r, status: e.target.value })}>{STATUS.map((x) => <option key={x}>{x}</option>)}</select><button onClick={() => remove(r.id)} className="text-[var(--color-redpen)]">মুছুন</button></>}
            </> : <>
              <span className="flex-1">{r.title || r.label || r.username || r.heroTitle || r.text || r.slug}{r.active === false && " (লুকানো)"}</span>
              {tab === "logs" ? null : <>{!q && !["admins", "settings"].includes(tab) && [-1, 1].map((d) => { const i = rows.indexOf(r); return <button key={d} aria-label={d < 0 ? "উপরে" : "নিচে"} disabled={busy || !rows[i + d]} onClick={() => move(i, d)} className="px-2 disabled:opacity-30">{d < 0 ? "↑" : "↓"}</button>; })}<button onClick={() => setEdit(r)}>এডিট</button><button onClick={() => remove(r.id)} className="text-[var(--color-redpen)]">মুছুন</button></>}
            </>}
          </div>
        ))}
      </main>
    </div>
  );
}
