import { useEffect, useRef, useState } from "react";
import { Celebrate } from "./Fx";

export const MODES = ["auto", "off", "winter", "spring", "summer", "monsoon", "autumn", "hemanta", "feb21", "mar26", "apr14", "dec16", "eid", "newyear"];

// ঋতু (বাংলা ঋতুর আনুমানিক ইংরেজি তারিখ) ও বিশেষ দিন
export function modeFor(s) {
  if (s.season && s.season !== "auto") return s.season;
  const now = new Date(), before = Number(s.daysBefore) || 1;
  const near = (date) => { const d = Math.round((date - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5); return d >= 0 && d <= before; };
  // ৩১ ডিসেম্বরের আগে থেকে ২ জানুয়ারি পর্যন্ত
  const toNewYear = Math.round((new Date(now.getFullYear() + 1, 0, 1) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  if (toNewYear <= before || (now.getMonth() === 0 && now.getDate() <= 2)) return "newyear";
  const special = [["feb21", 2, 21], ["mar26", 3, 26], ["apr14", 4, 14], ["dec16", 12, 16]].find(([, m, d]) => near(new Date(now.getFullYear(), m - 1, d)));
  if (special) return special[0];
  if ((s.eidDates || "").split(",").some((x) => x.trim() && near(new Date(x.trim() + "T00:00")))) return "eid";
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  return md >= 1215 || md < 213 ? "winter" : md < 414 ? "spring" : md < 615 ? "summer" : md < 816 ? "monsoon" : md < 1017 ? "autumn" : "hemanta";
}

const LOOK = { // রং, পড়ার গতি, আকার
  winter: [["#9cc9f5", "#cfe6ff"], 0.8, 3], spring: [["#f59ac0", "#ffb38a"], 0.7, 6], summer: [["#e8361f", "#ff7a1a"], 0.9, 6],
  monsoon: [["#5b9be8"], 9, 14], autumn: [["#c9d3dc"], 0.3, 3], hemanta: [["#c98a1b", "#9c5a1c", "#d9b13b"], 0.9, 7],
  feb21: [["#8a8a8a", "#c0392b"], 0.35, 18], mar26: [["#e0362c", "#1f8a52"], 0.5, 4], apr14: [["#e0362c", "#f4b400"], 0.7, 5],
  dec16: [["#e0362c", "#1f8a52"], 0.7, 5], eid: [["#f4b400", "#ffe08a"], 0.35, 4], newyear: [["#f4b400", "#e0362c", "#2563eb", "#b9c3d6"], 0.8, 5],
};
const small = () => matchMedia("(max-width: 768px), (pointer: coarse)").matches;
const rnd = (n) => Math.random() * n;
const fit = (c) => { c.width = c.offsetWidth; c.height = c.offsetHeight; return c.getContext("2d"); };

// পুরো স্ক্রিনে ঝরা কণা; আঙুল/মাউস কাছে এলে সরে যায়, ক্লিক আটকায় না
export function Particles({ mode, level, home }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!LOOK[mode] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current; let g = fit(c), id;
    const [colors, speed, size] = LOOK[mode], rain = mode === "monsoon", letters = mode === "feb21";
    const phone = small(), weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
    const count = Math.round((phone ? 28 : 110) * (weak ? 0.65 : 1) * ({ low: 0.5, high: 1.5 }[level] || 1) * (home ? 1 : 0.65) * (letters ? 0.35 : 1));
    const P = Array.from({ length: count }, (_, i) => ({ x: rnd(c.width), y: rnd(c.height), vx: 0, a: rnd(6), r: size * (0.6 + rnd(0.8)) * (phone ? 1.2 : 1), color: colors[i % colors.length], ch: "অআকখগমবলশ"[i % 9] }));
    const m = { x: -999, y: -999 };
    const move = (e) => { const p = e.touches?.[0] || e; m.x = p.clientX; m.y = p.clientY; };
    const leave = () => (m.x = m.y = -999);
    const resize = () => (g = fit(c));
    const on = [["pointermove", move], ["pointerdown", move], ["touchmove", move], ["touchend", leave], ["resize", resize]];
    on.forEach(([n, f]) => addEventListener(n, f, { passive: true }));
    let last = performance.now(), slow = 0;
    const draw = (now = last) => {
      const gap = now - last, k = Math.min(gap / 16.7, 3); last = now;
      slow = gap > 28 && gap < 200 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && P.length > 10) { P.length = Math.ceil(P.length * 0.7); slow = 0; }
      g.clearRect(0, 0, c.width, c.height);
      for (const p of P) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
        if (d < (phone ? 80 : 130) && !letters) { p.vx += (dx / (d || 1)) * 1.4 * k; p.y += (dy / (d || 1)) * 4 * k; }
        p.a += 0.02 * k; p.vx *= 0.93 ** k; p.x += (p.vx + (rain ? 0 : Math.sin(p.a) * 0.6)) * k; p.y += speed * (0.6 + p.r / size / 2) * k;
        if (p.y > c.height + 20) { p.y = -20; p.x = rnd(c.width); }
        if (p.x < -20) p.x = c.width; if (p.x > c.width + 20) p.x = 0;
        g.fillStyle = g.strokeStyle = p.color; g.beginPath();
        if (rain) { if (Math.hypot(dx, dy + 10) < 60) continue; g.lineWidth = 1.2; g.moveTo(p.x, p.y); g.lineTo(p.x - 1, p.y + p.r); g.stroke(); }
        else if (letters) { g.font = `700 ${d < 90 ? p.r * 2.2 : p.r}px serif`; g.fillText(p.ch, p.x, p.y); }
        else { g.ellipse(p.x, p.y, p.r, ["winter", "autumn", "eid", "mar26"].includes(mode) ? p.r : p.r * 0.5, p.a, 0, 7); g.fill(); if (!phone && p.r > size) { g.globalAlpha = 0.18; g.beginPath(); g.arc(p.x, p.y, p.r * 2.2, 0, 7); g.fill(); g.globalAlpha = 1; } }
      }
      if (rain && m.x > 0) { g.fillStyle = "#e0362c"; g.beginPath(); g.arc(m.x, m.y - 10, 55, Math.PI, 0); g.fill(); g.strokeStyle = "#888"; g.lineWidth = 3; g.beginPath(); g.moveTo(m.x, m.y - 10); g.lineTo(m.x, m.y + 35); g.stroke(); }
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); on.forEach(([n, f]) => removeEventListener(n, f)); };
  }, [mode, level, home]);
  if (!LOOK[mode]) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />;
}

