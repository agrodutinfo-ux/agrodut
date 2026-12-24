import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Celebrate, Progress, Reveal, Count, Marquee, Pillars, Journey, Cta } from "./Fx";
import Arena from "./Arena";
import ThemeToggle from "./Theme";
import { Phone, Facebook, Youtube, Link as LinkIcon, BookOpen, Trophy, Handshake, Microscope, Megaphone, Camera, Orbit, Mail, Rocket, Lock, ScrollText, Gamepad2, Satellite, Ruler, Laptop, Globe, Menu, ArrowUp, X } from "lucide-react";
import { createPortal } from "react-dom";
import { Particles, Scene, modeFor } from "./Season";
import Loader from "./components/Loader";
import { Install } from "./App_Extras";
import { call, img, safeLink, sorted } from "./lib/api";
import { fileToDataUrl } from "./lib/image";

const EMPTY = Object.fromEntries("settings sections posters courses competitions members events notices gallery hall stats challenges facts topics faq partners pages fields quizzes resources works".split(" ").map((k) => [k, []]));
const NAV = [["/", "Home"], ["/competitions", "Competitions"], ["/courses", "Courses"], ["/resources", "Academic Help"], ["/arena", "Arena"], ["/works", "Our Works"], ["/members", "Members"], ["/events", "Events"], ["/notices", "Notices"], ["/gallery", "Gallery"], ["/about", "About Us"], ["/contact", "Contact"]];
let TEXT = {};
const t = (x) => TEXT[x] || x;
const btn = "inline-block rounded-full bg-[var(--color-marigold)] px-5 py-2 font-display font-bold text-[var(--color-ink-dark)] transition hover:brightness-110 disabled:opacity-50";
const Pic = ({ src, alt, className }) => src ? <img src={img(src)} alt={alt || ""} loading="lazy" className={className} onError={(e) => (e.target.style.visibility = "hidden")} /> : null;
const Ext = ({ href, children, className }) => safeLink(href) ? <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a> : <div className={className}>{children}</div>;
const Grid = ({ children }) => <div className="flex flex-wrap justify-center gap-6">{[children].flat().filter(Boolean).map((c, i) => <Reveal key={c.key || i} delay={(i % 3) * 100} className="[&>*]:h-full w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">{c}</Reveal>)}</div>;
const ICONS = { works: Trophy, arena: Gamepad2, resources: BookOpen, courses: BookOpen, competitions: Trophy, members: Handshake, events: Microscope, notices: Megaphone, gallery: Camera, about: Orbit, contact: Mail, join: Rocket, privacy: Lock, terms: ScrollText };
const Empty = () => <div className="py-14 text-center"><Satellite size={56} className="mx-auto text-[var(--color-marigold)]" /><p className="mt-3 font-display text-xl font-bold">{t("নতুন কিছু আসছে, সাথেই থাকো!")}</p></div>;

