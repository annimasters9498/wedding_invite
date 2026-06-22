# 🌸 Hindu Wedding Invitation Website
Royal Indian theme — Gold · Maroon · Cream · Turmeric

---

## 📁 Folder Structure

```
hindu-wedding-invite/
├── config/
│   └── wedding.json      ← ✏️  Edit ALL wedding details here
├── public/
│   └── css/
│       └── style.css     ← All styles
├── server.js             ← Express server (server-side rendered)
├── package.json
├── vercel.json
└── README.md
```

> No separate frontend JS file — everything is rendered by the server, so the countdown, events, and RSVP all work reliably with zero frontend API calls.

---

## ✏️ Edit Wedding Details

Open `config/wedding.json`:
- Change `couple.bride` / `couple.groom` / `couple.hashtag`
- Update `weddingDate` (ISO format) — drives the countdown timer
- Edit each event's `name`, `date`, `time`, `location`, `description`
- Update `rsvpDeadline`

---

## 🎯 Personalised Invitations

Send each guest their own link:
```
https://your-site.com/?name=Meera
https://your-site.com/?name=Raj
https://your-site.com/?name=Deepika
```
A warm greeting banner appears at the top addressed to them personally.

---

## 🚀 Run Locally

```bash
npm install
npm start
# Open: http://localhost:3000
# With greeting: http://localhost:3000/?name=YourName
```

---

## 📋 View RSVPs

Visit `/admin/rsvps` on your server to see all submissions (JSON).

```
http://localhost:3000/admin/rsvps
```

Protect this route in production by adding an API key check.

---

## 🌐 Deploy

### Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

### Render
1. Push to GitHub
2. New Web Service → connect repo
3. Build: `npm install` · Start: `npm start`

### Railway
Connect GitHub repo — auto-detects Node.js.

---

## 🎨 Customise Colours

Edit `:root` in `public/css/style.css`:
```css
--gold:      #D4AF37;   /* main gold accents */
--turmeric:  #C8860A;   /* top strip */
--maroon:    #7B1C2E;   /* hero + RSVP backgrounds */
--cream:     #FAF5ED;   /* page background */
```
