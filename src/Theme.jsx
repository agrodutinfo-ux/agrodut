import { useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const root = document.documentElement;
  const [theme, setTheme] = useState(root.dataset.theme || "light");
  function toggle(e) {
    const next = theme === "dark" ? "light" : "dark";
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--tx", r.x + r.width / 2 + "px");
    root.style.setProperty("--ty", r.y + r.height / 2 + "px");
    const apply = () => { root.dataset.theme = next; setTheme(next); try { localStorage.setItem("agrodut_theme", next); } catch { /* সেভ না হলেও চলবে */ } };
    document.startViewTransition ? document.startViewTransition(apply) : apply();
  }
  return <button type="button" onClick={toggle} className="th" aria-label={theme === "dark" ? "লাইট থিম চালু করো" : "ডার্ক থিম চালু করো"}><span>{theme === "dark" ? <Moon size={16} color="#2b2f6b" /> : <Sun size={16} color="#7a4a00" />}</span></button>;
}
