// Schneckenparade: viele Schnecken torkeln über den Bildschirm und hinterlassen Herzen.
const paradeButton = document.getElementById("snail-parade");

// Kopfschmuck, gezeichnet über den Fühlern bzw. auf dem Haus
const EXTRAS = {
  none: "",
  // Zylinder
  groom: '<path d="M17 16h18M20 16V3h12v13" fill="#3d4650" stroke="#ece7df" stroke-width="2"/>',
  // Schleier mit Blume
  bride: '<path d="M46 14C30 2 14 14 6 36c14-8 26-8 40-22z" fill="#fff" opacity=".75"/><circle cx="45" cy="13" r="4" fill="#f4c95d"/>',
  // Partyhut
  party: '<path d="M18 17L26 0l8 17z" fill="#f4c95d"/><circle cx="26" cy="1" r="3" fill="#e8a0a8"/>',
  // Blumen auf dem Haus
  flowers: '<circle cx="15" cy="20" r="4" fill="#fff"/><circle cx="26" cy="15" r="4" fill="#f4c95d"/><circle cx="37" cy="20" r="4" fill="#fff"/>',
};

const SHELLS = {
  spiral: '<path d="M26 32a3.5 3.5 0 0 1 7 0a7 7 0 0 1-14 0a10.5 10.5 0 0 1 21 0" fill="none" stroke="#14171a" stroke-width="3" stroke-linecap="round"/>',
  stripes: '<path d="M18 18q10 14 0 29M28 15q12 17 0 34M37 20q7 12 0 24" fill="none" stroke="#14171a" stroke-width="3" stroke-linecap="round"/>',
  dots: '<g fill="#14171a"><circle cx="19" cy="27" r="4"/><circle cx="31" cy="23" r="3"/><circle cx="33" cy="36" r="4.5"/><circle cx="21" cy="40" r="3"/></g>',
};

// Wie viele Schnecken loslaufen
const SNAIL_COUNT = 22;

const COLORS = ["#a9c48f", "#d9b38c", "#c9a6e0", "#f2a679", "#9fd3e0", "#ece7df", "#e8a0a8", "#8fb8d8", "#f4c95d", "#7fc8a9"];
const ROUTES = ["over", "back", "up", "wild"];

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Jede Parade sieht anders aus. Braut und Bräutigam sind immer dabei.
function randomSnails() {
  return Array.from({ length: SNAIL_COUNT }, (_, i) => {
    const couple = i < 2;
    const body = pick(COLORS);
    return {
      width: couple ? 80 : random(30, 66),
      body,
      shell: pick(COLORS.filter((color) => color !== body)),
      pattern: pick(Object.keys(SHELLS)),
      extra: i === 0 ? "bride" : i === 1 ? "groom" : pick(["none", "none", "party", "flowers"]),
      route: couple ? "over" : pick(ROUTES),
      speed: couple ? 110 : random(90, 230),
      delay: couple ? i * 900 : random(0, 4000),
    };
  });
}

