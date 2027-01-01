# ஆதிரை '27 (AATHIRAI '27) — Technical Symposium Website

**Tagline:** *The Beginning of Brilliance*  
**Theme:** *Inspired by Tamil Heritage, Driven by Tomorrow*  
**Event Date:** February 1, 2027 (`Asia/Kolkata`)  
**Registration Closes:** January 31, 2027 – 06:00 PM IST (`Asia/Kolkata`)

---

## Key Features

- **Royal Chola Visual Identity:** Obsidian Black (`#100B08`), Dark Maroon (`#4A1018`), Royal Gold (`#D4AF37`), Antique Gold (`#A77B32`), Warm Cream (`#F5E6C8`), bespoke twilight palace & royal crest artwork, refined Tamil (`Noto Serif Tamil`) + Regal (`Cinzel`) + Modern (`Plus Jakarta Sans`) typography.
- **Full-Screen Hero & Royal Loader:** Cinematic Chola-inspired hero with subtle floating golden particles, reduced-motion accessibility support, and quick entrance animation.
- **Server-Verified Countdown Timer:** Syncs with `/api/time` (`Asia/Kolkata`) so browser clock manipulation cannot alter countdown or event state. Switches automatically to `LIVE — EVENT STARTED`.
- **Deadline-Locked Registration System:** Validates input with Zod on both client and server, enforces the `January 31, 2027 – 06:00 PM IST` deadline server-side (returning HTTP `403` `REGISTRATION CLOSED` afterward), prevents duplicate registrations per event, and issues a unique `AATH27-XXXXXX` confirmation code.
- **Complete Symposium Sections:**
  - `THE LEGACY OF AATHIRAI` (About)
  - `THE ROYAL ARENA` (Filterable Events + Detailed Modal)
  - `THE ROYAL CHRONICLES` (Timeline Schedule)
  - `MOMENTS OF GLORY` (Gallery + Full-Screen Lightbox with keyboard navigation)
  - `THE ROYAL COUNCIL` (Team & Organizing Committee)
  - `OUR ALLIES` (Sponsors & Partners)
  - `JOIN THE ROYAL ASSEMBLY` (Contact, Maps, Socials)
  - Grand Royal Footer with Back-to-Top & Admin Console access
- **Secure Admin Console (`/admin`):**
  - Environment-based authentication (`scrypt` password verification + HMAC-SHA256 `HttpOnly` cookie session)
  - No hardcoded admin passwords in frontend or backend code
  - Search & filter registrations, delete entries, and **Export CSV** (with formula-injection protection)
  - Full CRUD management for **Events, Schedule, Gallery, Team, Sponsors, and Contact Details**

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```env
   EVENT_TIMEZONE=Asia/Kolkata
   EVENT_DATE_ISO=2027-02-01T09:00:00+05:30
   REGISTRATION_CLOSE_ISO=2027-01-31T18:00:00+05:30

   ADMIN_EMAIL=admin@yourcollege.edu.in
   ADMIN_PASSWORD=SetAStrongUniquePasswordHere!
   ADMIN_SESSION_SECRET=generate-a-long-random-secret-at-least-24-chars
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (and `http://localhost:3000/admin` for the Admin Console).

---

## Database Options

- **Default (Zero-Config Local Persistence):** Uses an atomic JSON store at `data/aathirai-store.json` (gitignored). Ready immediately for local testing and single-instance deployment.
- **Production (Supabase PostgreSQL):**
  1. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor.
  2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
  3. Restart the server — the backend automatically switches to Supabase (`storageMode: supabase`).

---

## Placeholder Content Checklist

As requested, no fake event names, coordinators, timings, sponsors, or photographs were invented. Before going live, update the following via `/admin`:
- Event titles, Tamil titles, rules, team sizes, coordinators, timings, venues, and prizes
- Schedule timings and auditorium/lab venues
- Genuine campus, workshop, and previous symposium photographs in Gallery
- Real names, designations, departments, and photos in Our Team
- Confirmed sponsor/partner names, logos, and URLs in Our Allies
- College name, address, email, phone numbers, Google Maps link/embed, and social links in Contact
