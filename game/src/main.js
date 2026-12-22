// The Ninth Bell — game flow and puzzle logic.
//
// One room, one chain: the desk gives a screwdriver, the fig hides
// the brass key, the vent hides a gear, the gear wakes the clock,
// the clock (set to the time in a hollow book) gives the silver
// key, the painting's counted things open the safe for the sun key,
// and three keys open three locks. Every step can be found by
// clicking; hints name the next step without solving it.

import { W, H, HOTSPOTS, hotspotAt, SAFE_CODE, CLOCK_HOUR, CLOCK_MINUTE, LINES, nextHint } from "./room.js";
import {
  draw, PANEL, CLOSE_BTN, HINT_BTN, MUTE_BTN, RESTART_BTN,
  bookRects, clockButtons, safeButtons, doorLockRects,
} from "./render.js";
import { sfx, setMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");

function freshState() {
  return {
    screen: "title",
    zoom: null,
    has: { screwdriver: false, gear: false, brassKey: false, silverKey: false, sunKey: false },
    locks: { sun: false, silver: false, brass: false },
    lampOn: false,
    drawerOpen: false,
    dugPlant: false,
    ventOpen: false,
    gearIn: false,
    readBook: false,
    sawPainting: false,
    sawRug: false,
    clockHour: 12,
    clockMinute: 0,
    clockSolved: false,
    safeEntry: "",
    safeOpen: false,
    escaped: false,
    message: "",
    messageAt: 0,
    pickup: null,
    hintsUsed: 0,
    muted: false,
    startedAt: 0,
    elapsed: 0,
    frozenAt: null,
  };
}

let s = freshState();
const ui = { mouse: { x: -100, y: -100 }, hover: null, hoverBtn: null, hoverBook: null, now: 0 };

function say(message, now) {
  s.message = message;
  s.messageAt = now;
  status.textContent = message;
}

function give(id, x, y, now) {
  s.has[id] = true;
  s.pickup = { id, x, y, at: now };
  if (id.endsWith("Key")) sfx.key();
  else sfx.pickup();
}

function start(now) {
  const muted = s.muted;
  s = freshState();
  s.muted = muted;
  setMuted(muted);
  s.screen = "room";
  s.startedAt = now;
  say(LINES.intro, now);
  sfx.bell();
}

// ------------------------------------------------------------------
// Room clicks
// ------------------------------------------------------------------
function roomClick(spot, now) {
  switch (spot.id) {
    case "window":
      say(s.lampOn ? LINES.windowLamp : LINES.window, now);
      sfx.paper();
      break;
    case "lamp":
      s.lampOn = !s.lampOn;
      say(s.lampOn ? LINES.lampOn : LINES.lampOff, now);
      sfx.click();
      break;
    case "globe":
      say(LINES.globe, now);
      sfx.click();
      break;
    case "rug":
      s.sawRug = true;
      say(LINES.rug, now);
      sfx.paper();
      break;
    case "trunk":
      say(LINES.trunkLocked, now);
      sfx.denied();
      break;
    case "desk":
      if (!s.drawerOpen) {
        s.drawerOpen = true;
        sfx.drawer();
        say(LINES.drawerFirst, now);
        give("screwdriver", 300, 500, now);
      } else {
        say(LINES.drawerAgain, now);
        sfx.drawer();
      }
      break;
    case "plant":
      if (!s.dugPlant) {
        s.dugPlant = true;
        sfx.dig();
        say(LINES.plantFirst, now);
        give("brassKey", 536, 500, now);
      } else {
        say(LINES.plantAgain, now);
        sfx.paper();
      }
      break;
    case "vent":
      if (!s.ventOpen) {
        if (s.has.screwdriver) {
          s.ventOpen = true;
          sfx.screw();
          say(LINES.ventOpen, now);
          give("gear", 1005, 170, now);
        } else {
          say(LINES.ventShut, now);
          sfx.denied();
        }
      } else {
        say(LINES.ventEmpty, now);
        sfx.click();
      }
      break;
    case "painting":
      s.zoom = "painting";
      s.sawPainting = true;
      say(LINES.painting, now);
      sfx.paper();
      break;
    case "books":
      s.zoom = "books";
      say(LINES.booksPlain, now);
      sfx.paper();
      break;
    case "clock":
      s.zoom = "clock";
      if (!s.gearIn && s.has.gear) fitGear(now);
      else if (s.clockSolved && !s.has.silverKey) takeSilverKey(now);
      else if (!s.gearIn) say(LINES.clockNoGear, now);
      else if (s.clockSolved) say(LINES.clockAgain, now);
      else say("The pendulum swings. The hands are yours to set.", now);
      sfx.click();
      break;
    case "safe":
      s.zoom = "safe";
      say(s.safeOpen ? LINES.safeAgain : LINES.safeShut, now);
      sfx.click();
      break;
    case "door":
      if (s.locks.sun && s.locks.silver && s.locks.brass) {
        escape(now);
      } else {
        s.zoom = "door";
        say(LINES.doorLocked, now);
        sfx.click();
      }
      break;
    default:
      break;
  }
}

function fitGear(now) {
  s.gearIn = true;
  s.has.gear = false;
  sfx.gear();
  say(LINES.clockGearIn, now);
}

function takeSilverKey(now) {
  give("silverKey", 895, 430, now);
  say("The silver key, cold as moonlight. Two locks to go — or one, if the fig was kind.", now);
}

function escape(now) {
  s.escaped = true;
  s.screen = "win";
  s.zoom = null;
  s.elapsed = now - s.startedAt;
  sfx.creak();
  sfx.bell();
  sfx.win();
  status.textContent = LINES.doorOpen;
}

// ------------------------------------------------------------------
// Panel clicks
// ------------------------------------------------------------------
function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function checkClock(now) {
  if (s.gearIn && !s.clockSolved && s.clockHour === CLOCK_HOUR && s.clockMinute === CLOCK_MINUTE) {
    s.clockSolved = true;
    sfx.bell();
    sfx.unlock();
    say(LINES.clockSolved, now);
  }
}

function adjustClock(part, delta, now) {
  if (!s.gearIn) {
    say(LINES.clockNoGear, now);
    sfx.denied();
    return;
  }
  if (part === "hour") s.clockHour = ((s.clockHour - 1 + delta + 12) % 12) + 1;
  else s.clockMinute = (s.clockMinute + delta + 60) % 60;
  sfx.tick(delta > 0);
  checkClock(now);
}

function safePress(label, now) {
  if (s.safeOpen) return;
  if (label === "C") {
    s.safeEntry = "";
    sfx.beep(0);
    return;
  }
  if (label === "⏎") {
    trySafe(now);
    return;
  }
  if (s.safeEntry.length < 4) {
    s.safeEntry += label;
    sfx.beep(Number(label));
    if (s.safeEntry.length === 4) trySafe(now);
  }
}

function trySafe(now) {
  if (s.safeEntry === SAFE_CODE) {
    s.safeOpen = true;
    s.safeEntry = "";
    sfx.unlock();
    say(LINES.safeOpen, now);
  } else if (s.safeEntry.length === 4) {
    s.safeEntry = "";
    sfx.denied();
    say(LINES.safeWrong, now);
  }
}

function tryLock(row, now) {
  if (s.locks[row.id]) {
    say(`The ${row.id} lock is already open. It enjoys being open.`, now);
    sfx.click();
    return;
  }
  if (!s.has[row.key]) {
    say(LINES.lockNoKey(row.id), now);
    sfx.denied();
    return;
  }
  s.locks[row.id] = true;
  sfx.unlock();
  const open = Object.values(s.locks).filter(Boolean).length;
  if (open === 3) {
    say(LINES.doorOpen, now);
    s.zoom = null;
    // A beat to hear the last lock, then the door.
    setTimeout(() => { if (s.screen === "room") escape(performance.now()); }, 900);
  } else {
    say(`${LINES.lockOpen(row.id)} ${3 - open} to go.`, now);
  }
}

function panelClick(x, y, now) {
  if (inside(CLOSE_BTN, x, y)) {
    s.zoom = null;
    sfx.click();
    return;
  }
  if (!inside(PANEL, x, y)) {
    s.zoom = null;
    sfx.click();
    return;
  }
  if (s.zoom === "books") {
    for (const r of bookRects()) {
      if (inside(r, x, y)) {
        if (r.book.hollow) {
          if (!s.readBook) {
            s.readBook = true;
            sfx.paper();
            say(LINES.bookNote, now);
          } else {
            say("“Nine forty-one.” The note has said its piece.", now);
            sfx.paper();
          }
        } else {
          say(`“${r.book.title}.” Well thumbed, no keys inside. The clockmaker reads everything twice.`, now);
          sfx.paper();
        }
        return;
      }
    }
  } else if (s.zoom === "clock") {
    for (const b of clockButtons()) {
      if (inside(b, x, y)) {
        if (b.id === "hourUp") adjustClock("hour", 1, now);
        else if (b.id === "hourDown") adjustClock("hour", -1, now);
        else if (b.id === "minUp") adjustClock("minute", 1, now);
        else adjustClock("minute", -1, now);
        return;
      }
    }
    // Clicking the clock itself fits the gear or takes the key.
    if (!s.gearIn && s.has.gear) fitGear(now);
    else if (s.clockSolved && !s.has.silverKey) takeSilverKey(now);
    else sfx.click();
  } else if (s.zoom === "safe") {
    if (s.safeOpen && !s.has.sunKey) {
      give("sunKey", PANEL.x + 234, PANEL.y + 240, now);
      say("The sun key. Its little brass sun is warm from the felt. One lock left that wants it.", now);
      return;
    }
    for (const b of safeButtons()) {
      if (inside(b, x, y)) {
        safePress(b.label, now);
        return;
      }
    }
  } else if (s.zoom === "door") {
    for (const row of doorLockRects()) {
      if (inside(row, x, y)) {
        tryLock(row, now);
        return;
      }
    }
  } else {
    sfx.paper();
  }
}

// ------------------------------------------------------------------
// Input
// ------------------------------------------------------------------
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const p = toGame(event);
  ui.mouse = p;
  ui.hover = s.screen === "room" && !s.zoom ? hotspotAt(p.x, p.y) : null;
  ui.hoverBtn = null;
  ui.hoverBook = null;
  if (s.screen === "room") {
    for (const b of [HINT_BTN, MUTE_BTN, RESTART_BTN]) {
      if (inside(b, p.x, p.y)) ui.hoverBtn = b;
    }
    if (s.zoom === "safe") {
      for (const b of safeButtons()) if (inside(b, p.x, p.y)) ui.hoverBtn = b;
    }
    if (s.zoom === "door") {
      for (const r of doorLockRects()) if (inside(r, p.x, p.y)) ui.hoverBtn = r;
    }
    if (s.zoom === "books") {
      for (const r of bookRects()) if (inside(r, p.x, p.y)) ui.hoverBook = r.book;
    }
  }
  canvas.style.cursor = (ui.hover || ui.hoverBtn || ui.hoverBook || s.screen !== "room")
    ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const now = performance.now();
  const p = toGame(event);
  if (s.screen === "title" || s.screen === "win") {
    start(now);
    return;
  }
  if (inside(HINT_BTN, p.x, p.y)) {
    s.hintsUsed += 1;
    say(nextHint(s), now);
    sfx.click();
    return;
  }
  if (inside(MUTE_BTN, p.x, p.y)) {
    s.muted = !s.muted;
    setMuted(s.muted);
    say(s.muted ? "Quiet. The rain keeps its own counsel." : "Sound returns: rain, ticks, and small brass noises.", now);
    return;
  }
  if (inside(RESTART_BTN, p.x, p.y)) {
    start(now);
    return;
  }
  if (s.zoom) {
    panelClick(p.x, p.y, now);
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (spot) roomClick(spot, now);
});

