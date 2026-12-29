// Blumenranken im Ablauf: wachsen langsam von unten und von den Seiten nach oben und halten Abstand zur Schrift.
const garden = document.getElementById("ablauf");
const GAP = 9; // Mindestabstand zwischen Pflanzen und Buchstaben
const GROW_TIME = 16; // Sekunden, bis eine Ranke die ganze Höhe erklommen hat
const BLOOM_TIME = 2.5; // Sekunden, bis Blatt oder Blüte offen ist

// Jeder Besuch sieht anders aus, beim Neuzeichnen bleibt der Garten aber derselbe
const gardenSeed = Math.floor(Math.random() * 1e9);
let grown = false;

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const petals = (count, shape) => Array.from({ length: count }, (_, i) =>
  `<g transform="rotate(${(360 / count) * i})">${shape}</g>`).join("");

// Alle Formen passen in einen Kreis mit Radius 10 um den Nullpunkt, der Stiel liegt links
const LEAVES = [
  // Monstera mit Schlitzen und Löchern
  () => `<path fill="#4f8a5b" d="M-9 0C-9-7-2-10 3-8L1-3L5-7C8-5 9-3 10-1L3-1L10 1C9 3 8 5 6 7L2 3L3 8C-3 10-9 7-9 0Z"/>
    <path d="M-10 0H7" stroke="#2f5c3c" stroke-width=".8"/><g fill="#1e2327"><ellipse cx="-4" cy="-3.5" rx="1.6" ry=".9"/><ellipse cx="-3" cy="4" rx="1.8" ry="1"/></g>`,
  // Palmwedel
  () => `<path fill="none" stroke="#6fa56a" stroke-width="1.6" stroke-linecap="round"
    d="M-10 0Q0-1 10 1M-7 0L-3-8M-4 0L1-8M-1 0L5-7M2 0L8-5M-7 0L-3 8M-4 0L1 8M-1 0L5 7M2 0L8 5"/>`,
  // gestreiftes Pfeilblatt
  () => `<path fill="#2f6f5e" d="M-10 0C-6-8 3-7 10 0C3 7-6 8-10 0Z"/>
    <path fill="none" stroke="#b9d98c" stroke-width=".9" stroke-linecap="round" d="M-8 0H7M-5 0L-1-4M0 0L4-3M-5 0L-1 4M0 0L4 3"/>`,
  // Herzblatt mit rosa Adern
  () => `<path fill="#6d8f4e" d="M-10 0C-10-9 1-10 10 0C1 10-10 9-10 0Z"/>
    <path fill="none" stroke="#e8a0a8" stroke-width=".8" d="M-9 0H8M-5 0L-2-5M0 0L3-4M-5 0L-2 5M0 0L3 4"/>`,
  // Farn
  () => `<path fill="none" stroke="#8cbf7a" stroke-width="1" d="M-10 0Q0 2 10-1"/><g fill="#8cbf7a">${
    [-7, -3.5, 0, 3.5, 7].map((x, i) => `<ellipse cx="${x}" cy="${-3 + i * 0.3}" rx="1.4" ry="${3.5 - i * 0.4}" transform="rotate(25 ${x} 0)"/><ellipse cx="${x}" cy="${3 - i * 0.3}" rx="1.4" ry="${3.5 - i * 0.4}" transform="rotate(-25 ${x} 0)"/>`).join("")
  }</g>`,
];

const BLOSSOMS = [
  // Margerite
  (color) => `<g fill="${color}">${petals(9, '<ellipse cy="-6" rx="2" ry="4"/>')}</g><circle r="3" fill="#d9822b"/>`,
  // Hibiskus
  (color) => `<g fill="${color}">${petals(5, '<circle cy="-5" r="4.6"/>')}</g><circle r="2.6" fill="#9c3d54"/>
    <path d="M0 0L6-6" stroke="#f4c95d" stroke-width="1.2"/><circle cx="6" cy="-6" r="1.5" fill="#f4c95d"/>`,
  // Orchidee
  (color) => `<g fill="${color}">${petals(3, '<path d="M0 0C-5-3-4-9 0-10C4-9 5-3 0 0Z"/>')}
    <circle cx="-4" cy="3" r="3.4"/><circle cx="4" cy="3" r="3.4"/></g><path d="M-3 2Q0 9 3 2Z" fill="#9c3d54"/><circle r="1.6" fill="#f4c95d"/>`,
  // Sternblüte
  (color) => `<g fill="${color}">${petals(6, '<path d="M-2.4 0L0-10L2.4 0Z"/>')}</g><circle r="2.4" fill="#f4c95d"/>`,
  // Rose
  (color) => `<circle r="8" fill="${color}"/><path fill="none" stroke="#14171a" stroke-opacity=".4" stroke-width="1.2" stroke-linecap="round"
    d="M0 0a2 2 0 0 1 3 1a4 4 0 0 1-7 1a5.5 5.5 0 0 1 8-8M6 1a6.5 6.5 0 0 1-9 5"/>`,
  // Knospe
  (color) => `<path d="M-6 0C-3-6 3-5 8 0C3 5-3 6-6 0Z" fill="${color}"/><path d="M-10 0L-4-4L-2 0L-4 4Z" fill="#6fa56a"/>`,
];

const PETAL_COLORS = ["#fff", "#f4c95d", "#e8a0a8", "#f2a679", "#c9a6e0", "#e4677a"];

// Alle Textzeilen als Rechtecke, relativ zur Box
function letterBoxes(origin) {
  const boxes = [];
  const walker = document.createTreeWalker(garden, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent.trim()) continue;
    range.selectNodeContents(walker.currentNode);
    for (const rect of range.getClientRects()) {
      boxes.push({
        left: rect.left - origin.left, right: rect.right - origin.left,
        top: rect.top - origin.top, bottom: rect.bottom - origin.top,
      });
    }
  }
  return boxes;
}

