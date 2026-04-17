// ─── Visit dates ───────────────────────────────────────────────────────────────
// Times are stored as ISO 8601 with Chicago (CDT = UTC-5) timezone offset
const VISITS = [
  {
    label: "May Visit",
    date: new Date("2026-05-05T16:01:00-05:00"), // landing ORD 4:01 PM CDT
    location: "Chicago O'Hare (ORD)",
    note: "Landing at 4:01 PM ✈",
  },
  {
    label: "June Visit",
    date: new Date("2026-06-10T20:30:00-05:00"), // 8:30 PM CDT
    location: "Chicago, IL",
    note: "Arriving at 8:30 PM 💕",
  },
];

// ─── Quotes ────────────────────────────────────────────────────────────────────
const QUOTES = [
  "Distance means so little when someone means so much.",
  "I carry your heart with me. I carry it in my heart.",
  "The best thing to hold onto in life is each other.",
  "Absence sharpens love; presence strengthens it.",
  "In all the world, there is no heart for me like yours.",
  "The pain of parting is nothing to the joy of meeting again.",
  "Love knows no distance; it hath no continent; its eyes are for the stars.",
  "Every goodbye makes the next hello feel like the greatest gift.",
  "True love doesn't mean being inseparable — it means being separated and nothing changes.",
  "Distance is not for the fearful. It is for the bold, for those willing to spend a lot of time alone in exchange for a little time with the one they love.",
  "I exist in two places: here, and where you are.",
  "Miles mean nothing when your heart is with someone.",
  "You're my favorite notification, every single time.",
  "The miles between us were never enough to push us apart.",
  "No matter the distance, you are always close to my heart.",
  "Even the stars feel close when I think of you under the same sky.",
  "Loving you feels like breathing — automatic, necessary, and beautiful.",
  "I love you without knowing how, or when, or from where.",
  "You are my today and all of my tomorrows.",
  "Love is not about how many days, months, or years you have been together. It's all about how much you love each other every single day.",
  "I never want to stop making memories with you.",
  "When I see you again, time will pause — and everything will feel exactly right.",
  "A thousand miles apart but every heartbeat echoes yours.",
  "The thought of you is what gets me through.",
  "Waiting for you is the sweetest kind of ache.",
  "You are worth every mile, every hour, every second of waiting.",
  "Love bridges any distance and heals any wound.",
  "I fall in love with you more every time we say goodbye.",
  "The world is too wide, yet somehow it always leads me back to you.",
  "Home isn't a place — it's the feeling of being next to you.",
  "Patience is love's most beautiful virtue.",
  "I dream of the day there are no more goodbyes.",
  "Your love is my compass, always pointing me toward you.",
  "One day, the distance will become just a memory we laugh about.",
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function formatDate(d) {
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function daysUntil(d) {
  const diff = d - Date.now();
  if (diff < 0) return null;
  return Math.ceil(diff / 86400000);
}

// ─── Quote of the Day ──────────────────────────────────────────────────────────
function getQuoteOfTheDay() {
  const today = new Date().toDateString();
  const stored = JSON.parse(localStorage.getItem("biyona_quote") || "{}");

  if (stored.date === today && stored.text) {
    return stored.text;
  }

  // Pick a new random quote (never same as yesterday)
  let idx;
  do {
    idx = Math.floor(Math.random() * QUOTES.length);
  } while (QUOTES[idx] === stored.text);

  const text = QUOTES[idx];
  localStorage.setItem("biyona_quote", JSON.stringify({ date: today, text }));
  return text;
}

// ─── Render visit cards ────────────────────────────────────────────────────────
function renderVisits(nextVisit) {
  const grid = document.getElementById("visitsGrid");
  const now = Date.now();

  grid.innerHTML = VISITS.map((v) => {
    const isPast = v.date < now;
    const isNext = v === nextVisit;
    const days   = daysUntil(v.date);

    let badgeClass = "badge-future";
    let badgeText  = "Upcoming";
    let itemClass  = "";

    if (isPast)       { badgeClass = "badge-past";   badgeText = "Cherished memory"; itemClass = "past"; }
    else if (isNext)  { badgeClass = "badge-next";   badgeText = "✦ NEXT VISIT";     itemClass = "next"; }

    const daysLabel = isPast ? "" : `in ${days}d`;

    return `
      <div class="visit-item ${itemClass}">
        <div class="visit-badge ${badgeClass}">${badgeText}</div>
        <div class="visit-name">${v.label}</div>
        <div class="visit-meta">
          ${v.location}<br/>
          ${v.note}
        </div>
        ${!isPast ? `<div class="visit-days-away">${daysLabel}</div>` : ""}
      </div>`;
  }).join("");
}

// ─── Countdown logic ───────────────────────────────────────────────────────────
let prevValues = {};
let nextVisit = null;

function getNextVisit() {
  const now = Date.now();
  return VISITS.find((v) => v.date > now) || null;
}

function tick() {
  if (!nextVisit) {
    document.getElementById("days").textContent    = "00";
    document.getElementById("hours").textContent   = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    document.getElementById("nextVisitDisplay").textContent = "All visits have passed 💕";
    return;
  }

  const diff = nextVisit.date - Date.now();

  if (diff <= 0) {
    document.getElementById("arrivedOverlay").classList.add("show");
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const parts = { days: d, hours: h, minutes: m, seconds: s };

  for (const [key, val] of Object.entries(parts)) {
    const el = document.getElementById(key);
    const str = pad(val);
    if (str !== prevValues[key]) {
      el.textContent = str;
      el.classList.remove("tick");
      void el.offsetWidth; // reflow
      el.classList.add("tick");
      setTimeout(() => el.classList.remove("tick"), 200);
      prevValues[key] = str;
    }
  }
}

// ─── Star / Aurora canvas ─────────────────────────────────────────────────────
function initCanvas() {
  const canvas = document.getElementById("bgCanvas");
  const ctx    = canvas.getContext("2d");

  let W, H, stars = [], auroraTick = 0;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    stars = Array.from({ length: 220 }, () => ({
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.4 + 0.2,
      a:    Math.random(),
      da:   (Math.random() * 0.006 + 0.002) * (Math.random() < 0.5 ? 1 : -1),
    }));
  }

  function drawAurora(tick) {
    // Soft aurora bands at top
    const bands = [
      { y: H * 0.06, color1: "rgba(99,102,241,", color2: "rgba(167,139,250,", amp: 60 },
      { y: H * 0.12, color1: "rgba(167,139,250,", color2: "rgba(244,114,182,", amp: 80 },
      { y: H * 0.18, color1: "rgba(244,114,182,", color2: "rgba(99,102,241,",  amp: 50 },
    ];

    bands.forEach(({ y, color1, color2, amp }) => {
      const offset = Math.sin(tick * 0.008) * amp;
      const grd = ctx.createLinearGradient(0, y - 60, 0, y + 120);
      grd.addColorStop(0, color1 + "0)");
      grd.addColorStop(0.45, color2 + "0.07)");
      grd.addColorStop(1, color1 + "0)");
      ctx.save();
      ctx.translate(0, offset);
      ctx.fillStyle = grd;
      ctx.fillRect(0, y - 60, W, 180);
      ctx.restore();
    });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);

    // Deep background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0,   "#07050f");
    bg.addColorStop(0.5, "#0d0818");
    bg.addColorStop(1,   "#080613");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawAurora(auroraTick++);

    // Stars
    stars.forEach((s) => {
      s.a += s.da;
      if (s.a > 1 || s.a < 0) s.da *= -1;
      ctx.save();
      ctx.globalAlpha = s.a * 0.85;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "#e2d4ff";
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  frame();
}

// ─── Floating heart particles ─────────────────────────────────────────────────
function initParticles() {
  const container = document.getElementById("particles");
  const EMOJIS    = ["♥", "✦", "✧", "·", "⋆"];
  const COLORS    = ["#f472b6", "#a78bfa", "#fb7185", "#c084fc", "#fbbf24"];

  function spawn() {
    const el       = document.createElement("span");
    const size     = Math.random() * 14 + 6;
    const duration = Math.random() * 12 + 8;
    const delay    = Math.random() * 4;
    const left     = Math.random() * 100;
    const color    = COLORS[Math.floor(Math.random() * COLORS.length)];
    const emoji    = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

    el.className   = "particle";
    el.textContent = emoji;
    Object.assign(el.style, {
      left:            `${left}%`,
      bottom:          "-20px",
      fontSize:        `${size}px`,
      color:           color,
      animationDuration:  `${duration}s`,
      animationDelay:     `${delay}s`,
      textShadow:      `0 0 8px ${color}88`,
    });

    container.appendChild(el);
    setTimeout(() => el.remove(), (duration + delay) * 1000);
  }

  // Spawn particles over time
  setInterval(spawn, 700);
  for (let i = 0; i < 12; i++) spawn();
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initCanvas();
  initParticles();

  nextVisit = getNextVisit();

  // Set next visit display
  if (nextVisit) {
    document.getElementById("nextVisitDisplay").textContent = formatDate(nextVisit.date);
    document.getElementById("nextVisitLocation").textContent = "✈ " + nextVisit.location;
  } else {
    document.getElementById("nextVisitDisplay").textContent = "All visits have passed 💕";
  }

  renderVisits(nextVisit);

  // Quote of the day
  const quoteEl = document.getElementById("quoteText");
  quoteEl.textContent = getQuoteOfTheDay();

  // Run countdown
  tick();
  setInterval(tick, 1000);

  // Close arrived overlay on click
  document.getElementById("arrivedOverlay").addEventListener("click", () => {
    document.getElementById("arrivedOverlay").classList.remove("show");
  });
});