window.addEventListener("keydown", (event) => {
  const now = performance.now();
  const key = event.key;
  if (s.screen !== "room") {
    if (key === "Enter" || key === " ") start(now);
    return;
  }
  if (key === "Escape") {
    s.zoom = null;
    return;
  }
  if (key === "h" || key === "H") {
    s.hintsUsed += 1;
    say(nextHint(s), now);
    return;
  }
  if (key === "m" || key === "M") {
    s.muted = !s.muted;
    setMuted(s.muted);
    return;
  }
  if (key === "r" || key === "R") {
    start(now);
    return;
  }
  if (s.zoom === "safe" && !s.safeOpen) {
    if (/^[0-9]$/.test(key)) safePress(key, now);
    else if (key === "Backspace") { s.safeEntry = s.safeEntry.slice(0, -1); sfx.beep(0); }
    else if (key === "Enter") trySafe(now);
    return;
  }
  if (s.zoom === "clock") {
    if (key === "ArrowRight") adjustClock("hour", 1, now);
    else if (key === "ArrowLeft") adjustClock("hour", -1, now);
    else if (key === "ArrowUp") adjustClock("minute", 1, now);
    else if (key === "ArrowDown") adjustClock("minute", -1, now);
  }
});

// ------------------------------------------------------------------
// Screenshot presets: ?shot=title|room|safe|door|win freezes the
// game in a representative state so the maker's screenshots are
// real renders of exactly what a player sees.
// ------------------------------------------------------------------
function applyShot(name) {
  const now = 60000;
  if (name === "title") {
    s.screen = "title";
    s.frozenAt = now;
    return;
  }
  start(now - 184000);
  s.startedAt = now - 184000;
  s.lampOn = true;
  s.drawerOpen = true;
  s.has.screwdriver = true;
  s.dugPlant = true;
  s.has.brassKey = true;
  s.ventOpen = true;
  s.gearIn = true;
  s.readBook = true;
  s.sawPainting = true;
  s.clockHour = CLOCK_HOUR;
  s.clockMinute = CLOCK_MINUTE;
  s.clockSolved = true;
  s.has.silverKey = true;
  s.messageAt = now;
  if (name === "room") {
    say("The silver key drops into the clock's belly. Brass in one pocket, silver in the other.", now);
  } else if (name === "safe") {
    s.zoom = "safe";
    s.safeEntry = "417";
    say(LINES.safeShut, now);
  } else if (name === "door") {
    s.safeOpen = true;
    s.has.sunKey = true;
    s.locks.brass = true;
    s.locks.silver = true;
    s.zoom = "door";
    say(LINES.doorLocked, now);
  } else if (name === "win") {
    s.safeOpen = true;
    s.has.sunKey = true;
    s.locks = { sun: true, silver: true, brass: true };
    s.escaped = true;
    s.screen = "win";
    s.elapsed = 184000;
    s.hintsUsed = 1;
  }
  s.frozenAt = now;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(shot);

// Keep the hotspot list referenced for tools that inspect the page.
window.__ninthBell = { hotspots: HOTSPOTS, state: () => s };

function frame(now) {
  const t = s.frozenAt !== null ? s.frozenAt : now;
  ui.now = t;
  if (s.screen === "room" && s.frozenAt === null) {
    s.elapsed = now - s.startedAt;
  }
  draw(ctx, s, t, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
