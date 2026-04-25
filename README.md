# 🏚️ Bid & Find

A mobile-style storage unit auction game built with React.

---

## 🚀 Deploy to Vercel (Free — Recommended)

### Step 1 — Install Node.js
Download from https://nodejs.org (choose the LTS version)

### Step 2 — Set up the project
Open your terminal and run:
```bash
cd bid-and-find
npm install
```

### Step 3 — Test locally (optional)
```bash
npm start
```
Opens the game at http://localhost:3000

### Step 4 — Push to GitHub
1. Go to https://github.com and create a free account if needed
2. Click **New Repository**, name it `bid-and-find`, click **Create**
3. Run these commands in your terminal:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/bid-and-find.git
git push -u origin main
```

### Step 5 — Deploy on Vercel
1. Go to https://vercel.com and sign up free with your GitHub account
2. Click **Add New Project**
3. Import your `bid-and-find` repo
4. Click **Deploy** — no settings needed, Vercel auto-detects React

✅ Your game will be live at: `https://bid-and-find.vercel.app`

---

## 🌐 Alternative: Netlify Drop (no account needed)

1. Run `npm run build` in your terminal
2. Go to https://netlify.com/drop
3. Drag the `/build` folder onto the page
4. Instant live link!

---

## 📁 Project Structure

```
bid-and-find/
├── public/
│   └── index.html        # HTML shell
├── src/
│   ├── index.js          # React entry point
│   └── App.js            # The entire game
├── package.json          # Dependencies
└── README.md             # This file
```

---

## 🎮 Game Features

- 3 auction tiers unlocked by leveling up
- 10 ranks from Curious Lurker → Storage King
- XP system with level-up celebrations
- 3 rival bidders with unique personalities
- Excavation mechanic to reveal items
- Stats dashboard
