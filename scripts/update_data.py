#!/usr/bin/env python3
"""Refresh external data used by shubhamlove.com.

The public website remains a static GitHub Pages site. This script runs in
GitHub Actions and caches small JSON files in data/:

- n2o.json          NOAA GML globally averaged monthly N2O
- latest-post.json  latest haevyre.com posts (RSS)
- cran.json         total CRAN downloads for NUETON and PlateVision
- sky.json          tonight's sky over Philadelphia and New Delhi (PyEphem)

If a source is unavailable, the last good file is left untouched. A file is
only rewritten when its content (ignoring the "fetched" timestamp) changes,
so the workflow does not create empty daily commits.
"""
from __future__ import annotations

import csv
import io
import json
import math
import pathlib
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
N2O_MONTHLY = "https://gml.noaa.gov/webdata/ccgg/trends/n2o/n2o_mm_gl.csv"
N2O_GROWTH = "https://gml.noaa.gov/webdata/ccgg/trends/n2o/n2o_gr_gl.csv"
FEED = "https://haevyre.com/feed/"
CRAN_PACKAGES = ["NUETON", "PlateVision"]
CRAN_URL = "https://cranlogs.r-pkg.org/downloads/total/2015-01-01:{end}/{pkgs}"
UA = "shubhamlove.com static data refresh (contact: shubham@alumni.upenn.edu)"

CITIES = {
    "phl": {"name": "Philadelphia", "lat": 39.9526, "lon": -75.1652, "tz": "America/New_York"},
    "del": {"name": "New Delhi", "lat": 28.6139, "lon": 77.2090, "tz": "Asia/Kolkata"},
}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def fetch(url: str, timeout: int = 30) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()