function Photos({ list, className }) {
  const [at, setAt] = useState(null), n = list.length;
  useEffect(() => {
    if (at === null) return;
    const key = (e) => e.key === "Escape" ? setAt(null) : e.key === "ArrowRight" ? setAt((at + 1) % n) : e.key === "ArrowLeft" && setAt((at + n - 1) % n);
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [at, n]);
  return <>
    <div className={className}>{list.map((p, i) => <button key={i} onClick={() => setAt(i)}><Pic src={p.src} alt={p.title} className="aspect-square w-full rounded-xl object-cover" /></button>)}</div>
    {at !== null && list[at] && createPortal(<div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-black/90 p-4 text-white">
      <Pic src={list[at].src} alt={list[at].title} className="max-h-[75vh] max-w-full object-contain" /><p>{list[at].title}</p>
      <div className="flex gap-8 text-3xl"><button aria-label="আগের" onClick={() => setAt((at + n - 1) % n)}>‹</button><button aria-label="বন্ধ" onClick={() => setAt(null)}><X /></button><button aria-label="পরের" onClick={() => setAt((at + 1) % n)}>›</button></div>
    </div>, document.body)}
  </>;
}

function Games() {
  const make = () => { const a = 1 + Math.floor(Math.random() * 9), d = 2 + Math.floor(Math.random() * 8), k = Math.floor(Math.random() * 3);
    const seq = [0, 1, 2, 3, 4].map((i) => k === 0 ? a + d * i : k === 1 ? a * 2 ** i : (a + i) ** 2);
    return { q: "পরের সংখ্যা কত? " + seq.slice(0, 4).join(", "), a: String(seq[4]) }; };
  const word = () => { const w = ["SCIENCE", "PLANET", "ENERGY", "ROBOT", "OXYGEN", "NUMBER", "GALAXY"][Math.floor(Math.random() * 7)];
    let m = w; while (m === w) m = [...w].sort(() => Math.random() - 0.5).join("");
    return { q: "অক্ষর সাজিয়ে শব্দ বানাও: " + m, a: w }; };
  const [g, setG] = useState(make), [v, setV] = useState(""), [msg, setMsg] = useState("");
  const next = (f) => { setG(f()); setV(""); setMsg(""); };
  return <div className="space-y-2 rounded-3xl bg-white p-6 text-center shadow-lg"><b>{t("ব্রেইন গেম")}</b><p>{g.q}</p>
    <form onSubmit={(e) => { e.preventDefault(); setMsg(v.trim().toUpperCase() === g.a ? "✓ সঠিক!" : "আবার চেষ্টা করো"); }}><input className="input" value={v} onChange={(e) => setV(e.target.value)} aria-label="উত্তর" /><button className={btn + " mt-2"}>যাচাই</button></form>
    <p>{msg}</p>{msg.startsWith("✓") && <Celebrate key={g.q} />}<div className="flex justify-center gap-4 text-sm underline"><button onClick={() => next(make)}>প্যাটার্ন</button><button onClick={() => next(word)}>শব্দ ধাঁধা</button><button onClick={() => setMsg("উত্তর: " + g.a)}>উত্তর দেখো</button></div></div>;
}

const daysLeft = (d) => Math.round((new Date(d) - new Date(new Date().toLocaleDateString("en-CA"))) / 864e5);

function Socials({ s, big }) {
  const list = [[Mail, "ইমেইল", s.email && "mailto:" + s.email, s.email], [Phone, "মোবাইল", s.phone && "tel:" + s.phone, s.phone], [Facebook, "Facebook", s.facebook], [Youtube, "YouTube", s.youtube], [LinkIcon, "অন্যান্য", s.otherSocial]].filter((x) => safeLink(x[2]));
  return <div className={`flex flex-wrap justify-center ${big ? "gap-4" : "gap-2"}`}>{list.map(([I, name, href, text]) => big
    ? <a key={name} href={href} target="_blank" rel="noreferrer" className="flex w-40 flex-col items-center gap-2 rounded-2xl bg-white p-5 shadow-lg transition hover:-translate-y-2"><I size={32} className="text-[var(--color-marigold)]" /><b>{name}</b>{text && <span className="break-all text-xs">{text}</span>}</a>
    : <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="grid h-8 w-8 place-items-center rounded-full bg-white/10 transition hover:bg-[var(--color-marigold)]"><I size={15} /></a>)}</div>;
}

function Card({ x, label }) {
  const [more, setMore] = useState(false);
  const meta = [x.designation, x.category, x.status, x.registration, x.date, x.year, x.location].filter(Boolean).join(" · ");
  const long = x.details || (x.photos || "").split("\n").filter(Boolean).length > 4 || (x.text || "").length > 90 || meta.length > 60 || (x.title || "").length > 45;
  const link = safeLink(x.url) && <Ext href={x.url} className={btn}>{t(label || "দেখুন")}</Ext>;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--color-paper-line)] bg-white text-center shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      {x.image ? <Pic src={x.image} alt={x.title} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] w-full place-items-center bg-[var(--color-ink)]"><Orbit size={56} className="text-[var(--color-marigold)]" /></div>}
      <div className="flex flex-1 flex-col items-center gap-2 p-5">
        <p className="line-clamp-1 text-xs font-bold text-[var(--color-marigold-dark)]">{meta}</p>
        <h3 className="line-clamp-2 min-h-[3.5rem] font-display text-xl font-bold">{x.title}</h3>
        <p className="line-clamp-3 min-h-[3.75rem] text-sm leading-5">{x.text}</p>
        {x.deadline && <p className="text-sm">{t("শেষ তারিখ")}: {x.deadline}{daysLeft(x.deadline) >= 0 && <b className="ml-2">{daysLeft(x.deadline) ? daysLeft(x.deadline).toLocaleString("bn-BD") + " দিন বাকি" : "আজই শেষ দিন"}</b>}</p>}
        {x.photos && <Photos className="grid w-full grid-cols-4 gap-2" list={x.photos.split("\n").filter(Boolean).slice(0, 4).map((src) => ({ src, title: x.title }))} />}
        <div className="mt-auto flex flex-wrap justify-center gap-2 pt-2">{long && <button className="rounded-full border-2 border-[var(--color-marigold)] px-4 py-2 text-sm font-bold" onClick={() => setMore(true)}>{t("আরও দেখুন")}</button>}{link}</div>
      </div>
      {more && createPortal(<div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setMore(false)}>
        <div className="max-h-[85vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl bg-[var(--color-paper)] p-6 text-center" onClick={(e) => e.stopPropagation()}>
          <Pic src={x.image} alt={x.title} className="mx-auto max-h-64 rounded-2xl object-contain" />
          <h3 className="font-display text-2xl font-bold">{x.title}</h3><p className="text-sm font-bold">{meta}</p>
          <p className="whitespace-pre-wrap break-words">{x.text}</p><p className="whitespace-pre-wrap break-words">{x.details}</p>
          {x.photos && <Photos className="grid grid-cols-3 gap-2" list={x.photos.split("\n").filter(Boolean).map((src) => ({ src, title: x.title }))} />}
          <button className={btn} onClick={() => setMore(false)}>{t("বন্ধ করুন")}</button>
        </div>
      </div>, document.body)}
    </article>
  );
}

