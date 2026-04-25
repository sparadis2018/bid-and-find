import { useState, useEffect, useRef } from "react";

// ─── PROGRESSION CONFIG ───────────────────────────────────────────────────────
const RANKS = [
  { level: 1,  title: "Curious Lurker",    emoji: "👀", xpNeeded: 0    },
  { level: 2,  title: "Bargain Hunter",    emoji: "🛒", xpNeeded: 200  },
  { level: 3,  title: "Storage Rat",       emoji: "🐀", xpNeeded: 500  },
  { level: 4,  title: "Junk Whisperer",    emoji: "🗣️", xpNeeded: 900  },
  { level: 5,  title: "Seasoned Picker",   emoji: "⛏️", xpNeeded: 1400 },
  { level: 6,  title: "Treasure Hound",    emoji: "🐕", xpNeeded: 2000 },
  { level: 7,  title: "Auction Shark",     emoji: "🦈", xpNeeded: 2800 },
  { level: 8,  title: "Vault Breaker",     emoji: "🔓", xpNeeded: 3800 },
  { level: 9,  title: "Legend of the Lot", emoji: "🏆", xpNeeded: 5000 },
  { level: 10, title: "Storage King",      emoji: "👑", xpNeeded: 7000 },
];

function getRank(xp) {
  let rank = RANKS[0];
  for (const r of RANKS) { if (xp >= r.xpNeeded) rank = r; }
  return rank;
}
function getNextRank(xp) {
  return RANKS.find(r => r.xpNeeded > xp) || null;
}
function getXpProgress(xp) {
  const cur = getRank(xp);
  const next = getNextRank(xp);
  if (!next) return 100;
  return Math.floor(((xp - cur.xpNeeded) / (next.xpNeeded - cur.xpNeeded)) * 100);
}

// ─── UNIT POOLS BY TIER ───────────────────────────────────────────────────────
const UNIT_POOLS = {
  1: [
    { id: "t1a", peek: "📦🪑📺", tier: 1, minBid: 80, contents: [
      { name: "Vintage TV",   value: 120, emoji: "📺", junk: false },
      { name: "Old Chair",    value: 45,  emoji: "🪑", junk: false },
      { name: "Broken Lamp",  value: 5,   emoji: "💡", junk: true  },
      { name: "Mystery Box",  value: 200, emoji: "📦", junk: false },
      { name: "Rusty Bike",   value: 30,  emoji: "🚲", junk: true  },
    ]},
    { id: "t1b", peek: "🧸🕰️🪣", tier: 1, minBid: 100, contents: [
      { name: "Antique Clock",  value: 600, emoji: "🕰️", junk: false },
      { name: "Stuffed Bear",   value: 15,  emoji: "🧸", junk: true  },
      { name: "Old Bucket",     value: 2,   emoji: "🪣", junk: true  },
      { name: "Baseball Cards", value: 250, emoji: "🃏", junk: false },
      { name: "Broken Radio",   value: 8,   emoji: "📻", junk: true  },
    ]},
    { id: "t1c", peek: "🔧🥊🎮", tier: 1, minBid: 60, contents: [
      { name: "Power Drill",   value: 90,  emoji: "🔧", junk: false },
      { name: "Boxing Gloves", value: 40,  emoji: "🥊", junk: false },
      { name: "Old Console",   value: 150, emoji: "🎮", junk: false },
      { name: "Broken Fan",    value: 3,   emoji: "💨", junk: true  },
      { name: "Torn Shirt",    value: 1,   emoji: "👕", junk: true  },
    ]},
  ],
  2: [
    { id: "t2a", peek: "🎸🎨🛋️", tier: 2, minBid: 200, contents: [
      { name: "Guitar",         value: 350, emoji: "🎸", junk: false },
      { name: "Oil Painting",   value: 500, emoji: "🎨", junk: false },
      { name: "Ratty Couch",    value: 10,  emoji: "🛋️", junk: true  },
      { name: "Old Magazines",  value: 5,   emoji: "📰", junk: true  },
      { name: "Gold Watch",     value: 800, emoji: "⌚", junk: false },
    ]},
    { id: "t2b", peek: "💻🖼️📚", tier: 2, minBid: 300, contents: [
      { name: "Laptop",         value: 400,  emoji: "💻", junk: false },
      { name: "Framed Art",     value: 180,  emoji: "🖼️", junk: false },
      { name: "Books",          value: 20,   emoji: "📚", junk: false },
      { name: "Broken Phone",   value: 5,    emoji: "📱", junk: true  },
      { name: "Diamond Ring",   value: 1200, emoji: "💍", junk: false },
    ]},
    { id: "t2c", peek: "🎷🪆🗿", tier: 2, minBid: 250, contents: [
      { name: "Saxophone",      value: 700,  emoji: "🎷", junk: false },
      { name: "Matryoshka Set", value: 300,  emoji: "🪆", junk: false },
      { name: "Stone Statue",   value: 450,  emoji: "🗿", junk: false },
      { name: "Mildewed Rug",   value: 5,    emoji: "🟫", junk: true  },
      { name: "Dented Trophy",  value: 15,   emoji: "🏆", junk: true  },
    ]},
  ],
  3: [
    { id: "t3a", peek: "💎🏺🎻", tier: 3, minBid: 800, contents: [
      { name: "Loose Diamonds", value: 2000, emoji: "💎", junk: false },
      { name: "Ming Vase",      value: 3500, emoji: "🏺", junk: false },
      { name: "Stradivarius",   value: 5000, emoji: "🎻", junk: false },
      { name: "Faded Curtains", value: 10,   emoji: "🪟", junk: true  },
      { name: "Mold Samples",   value: 1,    emoji: "🧫", junk: true  },
    ]},
    { id: "t3b", peek: "🥇🗡️📜", tier: 3, minBid: 1000, contents: [
      { name: "Gold Medal",       value: 1800, emoji: "🥇", junk: false },
      { name: "Civil War Sword",  value: 4000, emoji: "🗡️", junk: false },
      { name: "Ancient Scroll",   value: 2500, emoji: "📜", junk: false },
      { name: "Rat Nest",         value: 0,    emoji: "🐀", junk: true  },
      { name: "Empty Bottles",    value: 2,    emoji: "🍾", junk: true  },
    ]},
  ],
};

