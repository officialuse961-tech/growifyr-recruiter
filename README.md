# Growifyr Recruiter

AI-powered BDM recruiting tool for Growifyr's performance-based lead gen model.

---

## Deploy to Vercel (3 steps)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "initial commit"
gh repo create growifyr-recruiter --public --push
```

### 2. Import on Vercel
- Go to [vercel.com/new](https://vercel.com/new)
- Import your GitHub repo
- Vercel will auto-detect Next.js — no build config needed

### 3. Add your API key
In Vercel → **Project Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` |

Redeploy once the env var is saved. Done.

---

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your key to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## File structure

```
├── components/
│   └── GrowifyrRecruiter.jsx   # Main UI component
├── pages/
│   ├── api/
│   │   └── chat.js             # Server-side Anthropic proxy (keeps API key safe)
│   └── index.js                # Entry point
├── .env.example                # Env var template
├── next.config.js
└── package.json
```

## Why the API proxy?
The `/api/chat` route keeps your `ANTHROPIC_API_KEY` server-side only.
It never gets exposed to the browser. Direct browser → Anthropic calls would
leak your key and hit CORS errors.