function Carousel({ items }) {
  const [i, setI] = useState(0), [pause, setPause] = useState(false), x0 = useRef(0);
  const n = items.length, at = i % n, move = (d) => setI((at + d + n) % n);
  useEffect(() => {
    if (pause || n < 2) return;
    const t = setTimeout(() => move(1), (Number(items[at].duration) || 4) * 1000);
    return () => clearTimeout(t);
  }, [at, pause, n]);
  return (
    <div className="mx-auto max-w-sm" onPointerEnter={(e) => e.pointerType === "mouse" && setPause(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setPause(false)}
      onTouchStart={(e) => { setPause(true); x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 40) move(d < 0 ? 1 : -1); setPause(false); }}>
      <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-white/10 shadow-2xl">
        <div className="flex h-full transition-transform duration-700" style={{ transform: `translateX(-${at * 100}%)` }}>
          {items.map((p) => <Ext key={p.id} href={p.url} className="h-full w-full shrink-0"><Pic src={p.image} alt={p.title} className="h-full w-full object-contain" /></Ext>)}
        </div>
      </div>
      <p className="mt-3 text-center font-display font-bold">{items[at].title}</p>
      <p className="text-center text-sm opacity-80">{items[at].text}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        <button onClick={() => move(-1)} aria-label="আগের" className="px-3 text-2xl">‹</button>
        {items.map((p, j) => <button key={p.id} aria-label={"পোস্টার " + (j + 1)} onClick={() => setI(j)} className={`h-2 rounded-full transition-all ${j === at ? "w-6 bg-[var(--color-marigold)]" : "w-2 bg-current opacity-40"}`} />)}
        <button onClick={() => move(1)} aria-label="পরের" className="px-3 text-2xl">›</button>
      </div>
    </div>
  );
}

function Corner({ d }) {
  const today = new Date().toLocaleDateString("en-CA");
  const latest = (a) => [...a].filter((x) => !x.date || x.date <= today).sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
  const c = latest(d.challenges), f = latest(d.facts);
  const [pick, setPick] = useState(""), [topic, setTopic] = useState(null);
  const box = "space-y-2 rounded-3xl bg-white p-6 text-center shadow-lg";
  return (
    <Grid>
      {c && <div className={box}><b>{t("ডেইলি ব্রেইন চ্যালেঞ্জ")}</b><p>{c.title}</p>
        {(c.options || "").split("\n").filter(Boolean).map((o) => <button key={o} disabled={!!pick} onClick={() => setPick(o)} className={`block w-full rounded-xl border p-2 text-left ${pick && o.trim() === c.answer?.trim() ? "border-[var(--color-greenpen)] bg-green-50" : pick === o ? "border-[var(--color-redpen)]" : ""}`}>{o}</button>)}
        {pick && pick.trim() === c.answer?.trim() && <Celebrate />}
        {pick && <p className="text-sm">সঠিক উত্তর: <b>{c.answer}</b>। {c.details}</p>}</div>}
      {f && <div className={box}><b>{t("ফ্যাক্ট অফ দ্য ডে")}</b><p>{f.text}</p></div>}
      <Games />
      {d.topics.length > 0 && <div className={box}><b>{t("ব্রেইনস্টর্মিং")}</b><p>{topic ? `${topic.title} (${topic.category || ""})` : "একটা টপিক নিয়ে ভাবতে প্রস্তুত?"}</p><button className={btn} onClick={() => setTopic(d.topics[Math.floor(Math.random() * d.topics.length)])}>{t("নতুন টপিক")}</button></div>}
    </Grid>
  );
}

