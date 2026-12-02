# BookEasy

Online booking for salons and clinics: each business gets its own booking page (pick service → person → free slot → name + phone → WhatsApp confirmation); the owner gets today's list, a day/week calendar, services & prices, staff hours, holidays, customer history and ready WhatsApp reminders.

Portfolio demo. Glow Salon and CarePlus Physio (Ahmedabad) are fictional businesses with sample data that resets every day (IST).

## Screens

| URL | Screen |
|---|---|
| `/` | Landing page with one-click demo buttons |
| `/b/glow-salon`, `/b/careplus-physio` | Customer booking page (mobile-first) |
| `/login` → `/dashboard` | Owner: Today, Calendar, Customers, Reminders, Services, Staff & hours, Holidays |

Demo logins: `owner@glowsalon.demo` or `owner@careplus.demo`, password `demo1234` (or the one-click buttons).

## Run locally

```
npm install
npm run dev      # http://localhost:3001
npm test         # slot + double-booking self-check
```

No database needed locally: without `MONGODB_URI` data lives in memory and resets when the server restarts.

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. MongoDB Atlas (free M0): cluster, database user, allow `0.0.0.0/0`. Copy the connection string.
3. vercel.com → Add New → Project → import the repo.
4. Environment variables: `MONGODB_URI`. Optional `OWNER_PASSWORD` to change the demo password.
5. Deploy.

Set `MONGODB_URI` on Vercel: without it each serverless instance keeps its own in-memory data, so a booking may not show on the dashboard.

## Notes for a real client

- Owner login is a demo cookie. A real client needs proper accounts (hashed passwords, signed session).
- Double booking is checked on the server before saving; for many simultaneous bookings add a unique index on (staff, date, start).
- WhatsApp uses `wa.me` links (free, owner taps send). The WhatsApp Business API can send confirmations and reminders automatically.
- No online payment; customers pay at the business.
