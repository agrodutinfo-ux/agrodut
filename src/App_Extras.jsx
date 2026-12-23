import { useEffect, useState } from "react";
import { Download } from "lucide-react";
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
      <img src="/images/app-192.png" alt="" className="mx-auto h-28 w-28 rounded-full shadow-2xl" style={{ animation: "ag-float 4s ease-in-out infinite" }} />
      <div>
        <h2 className="text-3xl font-extrabold">{t("অগ্রদূত অ্যাপ")}</h2>
        <p className="my-3">{t("ব্রাউজার থেকেই ইনস্টল করো, হোম স্ক্রিন থেকে এক ট্যাপে খোলো।")}</p>
        <button className={gold} onClick={install}><Download size={18} className="mr-2 inline" />{t("অ্যাপ ইনস্টল করো")}</button>
        {help && <p className="mt-3 text-sm">Android / কম্পিউটার: ব্রাউজারের মেনু (⋮) → “Install app” বা “Add to Home screen”।<br />iPhone: Safari-তে Share বাটন → “Add to Home Screen”।</p>}
      </div>
    </div>
  );
}

