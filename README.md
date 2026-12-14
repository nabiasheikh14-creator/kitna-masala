# Kitna Masala? Bas itna.

A web AR helper for boxed masala, made as a student concept for a Mixed Reality portfolio. Not affiliated with Shan Foods, National Foods or Mehran.

Point a phone at the front of a Shan Special Bombay Biryani box. The camera draws how much of the sachet to use for 1, 2, 4 or 6 people. Then the camera turns off and the recipe walks you through each step, with timers and Compare with Ammi.

Live: https://kitna-masala.vercel.app

## What's where

- `index.html`, `app.js`, `app.css`: the built site (Vercel serves the repo root as static files)
- `lib/`: A-Frame 1.5.0 and MindAR 1.2.5, served from here because the CDN failed on some networks
- `targets.mind`: the box front, compiled for MindAR
- `img/`: the logo and the box photo · `fonts/`: Nunito Sans and Gulzar · `refs/`: Ammi's photos (step1.jpg to step4.jpg)
- `source/`: the React source, built with the Kitna Masala design system (shadcn/ui, Tailwind)

## Changing things

Recipe, steps, Ammi's tips and the box library are all in `source/src/data.ts`.

```
cd source
npm install
npm run build   # writes index.html, app.js and app.css to the repo root
```

Then commit and push; Vercel deploys on its own.

## How the camera is shared

Only one part of the app holds the camera at a time. The scanner starts it when you tap Start camera and releases it as soon as you leave. Compare with Ammi opens its own camera stream and stops it when closed. Measure again restarts the scanner.
