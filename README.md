# Wembley Commute Check

A phone home-screen web app that tells you whether Wembley Stadium, the OVO Arena, or Boxpark has an event today, so you know if you can drive into work.

## Features

- Morning drive banner: clear, event day, or couldn't check
- Simple map of the three venues with a tick or event name
- Next 7 days at a glance
- Installable via Add to Home Screen (PWA)
- Never treats a failed venue check as “clear”

## Data sources

- Wembley Stadium events page
- OVO Arena What's On (JSON-LD)
- Boxpark Wembley via Eventbrite organizer listings

Results are cached for about an hour.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run build
```

## Install on your phone

1. Deploy to a public HTTPS host (for example Vercel).
2. Open the site in Safari (iPhone) or Chrome (Android).
3. Use **Add to Home Screen**.
4. 
