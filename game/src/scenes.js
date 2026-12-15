// Scene catalogue for Miso Stole the Night.
// Every level is one painted place shown twice: tonight (left) and the way
// Miso the cat remembers it (right). A difference is a spot in panel
// coordinates (the panel is 560 by 440) where the memory quietly changed
// something. The painters in paint.js read these ids and draw the changed
// version only on the right-hand panel, so the hit test and the picture
// can never drift apart.

const PANEL_W = 560;
const PANEL_H = 440;

const LEVELS = [
  {
    id: "tea-stall",
    name: "The Lantern Tea Stall",
    place: "Night market, first bell",
    seconds: 150,
    hints: 3,
    diffs: [
      { id: "moon", x: 472, y: 58, r: 34, label: "the moon lost its bite" },
      { id: "lantern", x: 138, y: 98, r: 32, label: "a lantern changed colour" },
      { id: "fish-sign", x: 376, y: 132, r: 32, label: "the fish sign swam away" },
      { id: "menu", x: 452, y: 196, r: 34, label: "tea costs more in memory" },
      { id: "scarf", x: 268, y: 290, r: 34, label: "Miso swapped her scarf" },
      { id: "cups", x: 168, y: 340, r: 34, label: "one cup was drunk dry" },
      { id: "flowers", x: 64, y: 372, r: 34, label: "the pot blooms changed" },
    ],
  },
  {
    id: "harbour",
    name: "Harbour at First Light",
    place: "Fishing boats, gulls awake",
    seconds: 150,
    hints: 3,
    diffs: [
      { id: "gulls", x: 118, y: 74, r: 36, label: "a gull joined the patrol" },
      { id: "lighthouse", x: 486, y: 150, r: 36, label: "the lighthouse repainted itself" },
      { id: "flag", x: 300, y: 118, r: 32, label: "the harbour flag changed shape" },
      { id: "sail", x: 196, y: 218, r: 36, label: "the sail patch is a new colour" },
      { id: "window", x: 414, y: 252, r: 32, label: "someone woke up early" },
      { id: "buoy", x: 92, y: 342, r: 34, label: "the buoy traded its stripes" },
      { id: "crates", x: 452, y: 366, r: 36, label: "the fish crate lost a fish" },
    ],
  },
  {
    id: "bookshop",
    name: "The Rainy Bookshop",
    place: "One street, soft rain",
    seconds: 140,
    hints: 3,
    diffs: [
      { id: "sign", x: 280, y: 96, r: 38, label: "the shop sign tells a lie" },
      { id: "lamp", x: 70, y: 150, r: 34, label: "the street lamp went out" },
      { id: "poster", x: 472, y: 168, r: 34, label: "the poster changed its sky" },
      { id: "books", x: 176, y: 222, r: 36, label: "a book spine changed colour" },
      { id: "window-cat", x: 392, y: 258, r: 34, label: "a cat appeared in the window" },
      { id: "umbrella", x: 268, y: 330, r: 38, label: "the umbrella is not hers" },
      { id: "duck", x: 96, y: 392, r: 34, label: "a duck moved into the puddle" },
    ],
  },
  {
    id: "station",
    name: "The Little Mountain Station",
    place: "Last train, thin air",
    seconds: 140,
    hints: 2,
    diffs: [
      { id: "clock", x: 452, y: 104, r: 36, label: "the clock remembers another hour" },
      { id: "signal", x: 84, y: 176, r: 34, label: "the signal changed its mind" },
      { id: "snowcap", x: 196, y: 108, r: 38, label: "the peak lost its snow" },
      { id: "train-window", x: 300, y: 262, r: 36, label: "a passenger vanished" },
      { id: "suitcase", x: 120, y: 356, r: 36, label: "a suitcase changed colour" },
      { id: "pine", x: 500, y: 318, r: 36, label: "a pine grew overnight" },
      { id: "station-sign", x: 280, y: 176, r: 38, label: "the station renamed itself" },
    ],
  },
  {
    id: "rooftop",
    name: "The Rooftop Garden at Dusk",
    place: "Tomatoes, laundry, one thief",
    seconds: 130,
    hints: 2,
    diffs: [
      { id: "kite", x: 120, y: 84, r: 36, label: "the kite changed its tail" },
      { id: "tower", x: 478, y: 168, r: 36, label: "the water tower lost a band" },
      { id: "shirt", x: 262, y: 150, r: 36, label: "a shirt swapped its stripes" },
      { id: "lights", x: 412, y: 124, r: 34, label: "a garden bulb burned out" },
      { id: "tomatoes", x: 110, y: 330, r: 36, label: "the tomatoes ripened early" },
      { id: "telescope", x: 430, y: 322, r: 38, label: "the telescope points elsewhere" },
      { id: "cat-tail", x: 322, y: 392, r: 36, label: "Miso's tail ring is gone" },
    ],
  },
];

// The nearest still-hidden difference to a click, or null when the click
// lands on honest scenery. Pure and shared by mouse, keyboard and tests.
function findDifference(level, found, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of level.diffs) {
    if (found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}
