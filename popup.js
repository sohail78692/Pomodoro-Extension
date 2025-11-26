const $ = id => document.getElementById(id);

async function send(msg) {
  return new Promise(res => chrome.runtime.sendMessage(msg, res));
}

function format(ms) {
  const t = Math.max(0, Math.round(ms / 1000));
  const m = String(Math.floor(t / 60)).padStart(2, '0');
  const s = String(t % 60).padStart(2, '0');
  return `${m}:${s}`;
}

async function updateUI() {
  const state = await send({ action: "getState" });
  const remaining = state.running
    ? state.endTime - Date.now()
    : state.remaining;

  $("timer").textContent = format(remaining);
  $("startPause").textContent = state.running ? "Pause" : "Start";

  document.querySelectorAll(".mode")
    .forEach(btn => btn.classList.toggle("active", btn.dataset.mode === state.mode));
}

document.querySelectorAll(".mode").forEach(btn => {
  btn.addEventListener("click", () => send({ action: "setMode", mode: btn.dataset.mode }));
});

$("startPause").addEventListener("click", async () => {
  const state = await send({ action: "getState" });
  send({ action: state.running ? "pause" : "start" });
});

$("reset").addEventListener("click", () => send({ action: "reset" }));

setInterval(updateUI, 500);
updateUI();
