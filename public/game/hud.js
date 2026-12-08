// DOM overlay: score, timer, sound and pause buttons, plus the start, pause and win screens.
// The markup and all the words are in index.html; the styling is in styles.css.
const $ = (id) => document.getElementById(id);
const SCREENS = ["start", "pause", "win"];

export const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

// handlers: { start, resume, restart, pause, mute } are called from buttons.
export function createHud(handlers, palette) {
  // The overlay takes its accent and light or dark style from the palette.
  const root = document.documentElement;
  root.style.colorScheme = palette.ui;
  root.style.setProperty("--accent", palette.accent);
  root.style.setProperty("--sky-top", palette.skyTop);
  root.style.setProperty("--sky-low", palette.skyHorizon);

  document.querySelectorAll("[data-action]").forEach((b) =>
    b.addEventListener("click", () => { handlers[b.dataset.action](); b.blur(); }));

  return {
    setScore(n, total) {
      $("score").textContent = n;
      $("total").textContent = total;
    },
    setTime(seconds) {
      $("time").textContent = formatTime(seconds);
    },
    setMuted(muted) {
      $("mute-btn").setAttribute("aria-pressed", String(muted));
      $("mute-btn").setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
    },
    // name: "start" | "pause" | "win" | null (hide all and show only the HUD)
    show(name, seconds) {
      for (const s of SCREENS) $(`screen-${s}`).hidden = s !== name;
      $("screens").hidden = !name;
      $("screens").dataset.screen = name || "";
      $("hud").hidden = name === "start" || name === "win";
      root.classList.toggle("playing", !name);
      if (name === "win") $("win-time").textContent = formatTime(seconds);
      const btn = name && document.querySelector(`#screen-${name} .primary`);
      if (btn) btn.focus({ preventScroll: true });
    },
    fail() {
      document.body.classList.add("no-3d");
    },
  };
}