function Form({ d, form }) {
  const fields = sorted(d.fields.filter((f) => f.form === form));
  const [v, setV] = useState({}), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  async function send(e) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { await call({ action: "submit", form, values: v }); setMsg(t("✓ সফলভাবে জমা হয়েছে। ধন্যবাদ!")); setV({}); e.target.reset(); }
    catch (x) { setMsg(x.message); }
    setBusy(false);
  }
  return (
    <form onSubmit={send} className="mx-auto max-w-xl space-y-4 rounded-3xl bg-white p-6 shadow-sm">
      {fields.map((f) => {
        const p = { className: "input", required: f.required, placeholder: f.placeholder, value: v[f.label] || "", onChange: (e) => setV({ ...v, [f.label]: e.target.value }) };
        const opts = (f.options || "").split(",").map((s) => s.trim()).filter(Boolean);
        return (
          <label key={f.id} className="block font-bold">{f.label}{f.required && " *"}
            {f.help && <small className="block font-normal">{f.help}</small>}
            {f.type === "file" && v[f.label] && (v[f.label].type.startsWith("image/") ? <img src={`data:${v[f.label].type};base64,${v[f.label].data}`} alt="প্রিভিউ" className="mx-auto my-2 max-h-48 rounded-2xl border" /> : <span className="my-2 block text-sm">{v[f.label].name}</span>)}
            {f.type === "file" ? <input type="file" className="input" required={f.required} accept="image/jpeg,image/png,application/pdf" onChange={(e) => {
              const file = e.target.files[0];
              if (!file) return setV((o) => ({ ...o, [f.label]: undefined }));
              if (file.size > 2e6) { e.target.value = ""; return setMsg("ফাইল ২ MB-এর কম হতে হবে"); }
              fileToDataUrl(file).then((u) => setV((o) => ({ ...o, [f.label]: { name: file.name, type: file.type, data: u.split(",")[1] } })));
            }} />
            : f.type === "textarea" ? <textarea rows="4" {...p} />
            : f.type === "select" ? <select {...p}><option value="">বাছুন</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>
            : f.type === "radio" || f.type === "checkbox" ? <span className="flex flex-wrap gap-3 font-normal">{(opts.length ? opts : ["হ্যাঁ"]).map((o) => {
              const cur = (v[f.label] || "").split(", ").filter(Boolean), box = f.type === "checkbox";
              return <span key={o}><input type={f.type} name={f.id} required={f.required && (!box || !cur.length)} checked={cur.includes(o)} onChange={() => setV({ ...v, [f.label]: box ? (cur.includes(o) ? cur.filter((c) => c !== o) : [...cur, o]).join(", ") : o })} /> {o}</span>;
            })}</span>
            : <input type={f.type} {...p} />}
          </label>
        );
      })}
      <button className={btn} disabled={busy || !fields.length}>{t(busy ? "পাঠানো হচ্ছে…" : "জমা দিন")}</button>
      {msg && <p role="status" className="font-bold">{msg}</p>}
    </form>
  );
}

function Listing({ items, label }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState("");
  const chips = [...new Set(items.flatMap((x) => [x.category, x.status, x.featured && "Featured"]).filter(Boolean))];
  const list = items.filter((x) => (!cat || [x.category, x.status, x.featured && "Featured"].includes(cat)) && `${x.title} ${x.text} ${x.details}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <input className="input mx-auto block !max-w-xl !rounded-full text-center" placeholder="খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap justify-center gap-2">{["", ...chips].map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-3 py-1 text-sm ${cat === c ? "bg-[var(--color-ink)] text-white" : ""}`}>{c || "সব"}</button>)}</div>
      {list.length ? <Grid>{list.map((x) => <Card key={x.id} x={x} label={label} />)}</Grid> : <Empty />}
    </div>
  );
}

