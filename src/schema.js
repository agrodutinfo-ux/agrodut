import { MODES } from "./Season";
// অ্যাডমিন মডিউল: [ফিল্ড, লেবেল, ধরন, অপশন]
const T = (k, l, t = "text", o) => ({ k, l, t, o });
const base = [T("order", "ক্রম", "number"), T("active", "দৃশ্যমান", "check")];
const title = T("title", "শিরোনাম"), image = T("image", "ছবি", "image"), text = T("text", "সংক্ষিপ্ত বিবরণ", "textarea"), details = T("details", "বিস্তারিত", "textarea"), url = T("url", "লিংক"), date = T("date", "তারিখ", "date"), category = T("category", "ক্যাটাগরি");
const status = T("status", "অবস্থা", "select", ["Upcoming", "Ongoing", "Completed"]);
const program = [image, title, text, details, category, status, T("registration", "রেজিস্ট্রেশন অবস্থা"), date, T("deadline", "শেষ তারিখ", "date"), url, T("featured", "হোমে দেখাও", "check"), ...base];
export const SCHEMA = {
  settings: ["ওয়েবসাইট, হিরো ও যোগাযোগ", [T("heroTitle", "হিরো শিরোনাম"), T("heroText", "হিরো বিবরণ", "textarea"), T("heroImage", "হিরো ব্যাকগ্রাউন্ড", "image"), T("season", "ঋতুর সাজ (auto = তারিখ দেখে)", "select", MODES), T("intensity", "ঝরার পরিমাণ", "select", ["low", "medium", "high"]), T("eidDates", "ঈদের তারিখ (2027-03-10, ... কমা দিয়ে)"), T("daysBefore", "বিশেষ দিনের কত দিন আগে থেকে সাজ", "number"), T("marquee", "চলমান ফিতার শব্দ (কমা দিয়ে)"), T("logo", "লোগো", "image"), T("exploreText", "প্রোগ্রাম বাটনের লেখা"), T("joinText", "Join বাটনের লেখা"), T("footerText", "ফুটার পরিচিতি", "textarea"), T("email", "ইমেইল"), T("phone", "ফোন"), T("facebook", "Facebook"), T("youtube", "YouTube"), T("otherSocial", "অন্যান্য লিংক"), T("seoDescription", "সার্চ বিবরণ (SEO)", "textarea"), T("texts", "মেনু/বাটন/শিরোনামের লেখা বদল (প্রতি লাইনে: পুরনো=নতুন)", "textarea")]],
  sections: ["হোম সেকশন", [T("key", "কী (বদলাবেন না)"), title, ...base]],
  posters: ["ফ্লোটিং পোস্টার", [image, title, text, url, T("program", "সংশ্লিষ্ট প্রোগ্রাম"), T("duration", "সেকেন্ড", "number"), ...base]],
  courses: ["কোর্স", program], competitions: ["প্রতিযোগিতা", program],
  works: ["আমাদের কাজ", [T("image", "পোস্টার / প্রধান ছবি", "image"), title, text, T("details", "বিস্তারিত (About)", "textarea"), category, date, T("location", "স্থান"), url, T("photos", "আরও ছবি", "images"), T("featured", "হোমে দেখাও", "check"), ...base]],
  members: ["সদস্য", [image, T("title", "পূর্ণ নাম"), T("designation", "পদবি"), category, text, details, url, T("featured", "হোমে দেখাও", "check"), ...base]],
  events: ["ইভেন্ট", [image, title, text, details, date, T("location", "স্থান"), T("photos", "ইভেন্টের ছবি", "images"), category, status, url, ...base]],
  notices: ["নোটিশ", [title, details, date, category, image, T("url", "সংযুক্তি লিংক"), T("featured", "পিন করুন", "check"), ...base]],
  gallery: ["গ্যালারি", [image, title, category, ...base]],
  hall: ["হল অফ ফেম ও অর্জন", [image, T("title", "নাম"), T("designation", "অর্জন"), category, T("year", "সাল"), text, ...base]],
  stats: ["পরিসংখ্যান", [title, T("value", "সংখ্যা"), ...base]],
  challenges: ["ডেইলি ব্রেইন চ্যালেঞ্জ", [T("title", "প্রশ্ন"), T("options", "অপশন (প্রতি লাইনে একটি)", "textarea"), T("answer", "সঠিক উত্তর (হুবহু)"), T("details", "ব্যাখ্যা", "textarea"), category, date, ...base]],
  quizzes: ["গেম অ্যারেনার কুইজ", [T("title", "প্রশ্ন"), T("options", "অপশন (প্রতি লাইনে একটি)", "textarea"), T("answer", "সঠিক উত্তর (হুবহু)"), T("details", "ব্যাখ্যা", "textarea"), category, ...base]],
  resources: ["একাডেমিক সহায়তা", [image, title, text, details, category, url, ...base]],
  facts: ["ফ্যাক্ট অফ দ্য ডে", [text, date, ...base]],
  topics: ["ব্রেইনস্টর্মিং টপিক", [title, category, ...base]],
  faq: ["FAQ", [T("title", "প্রশ্ন"), T("details", "উত্তর", "textarea"), ...base]],
  partners: ["সহযোগী", [image, title, text, url, ...base]],
  pages: ["About / Privacy / Terms", [T("slug", "পেজ", "select", ["about", "privacy", "terms"]), title, details, image, ...base]],
  fields: ["ফর্ম বিল্ডার", [T("form", "ফর্ম", "select", ["join", "contact"]), T("label", "ফিল্ডের নাম"), T("type", "ধরন", "select", ["text", "textarea", "email", "tel", "select", "radio", "checkbox", "date", "file"]), T("options", "অপশন (কমা দিয়ে)"), T("placeholder", "প্লেসহোল্ডার"), T("help", "বর্ণনা"), T("required", "আবশ্যক", "check"), ...base]],
  admins: ["অ্যাডমিন অ্যাকাউন্ট", [T("username", "ইউজারনেম"), T("password", "নতুন পাসওয়ার্ড", "password"), T("role", "রোল", "select", ["editor", "admin", "super"])]],
};