// আঙুল টানলে বরফ মোছে / আলপনা আঁকা হয়
function Board({ frost }) {
  const ref = useRef(null);
  const reset = () => { const c = ref.current, g = fit(c); if (frost) { g.fillStyle = "#dcecfb"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#fff"; for (let i = 0; i < 300; i++) g.fillRect(rnd(c.width), rnd(c.height), 3, 3); } };
  useEffect(reset, [frost]);
  const paint = (e) => {
    if (e.type !== "pointerdown" && !e.buttons) return;
    const c = ref.current, g = c.getContext("2d"), r = c.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y;
    g.globalCompositeOperation = frost ? "destination-out" : "source-over";
    if (frost) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); return; }
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, cx = c.width / 2, cy = c.height / 2, d = Math.hypot(x - cx, y - cy), t = Math.atan2(y - cy, x - cx) + a; g.fillStyle = i % 2 ? "#e0362c" : "#d98e04"; g.beginPath(); g.arc(cx + d * Math.cos(t), cy + d * Math.sin(t), 4, 0, 7); g.fill(); }
  };
  return <div><div className="relative mx-auto h-44 max-w-md overflow-hidden rounded-2xl bg-[#0f3d3e]">{frost && <p className="absolute inset-0 grid place-items-center text-xl font-bold text-white">তোমার শিখনে সর্বক্ষণ</p>}<canvas ref={ref} onPointerDown={paint} onPointerMove={paint} className="relative h-full w-full touch-none" /></div><button className="mt-2 text-sm underline" onClick={reset}>{frost ? "আবার বরফ জমাও" : "মুছে ফেলো"}</button></div>;
}

