import { FlaskConical, Rocket, Brain, Ruler, Globe, Lightbulb, Trophy, BookOpen, Zap, Orbit } from "lucide-react";
import { Celebrate } from "./Fx";
import { useEffect, useState } from "react";

const RAW = `গণিত|১ থেকে ১০০ পর্যন্ত সংখ্যার যোগফল কত?|৫০৫০|৫০০০|৫১০০|৪৯৫০
গণিত|সবচেয়ে ছোট মৌলিক সংখ্যা কোনটি?|২|১|৩|০
গণিত|সমতলে ত্রিভুজের তিন কোণের সমষ্টি কত?|১৮০°|৯০°|২৭০°|৩৬০°
গণিত|২০০-এর ১৫% কত?|৩০|১৫|২০|৩৫
বিজ্ঞান|পানির রাসায়নিক সংকেত কোনটি?|H₂O|CO₂|O₂|NaCl
বিজ্ঞান|সূর্যের সবচেয়ে কাছের গ্রহ কোনটি?|বুধ|শুক্র|মঙ্গল|পৃথিবী
বিজ্ঞান|সালোকসংশ্লেষণে উদ্ভিদ কোন গ্যাস গ্রহণ করে?|কার্বন ডাই-অক্সাইড|অক্সিজেন|নাইট্রোজেন|হাইড্রোজেন
বিজ্ঞান|বলের SI একক কী?|নিউটন|জুল|ওয়াট|প্যাসকেল
সাধারণ জ্ঞান|বাংলাদেশের জাতীয় ফুল কোনটি?|শাপলা|গোলাপ|পদ্ম|জবা
সাধারণ জ্ঞান|বাংলাদেশের স্বাধীনতা দিবস কবে?|২৬ মার্চ|১৬ ডিসেম্বর|২১ ফেব্রুয়ারি|১৭ এপ্রিল
সাধারণ জ্ঞান|বাংলাদেশের জাতীয় পাখি কোনটি?|দোয়েল|ময়না|শালিক|কোকিল
ICT|CPU-এর পূর্ণরূপ কী?|Central Processing Unit|Computer Personal Unit|Central Program Utility|Control Power Unit
ICT|১ বাইট সমান কত বিট?|৮|৪|১৬|১০২৪`;
export const DEFAULTS = RAW.split("\n").map((l) => { const [category, title, ...options] = l.split("|"); return { category, title, options, answer: options[0] }; });
const FACES = { FlaskConical, Rocket, Brain, Ruler, Globe, Lightbulb, Trophy, BookOpen };
const Big = ({ icon: I }) => <I size={60} strokeWidth={1.4} className="mx-auto text-[var(--color-marigold)]" />;
const mix = (a) => [...a].sort(() => Math.random() - 0.5);
const big = "rounded-full bg-[var(--color-marigold)] px-7 py-3 font-bold text-[var(--color-ink-dark)] transition hover:scale-105";

function Quiz({ pool }) {
  const [list, setList] = useState(null), [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0), [left, setLeft] = useState(20);
  const cats = ["সব", ...new Set(pool.map((q) => q.category).filter(Boolean))];
  const start = (c) => { setList(mix(pool.filter((q) => c === "সব" || q.category === c)).slice(0, 10).map((q) => ({ ...q, options: mix(q.options) }))); setI(0); setScore(0); setPick(null); setLeft(20); };
  const q = list?.[i];
  useEffect(() => {
    if (!q || pick !== null) return;
    if (!left) return setPick("");
    const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t);
  }, [q, pick, left]);
  if (!list) return <div className="text-center"><Big icon={Brain} /><p className="my-3">একটা বিষয় বেছে নাও। প্রতি প্রশ্নে সময় ২০ সেকেন্ড</p><div className="flex flex-wrap justify-center gap-3">{cats.map((c) => <button key={c} className={big} onClick={() => start(c)}>{c}</button>)}</div></div>;
  if (!q) return <div className="text-center">{score > 0 && <Celebrate text={score >= list.length * 0.7 ? "অসাধারণ! অভিনন্দন" : "ভালো চেষ্টা!"} />}<Big icon={Trophy} /><p className="my-3 text-3xl font-bold">{score} / {list.length}</p><button className={big} onClick={() => setList(null)}>আবার খেলো</button></div>;
  return (
    <div key={i} className="ag-page space-y-3 text-center">
      <p className="flex justify-between text-sm"><span>প্রশ্ন {i + 1}/{list.length} · {q.category}</span><span>স্কোর {score} · সময় {left}</span></p>
      <div className="ar-bar"><i style={{ width: left * 5 + "%" }} /></div>
      <h3 className="py-2 text-xl font-bold">{q.title}</h3>
      {q.options.map((o, n) => <button key={o} style={{ animationDelay: n * 80 + "ms" }} disabled={pick !== null} className={`ar-opt ${pick !== null && o === q.answer ? "ok" : pick === o ? "no" : ""}`} onClick={() => { setPick(o); if (o === q.answer) setScore(score + 1); }}>{o}</button>)}
      {pick === q.answer && <Celebrate key={i} />}
      {pick !== null && <>{q.details && <p>{q.details}</p>}<button className={big} onClick={() => { setI(i + 1); setPick(null); setLeft(20); }}>পরেরটি →</button></>}
    </div>
  );
}