def write_if_changed(path: pathlib.Path, payload: dict) -> bool:
    """Write JSON atomically, but only if anything other than 'fetched' changed."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        try:
            old = json.loads(path.read_text(encoding="utf-8"))
            strip = lambda d: {k: v for k, v in d.items() if k != "fetched"}
            if strip(old) == strip(payload):
                print(f"{path.name}: unchanged")
                return False
        except Exception:
            pass
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(path)
    print(f"{path.name}: written")
    return True


def parse_number(value: str):
    try:
        n = float(value.strip())
        return None if n <= -9 else n
    except (TypeError, ValueError, AttributeError):
        return None


# --------------------------------------------------------------------------- N2O

def refresh_n2o() -> bool:
    try:
        text = fetch(N2O_MONTHLY).decode("utf-8", "replace")
        rows = []
        for row in csv.reader(io.StringIO(text)):
            if not row or not row[0].strip() or row[0].lstrip().startswith("#") or len(row) < 4:
                continue
            try:
                year = int(row[0].strip())
                month = int(row[1].strip())
            except ValueError:
                continue
            average = parse_number(row[3])
            trend = parse_number(row[5]) if len(row) > 5 else None
            if average is None:
                continue
            rows.append({"date": f"{year:04d}-{month:02d}", "value": round(average, 3), "trend": None if trend is None else round(trend, 3)})
        if not rows:
            raise ValueError("NOAA monthly CSV contained no usable rows")

        latest = rows[-1]
        year, month = map(int, latest["date"].split("-"))
        year_ago = next((r for r in reversed(rows) if r["date"] == f"{year-1:04d}-{month:02d}"), None)
        month_label = datetime(year, month, 1).strftime("%B %Y")

        growth = []
        try:
            growth_text = fetch(N2O_GROWTH).decode("utf-8", "replace")
            for row in csv.reader(io.StringIO(growth_text)):
                if not row or row[0].lstrip().startswith("#") or len(row) < 2:
                    continue
                try:
                    y = int(row[0].strip())
                except ValueError:
                    continue
                value = parse_number(row[1])
                uncertainty = parse_number(row[2]) if len(row) > 2 else None
                if value is not None:
                    growth.append({"year": y, "value": round(value, 3), "uncertainty": None if uncertainty is None else round(uncertainty, 3)})
        except Exception as exc:
            print(f"NOAA growth-rate file unavailable ({exc}); continuing without it.", file=sys.stderr)

        write_if_changed(DATA / "n2o.json", {
            "source": "NOAA Global Monitoring Laboratory",
            "source_url": "https://gml.noaa.gov/ccgg/trends_n2o/",
            "doi": "10.15138/P8XG-AA10",
            "fetched": now_iso(),
            "latest": {**latest, "label": month_label},
            "year_ago": year_ago,
            "series": rows,
            "annual_growth": growth,
        })
        return True
    except Exception as exc:
        print(f"N2O refresh failed ({exc}); leaving existing cache in place.", file=sys.stderr)
        return False


# --------------------------------------------------------------------------- RSS

def refresh_feed() -> bool:
    try:
        channel = ET.fromstring(fetch(FEED)).find("./channel")
        items = channel.findall("item") if channel is not None else []
        if not items:
            raise ValueError("RSS feed had no items")

        def text(item, tag: str) -> str:
            el = item.find(tag)
            return (el.text or "").strip() if el is not None else ""

        posts = []
        for item in items[:3]:
            d = text(item, "pubDate")
            try:
                d = parsedate_to_datetime(d).astimezone(timezone.utc).isoformat()
            except Exception:
                d = ""
            posts.append({"title": text(item, "title"), "link": text(item, "link"), "date": d})

        # Top-level title/link/date kept for backwards compatibility.
        write_if_changed(DATA / "latest-post.json", {**posts[0], "posts": posts, "fetched": now_iso()})
        return True
    except Exception as exc:
        print(f"Feed refresh failed ({exc}); leaving existing cache in place.", file=sys.stderr)
        return False


# --------------------------------------------------------------------------- CRAN

def refresh_cran() -> bool:
    try:
        end = (date.today() - timedelta(days=1)).isoformat()
        data = json.loads(fetch(CRAN_URL.format(end=end, pkgs=",".join(CRAN_PACKAGES))))
        packages = {d["package"]: int(d.get("downloads") or 0) for d in data}
        if not packages or sum(packages.values()) == 0:
            raise ValueError("cranlogs returned no downloads")
        write_if_changed(DATA / "cran.json", {
            "source": "cranlogs (RStudio CRAN mirror)",
            "through": end,
            "packages": packages,
            "total": sum(packages.values()),
            "fetched": now_iso(),
        })
        return True
    except Exception as exc:
        print(f"CRAN refresh failed ({exc}); leaving existing cache in place.", file=sys.stderr)
        return False


# --------------------------------------------------------------------------- Sky

COMPASS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"]


def compass(az_rad: float) -> str:
    return COMPASS[int((math.degrees(az_rad) % 360 + 22.5) // 45) % 8]


def sky_for(city: dict) -> dict:
    import ephem  # installed in the workflow

    tz = ZoneInfo(city["tz"])
    local_now = datetime.now(tz)
    evening = local_now.replace(hour=12, minute=0, second=0, microsecond=0)  # noon local: "tonight" is after this
    nine_pm = evening.replace(hour=21)
    to_ephem = lambda dt: ephem.Date(dt.astimezone(timezone.utc).replace(tzinfo=None))
    to_local = lambda ed: ephem.Date(ed).datetime().replace(tzinfo=timezone.utc).astimezone(tz)
    hm = lambda dt: dt.strftime("%H:%M")

    def observer(at):
        o = ephem.Observer()
        o.lat, o.lon = str(city["lat"]), str(city["lon"])
        o.pressure = 0
        o.horizon = "-0:34"
        o.date = to_ephem(at)
        return o

    base = observer(evening)
    sunset = to_local(base.next_setting(ephem.Sun()))

    moon = ephem.Moon(to_ephem(nine_pm))
    illum = moon.phase
    next_new = ephem.next_new_moon(to_ephem(evening))
    next_full = ephem.next_full_moon(to_ephem(evening))
    waxing = next_full < next_new
    if illum < 2:
        phase = "New moon"
    elif illum < 45:
        phase = "Waxing crescent" if waxing else "Waning crescent"
    elif illum <= 55:
        phase = "First quarter" if waxing else "Last quarter"
    elif illum < 98:
        phase = "Waxing gibbous" if waxing else "Waning gibbous"
    else:
        phase = "Full moon"

    at9 = observer(nine_pm)
    moon9 = ephem.Moon(at9)
    if math.degrees(moon9.alt) > 5:
        moon_line = f"{phase}, {illum:.0f}% lit, in the {compass(moon9.az)} at 9 pm"
    else:
        moon_line = f"{phase}, {illum:.0f}% lit, rises {hm(to_local(base.next_rising(ephem.Moon())))}"

    rows = [{"k": "Sunset", "v": hm(sunset)}]
    highlight = None
    best_alt = -90.0
    late = to_ephem(evening.replace(hour=23, minute=59) + timedelta(hours=2))  # 02:00 next day
    for body_cls in (ephem.Mercury, ephem.Venus, ephem.Mars, ephem.Jupiter, ephem.Saturn):
        body = body_cls(at9)
        name = body.name
        alt = math.degrees(body.alt)
        try:
            sets = to_local(base.next_setting(body_cls()))
            rises = to_local(base.next_rising(body_cls()))
        except (ephem.AlwaysUpError, ephem.NeverUpError):
            continue
        if alt > 10:
            height = "High" if alt > 40 else "Low"
            line = f"{height} in the {compass(body.az)} at 9 pm, sets {hm(sets)}"
        elif name in ("Mercury", "Venus") and sets > sunset + timedelta(minutes=40) and sets.date() == sunset.date():
            sun_body = body_cls(to_ephem(sunset + timedelta(minutes=30)))
            line = f"Low in the {compass(sun_body.az)} after sunset, sets {hm(sets)}"
            alt = 5
        elif sunset < rises and to_ephem(rises) < late:
            body_r = body_cls(observer(rises + timedelta(minutes=20)))
            line = f"Rises {hm(rises)} in the {compass(body_r.az)}"
        else:
            continue
        rows.append({"k": name, "v": line})
        if alt > best_alt:
            best_alt, highlight = alt, (name, line)
    rows.append({"k": "Moon", "v": moon_line})

    new_moon_date = to_local(next_new).date()
    full_moon_date = to_local(next_full).date()
    if new_moon_date < full_moon_date:
        upcoming = f"New moon on {new_moon_date.day} {new_moon_date:%b}"
    else:
        upcoming = f"Full moon on {full_moon_date.day} {full_moon_date:%b}"

    if highlight:
        name, line = highlight
        summary = f"{name} {line[0].lower()}{line[1:]}."
    else:
        summary = "No bright planets up this evening."
    summary += f" Moon {illum:.0f}% lit ({phase.lower()})."

    return {
        "name": city["name"],
        "date": evening.date().isoformat(),
        "date_label": f"Evening of {evening.day} {evening:%b %Y}",
        "rows": rows,
        "summary": summary,
        "upcoming": upcoming,
    }


def refresh_sky() -> bool:
    try:
        payload = {key: sky_for(city) for key, city in CITIES.items()}
        payload["source"] = "Computed with PyEphem"
        payload["fetched"] = now_iso()
        write_if_changed(DATA / "sky.json", payload)
        return True
    except Exception as exc:
        print(f"Sky refresh failed ({exc}); leaving existing cache in place.", file=sys.stderr)
        return False


def main() -> int:
    DATA.mkdir(exist_ok=True)
    refresh_n2o()
    refresh_feed()
    refresh_cran()
    refresh_sky()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
