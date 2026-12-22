import { toDirectImageUrl } from "./image";
const URL_ = import.meta.env.VITE_API_URL || "";
export const img = toDirectImageUrl;
export async function call(body) {
  if (!URL_) throw new Error(".env ফাইলে VITE_API_URL বসান");
  const res = await fetch(URL_, body && { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error);
  return j.data;
}
export const safeLink = (u) => (/^(https?:|mailto:|tel:|\/)/i.test(u || "") ? u : undefined);
export const sorted = (a = []) => [...a].sort((x, y) => (Number(x.order) || 0) - (Number(y.order) || 0));
