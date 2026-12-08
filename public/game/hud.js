// DOM overlay: score, plus the start, pause and win screens (markup is in index.html).
const $ = (id) => document.getElementById(id);
const screens = ["start", "pause", "win"];

// handlers: { start, resume, restart, pause } are called from buttons.
export function createHud(handlers) {
  document.querySelectorAll("[data-action]").forEach((b) =>
    b.addEventListener("click", () => handlers[b.dataset.action]()));
  $("pause-btn").addEventListener("click", () => handlers.pause());

  return {
    setScore(n, total) {
      $("score").textContent = n;
      $("total").textContent = total;
    },
    // name: "start" | "pause" | "win" | null (hide all and show the HUD)
    show(name) {
      for (const s of screens) $(`screen-${s}`).hidden = s !== name;
      $("screens").hidden = !name;
      $("hud").hidden = name === "start";
      const btn = name && document.querySelector(`#screen-${name} .primary`);
      if (btn) btn.focus();
    },
    fail() {
      $("screens").hidden = true;
      $("hud").hidden = true;
      $("fallback").hidden = false;
    },
  };
}
