// Anmelde-Buttons mit dem Formular verbinden.
for (const button of document.querySelectorAll(".js-rsvp")) {
  if (CONFIG.formUrl) {
    button.href = CONFIG.formUrl;
  } else {
    button.innerHTML = '<span lang="de">Rückmeldung folgt bald</span><span lang="en">Responses open soon</span>';
    button.setAttribute("aria-disabled", "true");
  }
}

// Countdown in ganzen Kalendertagen.
function showCountdown(lang) {
  const wedding = new Date(CONFIG.weddingDate);
  if (!CONFIG.weddingDate || Number.isNaN(wedding.getTime())) return;

  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((startOfDay(wedding) - startOfDay(new Date())) / 86400000);
  if (days < 0) return;

  const texts = {
    de: ["Heute ist es so weit!", "Nur noch 1 Tag", `Noch ${days} Tage`],
    en: ["Today is the day!", "Only 1 day to go", `${days} days to go`],
  };
  const countdown = document.getElementById("countdown");
  countdown.textContent = texts[lang][Math.min(days, 2)];
  countdown.hidden = false;
}

// Sprachumschalter
const toggle = document.getElementById("lang-toggle");

function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.title = `${lang === "de" ? "Liebesfest" : "Love Feast"} Jasmin & Georg`;
  toggle.textContent = lang === "de" ? "EN" : "DE";
  toggle.setAttribute("aria-label", lang === "de" ? "Switch to English" : "Auf Deutsch wechseln");
  showCountdown(lang);
}

// Reihenfolge: Link mit ?lang=en, dann die letzte Wahl, sonst Deutsch.
// Der Speicher kann blockiert sein, dann geht es ohne.
let saved = null;
try { saved = localStorage.getItem("lang"); } catch {}
const requested = new URLSearchParams(location.search).get("lang") || saved;
setLanguage(requested === "en" ? "en" : "de");

toggle.addEventListener("click", () => {
  const next = document.documentElement.lang === "de" ? "en" : "de";
  setLanguage(next);
  try { localStorage.setItem("lang", next); } catch {}
});
