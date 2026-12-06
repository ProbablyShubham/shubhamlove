import { initClimate } from "./climate.js?v=20261206b";

initClimate();

const $ = id => document.getElementById(id);
const getJSON = async path => {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json();
};
const shortDate = (iso, month = "short") =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month, year: "numeric", timeZone: "UTC" });

$("year").textContent = new Date().getFullYear();

/* Active nav link */
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach(s => navObserver.observe(s));

/* Easter egg: click the surname */
function heartAt(x, y) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.classList.add("heart-burst");
  svg.setAttribute("viewBox", "-30 -20 60 60");
  svg.style.left = `${x}px`;
  svg.style.top = `${y}px`;
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "M0,-2 C-7,-12 -22,-9 -22,3 C-22,14 -9,21 0,29 C9,21 22,14 22,3 C22,-9 7,-12 0,-2 Z");
  svg.appendChild(p);
  document.body.appendChild(svg);
  const len = p.getTotalLength();
  p.style.strokeDasharray = len;
  p.style.strokeDashoffset = len;
  p.style.transition = "stroke-dashoffset .8s cubic-bezier(.5,0,.2,1)";
  requestAnimationFrame(() => (p.style.strokeDashoffset = 0));
  setTimeout(() => {
    svg.style.transition = "opacity .4s";
    svg.style.opacity = 0;
    setTimeout(() => svg.remove(), 420);
  }, 1100);
}
document.querySelector(".surname")?.addEventListener("click", e => heartAt(e.clientX, e.clientY));

/* India VCM live map: loads only when opened */
const vcmToggle = $("vcm-toggle");
const vcmPanel = $("vcm-panel");
const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
vcmToggle?.addEventListener("click", () => {
  const open = vcmToggle.getAttribute("aria-expanded") !== "true";
  vcmToggle.setAttribute("aria-expanded", String(open));
  $("vcm-toggle-label").textContent = open ? "Hide live map" : "Show live map";
  vcmPanel.hidden = !open;
  if (open && !vcmPanel.querySelector("iframe")) {
    const frame = document.createElement("iframe");
    frame.src = "https://indiavcm.com/";
    frame.title = "India VCM Explorer, live";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    vcmPanel.appendChild(frame);
    // On touch screens, a swipe over the map should keep scrolling the page.
    // A tap on the shield hands control to the map.
    if (coarsePointer) {
      const shield = document.createElement("button");
      shield.type = "button";
      shield.className = "vcm-shield";
      shield.innerHTML = "<span>Tap to use the map</span>";
      shield.addEventListener("click", () => shield.remove());
      vcmPanel.appendChild(shield);
    }
  }
});

/* Latest writing */
async function loadPosts() {
  try {
    const data = await getJSON("data/latest-post.json");
    const posts = (Array.isArray(data.posts) && data.posts.length ? data.posts : [data]).filter(p => p.title && p.link);
    if (!posts.length) return;
    const latest = posts[0];
    const hero = $("hero-post");
    hero.textContent = latest.title;
    hero.href = latest.link;
    if (latest.date) $("hero-post-date").textContent = shortDate(latest.date).replace(/^0/, "");

    if (posts.length >= 2) {
      const list = $("posts");
      list.replaceChildren(...posts.map(p => {
        const a = document.createElement("a");
        a.className = "post";
        a.href = p.link;
        a.rel = "noopener";
        const t = document.createElement("time");
        t.textContent = p.date ? shortDate(p.date) : "";
        const s = document.createElement("span");
        s.className = "post-title";
        s.textContent = p.title;
        const arrow = document.createElement("span");
        arrow.className = "post-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        a.append(t, s, arrow);
        return a;
      }));
    }
  } catch (_) { /* static fallback stays */ }
}

/* CRAN downloads */
async function loadCran() {
  try {
    const data = await getJSON("data/cran.json");
    if (Number.isFinite(data.total)) $("cran-total").textContent = data.total.toLocaleString("en-US");
  } catch (_) { /* static fallback stays */ }
}

/* Tonight's sky */
let sky = null;
function renderSky(key) {
  if (!sky?.[key]) return;
  const c = sky[key];
  $("sky-place").textContent = `${c.name} · ${c.date_label}`;
  $("sky-upcoming").textContent = c.upcoming || "";
  $("sky-rows").replaceChildren(...c.rows.map(r => {
    const d = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = r.k;
    const dd = document.createElement("dd");
    dd.textContent = r.v;
    d.append(dt, dd);
    return d;
  }));
  document.querySelectorAll("[data-sky-city]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.skyCity === key)));
}
async function loadSky() {
  try {
    sky = await getJSON("data/sky.json");
    renderSky("phl");
    if (sky.phl?.summary) $("hero-sky").textContent = sky.phl.summary;
  } catch (_) { /* static fallback stays */ }
}
document.querySelectorAll("[data-sky-city]").forEach(b => b.addEventListener("click", () => renderSky(b.dataset.skyCity)));

loadPosts();
loadCran();
loadSky();
