let state = {
  mode: "pomodoro",
  running: false,
  endTime: 0,
  remaining: 25 * 60 * 1000
};

function notify(title, message) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon.png",
    title,
    message
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getState") {
    if (state.running) {
      state.remaining = state.endTime - Date.now();
    }
    sendResponse(state);
  }

  if (msg.action === "setMode") {
    const mins = msg.mode === "pomodoro" ? 25 : msg.mode === "short" ? 5 : 15;
    state.mode = msg.mode;
    state.remaining = mins * 60 * 1000;
    state.running = false;
    state.endTime = 0;
    sendResponse(true);
  }

  if (msg.action === "start") {
    state.running = true;
    state.endTime = Date.now() + state.remaining;

    chrome.alarms.create("timerEnd", { when: state.endTime });
    sendResponse(true);
  }

  if (msg.action === "pause") {
    state.running = false;
    state.remaining = state.endTime - Date.now();
    chrome.alarms.clear("timerEnd");
    sendResponse(true);
  }

  if (msg.action === "reset") {
    state.running = false;
    state.mode = "pomodoro";
    state.remaining = 25 * 60 * 1000;
    state.endTime = 0;
    chrome.alarms.clear("timerEnd");
    sendResponse(true);
  }

  return true;
});

chrome.alarms.onAlarm.addListener(() => {
  notify("Pomodoro Finished", "Time's up!");
  state.running = false;
  state.endTime = 0;
});