function Sprint() {
  const make = () => { const op = "+−×"[Math.floor(Math.random() * 3)], max = op === "×" ? 12 : 60, a = 1 + Math.floor(Math.random() * max), b = 1 + Math.floor(Math.random() * max); return { text: `${a} ${op} ${b}`, ans: op === "+" ? a + b : op === "−" ? a - b : a * b }; };
  const [left, setLeft] = useState(null), [q, setQ] = useState(make), [v, setV] = useState(""), [score, setScore] = useState(0);
  useEffect(() => { if (!left) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const type = (e) => { const x = e.target.value; setV(x); if (x !== "" && Number(x) === q.ans) { setScore(score + 1); setQ(make()); setV(""); } };
  if (!left) return <div className="text-center"><Big icon={Zap} />{left === 0 && score > 0 && <Celebrate text={"দারুণ! স্কোর " + score} />}{left === 0 && <p className="text-3xl font-bold">স্কোর: {score}</p>}<p className="my-3">৪৫ সেকেন্ডে যত পারো অঙ্ক করো</p><button className={big} onClick={() => { setScore(0); setQ(make()); setV(""); setLeft(45); }}>শুরু</button></div>;
  return <div className="space-y-4 text-center"><p>সময় {left} · স্কোর {score}</p><div className="ar-bar"><i style={{ width: (left / 45) * 100 + "%" }} /></div><p className="text-5xl font-bold">{q.text}</p><input autoFocus inputMode="text" aria-label="উত্তর" className="input !w-40 text-center text-2xl text-[var(--color-text)]" value={v} onChange={type} /><br /><button className="text-sm underline" onClick={() => { setQ(make()); setV(""); }}>বাদ দাও</button></div>;
}

function Memory() {
  const deal = () => mix(Object.keys(FACES).flatMap((e) => [e, e]));
  const [cards, setCards] = useState(deal), [open, setOpen] = useState([]), [done, setDone] = useState([]), [moves, setMoves] = useState(0);
  useEffect(() => {
    if (open.length < 2) return;
    const [a, b] = open;
    const t = setTimeout(() => { if (cards[a] === cards[b]) setDone((d) => [...d, a, b]); setOpen([]); }, 700); return () => clearTimeout(t);
  }, [open, cards]);
  const flip = (i) => { if (open.length < 2 && !open.includes(i) && !done.includes(i)) { setOpen([...open, i]); if (open.length) setMoves(moves + 1); } };
  return <div className="mx-auto max-w-sm space-y-3 text-center">{done.length === 16 && <Celebrate text="অভিনন্দন! সব মিলিয়ে ফেলেছ" />}<p>চাল: {moves}</p><div className="grid grid-cols-4 gap-2">{cards.map((e, i) => { const up = open.includes(i) || done.includes(i); return <button key={i} aria-label={up ? e : "উল্টানো কার্ড"} onClick={() => flip(i)} className={`ar-card ${up ? "up" : ""}`}><span>{up ? (() => { const I = FACES[e]; return <I size={32} className="text-[#0f3d3e]" />; })() : <Orbit />}</span></button>; })}</div><button className={big} onClick={() => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); }}>নতুন করে</button></div>;
}

export default function Arena({ extra = [] }) {
  const [tab, setTab] = useState("quiz");
  const added = extra.map((q) => ({ ...q, options: (q.options || "").split("\n").map((o) => o.trim()).filter(Boolean), answer: (q.answer || "").trim() })).filter((q) => q.options.includes(q.answer));
  return (
    <div className="ar mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap justify-center gap-2">{[["quiz", "কুইজ"], ["sprint", "ম্যাথ স্প্রিন্ট"], ["memory", "মেমোরি"]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`ar-tab ${tab === k ? "on" : ""}`}>{l}</button>)}</div>
      {tab === "quiz" ? <Quiz pool={added.length ? added : DEFAULTS} /> : tab === "sprint" ? <Sprint /> : <Memory />}
    </div>
  );
}
