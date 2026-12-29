// "Gut zu wissen" als Nachthimmel: funkelnde Sterne, Mond und ab und zu eine Sternschnuppe.
(() => {
  const section = document.getElementById("infos");
  const between = (min, max) => min + Math.random() * (max - min);

  const sky = document.createElement("div");
  sky.className = "nightsky";
  sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = `<svg class="sickle" viewBox="0 0 40 40" width="40" height="40">
    <path d="M26 4a17 17 0 1 0 10 26A14 14 0 0 1 26 4Z" fill="#f6ecc4"/></svg>`;

  // Positionen in Prozent, damit sie zu jeder Größe passen
  for (let i = 0; i < 90; i++) {
    const star = document.createElement("span");
    star.className = i < 8 ? "star sparkle" : "star";
    const size = i < 8 ? between(7, 11) : between(1, 2.8);
    star.style.cssText = `left:${between(2, 98)}%;top:${between(1, 98)}%;width:${size}px;height:${size}px;` +
      `animation-duration:${between(2, 5)}s;animation-delay:${-between(0, 5)}s`;
    sky.append(star);
  }
  section.prepend(sky);

  function shoot() {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = section.getBoundingClientRect();
    if (!calm && !document.hidden && box.bottom > 0 && box.top < window.innerHeight) {
      const comet = document.createElement("span");
      comet.className = "comet";
      // mal nach links, mal nach rechts, immer schräg nach unten
      const toRight = Math.random() < 0.5;
      const angle = toRight ? between(15, 35) : between(145, 165);
      comet.style.left = `${toRight ? between(0, 45) : between(55, 100)}%`;
      comet.style.top = `${between(2, 55)}%`;
      sky.append(comet);
      comet.animate(
        [
          { transform: `rotate(${angle}deg) translateX(0)`, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: `rotate(${angle}deg) translateX(${between(160, 280)}px)`, opacity: 0 },
        ],
        { duration: between(800, 1300), easing: "ease-in" },
      ).onfinish = () => comet.remove();
    }
    setTimeout(shoot, between(2000, 6000));
  }
  setTimeout(shoot, 1500);
})();