function Home({ d, s }) {
  const featured = [...d.courses, ...d.competitions].filter((x) => x.featured);
  const cards = (a) => a.length ? <Grid>{a.map((x) => <Card key={x.id} x={x} />)}</Grid> : null;
  const more = (to, el) => el && <>{el}<Link to={to} className="mt-4 inline-block font-bold underline">{t("View All")} →</Link></>;
  const blocks = {
    posters: d.posters.length > 0 && <div className="rounded-3xl bg-[var(--color-ink)] p-6 text-white"><Carousel items={sorted(d.posters)} /></div>,
    featured: featured.length > 0 && <>{cards(sorted(featured))}<p className="mt-4 flex gap-6 font-bold underline"><Link to="/courses">{t("Courses")} →</Link><Link to="/competitions">{t("Competitions")} →</Link></p></>,
    stats: d.stats.length > 0 && <div className="flex flex-wrap justify-center gap-4">{sorted(d.stats).map((x) => <div key={x.id} className="w-40 rounded-2xl bg-white p-4 text-center shadow-lg transition hover:-translate-y-2"><b className="font-display text-3xl text-[var(--color-marigold-dark)]"><Count value={x.value} /></b><p>{x.title}</p></div>)}</div>,
    team: more("/members", cards(sorted(d.members.filter((x) => x.featured)))),
    events: more("/events", cards(d.events.filter((x) => x.status !== "Completed").slice(0, 3))),
    notices: more("/notices", cards([...d.notices].sort((a, b) => !!b.featured - !!a.featured || (b.date || "").localeCompare(a.date || "")).slice(0, 3))),
    corner: <Corner d={d} />,
    hall: cards(sorted(d.hall)),
    partners: cards(sorted(d.partners)),
    faq: d.faq.length > 0 && sorted(d.faq).map((x) => <details key={x.id} className="mb-2 rounded-xl bg-white p-4"><summary className="font-bold">{x.title}</summary><p>{x.details}</p></details>),
  };
  return (
    <>
      <section className="ag-hero px-4 py-14 md:py-20" style={s.heroImage ? { backgroundImage: `linear-gradient(var(--hero-veil),var(--hero-veil)),url(${img(s.heroImage)})` } : {}}>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 text-center md:grid-cols-[1.2fr_1fr] md:text-left">
          <div className="ag-in">
            <p className="font-display font-bold text-[var(--color-marigold)]">{t("অগ্রদূত | AGRODUT")}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-6xl">{s.heroTitle || "তোমার শিখনে সর্বক্ষণ"}</h1>
            <p className="mt-5 max-w-xl text-lg opacity-90">{s.heroText || "স্বপ্ন থেকে সাফল্যের যাত্রা!"}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start"><Link to="/courses" className={btn + " hover:scale-105"}>{s.exploreText || "Explore Programs"}</Link><Link to="/join" className="rounded-full border-2 px-5 py-2 font-bold transition hover:bg-[var(--color-marigold)] hover:text-[var(--color-ink-dark)]">{s.joinText || "Join Agrodut"}</Link></div>
          </div>
          <div className="ag-orbit">
            <div className="ag-ring">{[[Microscope, "-4%", "42%"], [Ruler, "42%", "88%"], [Laptop, "88%", "42%"], [Globe, "42%", "-4%"]].map(([I, top, left]) => <span key={top + left} style={{ top, left }}><I size={24} className="text-[#0f3d3e]" /></span>)}</div>
            <img src={s.logo ? img(s.logo) : "/images/logo.png"} alt="অগ্রদূত" />
          </div>
        </div>
      </section>
      <Marquee text={s.marquee || "অলিম্পিয়াড, কুইজ, প্রতিযোগিতা, বিতর্ক ও উদ্ভাবন, একাডেমিক সহায়তা, তোমার শিখনে সর্বক্ষণ"} />
      <div className="mx-auto max-w-6xl space-y-20 px-4 py-16">
        <Scene mode={modeFor(s)} />
        <Pillars t={t} />
        <Reveal><div className="ar text-center"><Gamepad2 size={52} className="mx-auto text-[var(--color-marigold)]" /><h2 className="mt-2 text-3xl font-extrabold">{t("অগ্রদূত গেম অ্যারেনা")}</h2><p className="my-3">{t("কুইজ, ম্যাথ স্প্রিন্ট আর মেমোরি গেম — খেলতে খেলতে শেখো।")}</p><Link to="/arena" className={btn + " hover:scale-105"}>{t("এখনই খেলো")}</Link></div></Reveal>
        {sorted(d.sections).map((sec) => blocks[sec.key] ? <section key={sec.id}><Reveal className="mb-8 text-center"><h2 className="ag-head text-3xl font-extrabold">{t(sec.title)}</h2></Reveal>{blocks[sec.key]}</section> : null)}
        {d.works?.some((x) => x.featured) && <section><Reveal className="mb-8 text-center"><h2 className="ag-head text-3xl font-extrabold">{t("আমাদের কাজ")}</h2></Reveal>{cards(sorted(d.works.filter((x) => x.featured)))}<p className="mt-4 text-center font-bold underline"><Link to="/works">{t("View All")} →</Link></p></section>}
        <Journey t={t} />
        <Reveal><Install t={t} /></Reveal>
        <Cta t={t} />
      </div>
    </>
  );
}

