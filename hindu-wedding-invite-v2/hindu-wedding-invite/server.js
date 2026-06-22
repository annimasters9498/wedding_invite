/**
 * Hindu Wedding Invitation — Express Server
 * All HTML is rendered server-side. No frontend API fetching = nothing breaks.
 * RSVPs stored in memory; swap for MongoDB easily (see README).
 */

const express = require("express");
const path    = require("path");
const config  = require("./config/wedding.json");

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ── In-memory RSVP store ── */
const rsvpStore = [];

/* ═══════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════ */
function buildPage(inviteeName, bodyContent) {
  const { couple, weddingDate } = config;
  const greetingName = inviteeName || null;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>${couple.bride} &amp; ${couple.groom} — Wedding Invitation</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lato:wght@300;400;700&display=swap" rel="stylesheet"/>
<link rel="stylesheet" href="/css/style.css"/>
</head>
<body>

${greetingName ? `
<!-- ── PERSONAL GREETING BANNER ── -->
<div class="greeting-banner">
  <div class="greeting-inner">
    <span class="greeting-namaste">🙏</span>
    <p class="greeting-text">
      Namaste, <strong>${escapeHtml(greetingName)}</strong> —
      we are overjoyed to invite you to witness this sacred union.
      Your presence will bless this celebration with warmth and love.
    </p>
  </div>
</div>
` : ""}

<!-- ── TURMERIC ACCENT STRIP ── -->
<div class="turmeric-strip" aria-hidden="true">
  <span class="strip-text">✦ Shubh Vivah ✦ शुभ विवाह ✦ Shubh Vivah ✦ शुभ विवाह ✦ Shubh Vivah ✦ शुभ विवाह ✦ Shubh Vivah ✦</span>
</div>

<!-- ── HERO ── -->
<section class="hero">
  <div class="lotus-corner tl" aria-hidden="true">${lotusCornerSVG()}</div>
  <div class="lotus-corner tr" aria-hidden="true">${lotusCornerSVG()}</div>
  <div class="lotus-corner bl" aria-hidden="true">${lotusCornerSVG()}</div>
  <div class="lotus-corner br" aria-hidden="true">${lotusCornerSVG()}</div>

  <div class="hero-content">
    <!-- Ganpati Bappa -->
    <div class="ganpati-wrap">
      ${ganpatiSVG()}
      <p class="ganpati-label">|| श्री गणेशाय नमः ||</p>
    </div>

    <p class="hero-eyebrow">— With the blessings of the Divine —</p>

    <h1 class="hero-names">
      <span class="bride-name">${couple.bride}</span>
      <span class="ampersand">&amp;</span>
      <span class="groom-name">${couple.groom}</span>
    </h1>

    <p class="hero-tagline">request the honour of your presence at their wedding</p>

    <div class="hero-date-box">
      <p class="hero-date">14th December 2025</p>
      <p class="hero-venue">Taj Palace Banquet Hall · Mumbai</p>
    </div>

    <p class="hero-hashtag">${couple.hashtag}</p>
  </div>
</section>

<!-- ── LOTUS DIVIDER ── -->
<div class="lotus-divider" aria-hidden="true">${lotusDividerSVG()}</div>

<!-- ── EVENTS ── -->
<section class="events-section">
  <div class="section-header">
    <div class="eyebrow">The Sacred Celebrations</div>
    <h2 class="section-title">Wedding Events</h2>
    <div class="gold-rule"></div>
  </div>

  <div class="events-grid">
    ${config.events.map((ev, i) => `
    <div class="event-card" style="--i:${i}">
      <div class="event-card-top">
        <span class="event-icon">${ev.icon}</span>
        <h3 class="event-name">${ev.name}</h3>
      </div>
      <ul class="event-meta">
        <li><span class="meta-dot">◆</span><span>${ev.date}</span></li>
        <li><span class="meta-dot">◆</span><span>${ev.time}</span></li>
        <li><span class="meta-dot">◆</span><span>${ev.location}</span></li>
      </ul>
      <p class="event-desc">${ev.description}</p>
    </div>
    `).join("")}
  </div>
</section>

<!-- ── LOTUS DIVIDER ── -->
<div class="lotus-divider" aria-hidden="true">${lotusDividerSVG()}</div>

<!-- ── COUNTDOWN ── -->
<section class="countdown-section">
  <div class="eyebrow" style="color:var(--gold-light);opacity:.7;">Counting down to</div>
  <p class="countdown-title">${couple.bride} &amp; ${couple.groom}'s Wedding Day</p>
  <div class="countdown-grid">
    <div class="countdown-unit"><span class="cd-num" id="cd-days">--</span><span class="cd-label">Days</span></div>
    <div class="countdown-sep">:</div>
    <div class="countdown-unit"><span class="cd-num" id="cd-hours">--</span><span class="cd-label">Hours</span></div>
    <div class="countdown-sep">:</div>
    <div class="countdown-unit"><span class="cd-num" id="cd-minutes">--</span><span class="cd-label">Minutes</span></div>
    <div class="countdown-sep">:</div>
    <div class="countdown-unit"><span class="cd-num" id="cd-seconds">--</span><span class="cd-label">Seconds</span></div>
  </div>
</section>

<!-- ── RSVP ── -->
<section class="rsvp-section" id="rsvp">
  <div class="rsvp-inner">
    <div class="section-header">
      <div class="eyebrow" style="color:var(--gold-light);opacity:.75;">We'd love to see you</div>
      <h2 class="section-title" style="color:var(--gold-light);">RSVP</h2>
      <div class="gold-rule"></div>
      <p class="rsvp-note">Please respond by <strong style="color:var(--gold-light);">${config.rsvpDeadline}</strong></p>
    </div>

    ${bodyContent}
  </div>
</section>

<!-- ── FOOTER ── -->
<footer class="site-footer">
  <div class="footer-lotus" aria-hidden="true">${footerLotusSVG()}</div>
  <p class="footer-names">${couple.bride} &amp; ${couple.groom}</p>
  <p class="footer-date">14 · 12 · 2025</p>
  <p class="footer-hash">${couple.hashtag}</p>
  <p class="footer-note">Made with love ❤️</p>
</footer>

<script>
/* ── Countdown timer ── */
(function(){
  var target = new Date("${weddingDate}").getTime();
  function pad(n){ return String(n).padStart(2,"0"); }
  function tick(){
    var now = Date.now(), diff = target - now;
    if(diff <= 0){
      ["cd-days","cd-hours","cd-minutes","cd-seconds"].forEach(function(id){
        var el = document.getElementById(id);
        if(el) el.textContent = "00";
      });
      return;
    }
    var d = Math.floor(diff/86400000);
    var h = Math.floor((diff%86400000)/3600000);
    var m = Math.floor((diff%3600000)/60000);
    var s = Math.floor((diff%60000)/1000);
    var ids = ["cd-days","cd-hours","cd-minutes","cd-seconds"];
    var vals = [d,h,m,s];
    for(var i=0;i<4;i++){
      var el = document.getElementById(ids[i]);
      if(el) el.textContent = pad(vals[i]);
    }
  }
  tick();
  setInterval(tick, 1000);
})();

/* ── Scroll reveal ── */
(function(){
  var els = document.querySelectorAll(".event-card, .rsvp-inner");
  if(!els.length) return;
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add("visible"); obs.unobserve(e.target); }
    });
  },{threshold:0.1});
  els.forEach(function(el){ obs.observe(el); });
})();
</script>
</body>
</html>`;
}

/* ═══════════════════════════════════════════════════════════
   SVG ASSETS (inline — no external files needed)
═══════════════════════════════════════════════════════════ */
function ganpatiSVG() {
  return `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" class="ganpati-svg" aria-label="Shri Ganesha">
  <!-- Glow halo -->
  <circle cx="100" cy="100" r="82" fill="none" stroke="#D4AF37" stroke-width="1" opacity="0.35"/>
  <circle cx="100" cy="100" r="75" fill="rgba(212,175,55,0.06)" stroke="#D4AF37" stroke-width="0.5" opacity="0.5"/>
  <!-- Crown / Mukut -->
  <path d="M70 52 L80 30 L90 48 L100 22 L110 48 L120 30 L130 52 Z" fill="#D4AF37" opacity="0.85"/>
  <circle cx="100" cy="22" r="5" fill="#D4AF37"/>
  <circle cx="80" cy="30" r="3" fill="#D4AF37" opacity="0.7"/>
  <circle cx="120" cy="30" r="3" fill="#D4AF37" opacity="0.7"/>
  <!-- Ears (large elephant ears) -->
  <ellipse cx="62" cy="105" rx="26" ry="32" fill="#7B1C2E" stroke="#D4AF37" stroke-width="1.2" opacity="0.9"/>
  <ellipse cx="62" cy="105" rx="18" ry="22" fill="#9A2540" opacity="0.6"/>
  <ellipse cx="138" cy="105" rx="26" ry="32" fill="#7B1C2E" stroke="#D4AF37" stroke-width="1.2" opacity="0.9"/>
  <ellipse cx="138" cy="105" rx="18" ry="22" fill="#9A2540" opacity="0.6"/>
  <!-- Head -->
  <ellipse cx="100" cy="98" rx="42" ry="46" fill="#7B1C2E" stroke="#D4AF37" stroke-width="1.5"/>
  <!-- Face -->
  <ellipse cx="100" cy="102" rx="34" ry="38" fill="#9A2540"/>
  <!-- Eyes -->
  <ellipse cx="87" cy="90" rx="7" ry="7.5" fill="white"/>
  <ellipse cx="113" cy="90" rx="7" ry="7.5" fill="white"/>
  <circle cx="88" cy="91" r="4.5" fill="#1A0A05"/>
  <circle cx="114" cy="91" r="4.5" fill="#1A0A05"/>
  <circle cx="90" cy="89" r="1.5" fill="white"/>
  <circle cx="116" cy="89" r="1.5" fill="white"/>
  <!-- Third eye / tilak -->
  <ellipse cx="100" cy="78" rx="5" ry="3" fill="#D4AF37" opacity="0.9"/>
  <path d="M95 78 Q100 72 105 78" fill="none" stroke="#D4AF37" stroke-width="1"/>
  <!-- Trunk (curling left for good luck) -->
  <path d="M93 115 Q80 125 75 138 Q70 150 82 155 Q90 158 92 148" 
        fill="none" stroke="#7B1C2E" stroke-width="11" stroke-linecap="round"/>
  <path d="M93 115 Q80 125 75 138 Q70 150 82 155 Q90 158 92 148" 
        fill="none" stroke="#9A2540" stroke-width="7" stroke-linecap="round"/>
  <!-- Modak in trunk tip -->
  <circle cx="90" cy="150" r="7" fill="#D4AF37" opacity="0.8"/>
  <!-- Tusk (right) -->
  <path d="M118 108 Q135 95 130 75 Q128 68 122 72 Q118 80 120 95 L118 108" 
        fill="#FAF5ED" stroke="#D4AF37" stroke-width="0.8"/>
  <!-- Tusk (left, broken — symbolic) -->
  <path d="M82 108 Q68 95 74 80 Q76 73 80 76" 
        fill="none" stroke="#FAF5ED" stroke-width="4" stroke-linecap="round"/>
  <!-- Necklace -->
  <path d="M72 128 Q100 140 128 128" fill="none" stroke="#D4AF37" stroke-width="2" opacity="0.8"/>
  <circle cx="88" cy="134" r="2.5" fill="#D4AF37" opacity="0.7"/>
  <circle cx="100" cy="138" r="3" fill="#D4AF37"/>
  <circle cx="112" cy="134" r="2.5" fill="#D4AF37" opacity="0.7"/>
  <!-- Body (hint) -->
  <ellipse cx="100" cy="180" rx="35" ry="25" fill="#7B1C2E" stroke="#D4AF37" stroke-width="1" opacity="0.7"/>
  <!-- Belly button dot -->
  <circle cx="100" cy="176" r="5" fill="#D4AF37" opacity="0.5"/>
  <!-- Lotus seat -->
  <ellipse cx="100" cy="205" rx="45" ry="10" fill="#D4AF37" opacity="0.2"/>
  <path d="M60 205 Q70 192 80 205 Q90 192 100 205 Q110 192 120 205 Q130 192 140 205" 
        fill="#D4AF37" opacity="0.4" stroke="#D4AF37" stroke-width="0.5"/>
