import { useEffect, useRef, useState } from "react";
import { Medal, Target, Tent, BookOpen, Telescope, Brain, Rocket } from "lucide-react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

// স্ক্রল করলে ভেসে ওঠা
export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null), [on, setOn] = useState(!("IntersectionObserver" in window));
  useEffect(() => {
    if (on) return;
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.08 });
    o.observe(ref.current); return () => o.disconnect();
  }, [on]);
  return <div ref={ref} style={{ transitionDelay: delay + "ms" }} className={`rv ${on ? "on" : ""} ${className}`}>{children}</div>;
}

// ০ থেকে গুনে ওঠা সংখ্যা (বাংলা/ইংরেজি দুই অঙ্কই চলে)
export function Count({ value }) {
  const raw = String(value || "—").replace(/[০-৯]/g, (c) => "০১২৩৪৫৬৭৮৯".indexOf(c)), num = parseInt(raw, 10);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!num) return;
    let id, start;
    const tick = (now) => { start ??= now; const p = Math.min((now - start) / 1500, 1); setN(Math.round(num * p)); if (p < 1) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [num]);
  return num ? n.toLocaleString("bn-BD") + raw.replace(/^\d+/, "") : value || "—";
}

export function Marquee({ text }) {
  const ref = useRef(null);
  let words = text.split(",").map((w) => w.trim()).filter(Boolean);
  while (words.length && words.length < 14) words = [...words, ...words];
  useEffect(() => { // প্রতি সেকেন্ডে সবসময় ৬০px
    const el = ref.current, set = () => (el.style.animationDuration = el.scrollWidth / 2 / 60 + "s");
    set(); if (!window.ResizeObserver) return;
    const o = new ResizeObserver(set); o.observe(el); return () => o.disconnect();
  }, [text]);
  return <div className="ag-marquee" aria-hidden="true"><div ref={ref}>{[...words, ...words].map((w, i) => <span key={i}>{w}</span>)}</div></div>;
}

export function Pillars({ t }) {
  const items = [[Medal, "অলিম্পিয়াড", "বিজ্ঞান ও গণিতে নিজের সেরাটা দাও।", "/competitions", "var(--color-marigold)"], [Target, "কুইজ ও গেম", "খেলতে খেলতে বুদ্ধি শানাও।", "/arena", "var(--color-redpen)"], [Tent, "সহশিক্ষা কার্যক্রম", "নানা প্রতিযোগিতা ও আয়োজনে অংশ নাও।", "/events", "var(--color-bluepen)"], [BookOpen, "একাডেমিক সহায়তা", "পড়াশোনায় হাতের কাছে একটু সাহায্য।", "/resources", "var(--color-greenpen)"]];
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map(([Icon, title, text, to, accent], i) => <Reveal key={to} delay={i * 100}><Link to={to} className="ag-tile" style={{ "--accent": accent }}><i><Icon size={40} strokeWidth={1.6} style={{ color: accent }} /></i><h3 className="mt-3 font-display text-xl font-bold">{t(title)}</h3><p className="text-sm">{t(text)}</p></Link></Reveal>)}</div>;
}

export function Journey({ t }) {
  const steps = [[Telescope, "কৌতূহল", "প্রশ্ন করা থেকেই শুরু।"], [Brain, "শেখা", "কোর্স ও চ্যালেঞ্জে দক্ষতা গড়ো।"], [Rocket, "এগিয়ে যাওয়া", "প্রতিযোগিতায় নিজেকে তুলে ধরো।"]];
  return <ol className="relative grid gap-8 text-center md:grid-cols-3">{steps.map(([Icon, title, text], i) => <li key={title}><Reveal delay={i * 180}><span className="mx-auto grid h-20 w-20 place-items-center rounded-full border-4 border-[var(--color-marigold)] bg-white text-[var(--color-marigold)] shadow-lg"><Icon size={36} /></span><h3 className="mt-3 font-display text-xl font-bold">{t(title)}</h3><p>{t(text)}</p></Reveal></li>)}</ol>;
}

export function Cta({ t }) {
  return <Reveal><div className="ag-banner rounded-3xl"><b><Rocket size={52} className="mx-auto text-[var(--color-marigold)]" /></b><h2 className="mt-2 text-3xl font-extrabold">{t("অগ্রদূতের যাত্রায় তুমিও থাকো")}</h2><Link to="/join" className="relative mt-5 inline-block rounded-full bg-[var(--color-marigold)] px-7 py-3 font-bold text-[var(--color-ink-dark)] transition hover:scale-105">{t("Join Agrodut")}</Link></div></Reveal>;
}

// লাল-নীল কাগজের ঝুরঝুরি ও অভিনন্দন (body-তে বসে, তাই পুরো স্ক্রিন জুড়ে পড়ে)
export function Celebrate({ text = "অভিনন্দন! সঠিক হয়েছে" }) {
  const [on, setOn] = useState(true);
  const [bits] = useState(() => Array.from({ length: window.innerWidth < 640 ? 70 : 170 }, (_, i) => ({
    left: Math.random() * 100 + "vw", width: 6 + Math.random() * 7, height: 10 + Math.random() * 10,
    background: ["#e0362c", "#2563eb", "#e0362c", "#2563eb", "#d98e04", "#2f7a4f"][i % 6],
    animationDuration: 1.8 + Math.random() * 1.6 + "s", animationDelay: Math.random() * 0.6 + "s", "--x": Math.random() * 120 - 60 + "px",
  })));
  useEffect(() => { const t = setTimeout(() => setOn(false), 4200); return () => clearTimeout(t); }, []);
  return on && createPortal(<>{bits.map((s, i) => <i key={i} aria-hidden="true" className="cf" style={s} />)}<div role="status" className="cf-msg">{text}</div></>, document.body);
}

export function Progress() {
  const ref = useRef(null);
  useEffect(() => {
    let id = 0;
    const draw = () => { id = 0; if (ref.current) ref.current.style.transform = `scaleX(${window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)})`; };
    const f = () => { id ||= requestAnimationFrame(draw); };
    draw(); window.addEventListener("scroll", f, { passive: true });
    return () => { window.removeEventListener("scroll", f); cancelAnimationFrame(id); };
  }, []);
  return <div ref={ref} className="ag-bar w-full origin-left" />;
}