export default function Site() {
  const { pathname } = useLocation();
  const [calm, setCalm] = useState(() => localStorage.getItem("agrodut_calm") === "1");
  const [d, setD] = useState(EMPTY), [ready, setReady] = useState(false), [err, setErr] = useState(""), [open, setOpen] = useState(false);
  const load = () => { setErr("");
    const preview = window.location.search.includes("preview");
    if (!preview) try { const old = JSON.parse(localStorage.getItem("agrodut_data")); if (old?.sections) { setD({ ...EMPTY, ...old }); setReady(true); } } catch { /* ক্যাশ নেই */ } call().then((data) => {
    const p = window.location.search.includes("preview") && JSON.parse(localStorage.getItem("agrodut_preview") || "null");
    if (p) data[p.collection] = p.collection === "settings" ? [p.item] : [p.item, ...data[p.collection].filter((x) => x.id !== p.item.id)];
    setD({ ...EMPTY, ...data }); setReady(true);
    if (!p) try { localStorage.setItem("agrodut_data", JSON.stringify(data)); } catch { /* জায়গা নেই */ }
  }).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); document.querySelectorAll("nav details").forEach((x) => (x.open = false)); const n = NAV.find((x) => x[0] === pathname); document.title = (n && pathname !== "/" ? n[1] + " — " : "") + "অগ্রদূত | AGRODUT"; }, [pathname]);
  useEffect(() => { const x = d.settings[0]?.seoDescription; if (x) document.querySelector('meta[name="description"]').content = x; }, [d]);
  const s = d.settings[0] || {}, key = pathname.slice(1);
  const pages = sorted(d.pages.filter((p) => p.slug === key));
  TEXT = Object.fromEntries((s.texts || "").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
  let body;
  const navLink = ([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? "text-[var(--color-marigold-dark)] underline underline-offset-8" : "")}>{t(l)}</NavLink>;
  if (!key) body = <Home d={d} s={s} />;
  else if (["courses", "competitions", "members", "events", "notices"].includes(key)) body = <Listing key={key} items={sorted(d[key])} label={key === "courses" ? "কোর্স দেখুন" : key === "competitions" ? "প্রতিযোগিতা দেখুন" : ""} />;
  else if (key === "works") body = <Listing key={key} items={sorted(d.works)} label="লিংক দেখুন" />;
  else if (key === "arena") body = <Arena extra={d.quizzes} />;
  else if (key === "resources") body = <Listing key={key} items={sorted(d.resources)} label="পড়ো" />;
  else if (key === "gallery") body = <div className="space-y-8">{[...new Set(d.gallery.map((x) => x.category || "অন্যান্য"))].map((c) => <section key={c}><h2 className="mb-3 font-display text-xl font-bold">{c}</h2><Photos className="grid grid-cols-2 gap-3 md:grid-cols-4" list={sorted(d.gallery).filter((x) => (x.category || "অন্যান্য") === c).map((x) => ({ src: x.image, title: x.title }))} /></section>)}</div>;
  else if (key === "join") body = <Form key={key} d={d} form="join" />;
  else if (key === "contact") body = <div className="space-y-8"><Socials s={s} big /><Form key={key} d={d} form="contact" /></div>;
  else if (pages.length) body = <div className="space-y-10">{pages.map((page) => <article key={page.id} className="mx-auto max-w-3xl space-y-4 text-center"><Pic src={page.image} className="w-full rounded-3xl" /><h2 className="font-display text-2xl font-bold">{page.title}</h2><p className="whitespace-pre-wrap">{page.details}</p></article>)}</div>;
  else if (["about", "privacy", "terms"].includes(key)) body = <Empty />;
  else body = <div className="py-16 text-center"><h2 className="font-display text-6xl font-bold">৪০৪</h2><p>পেজটি পাওয়া যায়নি।</p><Link to="/" className={btn}>হোমে ফিরুন</Link></div>;
  return (
    <div className="flex min-h-screen flex-col font-body">
      <header className="sticky top-0 z-40 border-b border-[var(--color-paper-line)] bg-[var(--color-paper)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-3 py-3 sm:gap-3">
          <Link to="/" className="mr-auto flex items-center gap-2 font-display font-bold"><img src={s.logo ? img(s.logo) : "/images/logo.png"} alt="" className="h-10 w-10 rounded-full" />অগ্রদূত</Link>
          <ThemeToggle />
          <Link to="/join" className={btn + " whitespace-nowrap !px-3 text-sm xl:order-last"}>{t("Join Agrodut")}</Link>
          <button className="text-2xl xl:hidden" aria-label="মেনু" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button>
          <nav className={`${open ? "flex" : "hidden"} w-full flex-col gap-3 text-sm font-bold xl:flex xl:w-auto xl:flex-row`}>{navLink(NAV[0])}
            <details className="relative"><summary className="cursor-pointer">{t("Programs")}</summary><div className="flex flex-col gap-2 rounded-xl bg-white p-3 xl:absolute xl:shadow-lg"><NavLink to="/competitions">{t("Competitions")}</NavLink><NavLink to="/courses">{t("Courses")}</NavLink><NavLink to="/resources">{t("Academic Help")}</NavLink></div></details>
            {NAV.slice(1).filter((x) => !["/competitions", "/courses", "/resources"].includes(x[0])).map(navLink)}</nav>
        </div>
      </header>
      <main className="flex-1">{err && !ready && <p className="p-4 text-center">{err} <button className="underline" onClick={load}>আবার চেষ্টা</button></p>}{key ? <><div className="ag-banner" key={"b-" + key}><div className="ag-in relative"><b>{(() => { const I = ICONS[key] || Satellite; return <I size={52} strokeWidth={1.5} className="mx-auto text-[var(--color-marigold)]" />; })()}</b><h1 className="text-4xl font-extrabold">{t(NAV.find((x) => x[0] === pathname)?.[1] || (key === "join" ? "Join Agrodut" : key === "privacy" ? "Privacy Policy" : key === "terms" ? "Terms" : "অগ্রদূত"))}</h1></div></div><div key={"c-" + key} className="ag-page mx-auto max-w-6xl px-4 py-12">{ready || ["arena", "join", "contact"].includes(key) ? body : err ? null : <Loader />}</div></> : body}</main>
      <button aria-label="উপরে যান" onClick={() => window.scrollTo({ top: 0 })} className="fixed bottom-4 right-4 z-30 h-11 w-11 rounded-full bg-[var(--color-ink)] text-xl text-white shadow-lg"><ArrowUp className="mx-auto" /></button>
      <Progress />
      {!calm && <Particles mode={modeFor(s)} level={s.intensity} home={!key} />}
      <footer className="bg-[var(--color-ink)] px-4 py-4 text-xs text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center md:flex-row">
          <p className="flex items-center gap-2"><img src={s.logo ? img(s.logo) : "/images/logo.png"} alt="" className="h-8 w-8 rounded-full object-cover" />{s.footerText || "তোমার শিখনে সর্বক্ষণ"}</p>
          <Socials s={s} />
          <p className="flex flex-wrap justify-center gap-3"><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><button className="underline" onClick={() => { setCalm(!calm); localStorage.setItem("agrodut_calm", calm ? "0" : "1"); }}>{calm ? "সাজ চালু করো" : "সাজ বন্ধ করো"}</button><span>© ২০২৭ অগ্রদূত</span></p>
        </div>
      </footer>
    </div>
  );
}
