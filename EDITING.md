# Editing the talk

Open `index.html` in a text editor. Each slide is one `<section class="slide">`: 1 title, 2 about me, 3 work in Japan, 4 to 6 MIDORI, 7 to 9 sake brewery, 10 thank you. After them come the slides for questions (not numbered, not in the time plan).

- **Text**: change it in place. Anything inside `<span class="ph">[...]</span>` is a placeholder: replace the text and delete the `ph` class (the dashed outline goes with it). Press `H` in the browser to hide the outlines and preview.
- **Optional**: `after` in `DATA` at the top of `js/timeline.js`, a few words for the lines of Jeewantha and Dilshan after they split off on slide 6.
- **Photos on slide 3 are in the order of time**: apple picking, akabeko, Sazae temple / the interns, Yamadera-san, sushi / Zeke, bowling, Christmas party. To swap two, exchange `data-src`, `data-alt` and `figcaption` of the two figures.
- **Keep it short**: the slides carry a title and a few words; everything else is in the speaker notes (`<aside class="notes">`). Press `N` while presenting.
- **Click-by-click reveals**: `data-step="1"`, `"2"` ... The order of key presses inside a slide. `data-step-out="3"` hides the item again at press 3. `data-steps="4"` on a section sets the number of presses when a script draws the steps.
- **Travel**: the slides lie next to each other and the camera follows one line through all of them. The line crosses every slide edge at half height. It is drawn by `js/way.js` on slides 1, 2, 3 and 10 and in the titles, by `js/timeline.js` on the MIDORI slides and by `js/sake.js` on the sake slides. `data-cut="s5"` on slide 6 means that both slides show the same drawing, whose own camera makes the move.
- **Time budget**: `data-time="1:00"` on each section (they add up to 9:40, both projects 7:35; the slides for questions have none). The timer is in the notes panel.
- **Photos and video**: put files in `media/` (see `media/README.txt`).
- **Your photos on slides 2, 3 and 10**: they are in `media/` (`me`, `with_zeke`, `christmas`, `yamadera_san`, `sushi`, `bowling`, `interns`, `sazae_temple`, `akabeko`, `apple_picking`, all `.jpg`). To swap one, save another photo under the same name, or change `data-src` and the `figcaption` in `index.html`. They are cropped to fit by themselves. If a head is cut off, add `data-pos="50% 20%"` to that place (across, down). Slide 10 shows four of the same files again.
- **Films**: slide 5 plays `catalog_pages.mp4` (press 1) and `labelling.mp4` (press 3), slide 8 plays `piezo_disc.mp4` with sound (press 4). They start by themselves and rest on the last picture; the next press goes on at any time. `P` stops or plays them.
- **Photos behind the slides**: `js/sky.js`. `strength` is how much colour lies over the photo (lower shows more of it), `title` is the same value on the titles and on the bridge.
- **Colours and font**: the first lines of `css/style.css`. MIDORI green is `--midori` (#0A4F4A), sake indigo is `--sake` (#17264B), the slides around them are `--night` (#121B21). One typeface (Archivo, bundled in `fonts/`, works offline).

## What each press does

| Slide | Presses |
|---|---|
| 1 Title | none, the line runs in by itself |
| 2 About me | 1 to 3: one stop on the line each |
| 3 Work in Japan | 1 zoom through the words to the logo, 2 logo to the corner and the first three photos (Around Aizu), 3 along the line to "Out together", 4 along the line to "Christmas week" |
| 4 MIDORI, the problem | 1 zoom through the words to the photos, 2 four hard cases, 3 "1 in 8", 4 what MIDORI does and who supervised it |
| 5 Dataset collection | the three lines run in by themselves, 1 zoom into the tool classes (catalog film and two standards), 2 along the line into the tray with the five photo sets, 3 the first photo opens into the annotation tool (film) and who did what, 4 back to the sets and the external datasets |
| 6 Models and evaluation | the camera comes out and the lines split by themselves, 1 model types and results, 2 the lines join, 3 zoom into the evaluation, 4 the two leaders, 5 the bridge to the sake brewery |
| 7 Sake brewery, two problems | 1 zoom through the words, both lines run in, 2 fermentation, 3 the stirring arm, 4 my focus |
| 8 Acoustic emissions | the camera goes into the middle cup by itself (sound by mash day), 1 what the papers found, 2 out again to the three tests, 3 what each test showed, 4 one recording plays large, with sound (11 seconds) |
| 9 On the tank | the line turns dashed and reaches the tank by itself, 1 the three parts, 2 the closed loop |
| 10 Thank you | 1 Yamadera-san, 2 Zeke, Maneesha, Tom, Jeewantha and Dilshan, 3 questions. One more press opens the slides for questions |

## The slides for questions

After slide 10. `A` opens the list from anywhere, `A` on the list goes back to the place in the talk. On the list, click an entry or type its number: 1 all results, 2 plots, 3 test method, 4 classes and standards, 5 stirring by phone, 6 one piezo disc, 7 two piezo discs, 8 tank and sensors, 9 open points, 0 references. On each of them, click the words on the left or press `T` for the next view. Click a picture to enlarge it (move the mouse to see the rest), any key closes it.

The words are in `index.html` (sections with `data-nocount`), the numbers in `js/results.js`, copied by a script from the final result table of 22 December and from the tables of the sake report. In the tables, bold is the best value per tool and grey is no better than the median count.

## The MIDORI timeline (slides 5 and 6)

It is one drawing in `js/timeline.js`; the camera moves over it. The lines are bundles of fine threads drawn on a canvas; each model keeps its threads from the tray to the evaluation. Everything you may want to change is in `DATA` at the top of that file:

- `members`: the three names on the lines.
- `after`: text for the Jeewantha and Dilshan lines after the split. It is empty now, so only the names show. Example: `after: { top: 'Annotation tool', bottom: '' }`.
- `dates`: the text under the two nodes.
- `types`: names and line colours of the model types. The colours are those of stains and antiseptics (methylene blue, acriflavine, gentian violet, eosin, iodine). They were checked to stay apart for colour-blind viewers on this green; check again if you change one. The lighter and darker threads are mixed from them.
- `models`: name, type and the share of test photos counted exactly, one value per tool. The node shows the highest of the four, and the ring is closed as far as that value. The dots in the evaluation use the same numbers.
- `bridge`: the words on the bridge to the sake brewery.
- `leaders`: the models that stay bright at the last press.

The external datasets at the bottom of slide 5 are the lines with `class="set-ext"` in `index.html`: name, short text and link. Clicking a link opens it in a new tab and does not move the slides.

The words inside the dataset tray and the evaluation are normal HTML in `index.html` (`#set-panel`, `#ev-panel`).

## The sake drawing (slides 7, 8 and 9)

Built the same way, in `js/sake.js`: one drawing, one camera. The gold line is sound, the blue line is the stirring arm; solid means done, dashed means planned.

- `TEXT` at the top holds every word on these slides, `DATA` holds the numbers.
- `level` and `days` are read from figure 3 of Kosugi et al. (2018); `stir`, `rest` and `stroke` are our own recordings of 15 and 16 December.
- The line between "Phone on a bucket" and "One piezo disc" is a real recording. The other bursts on the gold line are a drawing.
- The bucket and the robot arm are drawings, because there is no photo of them.
- The camera itself is in `js/world.js` and is shared with the MIDORI timeline.

## The zoom words

"WORK IN JAPAN", "PROJECT MIDORI (MED-GREEN)" and "SAKE BREWERY PROJECT" are outline paths (`#s3-zt`, `#s4-zt`, `#s7-zt`), not live text, because browsers stop drawing text at that magnification. The wording can't be changed by typing in the file: the outline has to be generated again. The zoom itself is `makeZoom` in `js/slides.js`.

Keys: Space / Down / PgDn next, Up / PgUp back, N notes and timer, O slide list, F fullscreen, B black screen, H hide placeholder outlines, 1-9 and 0 jump to slide 1-10, A slides for questions and back, T next view there, P stop or play a film, Home / End, ? help. Click the page once first so the keys reach it.

Run it: double-click `index.html` (Chrome, Edge or Firefox). No internet needed.
