/**
 * Hindu Wedding Invitation — Frontend Script
 * ============================================
 * Responsibilities:
 *  1. Fetch wedding config from /api/config
 *  2. Render event cards dynamically
 *  3. Run countdown timer
 *  4. Handle RSVP form submission
 *  5. Manage background music toggle
 *  6. Scroll-reveal animations
 */

/* ── CONFIG ─────────────────────────────────────────────────── */
// When running locally this is /api/config; on Vercel with a serverless backend adjust as needed
const API_BASE = "";   // e.g. "https://your-backend.onrender.com" for deployed separate backend

/* ══════════════════════════════════════════════════════════════
   1. INIT — fetch config then bootstrap everything
══════════════════════════════════════════════════════════════ */
async function init() {
  try {
    const res  = await fetch(`${API_BASE}/api/config`);
    const data = await res.json();
    populatePage(data);
    startCountdown(data.weddingDate);
    initRSVP(data);
  } catch (err) {
    console.error("Could not load wedding config:", err);
    // Fallback: render a notice if the API is unreachable
    const container = document.getElementById("eventsContainer");
    if (container) container.innerHTML = `<p class="events-loading">Could not load event details. Please try again later.</p>`;
  }
}

/* ══════════════════════════════════════════════════════════════
   2. POPULATE PAGE from config
══════════════════════════════════════════════════════════════ */
function populatePage(config) {
  const { couple, events, rsvpDeadline } = config;

  // Hero names
  setTextById("brideName",   couple.bride);
  setTextById("groomName",   couple.groom);
  setTextById("footerNames", `${couple.bride} & ${couple.groom}`);
  setTextById("footerHashtag", couple.hashtag);

  // RSVP deadline
  if (rsvpDeadline) setTextById("rsvpDeadline", rsvpDeadline);

  // Title tag
  document.title = `${couple.bride} & ${couple.groom} — Wedding Invitation`;

  // Event cards
  renderEvents(events);
}

/* ── helper ─ */
function setTextById(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ══════════════════════════════════════════════════════════════
   3. RENDER EVENT CARDS
══════════════════════════════════════════════════════════════ */
function renderEvents(events) {
  const container = document.getElementById("eventsContainer");
  if (!container) return;
  container.innerHTML = "";   // clear loading message

  events.forEach((event, i) => {
    const card = document.createElement("article");
    card.className = "event-card reveal";
    card.style.transitionDelay = `${i * 0.12}s`;
    card.setAttribute("aria-label", event.name);

    card.innerHTML = `
      <span class="event-icon" aria-hidden="true">${event.icon}</span>
      <h3 class="event-name">${event.name}</h3>
      <ul class="event-meta">
        <li>
          <span class="meta-icon" aria-hidden="true">📅</span>
          <span>${event.date}</span>
        </li>
        <li>
          <span class="meta-icon" aria-hidden="true">⏰</span>
          <span>${event.time}</span>
        </li>
        <li>
          <span class="meta-icon" aria-hidden="true">📍</span>
          <span>${event.location}</span>
        </li>
      </ul>
      <div class="event-divider" aria-hidden="true"></div>
      <p class="event-description">${event.description}</p>
    `;

    container.appendChild(card);
  });

  // Trigger scroll-reveal for the freshly added cards
  observeRevealElements();
}

/* ══════════════════════════════════════════════════════════════
   4. COUNTDOWN TIMER
══════════════════════════════════════════════════════════════ */
function startCountdown(weddingDateStr) {
  const target = new Date(weddingDateStr).getTime();

  function tick() {
    const now  = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      // Wedding day has arrived!
      ["cd-days","cd-hours","cd-minutes","cd-seconds"].forEach(id => setTextById(id, "00"));
      const label = document.querySelector(".countdown-section .section-label");
      if (label) label.textContent = "🎉 The celebration has begun!";
      return;
    }

    const days    = Math.floor(diff / 86_400_000);
    const hours   = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1_000);

    setTextById("cd-days",    pad(days));
    setTextById("cd-hours",   pad(hours));
    setTextById("cd-minutes", pad(minutes));
    setTextById("cd-seconds", pad(seconds));
  }

  tick();
  setInterval(tick, 1_000);
}

function pad(n) { return String(n).padStart(2, "0"); }

/* ══════════════════════════════════════════════════════════════
   5. RSVP FORM
══════════════════════════════════════════════════════════════ */
function initRSVP(config) {
  const form     = document.getElementById("rsvpForm");
  const feedback = document.getElementById("formFeedback");
  const submitBtn = document.getElementById("rsvpSubmit");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFeedback(feedback);

    const name       = form.querySelector("#rsvpName").value.trim();
    const attendance = form.querySelector('input[name="attendance"]:checked')?.value;
    const message    = form.querySelector("#rsvpMessage").value.trim();

    // Client-side validation
    if (!name) {
      showFeedback(feedback, "error", "Please enter your name.");
      form.querySelector("#rsvpName").focus();
      return;
    }
    if (!attendance) {
      showFeedback(feedback, "error", "Please select your attendance.");
      return;
    }

    // Disable button during submission
    submitBtn.disabled = true;
    submitBtn.querySelector(".btn-text").textContent = "Sending…";

    try {
      const res = await fetch(`${API_BASE}/api/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, attendance, message })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showFeedback(feedback, "success", data.message || `Thank you, ${name}! Your RSVP is confirmed. 🎉`);
        form.reset();
        // Remove checked state from radio cards
        form.querySelectorAll("input[type=radio]").forEach(r => r.checked = false);
      } else {
        showFeedback(feedback, "error", data.error || "Something went wrong. Please try again.");
      }
    } catch (err) {
      showFeedback(feedback, "error", "Could not reach the server. Please check your connection.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector(".btn-text").textContent = "Send RSVP";
    }
  });
}

function showFeedback(el, type, msg) {
  el.className = `form-feedback ${type}`;
  el.textContent = msg;
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function clearFeedback(el) {
  el.className = "form-feedback";
  el.textContent = "";
}

/* ══════════════════════════════════════════════════════════════
   6. MUSIC TOGGLE
══════════════════════════════════════════════════════════════ */
function initMusic() {
  const audio  = document.getElementById("bgMusic");
  const btn    = document.getElementById("musicToggle");
  if (!audio || !btn) return;

  // Set reasonable volume
  audio.volume = 0.25;

  // Attempt autoplay (browsers may block; the button is the reliable fallback)
  const tryAutoplay = () => {
    audio.play().then(() => {
      btn.classList.add("playing");
    }).catch(() => {
      // Autoplay blocked — user will use the button
    });
  };

  // Try after first user interaction if blocked initially
  tryAutoplay();
  document.addEventListener("click", () => {
    if (audio.paused) tryAutoplay();
  }, { once: true });

  btn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play();
      btn.classList.add("playing");
      btn.title = "Pause music";
    } else {
      audio.pause();
      btn.classList.remove("playing");
      btn.title = "Play music";
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   7. SCROLL-REVEAL (IntersectionObserver)
══════════════════════════════════════════════════════════════ */
function observeRevealElements() {
  const elements = document.querySelectorAll(".reveal:not(.visible)");
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════════════
   BOOTSTRAP
══════════════════════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  init();        // fetch config & render
  initMusic();   // setup audio
  observeRevealElements();  // for any static reveal elements
});