function drawFlowers() {
  garden.querySelector(".flowers")?.remove();

  const rnd = seeded(gardenSeed);
  const between = (min, max) => min + rnd() * (max - min);
  const any = (list) => list[Math.floor(rnd() * list.length)];

  const origin = garden.getBoundingClientRect();
  const width = garden.clientWidth;
  const height = garden.clientHeight;
  const letters = letterBoxes(origin);
  const free = (x, y, radius) => letters.every((box) =>
    Math.hypot(x - Math.max(box.left, Math.min(x, box.right)), y - Math.max(box.top, Math.min(y, box.bottom))) >= radius + GAP);

  const placed = [];
  let vines = "";
  let plants = "";

  // Setzt ein Blatt oder eine Blüte; wird kleiner, wenn der Platz nicht reicht
  function plant(x, y, angle, radius, delay, shape, offset) {
    for (let r = radius; r >= 6; r -= 3) {
      const cx = x + Math.cos(angle) * r * offset;
      const cy = y + Math.sin(angle) * r * offset;
      const crowded = placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < (p.r + r) * 0.75);
      if (crowded || !free(cx, cy, r) || cy < r * 0.6 || cy > height - r * 0.6) continue;
      placed.push({ x: cx, y: cy, r });
      plants += `<g transform="translate(${cx} ${cy}) rotate(${(angle * 180) / Math.PI}) scale(${r / 10})"><g class="bud"
        style="animation-duration:${BLOOM_TIME}s;animation-delay:${delay}s">${shape}</g></g>`;
      return;
    }
  }

  // Sucht von (x, y) aus den Weg nach oben und weicht dabei der Schrift aus
  function climb(x, y, lean) {
    const points = [[x, y]];
    const phase = between(0, 6);
    while (y > 14) {
      const wish = lean + Math.sin(points.length / 4 + phase) * 3;
      // erst die Wunschrichtung, dann immer weiter zur Seite
      const dx = [0, -4, 4, -8, 8].map((turn) => wish + turn)
        .find((d) => x + d > 3 && x + d < width - 3 && free(x + d, y - 6, 1));
      if (dx === undefined) break;
      x += dx;
      y -= 6;
      lean *= 0.95; // Ranken von der Seite richten sich langsam auf
      points.push([x, y]);
    }
    return points;
  }

  // Ranken: die meisten kommen von unten, manche von der Seite, alle wachsen nach oben
  const starts = [];
  const fromBottom = Math.max(4, Math.round(width / 80));
  for (let i = 0; i < fromBottom; i++) {
    starts.push([(width * (i + between(0.15, 0.85))) / fromBottom, height - 3, between(-1.5, 1.5)]);
  }
  for (const side of [1, -1]) {
    for (let i = 0; i < 2; i++) {
      const y = height * between(0.3 + i * 0.3, 0.6 + i * 0.3);
      starts.push([side === 1 ? 4 : width - 4, y, side * between(5, 9)]);
    }
  }

  for (const [startX, startY, lean] of starts) {
    if (!free(startX, startY, 1)) continue;
    // nicht jede Ranke klettert bis ganz nach oben
    const points = climb(startX, startY, lean).slice(0, Math.floor(between(12, height / 6 + 8)));
    if (points.length < 5) continue;

    const wait = between(0, 4);
    const delay = (i) => wait + ((i * 6) / height) * GROW_TIME;
    const last = points.length - 1;
    vines += `<path class="vine" pathLength="1" d="M${points.map(([x, y]) => `${x} ${y}`).join("L")}"
      style="animation-duration:${delay(last) - wait}s;animation-delay:${wait}s"/>`;

    // Spitze: meistens eine Blüte, sonst ein Kringel
    const [tipX, tipY] = points[last];
    const up = -Math.PI / 2;
    if (rnd() < 0.7) {
      plant(tipX, tipY, up + between(-0.5, 0.5), between(9, 13), delay(last), any(BLOSSOMS)(any(PETAL_COLORS)), 0);
    } else {
      plant(tipX, tipY, up, 9, delay(last), '<path class="curl" d="M-10 0C0 0 8-2 7-7S-1-9 0-5s4 2 3 0"/>', 1);
    }

    // unterwegs in unregelmäßigen Abständen Blätter und ab und zu Blüten
    for (let i = Math.floor(between(2, 5)); i < last - 1; i += Math.floor(between(4, 8))) {
      const [x, y] = points[i];
      const side = rnd() < 0.5 ? -1 : 1;
      const angle = up + side * between(0.6, 1.4);
      if (rnd() < 0.25) {
        plant(x, y, angle, between(8, 13), delay(i), any(BLOSSOMS)(any(PETAL_COLORS)), 0.6);
      } else {
        plant(x, y, angle, between(11, 22), delay(i), any(LEAVES)(), 0.9);
      }
    }
  }

  const layer = document.createElement("div");
  layer.className = grown ? "flowers done" : "flowers";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<svg width="${width}" height="${height}">${vines}${plants}</svg>`; // nur selbst berechnete Werte
  garden.append(layer);
}

// Neu zeichnen, wenn sich Größe oder Sprache ändern
new ResizeObserver(drawFlowers).observe(garden);
new MutationObserver(drawFlowers).observe(document.documentElement, { attributeFilter: ["lang"] });

// Erst wachsen, wenn die Box zu sehen ist
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  garden.classList.add("is-growing");
  // danach nicht noch einmal von vorn anfangen
  setTimeout(() => { grown = true; garden.querySelector(".flowers")?.classList.add("done"); },
    (4 + GROW_TIME + BLOOM_TIME) * 1000);
}, { threshold: 0.35 }).observe(garden);
