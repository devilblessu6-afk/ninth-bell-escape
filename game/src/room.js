// The Ninth Bell — the room itself: where everything stands, what
// can be found, and the words the room says back. The drawing code
// and the puzzle logic both read from here, so a hotspot, its label
// and its picture can never drift apart.
//
// The room is one frame, 1280 by 720. The top strip is the title
// bar, the bottom strip is the inventory; the attic lives between.

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 548;

// The three keys and the tool that starts the chain. Each key opens
// exactly one of the three locks on the door, and the door panel
// names them, so the player always knows what is still missing.
export const ITEMS = {
  screwdriver: {
    name: "Screwdriver",
    note: "A clockmaker's screwdriver, worn smooth.",
    color: "#c8503c",
  },
  gear: {
    name: "Brass gear",
    note: "Twelve teeth, one chipped. It belongs in the clock.",
    color: "#d9a441",
  },
  brassKey: {
    name: "Brass key",
    note: "Smells of potting soil. Opens the lowest lock.",
    color: "#e0aa3e",
  },
  silverKey: {
    name: "Silver key",
    note: "Cold as moonlight. Opens the middle lock.",
    color: "#cfd6dd",
  },
  sunKey: {
    name: "Sun key",
    note: "Its bow is a little brass sun. Opens the top lock.",
    color: "#f2c14e",
  },
};

// Clickable places in the room, in drawing order. `zoom` names the
// close-up panel a click opens; without one, the click acts at once.
export const HOTSPOTS = [
  { id: "window", label: "Window", x: 76, y: 96, w: 196, h: 248 },
  { id: "painting", label: "Harbour painting", x: 330, y: 104, w: 232, h: 176, zoom: "painting" },
  { id: "books", label: "Bookshelf", x: 602, y: 92, w: 192, h: 344, zoom: "books" },
  { id: "clock", label: "Grandfather clock", x: 834, y: 78, w: 122, h: 452, zoom: "clock" },
  { id: "vent", label: "Wall vent", x: 976, y: 140, w: 58, h: 74 },
  { id: "door", label: "The door — three locks", x: 1052, y: 108, w: 166, h: 452, zoom: "door" },
  { id: "desk", label: "Desk drawer", x: 118, y: 462, w: 300, h: 132 },
  { id: "lamp", label: "Desk lamp", x: 150, y: 356, w: 92, h: 112 },
  { id: "globe", label: "Globe", x: 330, y: 368, w: 96, h: 104 },
  { id: "plant", label: "Potted fig", x: 470, y: 446, w: 104, h: 164 },
  { id: "safe", label: "Floor safe", x: 618, y: 462, w: 156, h: 132, zoom: "safe" },
  { id: "rug", label: "Worn rug", x: 452, y: 586, w: 420, h: 52 },
  { id: "trunk", label: "Travel trunk", x: 826, y: 516, w: 176, h: 88 },
];

