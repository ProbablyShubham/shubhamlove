# shubhamlove.com

A single-page static portfolio hosted on GitHub Pages.

## Structure

- `index.html` — semantic page content and SEO metadata
- `css/site.css` — layout, typography, responsive design, and visual system
- `js/climate.js` — live N2O, air-quality, and climate-model interactions
- `js/main.js` — navigation, India VCM live map, writing list, CRAN count, tonight's sky, and the hidden surname easter egg
- `images/` — portrait and photography (resized for the web)
- `data/n2o.json` — cached NOAA Global Monitoring Laboratory N2O data
- `data/latest-post.json` — cached latest three posts from haevyre.com
- `data/cran.json` — total CRAN downloads for NUETON and PlateVision
- `data/sky.json` — tonight's sky over Philadelphia and New Delhi
- `scripts/update_data.py` — server-side data refresh used by GitHub Actions
- `.github/workflows/main.yml` — scheduled data refresh workflow (installs `ephem`)

No framework or build step is required. GitHub Pages can serve the repository root directly.

## Interface notes

Two typefaces carry the page: Newsreader for headings and Inter for everything else. IBM Plex Mono is used only for live numbers. The layout collapses to one column at 760px, and the sticky header becomes static on phones so it never covers content.

The hero has a **Today's readings** panel (N₂O, tonight's sky over Philadelphia, latest essay). All values have static fallbacks in the HTML, so the page is complete without JavaScript and for search engines.

The India VCM Explorer card embeds indiavcm.com in an iframe that is only created when a visitor presses **Show live map**. On touch screens a "Tap to use the map" layer sits over it, so swiping still scrolls the page.

The only hidden easter egg is the surname in the hero: it looks like ordinary text, but clicking it draws a small heart.

## Live data

### Atmospheric N2O

The site does **not** call NOAA from visitors' browsers. GitHub Actions downloads NOAA's globally averaged marine-surface monthly N2O record and stores a compact local JSON copy. The workflow runs daily but only creates a commit when the data actually changes (the `fetched` timestamp alone does not count).

Source: NOAA GML, Trends in Atmospheric Nitrous Oxide  
DOI: `10.15138/P8XG-AA10`

### Tonight's sky

`scripts/update_data.py` computes sunset, visible planets, and the Moon's phase for the evening in Philadelphia and New Delhi with PyEphem (no API key, no download). The Action runs at 07:17 UTC, which is early morning in Philadelphia and afternoon in New Delhi, so both cities show the coming evening.

### CRAN downloads

Total downloads for NUETON and PlateVision come from the cranlogs API (RStudio CRAN mirror, no key).

### Two-city atmosphere

Philadelphia and New Delhi surface air-quality values are requested directly from the Open-Meteo Air Quality API when the page loads. No key is required.

### Climate where you are

This feature only requests browser geolocation after a visitor clicks **Use my location**. Coordinates are sent directly from the browser to Open-Meteo's Climate API and are not stored by this site. The comparison uses the `EC_Earth3P_HR` model for annual mean temperature in 1991–2000 versus 2040–2049. Results are cached locally in the visitor's browser for 30 days.

It is an exploratory climate projection, not a weather forecast.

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