function drawSnail({ width, body, shell, pattern, extra }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 -4 62 60" width="${width}">
    <path d="M7 50H44C51 50 54 45 54 38V30" fill="none" stroke="${body}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M52 30L48 17M56 30L59 17" fill="none" stroke="${body}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="48" cy="16" r="3.5" fill="${body}"/><circle cx="59" cy="16" r="3.5" fill="${body}"/>
    <circle cx="26" cy="32" r="17" fill="${shell}"/>${SHELLS[pattern]}${EXTRAS[extra]}</svg>`;
  const element = document.createElement("div");
  element.className = "parade-snail";
  element.innerHTML = svg; // nur feste Werte von oben, keine Eingaben von außen
  return element;
}

// Wegpunkte in Seitenkoordinaten, bezogen auf die Mitte der Schnecke
function waypoints(route, width, height) {
  const box = document.getElementById("anmeldung").getBoundingClientRect();
  const screenWidth = document.documentElement.clientWidth;
  const outside = width + 10;
  const left = box.left + 24;
  const right = box.right - 24;
  const top = box.top + window.scrollY - height / 2 + 6;
  const bottom = box.bottom + window.scrollY - height / 2;

  if (route === "wild") {
    // kreuz und quer über den sichtbaren Bildschirm
    const anywhere = () => [random(20, screenWidth - 20), window.scrollY + random(80, window.innerHeight - 30)];
    const side = () => pick([-outside, screenWidth + outside]);
    return [
      [side(), anywhere()[1]], anywhere(), anywhere(), anywhere(), anywhere(),
      [side(), anywhere()[1]],
    ];
  }
  if (route === "up") {
    const floor = window.scrollY + window.innerHeight - height;
    const edge = screenWidth - height / 2;
    return [[-outside, floor], [edge, floor], [edge, window.scrollY - outside]];
  }
  const points = [
    [-outside, bottom], [left, bottom], [left, top],
    [right, top], [right, bottom], [screenWidth + outside, bottom],
  ];
  return route === "back" ? points.reverse() : points;
}

// Zerlegt die Strecken in kurze, schiefe Stücke, damit die Schnecken torkeln.
function wobble(points) {
  const result = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const pieces = Math.max(1, Math.round(length / 55));
    for (let n = 1; n < pieces; n++) {
      const offset = random(-24, 24);
      result.push([
        x1 + (x2 - x1) * n / pieces - (y2 - y1) / length * offset,
        y1 + (y2 - y1) * n / pieces + (x2 - x1) / length * offset,
      ]);
    }
    result.push(points[i]);
  }
  return result;
}

// Macht aus den Wegpunkten eine Animation, bei der sich die Schnecke in den Ecken dreht.
function path(points, width, height, mirrored) {
  const turn = 12; // Abstand zur Ecke, auf dem gedreht wird
  const steps = [];
  let previousAngle = 0;

  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const inset = Math.min(turn, length / 2) / length;
    let angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI - (mirrored ? 180 : 0);
    // immer den kurzen Weg drehen
    while (angle - previousAngle > 180) angle -= 360;
    while (angle - previousAngle < -180) angle += 360;
    previousAngle = angle;

    for (const t of [inset, 1 - inset]) {
      steps.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, angle });
    }
  }

  let total = 0;
  const distances = steps.map((step, i) => {
    if (i > 0) total += Math.hypot(step.x - steps[i - 1].x, step.y - steps[i - 1].y);
    return total;
  });
  const keyframes = steps.map((step, i) => ({
    offset: distances[i] / total,
    transform: `translate(${step.x - width / 2}px, ${step.y - height / 2}px) rotate(${step.angle}deg)${mirrored ? " scaleX(-1)" : ""}`,
  }));
  return { keyframes, length: total };
}

function dropHeart(stage, snail) {
  const box = snail.getBoundingClientRect();
  const x = box.left + box.width / 2;
  if (x < 0 || x > document.documentElement.clientWidth) return;

  const heart = document.createElement("span");
  heart.className = "trail-heart";
  heart.textContent = "\u2665\uFE0E"; // Herz als Text, nicht als Emoji
  heart.style.left = `${x - 8}px`;
  heart.style.top = `${box.top + window.scrollY + box.height / 2}px`;
  heart.addEventListener("animationend", () => heart.remove());
  stage.append(heart);
}

function crawl(stage, config) {
  const snail = drawSnail(config);
  stage.append(snail);

  const width = config.width;
  const height = snail.offsetHeight;
  const points = waypoints(config.route, width, height);
  const { keyframes, length } = path(wobble(points), width, height, points.at(-1)[0] < points[0][0]);
  const duration = (length / config.speed) * 1000;

  const animation = snail.animate(keyframes, { duration, delay: config.delay, fill: "both" });
  const trail = setInterval(() => dropHeart(stage, snail), 600);
  return animation.finished.then(() => {
    clearInterval(trail);
    snail.remove();
  });
}

paradeButton.addEventListener("click", () => {
  paradeButton.disabled = true;

  const stage = document.createElement("div");
  stage.className = "parade";
  stage.setAttribute("aria-hidden", "true");
  stage.style.height = `${document.documentElement.scrollHeight}px`;
  document.body.append(stage);

  Promise.all(randomSnails().map((config) => crawl(stage, config))).then(() => {
    // Kurz warten, bis die letzten Herzen verblasst sind
    setTimeout(() => {
      stage.remove();
      paradeButton.disabled = false;
    }, 1500);
  });
});

// Rückmeldung: erst kriechen Schnecken aus dem Button, dann öffnet sich das Formular.
const BURST_TIME = 2000;
let burstStage = null;
let burstTimer = null;

function burst(button) {
  const box = button.getBoundingClientRect();
  const startX = box.left + box.width / 2;
  const startY = box.top + window.scrollY + box.height / 2;
  const screenWidth = document.documentElement.clientWidth;

  burstStage = document.createElement("div");
  burstStage.className = "parade";
  burstStage.setAttribute("aria-hidden", "true");
  burstStage.style.height = `${document.documentElement.scrollHeight}px`;
  document.body.append(burstStage);

  randomSnails().slice(0, 12).forEach((config, i) => {
    const width = Math.min(config.width, 52);
    const snail = drawSnail({ ...config, width });
    burstStage.append(snail);
    const height = snail.offsetHeight;

    // Rundherum verteilt: vom Rand des Buttons langsam ein Stück nach außen
    const direction = (i / 12) * 2 * Math.PI + random(-0.2, 0.2);
    const distance = random(70, 120);
    const fromX = startX + Math.cos(direction) * box.width * 0.3;
    const fromY = startY + Math.sin(direction) * box.height * 0.3;
    const toX = Math.min(screenWidth - 30, Math.max(30, fromX + Math.cos(direction) * distance));
    const toY = fromY + Math.sin(direction) * distance;

    const { keyframes } = path([[fromX, fromY], [toX, toY]], width, height, toX < fromX);
    // nacheinander loskriechen
    const delay = random(0, 500);
    const timing = { delay, fill: "both" };
    snail.animate(keyframes, { ...timing, duration: BURST_TIME - delay });
    snail.firstElementChild.animate(
      [{ transform: "scale(0)" }, { transform: "scale(1)" }],
      { ...timing, duration: 500 },
    );
  });
}

function resetBurst() {
  clearTimeout(burstTimer);
  burstStage?.remove();
  burstStage = null;
}

for (const button of document.querySelectorAll(".js-rsvp")) {
  button.addEventListener("click", (event) => {
    // Ohne Link, mit Strg/Cmd-Klick oder bei "weniger Bewegung" verhält sich der Button normal.
    if (!CONFIG.formUrl || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    if (burstStage) return;
    burst(button);
    // Im selben Tab öffnen: ein verzögertes neues Fenster würde als Pop-up blockiert.
    burstTimer = setTimeout(() => { location.href = CONFIG.formUrl; }, BURST_TIME);
  });
}

// Nach "Zurück" aus dem Formular wieder aufräumen
window.addEventListener("pageshow", resetBurst);
