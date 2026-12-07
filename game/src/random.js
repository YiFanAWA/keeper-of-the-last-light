// A tiny seeded random generator (mulberry32), so the game's ambience is
// the same on every run for the same seed.

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a deterministic scatter of points inside a rectangle.
function scatter(rand, count, x, y, w, h) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x + rand() * w, y: y + rand() * h, r: 0.6 + rand() * 1.8, p: rand() * Math.PI * 2 });
  }
  return points;
}
