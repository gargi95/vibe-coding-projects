# Reading Atlas

A cozy personal library that runs in your browser. Put your books on a wooden shelf, see where they are set on a world map, keep a scrapbook page for each one, and collect a passport stamp for every country you read about.

![The bookshelf in day mode, with a window, a rabbit reading on the sill and fairy lights](docs/screenshots/shelf-day.png)

| Night mode | Cover photo upload |
| --- | --- |
| ![The bookshelf in night mode](docs/screenshots/shelf-night.png) | ![Cropping an uploaded cover photo](docs/screenshots/cover-upload.png) |
| **Map** | **Journal** |
| ![World map with countries coloured by reading progress](docs/screenshots/map.png) | ![Scrapbook journal page](docs/screenshots/journal.png) |

## Use it

You don't need to install anything or make an account.

1. Download [`reading-atlas.html`](reading-atlas.html). On GitHub, open the file and press the **Download raw file** button.
2. Open it in a recent version of Chrome, Edge, Firefox or Safari.
3. Press **Start with an empty shelf** to clear the example books, then add your own.

Keep the file in one place. Browsers may treat a moved copy as a new page with an empty shelf.

## What it does

- **Bookshelf:** arrange books by region, colour, title, year or progress, and search by title, author or country.
- **Cover photos:** choose, drop or paste a photo of your book, then drag and zoom to crop it. Books without a photo get a drawn cover.
- **Map:** pick any country to see its books or add one. Countries are where a story is set, not where its author is from.
- **Journal:** three tabs of notes per book, saved as you type, plus stickers you can drag around.
- **Passport:** a stamp for each country you finish a book in, with milestones and wax seals.
- **Comfort:** day and night themes, Full, Gentle or Off animations, larger text and a plain journal font.

## Your data

Everything stays in your browser. The page makes no network requests and has no analytics.

- Books, notes and settings are in `localStorage`. Cover photos are in IndexedDB.
- Photos are resized to 480 × 706 pixels and saved as new JPEGs, which drops location data and other metadata.
- Clearing your browser data deletes your library, and nothing syncs between devices. Use **Settings > Export backup** regularly. The backup includes your photos, so keep it private if your notes are.

## Work on the code

You need [Node.js](https://nodejs.org) 20 or later. Building has no dependencies. Testing uses Playwright.

```bash
git clone https://github.com/gargi95/vibe-coding-projects.git
cd vibe-coding-projects/reading-atlas

npm run build                     # writes reading-atlas.html

npm install                       # for tests and formatting
npx playwright install chromium
npm test
```

Edit the files in `src/`, not `reading-atlas.html`, which the build overwrites. Commit the rebuilt file with your change, because it is the one people download.

```text
reading-atlas/
├── reading-atlas.html    the finished app, in one file
├── src/
│   ├── js/               app code, joined in number order into one script
│   ├── styles.css        day and night themes, layout, motion
│   ├── art.html          icons, motifs and stickers as SVG symbols
│   └── body.html         page skeleton
├── data/atlas.json       country shapes, names, capitals and regions
├── assets/fonts/         fonts embedded by the build
├── scripts/              build and map data scripts
├── tests/                Playwright tests
└── licenses/             licenses for fonts and map data
```

## Known limits

- The automated tests run in Chromium only.
- Map outlines are simplified, and very small countries appear as pins only. Borders follow Natural Earth, which shows who controls an area in practice.
- Some browsers can't open HEIC photos. Convert them to JPG first.

## License and credits

The code is under the [MIT License](../LICENSE). These parts have their own licenses, with full texts in [`licenses/`](licenses):

| Part | Source | License |
| --- | --- | --- |
| Country names, capitals and regions in `data/atlas.json` | [mledoze/countries](https://github.com/mledoze/countries) | ODbL 1.0 |
| Country shapes in `data/atlas.json` | [Natural Earth](https://www.naturalearthdata.com), through [world-atlas](https://github.com/topojson/world-atlas) | Public domain, package under ISC |
| IM Fell English, Alegreya Sans, Gaegu | [Fontsource](https://fontsource.org) | SIL OFL 1.1 |

If you change and share `data/atlas.json`, the ODbL asks you to share your version under the same license.

Designed and directed by [Gargi Gupta](https://github.com/gargi95), and built with Claude.
