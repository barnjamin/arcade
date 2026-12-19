# Backyard Boys Club

Apply these guidelines to future games and site changes unless the user requests a change in direction. The live reference is index.html. This is a static site at backyardboys.club. Keep assets local, URLs relative and pages usable without a build step.

## Art direction

- The arcade is a neighborhood treehouse after dark. Keep the warm window light, crescent moon, string lights, deep blue forest and small fireflies. Preserve the scene above the title, with enough dark space behind the letters.
- Use crisp 16-bit pixel art, stepped silhouettes, saturated highlights and deep navy shadows. Each cover should read clearly at 140 px wide. Use one recognizable subject in action with room around it. Keep text, borders and controls out of the illustration.
- Use club.css as the source of truth for colors and type. Midnight #020726 anchors the page. Reserve glowing gold #fff27a for the club name and return navigation. Use white game titles, violet arcade dividers and one bright accent per game. Match the cover, card outline, Play control and game heading.
- Use the bundled Jersey 10 via var(--pixel) for uppercase display lettering. Keep instructions and longer descriptions readable in a simple system or monospace font. Preserve the font license in assets/OFL.txt.
- Keep the arcade compact. Use the four-column grid on desktop and two columns through 850 px. Add rows in document order. Retain the stacked mobile wordmark, dark card base, 3 px accent outline, centered title and outlined Play control. Keep motion subtle and honor reduced motion.

## Adding a game

1. Create a standalone kebab-case HTML page. Set the document title to Game Name • Backyard Boys Club. Load club.css after local styles. Give the body both game and a unique game class.
2. Add the class and its --accent in club.css. Use a header or .topbar with a real <a class="back-link" href="./index.html">&larr; Arcade</a>, an h1 or .title-badge and compact controls. Keep the shared styling around gameplay. The canvas, HUD and mechanics may have their own identity.
3. Save an original 3:2 WebP cover around 768 × 512 in assets/. In arcade.css add a rule like .example { --art: url("assets/example.webp") }. The original four covers share games.webp. Leave their sprite positions intact.
4. Append an anchor to the Games nav in index.html using the same class, relative href, short title description, empty .cover div, h2, byline and strong Play label. Put the same <span class="byline">by Name</span> directly below the title on the card and in the game header. The whole card is one keyboard and touch target. Keep existing games and their order.
5. Check 320 px, 390 px and desktop widths. Verify that the new row wraps correctly, cover and title fit, focus is visible, Enter opens the game, controls remain accessible and Arcade returns home. Check the console for errors and verify local assets load.
