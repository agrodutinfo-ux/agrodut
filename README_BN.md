# অগ্রদূত ওয়েবসাইট — সেটআপ
1. নতুন Google Sheet খুলে Extensions → Apps Script-এ `apps-script/Code.gs` পেস্ট করুন।
2. `setup` ফাংশন একবার Run করে অনুমতি দিন। Execution log-এ `superadmin`-এর পাসওয়ার্ড আসবে (একবারই)।
3. Deploy → Web app → Execute as: Me, Access: Anyone। URL কপি করুন।
4. `.env.example` কপি করে `.env` বানিয়ে `VITE_API_URL` বসান।
5. `npm install && npm run build` — `dist/` হোস্ট করুন (হোস্টে `VITE_API_URL` env দিন)।
6. অ্যাডমিন: `/system-3212/admin-panel/login`

রোল: super = সব; admin = কন্টেন্ট + আবেদন/বার্তা; editor = শুধু কন্টেন্ট।
Code.gs বদলালে Deploy → Manage deployments → New version দিন।