// ট্যাপ করলে ছিটকে ওঠা (ফুল, পাপড়ি, আতশবাজি, তারা)
function Sky({ colors, hint, moon }) {
  const [bursts, setBursts] = useState([]);
  const n = small() ? 16 : 30, spread = small() ? 1 : 1.5;
  const tap = (e) => { const r = e.currentTarget.getBoundingClientRect(); setBursts((b) => [...b.slice(-6), { id: Date.now(), x: e.clientX - r.x, y: e.clientY - r.y }]); };
  return <div onPointerDown={tap} className="relative h-52 cursor-pointer select-none overflow-hidden rounded-2xl bg-[#0b1030] text-white">
    {moon && <span className="absolute right-8 top-6 h-16 w-16 rounded-full" style={{ boxShadow: "-14px 8px 0 0 #ffe08a" }} />}
    <p className="pt-3 text-sm">{hint}</p>
    {bursts.map((b) => Array.from({ length: n }, (_, i) => <i key={b.id + "-" + i} className="sn-bit" style={{ left: b.x, top: b.y, background: colors[i % colors.length], "--dx": Math.cos((i / n) * 6.283) * (40 + (i % 3) * 20) * spread + "px", "--dy": Math.sin((i / n) * 6.283) * (40 + (i % 3) * 20) * spread + "px" }} />))}
  </div>;
}

function Clouds() {
  const [pos, setPos] = useState([[10, 20], [45, 50], [70, 15]]);
  const drag = (i) => (e) => { if (!e.buttons) return; const r = e.currentTarget.parentNode.getBoundingClientRect(); setPos((p) => p.map((v, j) => (j === i ? [((e.clientX - r.x) / r.width) * 100 - 10, ((e.clientY - r.y) / r.height) * 100 - 10] : v))); };
  return <div className="relative h-52 overflow-hidden rounded-2xl bg-[#8cc4f2]">
    {pos.map(([x, y], i) => <span key={i} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag(i)} className="absolute h-10 w-24 cursor-grab touch-none rounded-full bg-white shadow-[20px_-14px_0_-4px_#fff]" style={{ left: x + "%", top: y + "%" }} />)}
    <div className="absolute bottom-0 flex w-full justify-around">{Array.from({ length: 14 }, (_, i) => <i key={i} className="sn-kash" style={{ animationDelay: i * -0.3 + "s" }} />)}</div>
  </div>;
}

function Leaves() {
  const [x, setX] = useState(() => Array.from({ length: 30 }, () => rnd(92)));
  const sweep = (e) => { const r = e.currentTarget.getBoundingClientRect(), p = ((e.clientX - r.x) / r.width) * 100; setX((a) => a.map((v) => (Math.abs(v - p) < 8 ? Math.min(94, Math.max(0, v + (v < p ? -9 : 9))) : v))); };
  return <div onPointerMove={sweep} onPointerDown={sweep} className="relative h-40 touch-none overflow-hidden rounded-2xl bg-[#6b4a1e] text-white"><p className="pt-3 text-sm">আঙুল টেনে পাতা সরাও</p>{x.map((v, i) => <i key={i} className="absolute h-4 w-7 rounded-[100%_0] transition-all duration-500" style={{ left: v + "%", bottom: (i % 5) * 9 + "px", background: ["#d9b13b", "#c98a1b", "#b5521c"][i % 3], rotate: i * 47 + "deg" }} />)}</div>;
}

const gold = "rounded-full bg-[var(--color-marigold)] px-5 py-2 font-bold text-[var(--color-ink-dark)]";

function Tribute() {
  const [n, setN] = useState(() => Number(localStorage.getItem("agrodut_flowers")) || 0);
  const give = () => { setN(n + 1); try { localStorage.setItem("agrodut_flowers", n + 1); } catch { /* থাক */ } };
  return <div className="space-y-3"><div className="relative mx-auto flex h-40 max-w-xs items-end justify-center gap-3"><span className="absolute top-6 h-16 w-16 rounded-full bg-[#c0392b]" />{[60, 95, 130, 95, 60].map((h, i) => <i key={i} className="relative w-6 rounded-t-lg border-4 border-b-0 border-current" style={{ height: h }} />)}</div>
    <div className="flex min-h-4 flex-wrap justify-center gap-1">{Array.from({ length: Math.min(n, 30) }, (_, i) => <i key={i} className="h-4 w-4 rounded-full" style={{ background: i % 2 ? "#e0362c" : "#f4b400", boxShadow: "inset 0 0 0 5px #0002" }} />)}</div>
    <button className={gold} onClick={give}>শ্রদ্ধা জানাই</button></div>;
}

