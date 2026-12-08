# Kitna Masala? Setup

A web AR helper for the Shan Special Bombay Biryani box. Point a phone at the front of the box and it shows:
- how much of one sachet to use for 1, 2 or 4 people, mild or normal, in grams and as a cut line on the sachet
- every ingredient scaled to that number of people
- the four cooking steps from the back of the box, each with what the pot should look like

## What's in this folder
- `index.html`: the app
- `targets.mind`: the tracking file, already made from your box photo and tested on both front photos
- `box-front.jpg`: the straightened photo the tracking file was made from
- `phone-mockups.png`: the four screens (scan → Bas itna! → what you need → steps)

## 1. Put it online (5 minutes)
The phone camera only works over HTTPS, so open it from a hosted link, not from a file.
1. Go to vercel.com and sign in.
2. Add New → Project, then drag this whole folder in. Keep `index.html` and `targets.mind` together.
3. Vercel gives you a link. Open it on your phone and allow the camera.

## 2. Test it
- Point the camera at the front of the box, about 25–40 cm away, in good light.
- It only recognises this design: Shan Special Bombay Biryani, big pack. Another flavour needs its own tracking file.
- If it struggles: more light, less glare on the box, hold the phone steady for a second.

## Things to change in `index.html` (CONFIG, near the bottom)
- `videoUrl`: add a recipe video link to show the "Watch the full recipe" button.
- Ingredients and step text: taken from the back of the box. The "It should look like" lines are written for this prototype; check them with someone who cooks biryani often.

## Brand: Kitna Masala? / Bas itna!
- Voice: an aunt on the phone. Short, warm, a little Roman Urdu ("beta", "arre", "ho gaya").
- Colours: ink #1E1A2E, haldi #F5B83D, cream #FFF6E8, pudina #7FD1AE (mild), mirch coral #FF6B4A (normal).
  Chosen to sit next to Shan's green without using its red and yellow.
- Type: Baloo 2 for headings, Poppins for body, Noto Nastaliq Urdu for Urdu.
- Logo: the question mark is a spoon holding masala (SVG in the top bar of index.html).
- Everything appears on the box face, one layer at a time, so it stays in view wherever the box is.

## For the portfolio
Unofficial student concept, not affiliated with Shan Foods. The app shows this label on screen.
