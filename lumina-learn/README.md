# 🧠 Lumina Learn — Personal Learning Companion

Your personal AI-powered tutor built on Claude. Teaches any topic, quizzes you, saves notes, and searches the web in real time.

---

## 🚀 Quick Setup (5 minutes)

### Step 1 — Add your API key
Open `src/App.jsx` and find line 9:
```js
const ANTHROPIC_API_KEY = "sk-ant-PASTE-YOUR-KEY-HERE";
```
Replace with your real key from https://console.anthropic.com

### Step 2 — Install & run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173 in your browser ✅

---

## ☁️ Deploy to Vercel (free)

### Option A — Vercel CLI
```bash
npm install -g vercel
vercel
```
Follow the prompts. Done! You'll get a live URL like `lumina-learn.vercel.app`

### Option B — GitHub + Vercel (recommended)
1. Push this folder to a GitHub repo
2. Go to vercel.com → Import Project → select your repo
3. Vercel auto-detects Vite — just click Deploy

---

## 📱 Install as App on Phone

Once deployed on Vercel:
- **Android (Chrome):** Open your URL → tap ⋮ menu → "Add to Home Screen"
- **iPhone (Safari):** Open your URL → tap Share → "Add to Home Screen"

It'll appear as a proper app icon on your home screen! 🎉

---

## 🔐 Keep your API key safe

⚠️ Never commit your real API key to a public GitHub repo.
Use Vercel's Environment Variables instead:
1. Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add: `VITE_ANTHROPIC_KEY` = your key
3. In `App.jsx`, change line 9 to:
```js
const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_KEY;
```

---

Built with React + Vite + Claude API 🤖
