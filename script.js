/* ===== EDIT THESE TO ADJUST POSITIONS (both images use a 1600 x 1199 grid) ===== */
const CONFIG = {
  // Scene A (entrance + beds 1-3)
  routeA: "M328 635 L835 858",                                       // entrance -> walkway between bed 2 and bed 3
  routeE: "M835 858 C860 800 900 720 950 665 S1005 620 1024 600",    // walkway -> Bed 3
  routeF: "M835 858 L1095 975 C1200 1020 1340 1065 1500 1120",        // carry on round the end of the booth
  dest3: { x: 1024, y: 600 },                                         // tip of the Bed 3 pin
  focus3: { x: 950, y: 720 },
  // Scene B (beds 4-6)
  routeB: "M130 985 C250 1030 360 1070 450 1035 S660 955 750 905 S820 850 795 790 S765 750 755 720",
  routeC: "M755 720 C720 705 670 695 626 678",                        // walkway -> Bed 5
  dest5: { x: 624, y: 683 },                                          // tip of the Bed 5 pin
  focus5: { x: 700, y: 730 },
  zoom: 1.8, zoomPhone: 1.35
};
/* Tip: add ?debug=1 to the page link, then click the picture to see x,y coordinates. */

const $ = id => document.getElementById(id);
const stage = $("stage"), inner = $("inner"), status = $("status");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let token = 0, zoomed = false, focus = CONFIG.focus5;
const wait = ms => new Promise(r => setTimeout(r, reduce ? 10 : ms));
const say = t => status.textContent = t;
const Z = () => stage.clientWidth < 600 ? CONFIG.zoomPhone : CONFIG.zoom;

function mk(id, d, walkerId) {
  const route = $("route" + id), base = $("base" + id), flow = $("flow" + id);
  [route, base, flow].forEach(p => p.setAttribute("d", d));
  const len = route.getTotalLength(), start = $("start" + id), first = route.getPointAtLength(0);
  if (start) start.setAttribute("transform", `translate(${first.x},${first.y})`);
  return { route, base, flow, len, walker: $("walker" + walkerId), start };
}
const A = mk("A", CONFIG.routeA, "A"), E = mk("E", CONFIG.routeE, "A"), F = mk("F", CONFIG.routeF, "A");
const B = mk("B", CONFIG.routeB, "B"), C = mk("C", CONFIG.routeC, "B");
$("dest3").setAttribute("transform", `translate(${CONFIG.dest3.x},${CONFIG.dest3.y})`);
$("dest5").setAttribute("transform", `translate(${CONFIG.dest5.x},${CONFIG.dest5.y})`);
const ALL = [A, E, F, B, C];

function fit() {                              // keep dots, labels and pins readable on small screens
  const k = stage.clientWidth / 1600;
  inner.style.setProperty("--f", Math.min(1.6, Math.max(1, 0.58 / k)).toFixed(3));
}
function setView(scale, f, animate = true) {
  const w = stage.clientWidth, h = stage.clientHeight, k = w / 1600;
  inner.style.transition = animate ? "" : "none";
  inner.style.transform = scale === 1 ? "translate(0,0) scale(1)"
    : `translate(${w / 2 - f.x * k * scale}px,${h / 2 - f.y * k * scale}px) scale(${scale})`;
}
function prep(r) {
  r.route.style.transition = "none";
  r.route.style.strokeDasharray = r.len; r.route.style.strokeDashoffset = r.len;
  r.base.style.opacity = 0; r.flow.classList.remove("run"); r.flow.style.opacity = "";
  r.walker.style.opacity = 0; if (r.start) r.start.style.opacity = 0;
}
function reset() {
  ALL.forEach(prep);
  $("sceneA").style.opacity = 1; $("sceneB").style.opacity = 0;
  document.querySelectorAll(".dim,.glow").forEach(e => e.style.opacity = 0);
  document.querySelectorAll(".dest").forEach(d => { d.style.opacity = 0; d.classList.remove("show"); });
  setView(1, focus, false); zoomed = false; $("zoomBtn").textContent = "⤢ Full view";
}
function walk(r, ms, alive) {
  if (r.start) r.start.style.opacity = 1;
  r.base.style.opacity = .85; r.walker.style.opacity = 1;
  const t0 = performance.now(), dur = reduce ? 1 : ms;
  return new Promise(res => (function step(now) {
    if (!alive()) return res();
    const p = Math.min((now - t0) / dur, 1), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const pt = r.route.getPointAtLength(r.len * e);
    r.route.style.strokeDashoffset = r.len * (1 - e);
    r.walker.setAttribute("transform", `translate(${pt.x},${pt.y})`);
    p < 1 ? requestAnimationFrame(step) : res();
  })(t0));
}
const flowOn = r => { r.flow.classList.add("run"); r.walker.style.opacity = 0; };
const show = (dest, glow) => { $(glow).style.opacity = 1; $(dest).style.opacity = 1; $(dest).classList.add("show"); };