const TIER_UNLOCK = { 1: 1, 2: 3, 3: 6 };
const TIER_LABELS = { 1: "Street Finds", 2: "Suburban Stash", 3: "High Roller Vault" };
const TIER_COLORS = { 1: "#c49a50", 2: "#7bc4e8", 3: "#d4af37" };

const RIVALS = [
  { name: "Big Mike",      emoji: "🤠", style: "aggressive", multiplier: 1.3  },
  { name: "Careful Carol", emoji: "🧐", style: "cautious",   multiplier: 0.85 },
  { name: "Lucky Lou",     emoji: "🎲", style: "random",     multiplier: null },
];

function getRivalBid(rival, minBid, playerBid) {
  let base;
  if (rival.style === "aggressive") base = Math.floor(minBid * rival.multiplier);
  else if (rival.style === "cautious") base = Math.floor(minBid * rival.multiplier);
  else base = Math.floor(minBid * (0.7 + Math.random() * 0.9));
  if (playerBid && Math.random() > 0.4) {
    base = Math.floor(playerBid * (0.95 + Math.random() * 0.2));
  }
  return base;
}

function calcXpAward(profit, itemsFound) {
  return 50 + Math.floor(profit / 10) + itemsFound * 10;
}

const SCREENS = { LOBBY: "lobby", PEEK: "peek", BID: "bid", EXCAVATE: "excavate", SELL: "sell", RESULTS: "results", LEVELUP: "levelup", STATS: "stats" };

