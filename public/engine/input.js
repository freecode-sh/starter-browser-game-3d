import { config } from "../game/config.js";

const KEYS = {
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
};
const STICK_RADIUS = 48;

// input.move: x (right) and y (forward) from -1 to 1. input.yaw / input.pitch: camera orbit.
// input.takeJump() is true once per jump press.
export function createInput(canvas) {
  const input = { move: { x: 0, y: 0 }, yaw: 0, pitch: 0.35, takeJump, onPause: () => {} };
  const down = new Set();
  let jumpQueued = false;
  let stick = { x: 0, y: 0 };

  function takeJump() {
    const j = jumpQueued;
    jumpQueued = false;
    return j;
  }

  addEventListener("keydown", (e) => {
    if (e.code === "Space") { jumpQueued = true; e.preventDefault(); }
    else if (e.code === "Escape" || e.code === "KeyP") input.onPause();
    else if (KEYS[e.code]) { down.add(KEYS[e.code]); e.preventDefault(); }
  });
  addEventListener("keyup", (e) => down.delete(KEYS[e.code]));
  addEventListener("blur", () => down.clear());

  // Drag on the canvas to orbit the camera (mouse, pen or finger).
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    input.yaw -= (e.clientX - drag.x) * config.orbitSpeed;
    input.pitch = Math.max(0.05, Math.min(1.2, input.pitch + (e.clientY - drag.y) * config.orbitSpeed));
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // Touch controls: only shown on devices whose main pointer is a finger.
  const touch = document.getElementById("touch");
  touch.hidden = !matchMedia("(pointer: coarse)").matches;
  const stickEl = document.getElementById("stick");
  const knob = document.getElementById("knob");
  let stickId = null;

  function moveStick(e) {
    const r = stickEl.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > STICK_RADIUS) { dx = (dx / len) * STICK_RADIUS; dy = (dy / len) * STICK_RADIUS; }
    stick = { x: dx / STICK_RADIUS, y: -dy / STICK_RADIUS };
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function resetStick() {
    stickId = null;
    stick = { x: 0, y: 0 };
    knob.style.transform = "";
  }
  stickEl.addEventListener("pointerdown", (e) => {
    stickId = e.pointerId;
    stickEl.setPointerCapture(e.pointerId);
    moveStick(e);
  });
  stickEl.addEventListener("pointermove", (e) => { if (e.pointerId === stickId) moveStick(e); });
  stickEl.addEventListener("pointerup", resetStick);
  stickEl.addEventListener("pointercancel", resetStick);
  document.getElementById("jump-btn").addEventListener("pointerdown", () => (jumpQueued = true));

  // Call once per frame to merge keyboard and stick into input.move.
  input.update = () => {
    const kx = (down.has("right") ? 1 : 0) - (down.has("left") ? 1 : 0);
    const ky = (down.has("up") ? 1 : 0) - (down.has("down") ? 1 : 0);
    let x = kx + stick.x;
    let y = ky + stick.y;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    input.move.x = x;
    input.move.y = y;
  };
  return input;
}
