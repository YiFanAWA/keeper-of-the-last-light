// Keeper of the Last Light — bootstrap and game loop.
// In shot mode (?shot=start|play|end) one fixed frame is rendered and the
// loop never starts, so screenshots are deterministic.

(function main() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  Render.init(ctx);
  Input.attach(canvas);
  World.titleScreen();

  const shot = Shots.fromUrl();
  if (shot) {
    Shots.renderShot(ctx, shot, Shots.seedFromUrl());
    return;
  }

  function frame(t) {
    World.update(t);
    Render.draw(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