</svg>`;
}

function lotusCornerSVG() {
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" width="80" height="80">
  <path d="M10 70 Q10 40 40 10 Q40 40 10 70Z" fill="#D4AF37" opacity="0.2"/>
  <path d="M10 70 Q30 45 55 20 Q45 48 10 70Z" fill="#D4AF37" opacity="0.15"/>
  <path d="M10 70 Q35 50 65 35 Q50 55 10 70Z" fill="#D4AF37" opacity="0.10"/>
  <circle cx="12" cy="68" r="3" fill="#D4AF37" opacity="0.5"/>
</svg>`;
}

function lotusDividerSVG() {
  return `<svg viewBox="0 0 500 50" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <!-- Lines -->
  <line x1="0" y1="25" x2="185" y2="25" stroke="#D4AF37" stroke-width="0.8" opacity="0.5"/>
  <line x1="315" y1="25" x2="500" y2="25" stroke="#D4AF37" stroke-width="0.8" opacity="0.5"/>
  <!-- Centre lotus -->
  <g transform="translate(250,25)">
    <path d="M0 -18 Q4 -9 0 0 Q-4 -9 0 -18Z" fill="#D4AF37" opacity="0.8"/>
    <path d="M0 -18 Q9 -10 12 0 Q4 -6 0 -18Z" fill="#D4AF37" opacity="0.65"/>
    <path d="M0 -18 Q-9 -10 -12 0 Q-4 -6 0 -18Z" fill="#D4AF37" opacity="0.65"/>
    <path d="M0 -18 Q14 -6 14 8 Q6 0 0 -18Z" fill="#D4AF37" opacity="0.45"/>
    <path d="M0 -18 Q-14 -6 -14 8 Q-6 0 0 -18Z" fill="#D4AF37" opacity="0.45"/>
    <circle cx="0" cy="0" r="4" fill="#D4AF37" opacity="0.9"/>
    <circle cx="0" cy="0" r="2" fill="#FAF5ED" opacity="0.6"/>
  </g>
  <!-- Small side lotuses -->
  <g transform="translate(220,25) scale(0.6)">
    <path d="M0 -18 Q4 -9 0 0 Q-4 -9 0 -18Z" fill="#D4AF37" opacity="0.5"/>
    <path d="M0 -18 Q9 -10 10 0 Q4 -6 0 -18Z" fill="#D4AF37" opacity="0.4"/>
    <path d="M0 -18 Q-9 -10 -10 0 Q-4 -6 0 -18Z" fill="#D4AF37" opacity="0.4"/>
    <circle cx="0" cy="0" r="3.5" fill="#D4AF37" opacity="0.7"/>
  </g>
  <g transform="translate(280,25) scale(0.6)">
    <path d="M0 -18 Q4 -9 0 0 Q-4 -9 0 -18Z" fill="#D4AF37" opacity="0.5"/>
    <path d="M0 -18 Q9 -10 10 0 Q4 -6 0 -18Z" fill="#D4AF37" opacity="0.4"/>
    <path d="M0 -18 Q-9 -10 -10 0 Q-4 -6 0 -18Z" fill="#D4AF37" opacity="0.4"/>
    <circle cx="0" cy="0" r="3.5" fill="#D4AF37" opacity="0.7"/>
  </g>
</svg>`;
}