function Lamps() {
  const [lit, setLit] = useState([]);
  return <div className="space-y-3"><div className="sn-flag relative mx-auto h-24 w-40 rounded bg-[#006a4e]"><span className="absolute left-[30%] top-[18%] h-16 w-16 rounded-full bg-[#f42a41]" /></div>
    <p className="text-sm">প্রদীপ ছুঁয়ে স্মৃতির আলো জ্বালাও</p><div className="flex justify-center gap-3">{Array.from({ length: 7 }, (_, i) => <button key={i} aria-label="প্রদীপ" onClick={() => setLit([...lit, i])} className="flex h-14 w-8 flex-col items-center justify-end"><i className={`h-6 w-3 rounded-[50%] ${lit.includes(i) ? "sn-flame" : "opacity-0"}`} /><i className="h-4 w-8 rounded-b-full bg-[#b5521c]" /></button>)}</div></div>;
}

const QA = [["বিজয় দিবস কোন সালে অর্জিত হয়?", ["১৯৭১", "১৯৫২", "১৯৬৯"]], ["মুক্তিযুদ্ধে কতটি সেক্টর ছিল?", ["১১", "৭", "৯"]], ["বীরশ্রেষ্ঠ কতজন?", ["৭", "১১", "৫"]]].map(([q, o]) => [q, o, o[0]]);
function MiniQuiz() {
  const [i, setI] = useState(0), [pick, setPick] = useState("");
  const [q, opts, ans] = QA[i];
  return <div className="space-y-2"><b>{q}</b><div className="flex justify-center gap-2">{[...opts].sort().map((o) => <button key={o} onClick={() => setPick(o)} className={`rounded-full border-2 px-4 py-1 ${pick && o === ans ? "bg-green-600 text-white" : pick === o ? "bg-red-600 text-white" : ""}`}>{o}</button>)}</div>{pick && <button className="underline" onClick={() => { setI((i + 1) % QA.length); setPick(""); }}>পরের প্রশ্ন</button>}</div>;
}

function Kite() {
  const [p, setP] = useState([50, 40]), [open, setOpen] = useState(false);
  const fly = (e) => { const r = e.currentTarget.getBoundingClientRect(); setP([e.clientX - r.x, e.clientY - r.y].map((v, i) => (v / (i ? r.height : r.width)) * 100)); };
  return <div className="space-y-3"><div onPointerMove={fly} onPointerDown={fly} className="relative h-44 touch-none overflow-hidden rounded-2xl bg-[#8cc4f2]"><i className="absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rotate-45 border-4 border-white bg-[#e0362c] transition-all duration-300" style={{ left: p[0] + "%", top: p[1] + "%" }} /></div>
    <button className={gold} onClick={() => setOpen(!open)}>হালখাতা খোলো</button>{open && <p className="ag-page text-xl font-bold">শুভ নববর্ষ! নতুন বছরে নতুন কিছু শেখো।</p>}</div>;
}

function Eid() {
  const [fanush, setFanush] = useState([]), [msg, setMsg] = useState("");
  const list = ["ঈদ মোবারক! আনন্দ ভাগ করে নাও।", "ধাঁধা: যত নেবে তত বাড়বে, কী? উত্তর: গর্ত।", "সালামি হিসেবে পেলে একরাশ শুভকামনা!"];
  return <div className="space-y-3"><Sky moon colors={["#ffe08a", "#fff"]} hint="চাঁদের আকাশে ট্যাপ করো" />
    <div className="relative h-32 overflow-hidden">{fanush.map((f) => <i key={f.id} className="sn-fanush" style={{ left: f.x + "%" }} />)}</div>
    <div className="flex justify-center gap-3"><button className={gold} onClick={() => setFanush((a) => [...a.slice(-10), { id: Date.now(), x: rnd(90) }])}>ফানুস ওড়াও</button><button className={gold} onClick={() => setMsg(list[Math.floor(rnd(list.length))])}>সালামি খাম খোলো</button></div><p>{msg}</p></div>;
}

function Card({ title }) {
  const [name, setName] = useState("");
  function download() {
    const c = document.createElement("canvas"); c.width = c.height = 1080; const g = c.getContext("2d");
    g.fillStyle = "#0f3d3e"; g.fillRect(0, 0, 1080, 1080); g.strokeStyle = "#d98e04"; g.lineWidth = 24; g.strokeRect(50, 50, 980, 980);
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "bold 76px serif"; g.fillText(title, 540, 430);
    g.fillStyle = "#f4b400"; g.font = "bold 60px serif"; g.fillText(name, 540, 600, 900); g.fillStyle = "#fff"; g.font = "40px serif"; g.fillText("অগ্রদূত | তোমার শিখনে সর্বক্ষণ", 540, 930);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "agrodut-greeting.png"; a.click();
  }
  return <div className="flex flex-wrap justify-center gap-2"><input className="input !w-56 text-center" maxLength={30} placeholder="তোমার নাম লেখো" value={name} onChange={(e) => setName(e.target.value)} /><button className={gold} disabled={!name.trim()} onClick={download}>শুভেচ্ছা কার্ড নামাও</button></div>;
}

