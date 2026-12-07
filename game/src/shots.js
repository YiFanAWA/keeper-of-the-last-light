// Staged screenshots: ?shot=start|play|end&seed=N puts the game into a
// fixed, deterministic state and renders one frame, so the screenshots are
// real renders of the game's own code. No audio runs in shot mode.

const Shots = {
  // Returns the shot name from the URL, or null for normal play.
  fromUrl() {
    const q = new URLSearchParams(window.location.search);
    const shot = q.get('shot');
    if (shot === 'start' || shot === 'play' || shot === 'end') return shot;
    return null;
  },

  seedFromUrl() {
    const q = new URLSearchParams(window.location.search);
    const seed = Number(q.get('seed'));
    return Number.isFinite(seed) && seed > 0 ? seed : 1;
  },

  // Apply the staged state and render one fixed frame. The clock is fixed
  // so the frame is identical on every run.
  renderShot(ctx, name, seed) {
    World.stage(name);
    World.now = 2400;
    Render.draw(2400);
    document.title = 'shot:' + name;
    document.documentElement.setAttribute('data-shot', name);
  },
};