function footerLotusSVG() {
  return `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg" width="120" height="60">
  <path d="M60 55 Q60 35 40 20 Q55 38 60 55Z" fill="#D4AF37" opacity="0.3"/>
  <path d="M60 55 Q60 35 80 20 Q65 38 60 55Z" fill="#D4AF37" opacity="0.3"/>
  <path d="M60 55 Q45 38 25 30 Q48 42 60 55Z" fill="#D4AF37" opacity="0.2"/>
  <path d="M60 55 Q75 38 95 30 Q72 42 60 55Z" fill="#D4AF37" opacity="0.2"/>
  <path d="M60 55 Q35 45 10 45 Q40 48 60 55Z" fill="#D4AF37" opacity="0.15"/>
  <path d="M60 55 Q85 45 110 45 Q80 48 60 55Z" fill="#D4AF37" opacity="0.15"/>
  <ellipse cx="60" cy="55" rx="12" ry="5" fill="#D4AF37" opacity="0.5"/>
</svg>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

/* ═══════════════════════════════════════════════════════════
   RSVP FORM HTML
═══════════════════════════════════════════════════════════ */
const rsvpFormHtml = `
<form class="rsvp-form" method="POST" action="/rsvp">
  <div class="form-group">
    <label for="name">Your Full Name</label>
    <input type="text" id="name" name="name" placeholder="e.g. Meera Sharma" required autocomplete="name"/>
  </div>
  <div class="form-group">
    <label for="phone">Mobile Number</label>
    <input type="tel" id="phone" name="phone" placeholder="+91 98765 43210" autocomplete="tel"/>
  </div>
  <div class="form-group">
    <label>Will you be attending?</label>
    <div class="radio-group">
      <label class="radio-card">
        <input type="radio" name="attendance" value="yes" required/>
        <span class="radio-face">🎉</span>
        <span>Joyfully accepts</span>
      </label>
      <label class="radio-card">
        <input type="radio" name="attendance" value="maybe"/>
        <span class="radio-face">🤔</span>
        <span>Tentatively</span>
      </label>
      <label class="radio-card">
        <input type="radio" name="attendance" value="no"/>
        <span class="radio-face">💐</span>
        <span>Regretfully declines</span>
      </label>
    </div>
  </div>
  <div class="form-group">
    <label for="guests">Number of Guests Attending</label>
    <input type="number" id="guests" name="guests" min="0" max="10" placeholder="Including yourself" value="1"/>
  </div>
  <div class="form-group">
    <label for="message">A message for Priya &amp; Arjun <span class="optional">(optional)</span></label>
    <textarea id="message" name="message" rows="3" placeholder="Wishing you a lifetime of love and joy…"></textarea>
  </div>
  <button type="submit" class="submit-btn">Send RSVP ✨</button>
</form>`;

/* ═══════════════════════════════════════════════════════════
   ROUTES
═══════════════════════════════════════════════════════════ */

/* Home — optional ?name=Meera query param for personalised greeting */
app.get("/", (req, res) => {
  const inviteeName = req.query.name || null;
  res.send(buildPage(inviteeName, rsvpFormHtml));
});

/* RSVP POST — handle form submission */
app.post("/rsvp", (req, res) => {
  const { name, phone, attendance, guests, message } = req.body;

  if (!name || !attendance) {
    const errorHtml = `
      <div class="form-feedback error">⚠️ Please fill in your name and attendance choice, then try again.</div>
      ${rsvpFormHtml}`;
    return res.status(400).send(buildPage(null, errorHtml));
  }

  const entry = {
    id: Date.now(),
    name: name.trim(),
    phone: phone ? phone.trim() : "—",
    attendance,
    guests: guests || "1",
    message: message ? message.trim() : "",
    submittedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
  };
  rsvpStore.push(entry);
  console.log(`[RSVP] ${entry.name} — ${entry.attendance} (${entry.guests} guest(s))`);

  /* Success page content */
  const attendanceLabel = {
    yes: "joyfully accepting",
    maybe: "tentatively planning to attend",
    no: "regretfully unable to attend"
  }[attendance] || attendance;

  const successHtml = `
    <div class="rsvp-success">
      <div class="success-icon">🌸</div>
      <h3 class="success-title">Thank you, ${escapeHtml(entry.name)}!</h3>
      <p class="success-body">
        Your RSVP has been received. We have noted that you are
        <strong>${attendanceLabel}</strong>${entry.guests > 1 ? ` with ${Number(entry.guests)-1} additional guest(s)` : ""}.
      </p>
      ${entry.message ? `<p class="success-message">"${escapeHtml(entry.message)}"</p>` : ""}
      <p class="success-footer">
        We look forward to celebrating with you on <strong>14th December 2025</strong>.<br/>
        May Ganpati Bappa bless this joyous occasion. 🙏
      </p>
      <a href="/" class="btn-back">← Back to Invitation</a>
    </div>`;

  res.send(buildPage(entry.name, successHtml));
});

/* Admin: view all RSVPs as JSON */
app.get("/admin/rsvps", (req, res) => {
  res.json({ total: rsvpStore.length, entries: rsvpStore });
});

/* ── Start ── */
app.listen(PORT, () => {
  console.log(`✨ Wedding server → http://localhost:${PORT}`);
  console.log(`   Personalised link: http://localhost:${PORT}/?name=Meera`);
});