export function hotspotAt(x, y) {
  // Later entries win, so small things on top of big ones (the lamp
  // on the desk) are found first.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const s = HOTSPOTS[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

// The safe combination, hidden in plain sight in the painting:
// four gulls, one lighthouse, seven lit windows, nine bells.
export const SAFE_CODE = "4179";
// The time the clock must show, hidden in a book on the shelf.
export const CLOCK_HOUR = 9;
export const CLOCK_MINUTE = 41;

// Books on the shelf, left to right. One of them is hollow.
export const BOOKS = [
  { title: "Tides", color: "#37506b", h: 118 },
  { title: "Gears", color: "#6b3737", h: 132 },
  { title: "Stars", color: "#2e4a3a", h: 110 },
  { title: "Bells", color: "#7a5a24", h: 138 },
  { title: "Maps", color: "#4a3a5e", h: 116 },
  { title: "The Ninth Bell", color: "#8c2f2f", h: 144, hollow: true },
  { title: "Herbs", color: "#51683a", h: 108 },
  { title: "Knots", color: "#33555e", h: 124 },
  { title: "Winter", color: "#5e5148", h: 128 },
];

// What the room says. Kept together so the tone stays one voice:
// a dry, fond narrator who never quite gives the game away.
export const LINES = {
  intro:
    "The clockmaker locked you in at dusk, smiling. \"Out by the ninth bell, or stay for tea.\" Search the room.",
  window:
    "Rain on the glass, the harbour far below. The latch is painted shut — this way is not the way.",
  windowLamp:
    "With the lamp lit you can see your own reflection, looking unconvinced.",
  lampOn: "The lamp clicks on. The attic turns the colour of weak tea.",
  lampOff: "Dark again, except for the moon doing its best.",
  globe:
    "You spin the globe. It stops, as it always stops, on the harbour outside the window.",
  rug: "Under the rug: floorboards, dust, and a chalk arrow pointing at the safe. Subtle.",
  trunkLocked:
    "The trunk is locked and, judging by the dust, has been since before you were born. A red herring with hinges.",
  drawerFirst:
    "The desk drawer slides open: letters, string, and a screwdriver.",
  drawerAgain: "Letters, string, and no second screwdriver. One was generous.",
  plantFirst:
    "You dig in the fig's soil like a raccoon with a deadline — and find a brass key.",
  plantAgain: "The fig has given all it has. It would like to be left alone now.",
  ventShut:
    "A wall vent, screwed shut with four cross-head screws. Something glints behind the slats.",
  ventOpen:
    "The last screw drops. Inside the vent, wrapped in a duster: a brass gear.",
  ventEmpty: "An empty vent. The dust in here has seniority.",
  clockNoGear:
    "The clock's hands are still. Through the glass you can see an empty axle where a gear should be.",
  clockGearIn:
    "The brass gear seats with a soft, satisfied clunk. Now the hands will move — set them to the right time.",
  clockSolved:
    "Nine forty-one. Deep inside, something unlatches, and a silver key drops into the clock's belly.",
  clockAgain: "The clock ticks on, pleased with itself. Nine forty-one, forever.",
  bookNote:
    "Inside the hollow book, a note in the clockmaker's hand: \"She stopped at nine forty-one, and so shall we all.\"",
  booksPlain:
    "Tides, gears, stars, bells… a working library. One spine looks newer than the rest.",
  painting:
    "A harbour at dusk, painted with love and a limited palette. Count what the painter counted.",
  safeShut: "A floor safe with a keypad. Four digits, the clockmaker would say, are a story told in numbers.",
  safeWrong: "The keypad buzzes, offended. That is not the story.",
  safeOpen:
    "Four-one-seven-nine. The safe sighs open: inside, on green felt, a key with a little brass sun for a bow.",
  safeAgain: "Green felt, and the shape of a key that used to be there.",
  doorLocked:
    "Three locks, top to bottom: sun, silver, brass. The clockmaker believes in thoroughness.",
  lockOpen: (which) => `The ${which} lock turns with a deep, final clunk.`,
  lockNoKey: (which) => `The ${which} lock wants its key. It will not be talked out of it.`,
  doorOpen:
    "The last lock turns. Cold harbour air, wet stone steps, and the ninth bell beginning to ring.",
  hintLamp: "The desk drawer looks like the sort of place a story starts.",
};

// Contextual hints, in the order the chain unfolds. The hint button
// reads the room and offers the next step, never the whole answer.
export function nextHint(s) {
  if (!s.has.screwdriver) return "Start with the desk. Drawers exist to be opened.";
  if (!s.has.brassKey) return "Something in this room is buried. The fig looks nervous.";
  if (!s.has.gear && !s.gearIn) return "The vent is screwed shut, and you own a screwdriver. Coincidence?";
  if (!s.gearIn) return "The clock is missing a gear. You are carrying a gear. Introduce them.";
  if (!s.has.silverKey) {
    return s.readBook
      ? "Set the clock to the time in the note: nine forty-one."
      : "The clock needs a time. Somewhere in the books, a time is written down.";
  }
  if (!s.has.sunKey) {
    return s.sawPainting
      ? "Four gulls, one lighthouse, seven windows, nine bells. The safe is listening."
      : "The safe wants four digits. A painter somewhere has been counting things.";
  }
  return "Three keys, three locks. The door is the only thing left that is shut.";
}

// The objective line under the title, following the same chain.
export function objective(s) {
  if (s.escaped) return "Out before the ninth bell finished ringing.";
  const keys = [s.has.brassKey, s.has.silverKey, s.has.sunKey].filter(Boolean).length;
  if (keys === 3) return "Three keys in hand. Open the three locks on the door.";
  if (keys > 0) return `Find the remaining keys — ${keys} of 3 in your pocket.`;
  return "Search the attic. Find three keys: brass, silver, and sun.";
}
