// Live values. Every number has a fallback in index.html, so the page is complete if a file fails to load.
// data/*.json is refreshed daily by .github/workflows/main.yml.
{
const $ = id => document.getElementById(id);
const getJSON = async path => {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json();
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* Atmospheric N2O: text and columns */
async function loadN2O() {
  const data = await getJSON("data/n2o.json");
  const { latest, year_ago: ago, series } = data;
  if (!Number.isFinite(latest?.value) || !Array.isArray(series)) return;
  $("n2o-value").textContent = latest.value.toFixed(2);
  $("n2o-month").textContent = latest.label;
  if (Number.isFinite(ago?.value)) $("n2o-rise").textContent = (latest.value - ago.value).toFixed(2);
  const years = {};
  series.forEach(p => (years[p.date.slice(0, 4)] ??= []).push(p));
  const keys = Object.keys(years).sort();
  if (keys[0] !== "2001" || keys.length < 20) return;
  const last = years[keys.at(-1)], end = MONTHS[+last.at(-1).date.slice(5, 7) - 1];
  const span = last.length === 1 ? end : `January to ${end}`;
  N2O = keys.map(k => years[k].reduce((a, p) => a + p.value, 0) / years[k].length);
  N2O_NOTE = last.length < 12 ? ` (${span})` : "";
  $("n2o-partial").textContent = last.length < 12 ? `; ${keys.at(-1)} covers ${span}` : "";
  rebuildScene("observatory");
}

/* CRAN downloads */
async function loadCran() {
  const { total } = await getJSON("data/cran.json");
  if (Number.isFinite(total)) $("cran-total").textContent = total.toLocaleString("en-US");
}

/* Latest essays from haevyre.com */
async function loadPosts() {
  const { posts } = await getJSON("data/latest-post.json");
  const ok = (posts || []).filter(p => p.title && /^https:\/\//.test(p.link)).slice(0, 3);
  if (ok.length < 2) return;
  $("posts").replaceChildren(...ok.map(p => {
    const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("span");
    a.href = p.link;
    a.textContent = p.title;
    s.textContent = p.date ? new Date(p.date).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : "";
    li.append(a, s);
    return li;
  }));
}

Promise.allSettled([loadN2O(), loadCran(), loadPosts()]).then(() => dispatchEvent(new Event("resize")));
}
