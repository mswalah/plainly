# Plainly

Plainly rewrites dense, confusing text — medical forms, leases, government letters, insurance documents — into plain language anyone can understand. It preserves every date, deadline, and dollar amount while stripping out the jargon, reads the result aloud, and explains the tricky words it had to leave in.

Built for **Next Byte Hacks V3**.

## Why this exists

Roughly 1 in 5 adults read below a 5th-grade level, and most of the paperwork that controls people's lives — medical consent forms, eviction notices, benefit letters — is written for lawyers, not for them. Plainly doesn't replace a professional's advice; it makes the text itself legible, so people can understand what they're being asked to sign, pay, or do before they ask for help.

## Features

- **Live before/after slider** — drag to compare the original and simplified text side by side, the product demonstrating itself.
- **Three reading levels** — Everyday, Simple, and Very Simple, tuned to roughly 8th, 5th, and 3rd grade reading levels.
- **Jargon glossary** — pulls out the hardest terms left in the text and defines them in one sentence each.
- **Read aloud** — uses the browser's built-in text-to-speech, no extra API or cost.
- **Accessibility controls** — adjustable text size, a dyslexia-friendly font toggle (Atkinson Hyperlegible), and a high-contrast mode.
- **Local history** — your last 10 simplifications are saved in your browser (no account, no database).

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Framer Motion
- OpenRouter API calling `anthropic/claude-sonnet-4-5`
- Browser SpeechSynthesis API (no extra service needed)

No database is required — this keeps setup to two steps for anyone reviewing the project.

---

## Setup (local)

**1. Install dependencies**

```bash
npm install
```

**2. Add your API key**

Get a free key at [openrouter.ai/keys](https://openrouter.ai/keys), then:

```bash
cp .env.example .env.local
```

Open `.env.local` and paste your key:

```
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx
```

**3. Run it**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying (for your submission link)

The fastest path is Vercel, since this is a Next.js app:

1. Push this repo to GitHub (see step-by-step guide below).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. When prompted for environment variables, add `OPENROUTER_API_KEY` with your key.
4. Click Deploy. You'll get a live `.vercel.app` URL in about a minute.

---

## Project structure

```
plainly/
├── app/
│   ├── api/simplify/route.ts   # calls OpenRouter, returns plain text + jargon as JSON
│   ├── layout.tsx              # fonts + metadata
│   ├── page.tsx                # the whole app UI lives here
│   └── globals.css
├── components/
│   ├── ClaritySlider.tsx       # the draggable before/after comparison
│   ├── AccessibilityBar.tsx    # font size, dyslexic font, contrast, read aloud
│   └── JargonList.tsx          # glossary cards
├── lib/
│   └── levels.ts                # reading level definitions + the system prompt
├── .env.example
└── package.json
```

---

# Step-by-step: from this code to a winning Devpost submission

## 1. Get the code into your own GitHub repo

```bash
# inside the plainly/ folder
git init
git add .
git commit -m "Initial commit: Plainly"
```

Create a new empty repo on GitHub (no README, no .gitignore — you already have one), then:

```bash
git remote add origin https://github.com/mswalah/plainly.git
git branch -M main
git push -u origin main
```

## 2. Run it locally and test the real flow

- Click one of the three sample buttons (Medical form / Lease notice / Government letter) so you don't need a real document on hand.
- Try all three reading levels on the same text — this is a strong thing to show in your demo video, since it proves the AI is actually adapting, not just paraphrasing once.
- Toggle high contrast and the dyslexia-friendly font, and use Read Aloud — accessibility features are part of what you're being judged on (UI/UX), so don't skip them in the demo.

## 3. Deploy it

Follow the Vercel steps above. Test the live URL before recording anything — a broken live demo is one of the most common reasons strong projects lose points.

## 4. Record your demo video (1–3 minutes)

A structure that works well for this kind of project:

1. **0:00–0:20** — The problem in one sentence: dense, jargon-heavy documents shut people out, and tell them who specifically (elderly readers, ESL speakers, people with disabilities, anyone without a lawyer on call).
2. **0:20–1:30** — Screen recording: paste a sample, hit "Make it plain," drag the clarity slider, switch reading levels, click Read Aloud, toggle high contrast.
3. **1:30–2:00** — Point out that dates/dollar amounts/obligations are preserved (paste something with a deadline in it and show it survives simplification — this answers the "is this just dumbing things down dangerously" objection before a judge asks it).
4. **2:00–2:30** — Quick mention of stack and what you'd build next (see below).

Use any free screen recorder (OBS, Loom, or your OS's built-in recorder).

## 5. Take your screenshots

Grab at least 2–3 of:

- The hero/landing view
- The clarity slider mid-drag, showing both original and plain text
- The jargon glossary populated
- High contrast mode or the dyslexia font toggle active

## 6. Write the Devpost page

**What it does:** Plainly takes dense, jargon-heavy text — medical forms, leases, government notices — and rewrites it in plain language at a reading level you choose, without dropping any dates, dollar amounts, or obligations. It also reads the result aloud and explains the hardest remaining terms.

**The problem it solves:** Roughly 1 in 5 adults read below a 5th-grade level. The documents that affect people most — medical consent, eviction notices, benefit letters — are written for professionals, not for the people who have to act on them. Plainly closes that gap without requiring a lawyer, a doctor, or a translator on standby.

**Tools used:** Next.js, TypeScript, Tailwind CSS, Framer Motion, OpenRouter (Claude Sonnet 4.5), browser SpeechSynthesis API, deployed on Vercel.

**Challenges:** Getting the model to simplify language without simplifying meaning — an early version was dropping deadlines and dollar amounts, which is genuinely dangerous for this use case. Fixed it by being explicit in the system prompt about which facts are never allowed to change, and by asking for structured JSON output so the app can verify it got both a rewrite and a glossary back.

**What you learned:** (write this part yourself, honestly — judges can tell when this section is generic. What actually surprised you while building?)

**What's next:** OCR support so people can photograph a paper document instead of typing it; a browser extension that simplifies text directly on government and insurance websites; multi-language output for non-English speakers.

## 7. Submit before the deadline

Deadline: **16 Jul 2026, 2:30am GMT+5:30**. Submit a few hours early — Devpost and GitHub both have occasional last-minute slowdowns near hackathon deadlines, and a late submission isn't judged at all regardless of quality.

## 8. Optional, but worth doing if you have time left

- Add 2-3 more sample documents to the demo (a school permission slip, a phone contract) — more variety makes the "Impact" pitch stronger.
- Add a simple word-count or "reading time saved" stat after simplifying — small touches like this read as polish to judges scoring UI/UX.
- If you want OCR (photo-to-text) before the deadline, `tesseract.js` runs entirely in the browser and needs no new backend.
