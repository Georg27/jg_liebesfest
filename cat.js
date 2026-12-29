// Katze: schläft unten links, spielt dort mit einem Wollknäuel, wo getippt wird, und geht wieder schlafen.
const JUMP_TIME = 600;
const PLAY_TIME = 3000;

// Zwei Posen, beide schauen nach rechts
const CAT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 60" width="72">
  <g class="cat-asleep">
    <ellipse cx="32" cy="43" rx="25" ry="15" fill="#f2a65a"/>
    <path d="M22 30q4 7 1 13M32 28q4 8 1 15" fill="none" stroke="#c97b34" stroke-width="3" stroke-linecap="round"/>
    <circle cx="51" cy="43" r="13" fill="#f2a65a"/>
    <path d="M40 37L40 23l11 8zM53 31l11-7-1 15z" fill="#f2a65a"/>
    <path d="M44 43q3 3 6 0M55 43q3 3 6 0" fill="none" stroke="#14171a" stroke-width="2" stroke-linecap="round"/>
    <circle cx="53" cy="49" r="1.8" fill="#e8a0a8"/>
    <path d="M9 47Q12 59 44 55" fill="none" stroke="#c97b34" stroke-width="7" stroke-linecap="round"/>
  </g>
  <g class="cat-awake">
    <path d="M15 40Q1 36 8 17" fill="none" stroke="#c97b34" stroke-width="6" stroke-linecap="round"/>
    <path d="M20 44L15 55M28 45v11M42 45v11" fill="none" stroke="#f2a65a" stroke-width="6" stroke-linecap="round"/>
    <path class="cat-paw" d="M49 43l6 12" fill="none" stroke="#f2a65a" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="32" cy="39" rx="20" ry="11" fill="#f2a65a"/>
    <path d="M24 29q4 6 1 11M34 28q4 6 1 12" fill="none" stroke="#c97b34" stroke-width="3" stroke-linecap="round"/>
    <circle cx="52" cy="27" r="13" fill="#f2a65a"/>
    <path d="M40 22L41 6l11 9zM53 15L64 7l0 16z" fill="#f2a65a"/>
    <circle cx="49" cy="25" r="2.4" fill="#14171a"/><circle cx="59" cy="25" r="2.4" fill="#14171a"/>
    <circle cx="55" cy="31" r="1.8" fill="#e8a0a8"/>
    <path d="M58 32l12-2M58 34l11 3" stroke="#ece7df" stroke-width="1" stroke-linecap="round"/>
  </g></svg>`;

const cat = document.createElement("div");
cat.className = "cat is-asleep";
cat.setAttribute("aria-hidden", "true");
// nur feste Werte von oben, keine Eingaben von außen
cat.innerHTML = `<div class="cat-mover"><div class="cat-flip">${CAT_SVG}</div>
  <div class="cat-zzz"><span>z</span><span>z</span><span>z</span></div></div>`;
document.body.append(cat);

// Wollknäuel; der lose Faden liegt still, nur die Kugel rollt
const yarn = document.createElement("div");
yarn.className = "yarn";
yarn.hidden = true;
yarn.setAttribute("aria-hidden", "true");
yarn.innerHTML = `<svg class="yarn-thread" viewBox="0 0 60 28" width="60" height="28">
    <path d="M14 26q10 4 18-2t14 0t12-2" fill="none" stroke="#e8a0a8" stroke-width="2" stroke-linecap="round"/></svg>
  <svg class="yarn-ball" viewBox="0 0 28 28" width="28" height="28">
    <circle cx="14" cy="14" r="13" fill="#e8a0a8"/>
    <path d="M3 9q11 0 19 15M7 4q12 2 18 15M2 17q8 1 12 9M22 4Q10 9 6 23" fill="none" stroke="#b96b76" stroke-width="2" stroke-linecap="round"/></svg>`;
document.body.append(yarn);
const ball = yarn.querySelector(".yarn-ball");

const mover = cat.querySelector(".cat-mover");
const flip = cat.querySelector(".cat-flip");

// Abstand zum Schlafplatz in Pixeln; (0, 0) heißt: zu Hause
let position = { x: 0, y: 0 };
let frame = null;
let timer = null;

function place(x, y) {
  position = { x, y };
  mover.style.transform = `translate(${x}px, ${y}px)`;
}

// Sprung im Bogen, immer von der aktuellen Stelle aus
function jump(target, done) {
  cancelAnimationFrame(frame);
  clearTimeout(timer);

  const from = position;
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const arc = Math.min(140, 40 + Math.hypot(dx, dy) * 0.25);
  let start = null;

  cat.classList.remove("is-asleep", "is-playing");
  if (Math.abs(dx) > 1) flip.style.transform = dx < 0 ? "scaleX(-1)" : "";

  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / JUMP_TIME);
    place(from.x + dx * t, from.y + dy * t - arc * 4 * t * (1 - t));
    if (t < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    // kurz in die Knie gehen
    flip.firstElementChild.animate(
      [{ transform: "none" }, { transform: "scale(1.15, 0.8)" }, { transform: "none" }],
      { duration: 220 },
    );
    done();
  };
  frame = requestAnimationFrame(step);
}

function fallAsleep() {
  cat.classList.add("is-asleep");
  flip.style.transform = "";
}

// side: 1, wenn das Knäuel rechts von der Katze liegt, sonst -1
function play(side) {
  cat.classList.add("is-playing");
  flip.style.transform = side < 0 ? "scaleX(-1)" : "";
  // das Knäuel wird angestupst, rollt weg und kommt zurück
  ball.animate(
    [
      { transform: "none" },
      { transform: `translateX(${side * 26}px) rotate(${side * 110}deg)`, offset: 0.5 },
      { transform: "none" },
    ],
    { duration: PLAY_TIME / 3, iterations: 3, easing: "ease-in-out" },
  );
  timer = setTimeout(() => {
    yarn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: JUMP_TIME, fill: "forwards" })
      .onfinish = () => { yarn.hidden = true; };
    jump({ x: 0, y: 0 }, fallAsleep);
  }, PLAY_TIME);
}

// "click" feuert beim Tippen, aber nicht beim Wischen zum Scrollen
document.addEventListener("click", (event) => {
  // detail 0: per Tastatur ausgelöst, es gibt keine angetippte Stelle
  if (event.detail === 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // altes Ausblenden und Rollen abbrechen
  for (const animation of [...yarn.getAnimations(), ...ball.getAnimations()]) animation.cancel();
  yarn.hidden = false;
  yarn.style.left = `${event.clientX}px`;
  yarn.style.top = `${event.clientY}px`;

  // Die Katze landet neben dem Knäuel, auf der Seite, von der sie kommt, solange dort Platz ist
  const home = cat.getBoundingClientRect();
  let side = event.clientX > home.left + home.width / 2 + position.x ? 1 : -1;
  if (event.clientX - side * 44 < 36) side = -1;
  if (event.clientX - side * 44 > document.documentElement.clientWidth - 36) side = 1;
  const target = {
    x: event.clientX - side * 44 - (home.left + home.width / 2),
    y: event.clientY - 16 - (home.top + home.height / 2),
  };
  jump(target, () => play(side));
});
