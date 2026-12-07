// Keeper of the Last Light — input: mouse clicks/hover and keyboard.
// Clicks on hotspots go through World.interact; clicks on inventory slots
// select items; clicks anywhere on the title screen start the game.

const Input = {
  canvas: null,

  attach(canvas) {
    this.canvas = canvas;
    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
  },

  pos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = CFG.width / rect.width;
    const sy = CFG.height / rect.height;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  },

  hotspotAt(x, y) {
    for (const id of Object.keys(CFG.hotspots)) {
      const h = CFG.hotspots[id];
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return id;
    }
    return null;
  },

  inventoryAt(x, y) {
    const I = CFG.inventory;
    if (y < I.y + 8 || y > I.y + 62) return -1;
    const slotSize = 54;
    const gap = 14;
    const startX = 100;
    for (let i = 0; i < World.inventory.length; i += 1) {
      const sx = startX + i * (slotSize + gap);
      if (x >= sx && x <= sx + slotSize) return i;
    }
    return -1;
  },

  onMove(e) {
    const p = this.pos(e);
    UI.mx = p.x;
    UI.my = p.y;
    const id = this.hotspotAt(p.x, p.y);
    UI.hover = World.phase === 'play' ? id : null;
    this.canvas.style.cursor = UI.hover || this.inventoryAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
  },

  onClick(e) {
    AudioFX.ensure();
    const p = this.pos(e);
    if (World.phase === 'title') {
      World.newGame(1);
      AudioFX.click();
      return;
    }
    if (World.phase === 'won' || World.phase === 'lost') return;
    const slot = this.inventoryAt(p.x, p.y);
    if (slot >= 0) {
      World.selectByIndex(slot);
      AudioFX.click();
      return;
    }
    const id = this.hotspotAt(p.x, p.y);
    if (id) World.interact(id);
  },

  onKey(e) {
    if (e.key === 'm' || e.key === 'M') {
      AudioFX.ensure();
      AudioFX.toggleMute();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (World.phase !== 'title') World.newGame(1);
      return;
    }
    if (World.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      World.newGame(1);
      return;
    }
    if (World.phase !== 'play') return;
    if (e.key >= '1' && e.key <= '3') {
      World.selectByIndex(Number(e.key) - 1);
    }
  },
};
