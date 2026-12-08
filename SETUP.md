# Kitna Masala? Setup

A web AR helper for the Shan Special Bombay Biryani box. Point a phone at the front of the box and it shows:
- how much of one sachet to use for 1, 2 or 4 people, mild or normal, in grams and as a cut line on the sachet
- every ingredient scaled to that number of people
- the four cooking steps from the back of the box, each with what the pot should look like

## What's in this folder
- `index.html`: the app
- `targets.mind`: the tracking file, already made from your box photo and tested on both front photos
- `box-front.jpg`: the straightened photo the tracking file was made from
- `phone-mockups.png`: start → box found → ingredients → a step with timer → settings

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

## Brand: Kitna Masala? / Bas itna.
- Look: hand-painted Karachi signboard and retro sticker. Urdu lettering (Gulzar) with an ink outline and block shadow, over a chunky Latin wordmark (Bowlby One). Headings in Anton, body in Poppins. All fonts are served from `fonts/`.
- Colours: lead with cream #F3E8CC, carrot #F96015 and ink #221A14. Support with sun #FFC926, forest #18542A and kiwi #9ABC05 (mild). Tomato #D52518 only for warnings.
  Never put tomato red and sun yellow together: that is Shan's own logo.
- The logo is a typographic placeholder. Replace it with hand-lettering.

## How it works
1. Start camera → hold up the box → "Bas itna!" appears on the box with a cut line on the sachet.
2. Choose people (1, 2, 4, 6) and spice (Mild or Normal).
3. Open the recipe. The camera pauses and the recipe stays on screen, so the box can go down.
   Ingredients scale to your choice, each step has "It should look like" and timers, and the screen stays awake.
4. "↺ Box" brings the camera back to measure again. "No box? See the recipe" skips the camera.
5. Compare with Ammi: on each step, the camera shows your pot on top and Ammi's photo of the same stage below.
   Add her photos to `refs/` as step1.jpg to step4.jpg (see refs/README.md). Until then a placeholder shows.
6. Ammi's tips: fill the `tip` field of each step in `index.html`. Empty tips don't show.
7. The "Watch a biryani being made" link goes to a Food Fusion video. It's a different (Khatri-style) recipe, so it's offered as a video to watch, not as this recipe.

## For the portfolio
Unofficial student concept, not affiliated with Shan Foods. The app shows this label on screen.
