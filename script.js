// Anmelde-Buttons mit dem Formular verbinden.
for (const button of document.querySelectorAll(".js-rsvp")) {
  if (CONFIG.formUrl) {
    button.href = CONFIG.formUrl;
  } else {
    button.textContent = "Anmeldung folgt bald";
    button.setAttribute("aria-disabled", "true");
  }
}

// Countdown in ganzen Kalendertagen.
const wedding = new Date(CONFIG.weddingDate);
if (CONFIG.weddingDate && !Number.isNaN(wedding.getTime())) {
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((startOfDay(wedding) - startOfDay(new Date())) / 86400000);

  if (days >= 0) {
    const countdown = document.getElementById("countdown");
    countdown.textContent =
      days === 0 ? "Heute ist es so weit!" :
      days === 1 ? "Nur noch 1 Tag" :
      `Noch ${days} Tage`;
    countdown.hidden = false;
  }
}
