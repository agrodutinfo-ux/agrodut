import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
const gold = "rounded-full bg-[var(--color-marigold)] px-6 py-3 font-bold text-[var(--color-ink-dark)] transition hover:scale-105";

export function Install({ t }) {
  const [, ready] = useState(0), [help, setHelp] = useState(false);
  useEffect(() => { const f = () => ready((n) => n + 1); window.addEventListener("installready", f); window.addEventListener("appinstalled", f); return () => { window.removeEventListener("installready", f); window.removeEventListener("appinstalled", f); }; }, []);
  if (window.matchMedia("(display-mode: standalone)").matches) return null;
  async function install() {
    const e = window.installEvent;
    if (!e) return setHelp(true);
    e.prompt(); await e.userChoice; window.installEvent = null; ready((n) => n + 1);
  }
  return (
    <div id="app" className="ar grid items-center gap-6 text-center md:grid-cols-[auto_1fr] md:text-left">
      <img src="/images/icon-192.png" alt="" className="mx-auto h-28 w-28 rounded-3xl shadow-2xl" style={{ animation: "ag-float 4s ease-in-out infinite" }} />
      <div>
        <h2 className="text-3xl font-extrabold">{t("অগ্রদূত অ্যাপ")}</h2>
        <p className="my-3">{t("ব্রাউজার থেকেই ইনস্টল করো, হোম স্ক্রিন থেকে এক ট্যাপে খোলো।")}</p>
        <button className={gold} onClick={install}><Download size={18} className="mr-2 inline" />{t("অ্যাপ ইনস্টল করো")}</button>
        {help && <p className="mt-3 text-sm">Android / কম্পিউটার: ব্রাউজারের মেনু (⋮) → “Install app” বা “Add to Home screen”।<br />iPhone: Safari-তে Share বাটন → “Add to Home Screen”।</p>}
      </div>
    </div>
  );
}

export function Share() {
  const [open, setOpen] = useState(false), [copied, setCopied] = useState(false);
  const url = window.location.origin + window.location.pathname, u = encodeURIComponent(url);
  const item = "block w-full rounded-xl border border-[var(--color-paper-line)] p-3 font-bold transition hover:bg-[var(--color-marigold)]";
  return <>
    <button aria-label="শেয়ার করো" onClick={() => { setOpen(true); setCopied(false); }} className="fixed bottom-20 right-4 z-30 h-11 w-11 rounded-full bg-[var(--color-marigold)] text-xl shadow-lg"><Share2 className="mx-auto" size={20} /></button>
    {open && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
      <div className="ag-in w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="space-y-2 rounded-3xl bg-white p-5 text-center">
          <img src="/images/icon-192.png" alt="" className="mx-auto h-16 w-16 rounded-full" />
          <p className="font-display text-lg font-bold">অগ্রদূত শেয়ার করো</p>
          <p className="break-all text-xs opacity-70">{url}</p>
          {navigator.share && <button className={item} onClick={() => navigator.share({ title: document.title, url }).catch(() => {})}>আরও অ্যাপে শেয়ার</button>}
          <a className={item} target="_blank" rel="noreferrer" href={"https://www.facebook.com/sharer/sharer.php?u=" + u}>Facebook</a>
          <a className={item} target="_blank" rel="noreferrer" href={"https://wa.me/?text=" + u}>WhatsApp</a>
          <button className={item} onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true))}>{copied ? "✓ কপি হয়েছে" : "লিংক কপি"}</button>
          <button className="pt-1 text-sm underline" onClick={() => setOpen(false)}>বন্ধ করো</button>
        </div>
      </div>
    </div>}
  </>;
}
