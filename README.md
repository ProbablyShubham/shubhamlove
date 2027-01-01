# shubhamlove.com

A single-page static portfolio hosted on GitHub Pages.

## Structure

- `index.html`: page content and SEO metadata
- `css/site.css`: layout and typography
- `js/scenes.js`: what each scene is made of (blocks, colours, and the data behind them)
- `js/stage.js`: draws the blocks and moves them between scenes
- `js/main.js`: loads the live values from `data/`
- `fonts/`: Anek Latin, self-hosted (SIL Open Font License)
- `images/`: portrait and Moon photograph
- `data/`: cached N2O, CRAN, essay, and sky data, refreshed by GitHub Actions
- `scripts/update_data.py`: the data refresh
- `.github/workflows/main.yml`: runs the refresh daily (installs `ephem`)

No framework or build step is required. GitHub Pages can serve the repository root directly.

## How the page works

One set of blocks rearranges into a new drawing for each section. The blue block (block 0 in every scene) is Shubham. All text is real HTML, so the page reads in full for search engines and without JavaScript. People who ask their device for reduced motion get still drawings.

To edit wording, change `index.html`. To edit a drawing, colour, or label, change that scene in `js/scenes.js`. After changing a CSS or JS file, raise the `?v=` number in `index.html` so browsers fetch the new one.

The map in the `work` scene is a fixed snapshot of indiavcm.com (December 2026 edition). Its country outline follows the boundary file used there.

Easter egg: clicking the surname in the opening turns the farm into a heart.

## Live data

### Atmospheric N2O

The site does **not** call NOAA from visitors' browsers. GitHub Actions downloads NOAA's globally averaged marine-surface monthly N2O record and stores a compact local JSON copy. The workflow runs daily but only creates a commit when the data actually changes (the `fetched` timestamp alone does not count).

Source: NOAA GML, Trends in Atmospheric Nitrous Oxide  
DOI: `10.15138/P8XG-AA10`

### Tonight's sky

Not shown on the current page. The file is still refreshed, so it can be brought back.

`scripts/update_data.py` computes sunset, visible planets, and the Moon's phase for the evening in Philadelphia and New Delhi with PyEphem (no API key, no download). The Action runs at 07:17 UTC, which is early morning in Philadelphia and afternoon in New Delhi, so both cities show the coming evening.

### CRAN downloads

Total downloads for NUETON and PlateVision come from the cranlogs API (RStudio CRAN mirror, no key).

## Deploying

1. Replace the contents of the existing repository with these files.
2. Keep the existing `CNAME` file if GitHub Pages is already configured for `shubhamlove.com`.
3. Push to `main`.
4. In **Settings → Actions → General**, make sure workflows have permission to read and write repository contents if your repository defaults to read-only workflow permissions.
5. In **Settings → Pages**, continue serving from the branch/root configuration you already use.
6. The `Refresh portfolio data` action will run automatically when its workflow/script is first pushed, and can also be run manually from the Actions tab. This file intentionally uses `.github/workflows/main.yml`, the same path as the old `Refresh haevyre.com feed` workflow, so deploying the revamp replaces that legacy workflow instead of leaving two Actions behind.

## Local preview

From the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` directly from Finder is not recommended because browser security rules can block module imports and JSON fetches on `file://` URLs.