function NewYear() {
  const [target] = useState(() => { const n = new Date(); return new Date(n.getFullYear() + (n.getMonth() === 11 ? 1 : 0), 0, 1); });
  const [now, setNow] = useState(Date.now()), [goal, setGoal] = useState(() => localStorage.getItem("agrodut_goal") || ""), [fly, setFly] = useState(0), [rocket, setRocket] = useState(0);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, Math.floor((target - now) / 1000));
  const parts = [[Math.floor(left / 86400), "দিন"], [Math.floor(left / 3600) % 24, "ঘণ্টা"], [Math.floor(left / 60) % 60, "মিনিট"], [left % 60, "সেকেন্ড"]];
  const send = () => { setFly(Date.now()); try { localStorage.setItem("agrodut_goal", goal); } catch { /* থাক */ } };
  return <div className="space-y-4">
    {left > 0 ? <div className="flex justify-center gap-2">{parts.map(([v, l]) => <div key={l} className="w-20 rounded-2xl bg-[#0b1030] py-3 text-white"><b className="block text-3xl">{v.toLocaleString("bn-BD")}</b><small>{l}</small></div>)}</div>
      : <><Celebrate text={"শুভ নববর্ষ " + target.getFullYear().toLocaleString("bn-BD", { useGrouping: false }) + "!"} /><p className="text-2xl font-bold">নতুন বছর, নতুন যাত্রা শুরু!</p></>}
    <Sky colors={["#f4b400", "#e0362c", "#2563eb", "#fff"]} hint="আকাশে ট্যাপ করে আতশবাজি ফোটাও" />
    <div className="relative h-36 overflow-hidden">
      {rocket > 0 && <i key={rocket} className="sn-rocket" />}
      {fly > 0 && <span key={fly} className="sn-goal">{goal}</span>}
    </div>
    <div className="flex flex-wrap justify-center gap-2"><input className="input !w-64 text-center" maxLength={40} placeholder="নতুন বছরে তোমার লক্ষ্য?" value={goal} onChange={(e) => setGoal(e.target.value)} /><button className={gold} disabled={!goal.trim()} onClick={send}>আকাশে ভাসাও</button><button className={gold} onClick={() => setRocket(Date.now())}>রকেট ছাড়ো</button></div>
  </div>;
}