async function play() {
  const me = ++token, alive = () => me === token;
  focus = CONFIG.focus5; reset(); await wait(80);

  say("Start at the entrance");
  $("dimA").style.opacity = .38;
  await wait(700); if (!alive()) return;
  await walk(A, 2600, alive); if (!alive()) return;
  say("Bed 3 is just ahead"); flowOn(A);
  await walk(E, 1500, alive); if (!alive()) return; flowOn(E);

  say("Bed 3 — LINEN");
  show("dest3", "glowA");
  focus = CONFIG.focus3; await wait(600); if (!alive()) return;
  setView(Z(), CONFIG.focus3); zoomed = true;
  await wait(2800); if (!alive()) return;
  setView(1, focus); zoomed = false;
  await wait(1900); if (!alive()) return;

  say("Now go around the end of the booth");
  await walk(F, 2400, alive); if (!alive()) return; flowOn(F);
  await wait(500); if (!alive()) return;
  $("sceneB").style.opacity = 1; $("sceneA").style.opacity = 0;
  await wait(1000); if (!alive()) return;

  $("dimB").style.opacity = .38;
  say("Bed 5 is on this side");
  await walk(B, 3000, alive); if (!alive()) return; flowOn(B);
  await walk(C, 1200, alive); if (!alive()) return; flowOn(C);

  say("Bed 5 — LINEN");
  show("dest5", "glowB");
  focus = CONFIG.focus5; await wait(600); if (!alive()) return;
  setView(Z(), CONFIG.focus5); zoomed = true;
}

$("replay").onclick = play;
$("zoomBtn").onclick = () => {
  if (zoomed) { setView(1, focus); zoomed = false; $("zoomBtn").textContent = "⤡ Zoom in"; }
  else { setView(Z(), focus); zoomed = true; $("zoomBtn").textContent = "⤢ Full view"; }
};
const refit = () => { fit(); zoomed && setView(Z(), focus, false); };
addEventListener("resize", refit);
addEventListener("orientationchange", () => setTimeout(refit, 300));
fit();

if (new URLSearchParams(location.search).has("debug")) {
  stage.addEventListener("click", e => {
    const r = inner.getBoundingClientRect();
    say(`x: ${Math.round((e.clientX - r.left) / (r.width / 1600))}  y: ${Math.round((e.clientY - r.top) / (r.height / 1199))}`);
  });
}

// Load the booth pictures: smaller file on phones, and look in assets/ first, then the main folder
function loadMap(img) {
  const n = img.dataset.map, w = Math.min(screen.width, innerWidth) <= 700 ? 800 : 1400;
  const list = [`assets/${n}-${w}.webp`, `assets/${n}.jpg`, `${n}-${w}.webp`, `${n}.jpg`, `assets/${n}.png`, `${n}.png`];
  return new Promise(resolve => {
    (function next(i) {
      if (i >= list.length) return resolve(false);
      const t = new Image();
      t.onload = () => { img.src = list[i]; resolve(true); };
      t.onerror = () => next(i + 1);
      t.src = list[i];
    })(0);
  });
}
const timeout = new Promise(r => setTimeout(() => r("timeout"), 15000));
Promise.race([Promise.all([...document.querySelectorAll(".scene img")].map(loadMap)), timeout]).then(res => {
  if (Array.isArray(res) && res.includes(false)) {
    $("loading").innerHTML = "<span>The map picture could not be loaded.<br>Please check that the <b>assets</b> folder was uploaded.</span>";
    $("loading").style.textAlign = "center"; $("loading").style.padding = "20px";
    return;
  }
  $("loading").classList.add("hide");
  play();
});