export default function BidAndFind() {
  const [screen, setScreen]               = useState(SCREENS.LOBBY);
  const [cash, setCash]                   = useState(1000);
  const [xp, setXp]                       = useState(0);
  const [round, setRound]                 = useState(1);
  const [totalEarned, setTotalEarned]     = useState(0);
  const [unitsWon, setUnitsWon]           = useState(0);
  const [bestHaul, setBestHaul]           = useState(0);
  const [selectedUnit, setSelectedUnit]   = useState(null);
  const [playerBid, setPlayerBid]         = useState("");
  const [rivalBids, setRivalBids]         = useState([]);
  const [bidResult, setBidResult]         = useState(null);
  const [revealedItems, setRevealedItems] = useState([]);
  const [excavating, setExcavating]       = useState(false);
  const [peekTimer, setPeekTimer]         = useState(3);
  const [sellItems, setSellItems]         = useState([]);
  const [message, setMessage]             = useState("");
  const [availableUnits, setAvailableUnits] = useState([]);
  const [xpGained, setXpGained]           = useState(0);
  const [levelUpRank, setLevelUpRank]     = useState(null);
  const [prevRank, setPrevRank]           = useState(null);
  const timerRef = useRef(null);

  const rank = getRank(xp);
  const nextRank = getNextRank(xp);
  const xpPct = getXpProgress(xp);
  const unlockedTiers = Object.entries(TIER_UNLOCK)
    .filter(([tier, lvl]) => rank.level >= lvl)
    .map(([tier]) => parseInt(tier));

  useEffect(() => {
    const pool = unlockedTiers.flatMap(t => UNIT_POOLS[t]);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    setAvailableUnits(shuffled);
  }, [round, rank.level]);

  useEffect(() => {
    if (screen === SCREENS.PEEK) {
      setPeekTimer(3);
      timerRef.current = setInterval(() => {
        setPeekTimer(t => {
          if (t <= 1) { clearInterval(timerRef.current); setScreen(SCREENS.BID); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [screen]);

  function selectUnit(unit) {
    setSelectedUnit(unit);
    setPlayerBid("");
    setRevealedItems([]);
    setSellItems([]);
    setScreen(SCREENS.PEEK);
  }

  function submitBid() {
    const bid = parseInt(playerBid);
    if (!bid || bid < selectedUnit.minBid) { setMessage(`Min bid $${selectedUnit.minBid}!`); setTimeout(() => setMessage(""), 2000); return; }
    if (bid > cash) { setMessage("Not enough cash!"); setTimeout(() => setMessage(""), 2000); return; }
    const rivals = RIVALS.map(r => ({ ...r, bid: getRivalBid(r, selectedUnit.minBid, bid) }));
    setRivalBids(rivals);
    const highestRival = Math.max(...rivals.map(r => r.bid));
    if (bid > highestRival) { setBidResult("won"); setCash(c => c - bid); setUnitsWon(u => u + 1); }
    else { setBidResult("lost"); }
    setScreen(SCREENS.RESULTS);
  }

  function digItem() {
    if (excavating) return;
    const remaining = selectedUnit.contents.filter(item => !revealedItems.find(r => r.name === item.name));
    if (remaining.length === 0) return;
    setExcavating(true);
    setTimeout(() => {
      const pick = remaining[Math.floor(Math.random() * remaining.length)];
      setRevealedItems(prev => [...prev, pick]);
      setExcavating(false);
    }, 600);
  }

  function sellAll() {
    const profit = sellItems.reduce((sum, i) => sum + i.value, 0);
    const earned = calcXpAward(profit, revealedItems.length);
    setTotalEarned(t => t + profit);
    setCash(c => c + profit);
    if (profit > bestHaul) setBestHaul(profit);
    const oldRank = getRank(xp);
    const newXp = xp + earned;
    const newRank = getRank(newXp);
    setXpGained(earned);
    setXp(newXp);
    if (newRank.level > oldRank.level) {
      setPrevRank(oldRank);
      setLevelUpRank(newRank);
      setTimeout(() => setScreen(SCREENS.LEVELUP), 300);
    } else {
      setMessage(`+$${profit}  ✨ +${earned} XP`);
      setTimeout(() => { setMessage(""); doNextRound(); }, 2000);
    }
  }

  function doNextRound() {
    setRound(r => r + 1);
    setSelectedUnit(null); setBidResult(null); setRivalBids([]);
    setRevealedItems([]); setSellItems([]); setXpGained(0);
    setScreen(SCREENS.LOBBY);
  }

  // ── Styles ──
  const c = {
    wrap: { minHeight:"100vh", background:"linear-gradient(160deg,#0d0700 0%,#1e0e00 50%,#0d0700 100%)", fontFamily:"Georgia,serif", color:"#f0d090", display:"flex", flexDirection:"column", alignItems:"center" },
    hdr: { width:"100%", background:"rgba(0,0,0,0.65)", borderBottom:"1px solid #8b5e1a33", padding:"10px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", boxSizing:"border-box" },
    xpTrack: { width:"100%", height:"5px", background:"rgba(255,255,255,0.07)" },
    xpFill: (p) => ({ height:"100%", width:`${p}%`, background:"linear-gradient(90deg,#c47c1a,#f5c842)", transition:"width 0.8s ease", boxShadow:"0 0 10px #f5c84260" }),
    rankBar: { width:"100%", maxWidth:"420px", padding:"8px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", boxSizing:"border-box" },
    page: { width:"100%", maxWidth:"420px", padding:"14px", boxSizing:"border-box", flex:1 },
    card: { background:"rgba(255,255,255,0.04)", border:"1px solid #8b5e1a33", borderRadius:"14px", padding:"16px", marginBottom:"12px", backdropFilter:"blur(4px)" },
    btn: { background:"linear-gradient(135deg,#c47c1a,#f5a623)", color:"#0d0700", border:"none", borderRadius:"10px", padding:"13px 24px", fontSize:"15px", fontWeight:"bold", cursor:"pointer", letterSpacing:"1px", textTransform:"uppercase", boxShadow:"0 4px 20px #f5a62330", width:"100%", marginTop:"10px" },
    ghost: { background:"transparent", border:"1px solid #8b5e1a33", color:"#7a5530", borderRadius:"10px", padding:"11px 24px", fontSize:"13px", cursor:"pointer", letterSpacing:"1px", textTransform:"uppercase", width:"100%", marginTop:"8px" },
    inp: { background:"rgba(255,255,255,0.06)", border:"2px solid #8b5e1a", borderRadius:"10px", color:"#f0d090", fontSize:"22px", padding:"12px 16px", width:"100%", boxSizing:"border-box", textAlign:"center", outline:"none", fontFamily:"Georgia,serif" },
    lbl: { fontSize:"11px", color:"#7a5530", letterSpacing:"3px", textTransform:"uppercase", marginBottom:"8px", display:"block" },
    badge: (t) => ({ fontSize:"10px", fontWeight:"bold", color:TIER_COLORS[t], background:`${TIER_COLORS[t]}18`, border:`1px solid ${TIER_COLORS[t]}44`, borderRadius:"4px", padding:"2px 6px", letterSpacing:"1px", textTransform:"uppercase" }),
  };

  return (
    <div style={c.wrap}>
      <style>{`
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes glow{0%,100%{filter:drop-shadow(0 0 12px #f5c84260)}50%{filter:drop-shadow(0 0 32px #f5c842cc)}}
        @keyframes shimmer{0%,100%{opacity:0.5}50%{opacity:1}}
      `}</style>

      {/* Header */}
      <div style={c.hdr}>
        <div style={{ fontSize:"16px", fontWeight:"bold", color:"#f5c842", letterSpacing:"2px" }}>🏚️ BID & FIND</div>
        <div style={{ display:"flex", gap:"16px", alignItems:"center", fontSize:"13px" }}>
          <span>💵 <strong style={{ color:"#f5c842" }}>${cash.toLocaleString()}</strong></span>
          <button onClick={() => setScreen(s => s === SCREENS.STATS ? SCREENS.LOBBY : SCREENS.STATS)}
            style={{ background:"none", border:"none", cursor:"pointer", color:"#a07040", fontSize:"18px", padding:0 }}>📊</button>
        </div>
      </div>

      {/* XP bar */}
      <div style={c.xpTrack}><div style={c.xpFill(xpPct)} /></div>

      {/* Rank strip */}
      <div style={c.rankBar}>
        <span style={{ fontSize:"13px", color:"#c49a50" }}>
          {rank.emoji} <strong>{rank.title}</strong> <span style={{ color:"#7a5530" }}>Lv.{rank.level}</span>
        </span>
        <span style={{ fontSize:"11px", color:"#7a5530" }}>
          {nextRank ? `${xp} / ${nextRank.xpNeeded} XP` : "MAX 👑"}
        </span>
      </div>

      <div style={c.page}>

        {/* ── STATS ── */}
        {screen === SCREENS.STATS && (
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            <div style={{ textAlign:"center", marginBottom:"20px" }}>
              <div style={{ fontSize:"56px", animation:"glow 2s infinite", display:"inline-block", marginBottom:"8px" }}>{rank.emoji}</div>
              <div style={{ fontSize:"22px", fontWeight:"bold", color:"#f5c842" }}>{rank.title}</div>
              <div style={{ fontSize:"13px", color:"#7a5530" }}>Level {rank.level}</div>
            </div>

            {nextRank && (
              <div style={{ ...c.card }}>
                <span style={c.lbl}>Progress → {nextRank.emoji} {nextRank.title}</span>
                <div style={{ background:"rgba(255,255,255,0.07)", borderRadius:"8px", height:"12px", overflow:"hidden", marginBottom:"6px" }}>
                  <div style={{ ...c.xpFill(xpPct), height:"100%", borderRadius:"8px" }} />
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:"12px", color:"#7a5530" }}>
                  <span>{xp} XP</span><span>{nextRank.xpNeeded} XP</span>
                </div>
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"12px" }}>
              {[
                { l:"Cash",         v:`$${cash.toLocaleString()}`,         e:"💵" },
                { l:"Total Earned", v:`$${totalEarned.toLocaleString()}`,  e:"💰" },
                { l:"Units Won",    v:unitsWon,                            e:"🔓" },
                { l:"Best Haul",    v:`$${bestHaul.toLocaleString()}`,     e:"🏆" },
                { l:"Rounds",       v:round - 1,                           e:"🔄" },
                { l:"Total XP",     v:xp,                                  e:"⭐" },
              ].map(s => (
                <div key={s.l} style={{ ...c.card, marginBottom:0, textAlign:"center" }}>
                  <div style={{ fontSize:"22px", marginBottom:"4px" }}>{s.e}</div>
                  <div style={{ fontSize:"17px", fontWeight:"bold", color:"#f5c842" }}>{s.v}</div>
                  <div style={{ fontSize:"11px", color:"#7a5530" }}>{s.l}</div>
                </div>
              ))}
            </div>

            <div style={c.card}>
              <span style={c.lbl}>Auction Tiers</span>
              {Object.entries(TIER_LABELS).map(([tier, label]) => {
                const ok = rank.level >= TIER_UNLOCK[tier];
                return (
                  <div key={tier} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"8px" }}>
                    <span style={{ fontSize:"14px", color: ok ? "#f0d090" : "#4a3520" }}>{label}</span>
                    {ok ? <span style={c.badge(parseInt(tier))}>Unlocked ✓</span>
                        : <span style={{ fontSize:"11px", color:"#4a3520" }}>Lv.{TIER_UNLOCK[tier]}</span>}
                  </div>
                );
              })}
            </div>

            <button style={c.btn} onClick={() => setScreen(SCREENS.LOBBY)}>Back to Auctions</button>
          </div>
        )}

        {/* ── LEVEL UP ── */}
        {screen === SCREENS.LEVELUP && levelUpRank && (
          <div style={{ textAlign:"center", paddingTop:"24px", animation:"fadeUp 0.4s ease" }}>
            <div style={{ fontSize:"13px", color:"#a07040", letterSpacing:"4px", marginBottom:"16px" }}>✦ LEVEL UP ✦</div>
            <div style={{ fontSize:"80px", animation:"glow 1.5s infinite", display:"inline-block", marginBottom:"12px" }}>{levelUpRank.emoji}</div>
            <div style={{ fontSize:"26px", fontWeight:"bold", color:"#f5c842", marginBottom:"4px" }}>{levelUpRank.title}</div>
            <div style={{ fontSize:"13px", color:"#a07040", marginBottom:"20px" }}>
              {prevRank?.title} → <strong style={{ color:"#f5c842" }}>{levelUpRank.title}</strong>
            </div>
            <div style={{ fontSize:"32px", fontWeight:"bold", color:"#7bc67a", marginBottom:"8px" }}>+{xpGained} XP ✨</div>

            {TIER_UNLOCK[2] === levelUpRank.level && (
              <div style={{ ...c.card, background:"rgba(123,196,232,0.07)", border:"1px solid #7bc4e844", marginTop:"16px" }}>
                <div style={{ fontSize:"18px", marginBottom:"6px" }}>🔓 New Tier Unlocked!</div>
                <div style={{ fontSize:"15px", color:"#7bc4e8", fontWeight:"bold" }}>Suburban Stash</div>
                <div style={{ fontSize:"12px", color:"#7a5530", marginTop:"4px" }}>Higher stakes, bigger treasures</div>
              </div>
            )}
            {TIER_UNLOCK[3] === levelUpRank.level && (
              <div style={{ ...c.card, background:"rgba(212,175,55,0.07)", border:"1px solid #d4af3744", marginTop:"16px" }}>
                <div style={{ fontSize:"18px", marginBottom:"6px" }}>🔓 New Tier Unlocked!</div>
                <div style={{ fontSize:"15px", color:"#d4af37", fontWeight:"bold" }}>High Roller Vault</div>
                <div style={{ fontSize:"12px", color:"#7a5530", marginTop:"4px" }}>Legendary items. Legendary risk.</div>
              </div>
            )}

            <button style={{ ...c.btn, marginTop:"24px" }} onClick={doNextRound}>Continue →</button>
          </div>
        )}

        {/* ── LOBBY ── */}
        {screen === SCREENS.LOBBY && (
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            <div style={{ textAlign:"center", margin:"10px 0 18px" }}>
              <span style={c.lbl}>Round {round} — Today's Auctions</span>
              <div style={{ fontSize:"12px", color:"#7a5530" }}>Peek inside. Bid smart.</div>
            </div>
            {availableUnits.map(unit => (
              <div key={unit.id} style={{ ...c.card, cursor:"pointer", transition:"all 0.2s" }}
                onMouseOver={e => { e.currentTarget.style.borderColor="#f5c84255"; e.currentTarget.style.background="rgba(255,255,255,0.07)"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor="#8b5e1a33"; e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
                onClick={() => selectUnit(unit)}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:"26px", letterSpacing:"6px", marginBottom:"8px", filter:"blur(1.5px) brightness(0.6)" }}>
                      {unit.peek} 🔲
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                      <span style={c.badge(unit.tier)}>{TIER_LABELS[unit.tier]}</span>
                      <span style={{ fontSize:"12px", color:"#7a5530" }}>Min <strong style={{ color:"#c49a50" }}>${unit.minBid}</strong></span>
                    </div>
                  </div>
                  <div style={{ fontSize:"36px" }}>🚪</div>
                </div>
              </div>
            ))}
            {cash < 100 && <div style={{ textAlign:"center", color:"#c43a1a", fontSize:"13px", marginTop:"4px" }}>⚠️ Low on cash!</div>}
          </div>
        )}

        {/* ── PEEK ── */}
        {screen === SCREENS.PEEK && selectedUnit && (
          <div style={{ textAlign:"center", paddingTop:"30px", animation:"fadeUp 0.3s ease" }}>
            <span style={c.lbl}>Quick Peek</span>
            <div style={{ ...c.card, padding:"32px", border:"2px solid #f5c84244", marginBottom:"24px" }}>
              <div style={{ fontSize:"50px", letterSpacing:"10px", marginBottom:"8px" }}>{selectedUnit.peek}</div>
              <div style={{ fontSize:"12px", color:"#7a5530" }}>You spot items through the door...</div>
            </div>
            <div style={{ fontSize:"72px", fontWeight:"bold", color:"#f5c842", textShadow:"0 0 40px #f5c842", animation:"pulse 1s infinite", marginBottom:"8px" }}>{peekTimer}</div>
            <div style={{ fontSize:"12px", color:"#7a5530" }}>seconds remaining</div>
          </div>
        )}

        {/* ── BID ── */}
        {screen === SCREENS.BID && selectedUnit && (
          <div style={{ paddingTop:"14px", animation:"fadeUp 0.3s ease" }}>
            <div style={{ textAlign:"center", marginBottom:"16px" }}>
              <span style={c.lbl}>Place Your Bid</span>
              <span style={c.badge(selectedUnit.tier)}>{TIER_LABELS[selectedUnit.tier]}</span>
            </div>
            <div style={{ ...c.card, textAlign:"center", marginBottom:"16px" }}>
              <div style={{ fontSize:"38px", marginBottom:"6px" }}>🔒</div>
              <div style={{ fontSize:"28px", letterSpacing:"6px", filter:"blur(1px) brightness(0.65)" }}>{selectedUnit.peek}</div>
              <div style={{ fontSize:"11px", color:"#7a5530", marginTop:"6px" }}>contents unknown</div>
            </div>
            <span style={c.lbl}>Your bid (min ${selectedUnit.minBid})</span>
            <input type="number" value={playerBid} onChange={e => setPlayerBid(e.target.value)} placeholder={`$${selectedUnit.minBid}`} style={c.inp} />
            <div style={{ ...c.card, marginTop:"12px" }}>
              <span style={c.lbl}>Rivals watching</span>
              {RIVALS.map(r => (
                <div key={r.name} style={{ display:"flex", justifyContent:"space-between", fontSize:"13px", marginBottom:"6px" }}>
                  <span>{r.emoji} {r.name}</span>
                  <span style={{ color:"#c49a50", animation:"shimmer 2s infinite" }}>sizing you up...</span>
                </div>
              ))}
            </div>
            {message && <div style={{ color:"#e07050", textAlign:"center", marginTop:"8px", fontSize:"14px" }}>{message}</div>}
            <button style={c.btn} onClick={submitBid}>Place Bid 🔨</button>
            <button style={c.ghost} onClick={() => { setScreen(SCREENS.LOBBY); setSelectedUnit(null); }}>Skip this unit</button>
          </div>
        )}

        {/* ── BID RESULTS ── */}
        {screen === SCREENS.RESULTS && (
          <div style={{ paddingTop:"24px", textAlign:"center", animation:"fadeUp 0.3s ease" }}>
            {bidResult === "won" ? (
              <><div style={{ fontSize:"64px", marginBottom:"12px" }}>🎉</div>
              <div style={{ fontSize:"24px", fontWeight:"bold", color:"#f5c842", marginBottom:"4px" }}>You Won It!</div>
              <div style={{ fontSize:"14px", color:"#a07040", marginBottom:"20px" }}>Paid <strong>${playerBid}</strong></div></>
            ) : (
              <><div style={{ fontSize:"64px", marginBottom:"12px" }}>😤</div>
              <div style={{ fontSize:"24px", fontWeight:"bold", color:"#c43a1a", marginBottom:"4px" }}>Outbid!</div>
              <div style={{ fontSize:"14px", color:"#a07040", marginBottom:"20px" }}>Someone topped you</div></>
            )}
            <div style={{ ...c.card, textAlign:"left" }}>
              <span style={c.lbl}>Rival bids</span>
              {rivalBids.map(r => (
                <div key={r.name} style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px", fontSize:"14px" }}>
                  <span>{r.emoji} {r.name}</span>
                  <strong style={{ color: r.bid > parseInt(playerBid) ? "#e07050" : "#7bc67a" }}>${r.bid}</strong>
                </div>
              ))}
              <div style={{ borderTop:"1px solid #8b5e1a33", paddingTop:"8px", display:"flex", justifyContent:"space-between", fontSize:"14px" }}>
                <span>🙋 You</span><strong style={{ color:"#f5c842" }}>${playerBid}</strong>
              </div>
            </div>
            {bidResult === "won"
              ? <button style={c.btn} onClick={() => { setScreen(SCREENS.EXCAVATE); setRevealedItems([]); }}>Dig In! ⛏️</button>
              : <button style={c.btn} onClick={doNextRound}>Next Round →</button>}
          </div>
        )}

        {/* ── EXCAVATE ── */}
        {screen === SCREENS.EXCAVATE && selectedUnit && (
          <div style={{ paddingTop:"12px", animation:"fadeUp 0.3s ease" }}>
            <div style={{ textAlign:"center", marginBottom:"14px" }}>
              <span style={c.lbl}>Excavating</span>
              <div style={{ fontSize:"12px", color:"#7a5530" }}>{revealedItems.length}/{selectedUnit.contents.length} items found</div>
            </div>
            <div style={{ ...c.card, textAlign:"center", fontSize:"48px", padding:"26px", cursor: revealedItems.length < selectedUnit.contents.length ? "pointer" : "default", background: excavating ? "rgba(245,200,66,0.10)" : "rgba(255,255,255,0.04)", transform: excavating ? "scale(0.97)" : "scale(1)", transition:"all 0.25s" }}
              onClick={digItem}>
              {excavating ? "⛏️" : revealedItems.length < selectedUnit.contents.length ? "📦" : "✅"}
              <div style={{ fontSize:"13px", color:"#a07040", marginTop:"10px" }}>
                {revealedItems.length < selectedUnit.contents.length ? (excavating ? "Digging..." : "Tap to dig!") : "All items found!"}
              </div>
            </div>
            {revealedItems.length > 0 && (
              <div>
                <span style={c.lbl}>Found items</span>
                {revealedItems.map((item, i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", background:"rgba(0,0,0,0.22)", borderRadius:"8px", marginBottom:"6px", borderLeft:`3px solid ${item.junk ? "#4a3520" : "#f5c842"}`, animation:"fadeUp 0.3s ease" }}>
                    <span style={{ color: item.junk ? "#6a4530" : "#f0d090" }}>{item.emoji} {item.name}</span>
                    <span style={{ color: item.junk ? "#6a4530" : "#7bc67a", fontWeight:"bold", fontSize:"14px" }}>{item.junk ? "Junk" : `$${item.value}`}</span>
                  </div>
                ))}
              </div>
            )}
            {revealedItems.length === selectedUnit.contents.length && (
              <button style={c.btn} onClick={() => { setSellItems(revealedItems.filter(i => !i.junk)); setScreen(SCREENS.SELL); }}>Head to Market →</button>
            )}
          </div>
        )}

        {/* ── SELL ── */}
        {screen === SCREENS.SELL && (
          <div style={{ paddingTop:"12px", animation:"fadeUp 0.3s ease" }}>
            <div style={{ textAlign:"center", marginBottom:"16px" }}><span style={c.lbl}>Sell Your Finds</span></div>
            {sellItems.length === 0 ? (
              <div style={{ textAlign:"center", padding:"40px 0", color:"#7a5530" }}>
                <div style={{ fontSize:"40px", marginBottom:"12px" }}>😬</div>
                <div>Nothing worth selling... tough break!</div>
              </div>
            ) : (
              <>
                {sellItems.map((item, i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", ...c.card, cursor:"default", marginBottom:"8px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
                      <span style={{ fontSize:"26px" }}>{item.emoji}</span>
                      <span style={{ fontSize:"14px" }}>{item.name}</span>
                    </div>
                    <strong style={{ color:"#7bc67a", fontSize:"16px" }}>${item.value}</strong>
                  </div>
                ))}
                <div style={{ display:"flex", justifyContent:"space-between", borderTop:"2px solid #f5c84233", paddingTop:"14px", marginTop:"4px", fontSize:"18px", fontWeight:"bold" }}>
                  <span style={{ color:"#a07040" }}>Total</span>
                  <span style={{ color:"#f5c842" }}>${sellItems.reduce((s, i) => s + i.value, 0)}</span>
                </div>
              </>
            )}
            {message && <div style={{ textAlign:"center", color:"#7bc67a", fontSize:"17px", fontWeight:"bold", margin:"14px 0", animation:"fadeUp 0.3s ease" }}>{message}</div>}
            <button style={c.btn} onClick={sellAll} disabled={!!message}>
              {sellItems.length > 0 ? "Sell All 💰" : "Next Round →"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