function Mela() {
  const prizes = ["তোমার জন্য বাতাসা!", "তোমার জন্য মাটির পুতুল!", "তোমার জন্য একটা বাঁশি!", "তোমার জন্য বই পড়ার শুভকামন!", "তোমার জন্য নাগরদোলার টিকিট!"];
  const [broken, setBroken] = useState([]), [prize, setPrize] = useState(""), [turn, setTurn] = useState(0), [plate, setPlate] = useState([]);
  const food = [["পান্তা", "#f4f1e6"], ["ইলিশ", "#b9c3d6"], ["কাঁচা মরিচ", "#2f8a3a"], ["পেঁয়াজ", "#b5527a"], ["আলুভর্তা", "#e8c56a"]];
  const year = (new Date().getMonth() > 8 ? new Date().getFullYear() + 1 : new Date().getFullYear()) - 593;
  return <div className="space-y-6">
    <p className="text-4xl font-extrabold text-[#e0362c]">{year.toLocaleString("bn-BD", { useGrouping: false })} বঙ্গাব্দ</p>
    <div className="relative h-24 overflow-hidden rounded-2xl bg-[#f4b400]"><div className="sn-parade">{Array.from({ length: 6 }, (_, i) => <i key={i} className="sn-mask" style={{ background: ["#e0362c", "#1f8a52", "#2563eb"][i % 3], animationDelay: i * -0.2 + "s" }} />)}</div></div>
    <div><b>হাঁড়ি ভাঙো</b><div className="mt-2 flex justify-center gap-3">{prizes.map((p, i) => <button key={p} aria-label="হাঁড়ি" disabled={broken.includes(i)} onClick={() => { setBroken([...broken, i]); setPrize(p); }} className={`sn-pot ${broken.includes(i) ? "broken" : ""}`} />)}</div>
      <p className="mt-2 font-bold">{prize}</p>{broken.length === 5 && <button className="underline" onClick={() => { setBroken([]); setPrize(""); }}>নতুন হাঁড়ি</button>}</div>
    <div><b>নাগরদোলা</b><div className="relative mx-auto my-3 h-40 w-40 rounded-full border-4 border-current transition-transform duration-[2500ms] ease-out" style={{ transform: `rotate(${turn}deg)` }}>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className="absolute left-1/2 top-1/2 -ml-3 -mt-3 h-6 w-6 rounded-md" style={{ background: i % 2 ? "#e0362c" : "#1f8a52", transform: `rotate(${i * 60}deg) translateY(-78px)` }} />)}</div><button className={gold} onClick={() => setTurn(turn + 720)}>ঘোরাও</button></div>
    <div><b>পান্তার থালা সাজাও</b><div className="mx-auto my-3 flex h-32 w-32 flex-wrap content-center justify-center gap-1 rounded-full border-8 border-[#b5521c] bg-[#e9dcc0] p-2">{plate.map((n) => <i key={n} title={food[n][0]} className="sn-food h-8 w-8 rounded-full border border-black/20" style={{ background: food[n][1] }} />)}</div>
      <div className="flex flex-wrap justify-center gap-2">{food.map(([n], i) => <button key={n} onClick={() => setPlate(plate.includes(i) ? plate.filter((x) => x !== i) : [...plate, i])} className={`rounded-full border-2 px-3 py-1 text-sm ${plate.includes(i) ? "bg-[var(--color-marigold)] text-black" : ""}`}>{n}</button>)}</div>
      {plate.length === 5 && <><Celebrate text="থালা সাজানো শেষ, শুভ নববর্ষ!" /><p className="mt-2 font-bold">বৈশাখী থালা তৈরি!</p></>}</div>
  </div>;
}

const SCENES = {
  newyear: ["শুভ ইংরেজি নববর্ষ", () => <NewYear />],
  winter: ["শীতের শুভেচ্ছা", () => <><p>বরফের ওপর আঙুল টানো</p><Board frost /></>],
  spring: ["বসন্তের শুভেচ্ছা", () => <Sky colors={["#f59ac0", "#ffb38a", "#fff"]} hint="ট্যাপ করে ফুল ফোটাও" />],
  summer: ["গ্রীষ্মের শুভেচ্ছা", () => <Sky colors={["#e8361f", "#ff7a1a"]} hint="ট্যাপ করে কৃষ্ণচূড়া ঝরাও" />],
  monsoon: ["বর্ষার শুভেচ্ছা", () => <Sky colors={["#5b9be8", "#bfe0ff"]} hint="ট্যাপ করে পানিতে ছিটা দাও, আঙুল রাখলে ছাতা খুলবে" />],
  autumn: ["শরতের শুভেচ্ছা", () => <><p>মেঘ টেনে সরাও</p><Clouds /></>],
  hemanta: ["হেমন্তের শুভেচ্ছা", () => <Leaves />],
  feb21: ["অমর একুশে", () => <Tribute />],
  mar26: ["মহান স্বাধীনতা দিবস", () => <><div className="sn-sun mx-auto h-20 w-20 rounded-full bg-[#f42a41]" /><Lamps /></>],
  apr14: ["শুভ নববর্ষ", () => <><Mela /><p>আলপনা আঁকো</p><Board /><Kite /></>],
  dec16: ["মহান বিজয় দিবস", () => <><Sky colors={["#f42a41", "#1fbf7a"]} hint="আকাশে ট্যাপ করে আতশবাজি ফোটাও" /><MiniQuiz /></>],
  eid: ["ঈদ মোবারক", () => <Eid />],
};

export function Scene({ mode }) {
  if (!SCENES[mode]) return null;
  const [title, Body] = SCENES[mode];
  return <div className="space-y-4 rounded-3xl border-2 border-[var(--color-marigold)] bg-white p-5 text-center shadow-lg"><h2 className="ag-head text-3xl font-extrabold">{title}</h2><Body /><Card key={mode} title={title} /></div>;
}
