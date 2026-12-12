# Signal Ridge

My interactive portfolio, set in a pixel-art landscape inspired by the Himalayan foothills around Dehradun.

![The view from Signal Ridge](ridge.webp)

## Explore

- **Projects** — Browse six engineering projects. Use the index to filter them, or swipe between walkthroughs. The examples run locally with illustrative data.
- **Trail lab** — Change the destination or close the bridge to see Dijkstra’s shortest path update.
- **Journey** — Select a train stop to read about an internship or my degree.
- **Ridge FM** — Tune a soundtrack synthesized in your browser. There’s a fourth station hidden near the top of the dial.
- **Ridge Rush** — Hold Space or touch the screen to climb. Release to glide. Collect 12 stars in a minute.

Try connecting the five stars over the ridge.

## Keyboard

| Key | Action |
| --- | --- |
| 1, 2, 3, 4 | Home, Projects, About, Contact |
| L, J | Trail lab, Journey |
| Left / Right | Previous or next project or train stop |
| R, M | Open the radio, toggle music |
| S, N | Find a star, change the sky |
| G, P | Launch the game, pause during play |
| ?, Esc | Open shortcut guide, close dialog |

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). No build or API keys are needed.

The site uses HTML, CSS, JavaScript, Canvas, SVG and Web Audio. Images, fonts and the résumé are bundled. The contact form opens an email draft in the visitor’s email app. Game scores stay in the browser.

The custom pixel font is included. To regenerate it, run `python3 tools/lettering.py` from the root with FontTools installed. DM Mono and Space Grotesk license files are in `type/`.

## Deployment

The repository root contains the static site for GitHub Pages. All asset paths are relative, so the site can be served from a project subdirectory.
