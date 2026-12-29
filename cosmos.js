// Tippen auf die Namen: Pflanzen wachsen heraus, zerstäuben zu Sternenstaub, der Mond geht auf,
// die Ansicht zoomt hinaus zur Erde und zum Sonnensystem, eine Rakete fliegt in die Sonne,
// daraus wird ein schwarzes Loch mit Gruß, dann kommt die Seite zurück.
// Nutzt LEAVES, BLOSSOMS und PETAL_COLORS aus flowers.js.
(() => {
  const title = document.querySelector(".hero h1");
  const moonButton = document.querySelector(".hero .button");
  let running = false;

  // Zeitplan in Sekunden
  const T = { puff: 7.5, moon: 9, earth: 13.5, solar: 18.5, hold: 24.5, rocket: 25.5, boom: 29.5, fade: 36, end: 38 };

  const between = (min, max) => min + Math.random() * (max - min);
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const phase = (t, from, to) => clamp((t - from) / (to - from));
  const ease = (v) => v * v * (3 - 2 * v);
  const mix = (a, b, v) => a + (b - a) * v;
  // gleichmäßiges Zoomen: Größen ändern sich im gleichen Verhältnis pro Sekunde
  const zoom = (a, b, v) => a * Math.pow(b / a, v);

  // Alle paar Sekunden: Namen wackeln, aus dem & wird eine Blume, die zu Sternenstaub zerfällt
  const amp = title.querySelector(".amp");
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let teaseTimer = null;

  function later(seconds, step) {
    teaseTimer = setTimeout(step, seconds * 1000);
  }

  function tease() {
    if (calm() || document.hidden) return later(4, tease);
    title.classList.add("wiggle");

    const flower = document.createElement("span");
    flower.className = "amp-flower";
    flower.setAttribute("aria-hidden", "true");
    flower.innerHTML = `<svg viewBox="-11 -11 22 22"><g class="sprout-bud">${BLOSSOMS[1]("#e8a0a8")}</g></svg>`;
    amp.classList.add("is-flower");
    amp.append(flower);

    later(2.5, () => {
      title.classList.remove("wiggle");
      flower.firstElementChild.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.5)", filter: "blur(3px)" }],
        { duration: 800, fill: "forwards" },
      );
      for (let i = 0; i < 26; i++) {
        const grain = document.createElement("i");
        grain.style.background = any(["#fff", "#f4c95d", "#c9a6e0", "#e8a0a8"]);
        flower.append(grain);
        const direction = between(0, 2 * Math.PI);
        const distance = between(15, 55);
        grain.animate(
          [
            { transform: "none", opacity: 1 },
            { transform: `translate(${Math.cos(direction) * distance}px, ${Math.sin(direction) * distance - 10}px) scale(.3)`, opacity: 0 },
          ],
          { duration: between(900, 1600), easing: "ease-out", fill: "forwards" },
        );
      }
      later(1.7, () => {
        calmDown();
        later(4, tease);
      });
    });
  }

  function calmDown() {
    title.classList.remove("wiggle");
    amp.classList.remove("is-flower");
    amp.querySelector(".amp-flower")?.remove();
  }

  // Ranken aus den Namen in alle Richtungen, bis an die Ränder des Bildschirms
  function sprout() {
    const box = title.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const buds = [];
    let markup = "";

    const count = Math.round(Math.max(30, Math.min(52, (width + height) / 40)));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * Math.PI + between(-0.08, 0.08);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // Abstand bis zum Bildschirmrand in dieser Richtung
      const toEdge = Math.min(
        cos > 0 ? (width - cx) / cos : -cx / cos,
        sin > 0 ? (height - cy) / sin : -cy / sin,
      );
      // jede dritte Ranke bleibt kürzer und füllt die Mitte
      const length = Math.max(60, toEdge * (i % 3 === 0 ? between(0.45, 0.7) : between(0.92, 1.05)));
      const startX = cx + cos * box.width * 0.3;
      const startY = cy + sin * box.height * 0.3;
      const bend = between(-50, 50);
      const at = (v) => {
        const along = length * v;
        const side = bend * Math.sin(v * Math.PI);
        return [mix(startX, cx + cos * along, v) - sin * side, mix(startY, cy + sin * along, v) + cos * side];
      };
      const wait = between(0, 0.8);
      const grow = between(3.2, 4.8);
      const points = Array.from({ length: 25 }, (_, n) => at(n / 24).join(" "));
      markup += `<path class="sprout-vine" pathLength="1" d="M${points.join("L")}"
        style="animation-duration:${grow}s;animation-delay:${wait}s"/>`;

      const leaves = Math.max(2, Math.round(length / 65));
      for (let n = 1; n <= leaves; n++) {
        const v = n / leaves;
        const [x, y] = at(v);
        const tip = n === leaves;
        const shape = tip || Math.random() < 0.2 ? any(BLOSSOMS)(any(PETAL_COLORS)) : any(LEAVES)();
        const turn = (angle * 180) / Math.PI + (tip ? 0 : any([-65, 65]));
        const size = tip ? between(1.3, 2.2) : between(1.2, 2.8);
        buds.push({ x, y });
        markup += `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><g class="sprout-bud"
          style="animation-delay:${wait + grow * v}s">${shape}</g></g>`;
      }
    }

    const layer = document.createElement("div");
    layer.className = "sprouts";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `<svg width="${width}" height="${height}">${markup}</svg>`; // nur selbst berechnete Werte
    document.body.append(layer);
    return { layer, buds };
  }

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // Scheibe mit Flecken, die am Rand abgeschnitten werden
  function body(ctx, x, y, r, color, spots, spotColor) {
    ctx.save();
    circle(ctx, x, y, r, color);
    ctx.clip();
    for (const [dx, dy, size] of spots) circle(ctx, x + dx * r, y + dy * r, size * r, spotColor);
    // Schatten auf der abgewandten Seite
    const shade = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.3, x, y, r * 1.1);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,.55)");
    circle(ctx, x, y, r, shade);
    ctx.restore();
  }

  function glow(ctx, x, y, inner, outer, color) {
    const gradient = ctx.createRadialGradient(x, y, inner, x, y, outer);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    circle(ctx, x, y, outer, gradient);
  }

  const CRATERS = [[-0.4, -0.3, 0.22], [0.3, -0.5, 0.12], [0.25, 0.15, 0.3], [-0.2, 0.55, 0.16], [0.65, 0.3, 0.1], [-0.65, 0.2, 0.09]];
  const LAND = [[-0.45, -0.35, 0.38], [-0.2, -0.15, 0.25], [-0.15, 0.4, 0.28], [0.55, -0.1, 0.34], [0.45, 0.25, 0.2], [0.1, -0.75, 0.2]];
  const drawMoon = (ctx, x, y, r) => {
    glow(ctx, x, y, r * 0.9, r * 1.6, "rgba(236,231,223,.35)");
    body(ctx, x, y, r, "#e4e0d6", CRATERS, "#bcb7ab");
  };
  const drawEarth = (ctx, x, y, r) => {
    glow(ctx, x, y, r * 0.9, r * 1.3, "rgba(120,180,255,.6)");
    body(ctx, x, y, r, "#2f6fb5", LAND, "#5f9a5c");
  };

  // Bahn (Anteil am Bild), Radius in Pixeln, Farbe, Startwinkel
  const PLANETS = [
    [0.14, 2.5, "#b8a99a", 0.8], [0.22, 4, "#e6c27a", 3.9], [0.31, 4.5, "#2f6fb5", 2.3], [0.40, 3.5, "#d9704a", 5.4],
    [0.53, 10, "#d9b38c", 1.4], [0.67, 8, "#e8d3a0", 4.6], [0.81, 6, "#9fd3e0", 0.2], [0.93, 6, "#5a7fd0", 2.9],
  ];

  const GREETING = { de: "Wir freuen uns, dass du kommst!", en: "We are happy you are coming!" };

  // Rakete, Spitze in Flugrichtung
  function drawRocket(ctx, x, y, angle, size, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    const shape = (color, points) => {
      ctx.beginPath();
      points.forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.fillStyle = color;
      ctx.fill();
    };
    const flame = 9 + 4 * Math.sin(t * 40);
    shape("#f2a679", [[-9, -4], [-9 - flame, 0], [-9, 4]]);
    shape("#f4c95d", [[-9, -2], [-9 - flame * 0.6, 0], [-9, 2]]);
    shape("#e4677a", [[-9, -5], [-13, -9], [-2, -5]]);
    shape("#e4677a", [[-9, 5], [-13, 9], [-2, 5]]);
    shape("#ece7df", [[-10, -5], [4, -5], [10, -2.5], [13, 0], [10, 2.5], [4, 5], [-10, 5]]);
    circle(ctx, 2, 0, 2.6, "#2f6fb5");
    ctx.restore();
  }

  function drawBlackHole(ctx, x, y, r, t) {
    if (r <= 0) return;
    glow(ctx, x, y, r, r * 2.8, "rgba(160,110,255,.45)");
    // Scheibe aus leuchtendem Gas, schräg um das Loch
    const disc = (from, to) => {
      [["#8d5fd3", 2.3, 0.22], ["#f2a679", 1.9, 0.14], ["#ffdf7e", 1.5, 0.09]].forEach(([color, size, width], i) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = r * width;
        ctx.setLineDash([r * (0.9 + i * 0.3), r * 0.25]);
        ctx.lineDashOffset = -t * r * (1 + i);
        ctx.beginPath();
        ctx.ellipse(x, y, r * size, r * size * 0.32, -0.25, from, to);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
    };
    disc(Math.PI, 2 * Math.PI); // hintere Hälfte
    circle(ctx, x, y, r, "#000");
    ctx.strokeStyle = "#ffe9b0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.04, 0, 2 * Math.PI);
    ctx.stroke();
    disc(0, Math.PI); // vordere Hälfte
  }

  // Zentriert, bricht um, wenn es nicht in eine Zeile passt
  function drawText(ctx, text, x, bottom, maxWidth, size) {
    ctx.font = `${size}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ece7df";
    const lines = [""];
    for (const word of text.split(" ")) {
      const candidate = `${lines.at(-1)} ${word}`.trim();
      if (lines.at(-1) && ctx.measureText(candidate).width > maxWidth) lines.push(word);
      else lines[lines.length - 1] = candidate;
    }
    lines.forEach((line, i) => ctx.fillText(line, x, bottom - (lines.length - 1 - i) * size * 1.3));
  }

  function show() {
    running = true;
    clearTimeout(teaseTimer);
    calmDown();
    // Namen bleiben vor den Pflanzen lesbar
    title.classList.add("in-show");
    const { layer, buds } = sprout();

    const canvas = document.createElement("canvas");
    canvas.className = "cosmos";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");

    const stars = Array.from({ length: 180 }, () => [Math.random(), Math.random(), between(0.4, 1.5), between(0, 6)]);
    let dust = null;
    let origin = null;
    let start = null;
    let skipped = 0;
    let t = 0;

    // Tippen während der Reise: gleich zum Ausblenden
    canvas.addEventListener("click", (event) => {
      event.stopPropagation();
      if (t < T.fade) skipped += T.fade - t;
    });

    function frame(now) {
      start ??= now;
      t = (now - start) / 1000 + skipped;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Pflanzen zerplatzen zu Sternenstaub
      if (!dust && t >= T.puff) {
        dust = buds.flatMap(({ x, y }) => Array.from({ length: 8 }, () => {
          const direction = between(0, 2 * Math.PI);
          const speed = between(15, 80);
          return {
            x, y, vx: Math.cos(direction) * speed, vy: Math.sin(direction) * speed - 15,
            r: between(0.8, 2.6), color: any(["#fff", "#f4c95d", "#c9a6e0", "#9fd3e0", "#e8a0a8"]), twinkle: between(0, 6),
          };
        }));
        layer.classList.add("puff");
        setTimeout(() => layer.remove(), 900);
      }

      // Der Himmel wird dunkel, erst wenn der Mond schon aufgegangen ist
      const night = ease(phase(t, T.moon + 2, T.earth));
      ctx.fillStyle = `rgba(7,9,18,${night})`;
      ctx.fillRect(0, 0, w, h);
      if (night > 0) canvas.classList.add("is-space");
      for (const [sx, sy, r, offset] of stars) {
        ctx.globalAlpha = night * (0.6 + 0.4 * Math.sin(t * 2 + offset));
        circle(ctx, sx * w, sy * h, r, "#fff");
      }

      if (dust) {
        const age = t - T.puff;
        const travel = (1 - Math.exp(-age * 0.8)) / 0.8; // wird langsamer
        for (const p of dust) {
          ctx.globalAlpha = clamp(1 - (age - 2) / 5) * (0.65 + 0.35 * Math.sin(t * 9 + p.twinkle));
          circle(ctx, p.x + p.vx * travel, p.y + p.vy * travel + age * 3, p.r, p.color);
        }
      }
      ctx.globalAlpha = 1;

      const big = Math.min(w, h) * 0.38;
      const mid = { x: w / 2, y: h / 2 };
      // Endgrößen der Fahrt zur Erde
      const earthR = Math.min(w, h) * 0.17;
      const moonR = earthR * 0.27;
      const moonDistance = earthR * 2.3;

      // Sonnensystem, schräg von oben
      const tilt = w < h ? 1 : 0.65;
      const reach = Math.min(w / 2, h / 2 / tilt) - 10;
      const orbitPoint = (orbit, angle) => [Math.cos(angle) * orbit * reach, Math.sin(angle) * orbit * reach * tilt];

      if (t >= T.moon && t < T.earth) {
        // Mond steigt aus dem Button über die Namen
        origin ??= moonButton.getBoundingClientRect();
        const v = ease(phase(t, T.moon, T.moon + 3.5));
        const fromX = origin.left + origin.width / 2;
        const fromY = origin.top + origin.height / 2;
        drawMoon(ctx, mix(fromX, mid.x, v), mix(fromY, mid.y, v), mix(8, big, v));
      } else if (t >= T.earth) {
        const toEarth = ease(phase(t, T.earth, T.solar));
        const toSun = ease(phase(t, T.solar, T.hold));
        const spin = Math.max(0, t - T.solar) * 0.12;

        // Vergrößerung des Sonnensystems rund um die Erde
        const magnify = zoom(45, 1, toSun);
        const [, , , earthStart] = PLANETS[2];
        const earthAt = orbitPoint(PLANETS[2][0], earthStart + spin);
        const sun = {
          x: mid.x - earthAt[0] * (1 - toSun) * magnify,
          y: mid.y - earthAt[1] * (1 - toSun) * magnify,
        };
        // Nach dem Einschlag zieht das schwarze Loch alles in sich hinein
        const swallow = ease(phase(t, T.boom + 0.4, T.boom + 3.5));
        const pull = 1 - swallow;
        const whirl = swallow * 5;

        if (t >= T.solar) {
          ctx.globalAlpha = ease(phase(t, T.solar, T.solar + 2.5));
          ctx.strokeStyle = "rgba(236,231,223,.22)";
          for (const [orbit] of PLANETS) {
            ctx.beginPath();
            ctx.ellipse(sun.x, sun.y, orbit * reach * magnify * pull, orbit * reach * tilt * magnify * pull, 0, 0, 2 * Math.PI);
            ctx.stroke();
          }
          const sunR = 13 * Math.sqrt(magnify);
          if (t < T.boom) {
            glow(ctx, sun.x, sun.y, sunR * 0.8, sunR * 2.6, "rgba(244,201,93,.7)");
            circle(ctx, sun.x, sun.y, sunR, "#ffdf7e");
          }
          PLANETS.forEach(([orbit, r, color, angle], i) => {
            if (i === 2) return; // die Erde kommt unten
            const [dx, dy] = orbitPoint(orbit * pull, angle + spin * (0.3 / orbit) + whirl);
            const x = sun.x + dx * magnify;
            const y = sun.y + dy * magnify;
            circle(ctx, x, y, r * pull, color);
            if (i === 5) {
              ctx.strokeStyle = "#cbb98a";
              ctx.beginPath();
              ctx.ellipse(x, y, r * 2 * pull, r * 0.7 * pull, -0.4, 0, 2 * Math.PI);
              ctx.stroke();
            }
          });
          ctx.globalAlpha = 1;
        }

        // Erde: erst riesig außerhalb des Bildes unter dem Mond, dann kleiner bis zum Planeten
        const r = t < T.solar ? zoom(big * 3.7, earthR, toEarth) : zoom(earthR, PLANETS[2][1], toSun);
        const x = sun.x + earthAt[0] * magnify;
        const y = sun.y + earthAt[1] * magnify;
        const moonAngle = -0.7 + Math.max(0, t - T.solar) * 0.5;
        const distance = moonDistance * (r / earthR);
        const moonX = x + Math.cos(moonAngle) * distance;
        const moonY = y + Math.sin(moonAngle) * distance;

        if (t < T.solar) {
          // Kamera fährt vom Mond zur Erde
          const size = zoom(big, moonR, toEarth);
          const mx = mix(mid.x, moonX, toEarth);
          const my = mix(mid.y, moonY, toEarth);
          const far = size * (moonDistance / moonR);
          const ex = mx - Math.cos(moonAngle) * far;
          const ey = my - Math.sin(moonAngle) * far;
          ctx.globalAlpha = ease(clamp(toEarth * 3));
          drawEarth(ctx, ex, ey, size * (earthR / moonR));
          ctx.globalAlpha = 1;
          drawMoon(ctx, mx, my, size);
        } else if (pull > 0.01) {
          const [dx, dy] = orbitPoint(PLANETS[2][0] * pull, earthStart + spin + whirl);
          const ex = t < T.boom ? x : sun.x + dx * magnify;
          const ey = t < T.boom ? y : sun.y + dy * magnify;
          drawEarth(ctx, ex, ey, r * pull);
          if (toSun < 0.95) {
            ctx.globalAlpha = 1 - phase(toSun, 0.6, 0.95);
            drawMoon(ctx, moonX, moonY, r * (moonR / earthR));
            ctx.globalAlpha = 1;
          }
        }

        // Rakete von der Erde in die Sonne, auf einem Bogen
        if (t >= T.rocket && t < T.boom) {
          const [dx, dy] = orbitPoint(PLANETS[2][0], earthStart + (T.rocket - T.solar) * 0.12);
          const bend = reach * 0.75;
          const at = (v) => [
            sun.x + dx * (1 - v) + (dy / Math.hypot(dx, dy)) * bend * Math.sin(v * Math.PI),
            sun.y + dy * (1 - v) - (dx / Math.hypot(dx, dy)) * bend * Math.sin(v * Math.PI),
          ];
          const v = Math.pow(phase(t, T.rocket, T.boom), 1.6); // wird schneller
          for (let i = 1; i <= 25; i++) {
            const back = v - i * 0.012;
            if (back < 0) break;
            ctx.globalAlpha = 0.6 * (1 - i / 26);
            circle(ctx, ...at(back), 2.5, "#f2a679");
          }
          ctx.globalAlpha = 1;
          const [px, py] = at(v);
          const [nx, ny] = at(v + 0.005);
          drawRocket(ctx, px, py, Math.atan2(ny - py, nx - px), 1.3, t);
        }

        if (t >= T.boom) {
          const age = t - T.boom;
          const hole = Math.min(w, h) * 0.11 * ease(phase(age, 0.3, 2.5));
          drawBlackHole(ctx, sun.x, sun.y, hole, t);

          // Explosion: Blitz, Druckwelle und Funken
          if (age < 1.6) {
            const fading = 1 - age / 1.6;
            ctx.globalAlpha = fading;
            glow(ctx, sun.x, sun.y, 0, 40 + age * Math.max(w, h) * 0.5, "#fff3c4");
            ctx.strokeStyle = "#f2a679";
            ctx.lineWidth = 6 * fading;
            ctx.beginPath();
            ctx.arc(sun.x, sun.y, age * Math.max(w, h) * 0.6, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.lineWidth = 1;
            for (let i = 0; i < 60; i++) {
              const direction = i * 2.4;
              const far = age * (60 + (i * 37) % 190);
              circle(ctx, sun.x + Math.cos(direction) * far, sun.y + Math.sin(direction) * far, 2.5 * fading,
                i % 2 ? "#ffdf7e" : "#e4677a");
            }
            ctx.globalAlpha = 1;
          }

          ctx.globalAlpha = ease(phase(age, 1.5, 3));
          const size = Math.max(24, Math.min(44, w * 0.075));
          const text = GREETING[document.documentElement.lang] ?? GREETING.de;
          drawText(ctx, text, w / 2, sun.y - Math.min(w, h) * 0.11 * 2 - 10, w - 32, size);
          ctx.globalAlpha = 1;
        }
      }

      canvas.style.opacity = 1 - phase(t, T.fade, T.end);
      if (t < T.end) {
        requestAnimationFrame(frame);
        return;
      }
      canvas.remove();
      layer.remove();
      running = false;
      title.classList.remove("in-show");
      later(3, tease);
    }
    requestAnimationFrame(frame);
  }

  title.addEventListener("click", () => {
    if (running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    show();
  });

  later(3, tease);
})();
