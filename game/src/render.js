// Keeper of the Last Light — all painting, canvas only, no image assets.
// The scene is drawn fresh every frame from World state; `now` drives the
// gentle ambience (bobbing, glow pulse, beam sweep, fireflies).

const UI = { hover: null, mx: -1, my: -1 };

const Render = {
  ctx: null,
  stars: null,
  motes: null,

  init(ctx) {
    this.ctx = ctx;
    const rand = mulberry32(20261207);
    this.stars = scatter(rand, 26, 95, 130, 200, 130);
    this.motes = scatter(rand, 22, 60, 90, 1160, 420);
  },

  rr(x, y, w, h, r) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  },

  circle(x, y, r) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
  },

  text(str, x, y, font, color, align) {
    const c = this.ctx;
    c.font = font;
    c.fillStyle = color;
    c.textAlign = align || 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(str, x, y);
  },

  wrapText(str, maxWidth) {
    const c = this.ctx;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
  },

  draw(now) {
    const c = this.ctx;
    const P = CFG.palette;
    c.clearRect(0, 0, CFG.width, CFG.height);
    this.drawTopBar(now);
    this.drawScene(now);
    this.drawDialogue(now);
    this.drawInventory(now);
    if (World.phase === 'title') this.drawTitle(now);
    if (World.phase === 'won') this.drawEndPanel(true, now);
    if (World.phase === 'lost') this.drawEndPanel(false, now);
  },

  drawTopBar(now) {
    const c = this.ctx;
    const P = CFG.palette;
    c.fillStyle = '#1d1530';
    c.fillRect(0, 0, CFG.width, CFG.topBar.h);
    this.text('⚓ ' + CFG.title, 18, 30, 'bold 20px Georgia, serif', P.brass, 'left');
    this.text(CFG.objective, CFG.width - 18, 30, 'italic 16px Georgia, serif', '#cdb98a', 'right');
    c.fillStyle = P.brassDark;
    c.fillRect(0, CFG.topBar.h - 2, CFG.width, 2);
  },

  drawScene(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const S = CFG.scene;
    // Wall.
    const wall = c.createLinearGradient(0, S.y, 0, S.y + S.h);
    wall.addColorStop(0, P.wallTop);
    wall.addColorStop(1, P.wallBottom);
    c.fillStyle = wall;
    c.fillRect(0, S.y, CFG.width, S.h);
    // Wainscot + floor.
    c.fillStyle = P.wainscot;
    c.fillRect(0, 486, CFG.width, 70);
    c.fillStyle = P.floor;
    c.fillRect(0, 512, CFG.width, 44);
    c.fillStyle = P.floorDark;
    for (let x = 0; x < CFG.width; x += 96) c.fillRect(x, 512, 2, 44);
    // Rug.
    c.fillStyle = P.rug;
    c.beginPath();
    c.ellipse(640, 530, 260, 26, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = P.rugEdge;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(640, 530, 236, 19, 0, 0, Math.PI * 2);
    c.stroke();
    // Framed picture (tiny lighthouse painting).
    c.fillStyle = '#6b4a2f';
    this.rr(430, 86, 92, 70, 6);
    c.fill();
    c.fillStyle = '#2e2a55';
    c.fillRect(438, 94, 76, 54);
    c.fillStyle = '#e8d9a8';
    c.fillRect(470, 100, 12, 30);
    c.fillStyle = '#3d7a8c';
    c.fillRect(438, 132, 76, 16);

    this.drawWindow(now);
    this.drawLamp(now);
    this.drawChest(now);
    this.drawDesk(now);
    this.drawStove(now);
    this.drawMomo(now);
    this.drawMotes(now);
    this.drawHotspotRings(now);
    if (World.lampLit) this.drawBeam(now);
  },

  drawWindow(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const h = CFG.hotspots.window;
    // Brass porthole ring.
    this.circle(h.x, h.y, h.r + 10);
    c.fillStyle = P.brassDark;
    c.fill();
    this.circle(h.x, h.y, h.r + 4);
    c.fillStyle = P.brass;
    c.fill();
    // Sky.
    this.circle(h.x, h.y, h.r);
    c.save();
    c.clip();
    const sky = c.createLinearGradient(0, h.y - h.r, 0, h.y + h.r);
    sky.addColorStop(0, P.skyDusk);
    sky.addColorStop(1, P.skyDeep);
    c.fillStyle = sky;
    c.fillRect(h.x - h.r, h.y - h.r, h.r * 2, h.r * 2);
    // Stars.
    c.fillStyle = '#ffe9a8';
    for (const s of this.stars) {
      const tw = 0.5 + 0.5 * Math.sin(now / 700 + s.p);
      c.globalAlpha = 0.35 + 0.65 * tw;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    // Moon.
    this.circle(h.x + 58, h.y - 58, 16);
    c.fillStyle = '#f4ead0';
    c.fill();
    // Sea.
    c.fillStyle = P.sea;
    c.fillRect(h.x - h.r, h.y + 42, h.r * 2, h.r);
    c.strokeStyle = P.seaLight;
    c.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const wy = h.y + 62 + i * 16;
      const off = Math.sin(now / 900 + i * 2) * 8;
      c.beginPath();
      c.moveTo(h.x - h.r + 12, wy);
      c.quadraticCurveTo(h.x + off, wy - 5, h.x + h.r - 12, wy);
      c.stroke();
    }
    // The little boat: far away while dark, close and lit once the beam is out.
    const bx = World.lampLit ? h.x - 8 : h.x - 52;
    const by = h.y + 66;
    c.fillStyle = '#1a1210';
    c.beginPath();
    c.moveTo(bx - 26, by);
    c.lineTo(bx + 26, by);
    c.lineTo(bx + 16, by + 12);
    c.lineTo(bx - 16, by + 12);
    c.closePath();
    c.fill();
    c.fillRect(bx - 2, by - 26, 4, 26);
    c.fillStyle = World.lampLit ? '#ffd977' : '#8a7a5a';
    c.beginPath();
    c.moveTo(bx + 2, by - 26);
    c.lineTo(bx + 2, by - 6);
    c.lineTo(bx + 20, by - 6);
    c.closePath();
    c.fill();
    if (World.lampLit) {
      this.circle(bx, by - 8, 5);
      c.fillStyle = '#ffe9a8';
      c.fill();
    }
    c.restore();
    // Glass shine.
    c.strokeStyle = 'rgba(255,255,255,0.18)';
    c.lineWidth = 8;
    c.beginPath();
    c.arc(h.x, h.y, h.r - 14, Math.PI * 1.15, Math.PI * 1.45);
    c.stroke();
  },

  drawLamp(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const h = CFG.hotspots.lamp;
    const lit = World.lampLit;
    const glow = lit ? 0.75 + 0.25 * Math.sin(now / 300) : 0;
    // Glow halo.
    if (lit) {
      const halo = c.createRadialGradient(h.x, h.y - 10, 10, h.x, h.y - 10, 210);
      halo.addColorStop(0, 'rgba(255,217,119,0.55)');
      halo.addColorStop(1, 'rgba(255,217,119,0)');
      c.fillStyle = halo;
      c.fillRect(h.x - 210, h.y - 220, 420, 420);
    }
    // Pedestal.
    c.fillStyle = P.brassDark;
    this.rr(h.x - 34, 400, 68, 96, 8);
    c.fill();
    c.fillStyle = P.brass;
    this.rr(h.x - 48, 392, 96, 18, 6);
    c.fill();
    // Brass base + chimney top.
    c.fillStyle = P.brass;
    this.rr(h.x - 58, 368, 116, 26, 8);
    c.fill();
    c.fillStyle = P.brassDark;
    this.rr(h.x - 20, 128, 40, 26, 6);
    c.fill();
    c.fillStyle = P.brass;
    this.rr(h.x - 30, 148, 60, 16, 6);
    c.fill();
    // Glass chamber.
    const glass = c.createLinearGradient(h.x - 52, 160, h.x + 52, 160);
    if (lit) {
      glass.addColorStop(0, '#ffdf8a');
      glass.addColorStop(0.5, '#fff3c4');
      glass.addColorStop(1, '#ffdf8a');
    } else {
      glass.addColorStop(0, '#39406a');
      glass.addColorStop(0.5, '#20263f');
      glass.addColorStop(1, '#39406a');
    }
    c.fillStyle = glass;
    this.rr(h.x - 52, 160, 104, 212, 26);
    c.fill();
    c.strokeStyle = lit ? '#ffe9a8' : '#5a648f';
    c.lineWidth = 3;
    this.rr(h.x - 52, 160, 104, 212, 26);
    c.stroke();
    // Lens fitted: a star glint in the glass.
    if (World.lensFitted) {
      c.save();
      c.translate(h.x, 250);
      c.rotate(now / 4000);
      c.fillStyle = lit ? '#fff6d8' : '#bcd6ff';
      c.globalAlpha = 0.9;
      for (let i = 0; i < 4; i += 1) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.moveTo(0, -26);
        c.lineTo(5, 0);
        c.lineTo(0, 26);
        c.lineTo(-5, 0);
        c.closePath();
        c.fill();
      }
      c.restore();
      c.globalAlpha = 1;
    }
    // Flame.
    if (lit) {
      const fl = 26 + 6 * Math.sin(now / 180);
      c.fillStyle = '#ff9d2e';
      c.beginPath();
      c.moveTo(h.x, 330 - fl);
      c.quadraticCurveTo(h.x + 16, 300, h.x, 330);
      c.quadraticCurveTo(h.x - 16, 300, h.x, 330 - fl);
      c.fill();
      c.fillStyle = '#ffe9a8';
      c.beginPath();
      c.ellipse(h.x, 322, 7, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Wick / burner.
    c.fillStyle = '#3a2b1c';
    c.fillRect(h.x - 14, 336, 28, 34);
    c.fillStyle = P.brass;
    c.fillRect(h.x - 20, 366, 40, 8);
    void glow;
  },

  drawChest(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const h = CFG.hotspots.chest;
    const open = World.chestOpen;
    // Body.
    c.fillStyle = '#6b4423';
    this.rr(h.x - 95, h.y - 8, 190, 92, 10);
    c.fill();
    c.fillStyle = '#7d5230';
    c.fillRect(h.x - 95, h.y + 26, 190, 8);
    // Brass bands.
    c.fillStyle = P.brass;
    c.fillRect(h.x - 70, h.y - 8, 12, 92);
    c.fillRect(h.x + 58, h.y - 8, 12, 92);
    // Lid.
    if (open) {
      c.save();
      c.translate(h.x - 95, h.y - 8);
      c.rotate(-0.9);
      c.fillStyle = '#5d3a1e';
      this.rr(0, -58, 190, 58, 10);
      c.fill();
      c.restore();
      // Golden glow from inside.
      const glow = c.createRadialGradient(h.x, h.y - 6, 4, h.x, h.y - 6, 80);
      glow.addColorStop(0, 'rgba(255,217,119,0.85)');
      glow.addColorStop(1, 'rgba(255,217,119,0)');
      c.fillStyle = glow;
      c.fillRect(h.x - 90, h.y - 86, 180, 90);
      if (World.hasLens && !World.lensFitted) {
        this.drawLensIcon(h.x, h.y - 26, 26, now);
      }
    } else {
      c.fillStyle = '#5d3a1e';
      this.rr(h.x - 95, h.y - 62, 190, 58, 10);
      c.fill();
      // Lock.
      c.fillStyle = P.brass;
      this.rr(h.x - 16, h.y - 34, 32, 30, 6);
      c.fill();
      this.circle(h.x, h.y - 22);
      c.fillStyle = '#2b2118';
      c.fill();
    }
  },

  drawDesk(now) {
    const c = this.ctx;
    const P = CFG.palette;
    // Desk.
    c.fillStyle = '#5d3a1e';
    c.fillRect(70, 470, 190, 16);
    c.fillRect(82, 486, 12, 60);
    c.fillRect(236, 486, 12, 60);
    // Books.
    c.fillStyle = '#7a2e35';
    this.rr(92, 448, 56, 12, 3);
    c.fill();
    c.fillStyle = '#2e7d6b';
    this.rr(96, 436, 50, 12, 3);
    c.fill();
    // Candle.
    const cx = CFG.hotspots.candle.x;
    const cy = CFG.hotspots.candle.y;
    c.fillStyle = '#c9a227';
    this.rr(cx - 16, cy + 8, 32, 8, 3);
    c.fill();
    c.fillStyle = World.candleLit ? '#f7e3c2' : '#d8cdb2';
    this.rr(cx - 7, cy - 26, 14, 36, 5);
    c.fill();
    if (World.candleLit) {
      const fl = 12 + 3 * Math.sin(now / 160);
      c.fillStyle = '#ff9d2e';
      c.beginPath();
      c.moveTo(cx, cy - 26 - fl);
      c.quadraticCurveTo(cx + 7, cy - 30, cx, cy - 24);
      c.quadraticCurveTo(cx - 7, cy - 30, cx, cy - 26 - fl);
      c.fill();
      const glow = c.createRadialGradient(cx, cy - 22, 2, cx, cy - 22, 46);
      glow.addColorStop(0, 'rgba(255,200,100,0.5)');
      glow.addColorStop(1, 'rgba(255,200,100,0)');
      c.fillStyle = glow;
      c.fillRect(cx - 46, cy - 68, 92, 92);
    }
  },

  drawStove(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const s = CFG.hotspots.stove;
    // Body.
    c.fillStyle = '#2b2b33';
    this.rr(s.x - 42, s.y - 28, 84, 68, 12);
    c.fill();
    // Pipe.
    c.fillStyle = '#3a3a44';
    c.fillRect(s.x + 18, s.y - 90, 16, 64);
    // Door window.
    c.fillStyle = World.stoveLit ? '#ff9d2e' : '#14141c';
    this.rr(s.x - 18, s.y - 6, 36, 30, 6);
    c.fill();
    if (World.stoveLit) {
      const fl = 8 + 3 * Math.sin(now / 150 + 2);
      c.fillStyle = '#ffd977';
      c.beginPath();
      c.ellipse(s.x, s.y + 6, 8, fl, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Feet.
    c.fillStyle = '#1c1c22';
    c.fillRect(s.x - 38, s.y + 40, 10, 10);
    c.fillRect(s.x + 28, s.y + 40, 10, 10);
    void P;
  },

  drawMomo(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const m = CFG.hotspots.momo;
    const bob = Math.sin(now / 600) * 3;
    const x = m.x;
    const y = m.y + bob;
    // Tail.
    c.strokeStyle = P.cat;
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 34, y + 52);
    c.quadraticCurveTo(x - 78, y + 40, x - 66, y - 6);
    c.stroke();
    // Body.
    c.fillStyle = P.cat;
    c.beginPath();
    c.ellipse(x, y + 42, 42, 52, 0, 0, Math.PI * 2);
    c.fill();
    // Belly.
    c.fillStyle = P.catCream;
    c.beginPath();
    c.ellipse(x, y + 52, 24, 34, 0, 0, Math.PI * 2);
    c.fill();
    // Stripes.
    c.strokeStyle = P.catDark;
    c.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      c.beginPath();
      c.moveTo(x - 30 + i * 8, y + 8);
      c.lineTo(x - 26 + i * 8, y + 26);
      c.stroke();
    }
    // Head.
    c.fillStyle = P.cat;
    this.circle(x, y - 34, 38);
    c.fill();
    // Ears.
    c.beginPath();
    c.moveTo(x - 34, y - 58);
    c.lineTo(x - 26, y - 88);
    c.lineTo(x - 8, y - 62);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(x + 34, y - 58);
    c.lineTo(x + 26, y - 88);
    c.lineTo(x + 8, y - 62);
    c.closePath();
    c.fill();
    c.fillStyle = '#e8a0a8';
    c.beginPath();
    c.moveTo(x - 29, y - 62);
    c.lineTo(x - 25, y - 80);
    c.lineTo(x - 13, y - 63);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(x + 29, y - 62);
    c.lineTo(x + 25, y - 80);
    c.lineTo(x + 13, y - 63);
    c.closePath();
    c.fill();
    // Keeper's cap.
    c.fillStyle = '#2e4a6b';
    c.beginPath();
    c.ellipse(x, y - 62, 40, 14, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#2e4a6b';
    this.rr(x - 40, y - 66, 80, 10, 5);
    c.fill();
    c.fillStyle = P.brass;
    this.circle(x, y - 72, 5);
    c.fill();
    // Eyes.
    c.fillStyle = '#2b2118';
    this.circle(x - 14, y - 36, 5);
    c.fill();
    this.circle(x + 14, y - 36, 5);
    c.fill();
    c.fillStyle = '#ffffff';
    this.circle(x - 12, y - 38, 2);
    c.fill();
    this.circle(x + 16, y - 38, 2);
    c.fill();
    // Nose + mouth.
    c.fillStyle = '#c25b6b';
    c.beginPath();
    c.moveTo(x - 5, y - 24);
    c.lineTo(x + 5, y - 24);
    c.lineTo(x, y - 18);
    c.closePath();
    c.fill();
    c.strokeStyle = '#7a4a22';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y - 18);
    c.quadraticCurveTo(x - 8, y - 10, x - 14, y - 14);
    c.moveTo(x, y - 18);
    c.quadraticCurveTo(x + 8, y - 10, x + 14, y - 14);
    c.stroke();
    // Whiskers.
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 1.5;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + side * 26, y - 26);
      c.lineTo(x + side * 52, y - 32);
      c.moveTo(x + side * 26, y - 20);
      c.lineTo(x + side * 52, y - 18);
      c.stroke();
    }
    // Little scarf.
    c.fillStyle = P.red;
    this.rr(x - 26, y + 2, 52, 12, 6);
    c.fill();
  },

  drawMotes(now) {
    const c = this.ctx;
    c.fillStyle = '#ffe9a8';
    for (const m of this.motes) {
      const a = 0.12 + 0.2 * Math.abs(Math.sin(now / 1400 + m.p));
      c.globalAlpha = a;
      const mx = m.x + Math.sin(now / 2400 + m.p) * 14;
      const my = m.y + Math.cos(now / 3000 + m.p) * 8;
      c.beginPath();
      c.arc(mx, my, m.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  },

  drawHotspotRings(now) {
    const c = this.ctx;
    if (World.phase !== 'play') return;
    const pulse = 0.55 + 0.35 * Math.sin(now / 500);
    const main = ['window', 'lamp', 'chest'];
    for (const id of main) {
      const h = CFG.hotspots[id];
      const hovered = UI.hover === id;
      c.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255,217,119,' + pulse.toFixed(2) + ')';
      c.lineWidth = hovered ? 5 : 3;
      this.circle(h.x, h.y, h.r + 6);
      c.stroke();
      // Label tag: below the ring, except the chest, whose label sits
      // above it so it never runs into the dialogue bar.
      const label = h.label;
      c.font = 'bold 15px Georgia, serif';
      const w = c.measureText(label).width + 20;
      const lx = h.x - w / 2;
      const ly = h.labelAbove ? h.y - h.r - 42 : h.y + h.r + 12;
      c.fillStyle = hovered ? '#ffe9a8' : 'rgba(30,20,12,0.85)';
      this.rr(lx, ly, w, 26, 13);
      c.fill();
      c.strokeStyle = '#d9a441';
      c.lineWidth = 1.5;
      this.rr(lx, ly, w, 26, 13);
      c.stroke();
      this.text(label, h.x, ly + 18, 'bold 15px Georgia, serif', hovered ? '#2b2118' : '#ffe9a8', 'center');
    }
    // Small hover rings for the character and the two props.
    for (const id of ['momo', 'candle', 'stove']) {
      if (UI.hover !== id) continue;
      const h = CFG.hotspots[id];
      c.strokeStyle = '#ffe9a8';
      c.lineWidth = 3;
      this.circle(h.x, h.y, h.r + 4);
      c.stroke();
    }
  },

  drawBeam(now) {
    const c = this.ctx;
    const lamp = CFG.hotspots.lamp;
    const win = CFG.hotspots.window;
    // Sweeping beam from the lamp toward the window.
    const sweep = Math.sin(now / 1600) * 0.12;
    const ang = Math.atan2(win.y - lamp.y, win.x - lamp.x) + sweep;
    const len = 560;
    const spread = 0.16;
    const bx = lamp.x;
    const by = lamp.y - 10;
    const grad = c.createLinearGradient(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
    grad.addColorStop(0, 'rgba(255,233,168,0.75)');
    grad.addColorStop(1, 'rgba(255,233,168,0.05)');
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
    c.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
    c.closePath();
    c.fill();
  },

  drawDialogue(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const D = CFG.dialogueBar;
    // Parchment bar.
    c.fillStyle = '#241a33';
    c.fillRect(0, D.y, CFG.width, D.h);
    c.fillStyle = P.parchment;
    this.rr(16, D.y + 8, CFG.width - 32, D.h - 16, 12);
    c.fill();
    c.strokeStyle = P.brassDark;
    c.lineWidth = 2;
    this.rr(16, D.y + 8, CFG.width - 32, D.h - 16, 12);
    c.stroke();
    // Tiny cat face.
    c.fillStyle = P.cat;
    this.circle(58, D.y + 42, 22);
    c.fill();
    c.beginPath();
    c.moveTo(40, D.y + 28);
    c.lineTo(44, D.y + 14);
    c.lineTo(54, D.y + 26);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(76, D.y + 28);
    c.lineTo(72, D.y + 14);
    c.lineTo(62, D.y + 26);
    c.closePath();
    c.fill();
    c.fillStyle = '#2b2118';
    this.circle(50, D.y + 40, 3);
    c.fill();
    this.circle(66, D.y + 40, 3);
    c.fill();
    // Speaker + lines.
    this.text(World.dialogueSpeaker + ':', 92, D.y + 34, 'bold 17px Georgia, serif', '#7a2e35', 'left');
    c.font = '17px Georgia, serif';
    const lines = this.wrapText(World.dialogue, CFG.width - 220);
    lines.forEach((line, i) => {
      this.text(line, 92, D.y + 56 + i * 20, '17px Georgia, serif', P.ink, 'left');
    });
    void now;
  },

  drawInventory(now) {
    const c = this.ctx;
    const P = CFG.palette;
    const I = CFG.inventory;
    c.fillStyle = '#1d1530';
    c.fillRect(0, I.y, CFG.width, I.h);
    this.text('Pack:', 24, I.y + 50, 'bold 18px Georgia, serif', P.brass, 'left');
    const slotSize = 54;
    const gap = 14;
    const startX = 100;
    World.inventory.forEach((id, i) => {
      const x = startX + i * (slotSize + gap);
      const y = I.y + 8;
      const selected = World.selected === id;
      c.fillStyle = selected ? '#3a2b4d' : '#2b2118';
      this.rr(x, y, slotSize, slotSize, 10);
      c.fill();
      c.strokeStyle = selected ? '#ffe9a8' : P.brassDark;
      c.lineWidth = selected ? 3 : 2;
      this.rr(x, y, slotSize, slotSize, 10);
      c.stroke();
      if (id === 'matches') this.drawMatchesIcon(x + 27, y + 26, 0.9);
      if (id === 'key') this.drawKeyIcon(x + 27, y + 26, 0.9);
      if (id === 'lens') this.drawLensIcon(x + 27, y + 26, 22, now);
      // Count badge.
      const count = id === 'matches' ? World.matches : 1;
      this.text('×' + count, x + slotSize - 6, y + slotSize - 8, 'bold 14px Georgia, serif', '#ffe9a8', 'right');
      // Name under the slot, inside the strip.
      this.text(CFG.items[id].name, x + slotSize / 2, y + slotSize + 14, '12px Georgia, serif', '#cdb98a', 'center');
    });
    // Hint + controls on the right.
    this.text('Click an item, then click a thing.  1-3 pick · R retry · M mute', CFG.width - 24, I.y + 32, '14px Georgia, serif', '#8a7a9a', 'right');
    this.text(AudioFX.muted ? 'Sound: off (M)' : 'Sound: on (M)', CFG.width - 24, I.y + 56, '14px Georgia, serif', '#8a7a9a', 'right');
    void now;
  },

  drawMatchesIcon(cx, cy, scale) {
    const c = this.ctx;
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);
    // Matchbox.
    c.fillStyle = '#b03a2e';
    this.rr(-22, -6, 44, 22, 4);
    c.fill();
    c.fillStyle = '#efe0bd';
    this.rr(-18, -2, 36, 14, 2);
    c.fill();
    // Two sticks poking out.
    c.strokeStyle = '#e8d9a8';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(8, -14);
    c.lineTo(20, -26);
    c.moveTo(-2, -14);
    c.lineTo(-12, -28);
    c.stroke();
    c.fillStyle = '#b03a2e';
    this.circle(21, -27, 4);
    c.fill();
    this.circle(-13, -29, 4);
    c.fill();
    c.restore();
  },

  drawKeyIcon(cx, cy, scale) {
    const c = this.ctx;
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);
    c.strokeStyle = '#d9a441';
    c.lineWidth = 5;
    c.lineCap = 'round';
    // Bow.
    this.circle(-12, 0, 10);
    c.stroke();
    // Shaft.
    c.beginPath();
    c.moveTo(-2, 0);
    c.lineTo(22, 0);
    c.stroke();
    // Teeth.
    c.beginPath();
    c.moveTo(14, 0);
    c.lineTo(14, 10);
    c.moveTo(22, 0);
    c.lineTo(22, 12);
    c.stroke();
    c.restore();
  },

  drawLensIcon(cx, cy, r, now) {
    const c = this.ctx;
    c.save();
    c.translate(cx, cy);
    c.rotate((now || 0) / 4000);
    c.fillStyle = '#bcd6ff';
    for (let i = 0; i < 4; i += 1) {
      c.rotate(Math.PI / 2);
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(5, 0);
      c.lineTo(0, r);
      c.lineTo(-5, 0);
      c.closePath();
      c.fill();
    }
    c.restore();
    c.fillStyle = '#fff6d8';
    this.circle(cx, cy, 5);
    c.fill();
  },

  drawTitle(now) {
    const c = this.ctx;
    const P = CFG.palette;
    c.fillStyle = 'rgba(20,12,32,0.72)';
    c.fillRect(0, 0, CFG.width, CFG.height);
    c.fillStyle = P.parchment;
    this.rr(290, 150, 700, 380, 18);
    c.fill();
    c.strokeStyle = P.brass;
    c.lineWidth = 3;
    this.rr(290, 150, 700, 380, 18);
    c.stroke();
    this.text(CFG.title, 640, 232, 'bold 46px Georgia, serif', '#2b2118', 'center');
    this.text(CFG.subtitle, 640, 268, 'italic 20px Georgia, serif', '#7a2e35', 'center');
    c.font = '17px Georgia, serif';
    const lines = this.wrapText(CFG.howto, 600);
    lines.forEach((line, i) => {
      this.text(line, 640, 330 + i * 26, '17px Georgia, serif', P.ink, 'center');
    });
    const pulse = 0.6 + 0.4 * Math.sin(now / 400);
    c.globalAlpha = pulse;
    this.text('— Click to start —', 640, 470, 'bold 22px Georgia, serif', '#7a2e35', 'center');
    c.globalAlpha = 1;
  },

  drawEndPanel(won, now) {
    const c = this.ctx;
    const P = CFG.palette;
    c.fillStyle = won ? 'rgba(60,40,8,0.55)' : 'rgba(10,8,20,0.72)';
    c.fillRect(0, 0, CFG.width, CFG.height);
    c.fillStyle = won ? '#fff3c4' : '#241a33';
    this.rr(340, 210, 600, 240, 18);
    c.fill();
    c.strokeStyle = won ? P.brass : '#5a4a7a';
    c.lineWidth = 3;
    this.rr(340, 210, 600, 240, 18);
    c.stroke();
    this.text(won ? 'The boat is home.' : 'The night fell dark.', 640, 288, 'bold 36px Georgia, serif', won ? '#2b2118' : '#efe0bd', 'center');
    this.text(
      won ? 'The light holds. Thank you, Keeper.' : 'The boat is still out there...',
      640, 332, 'italic 20px Georgia, serif',
      won ? '#7a2e35' : '#cdb98a',
      'center',
    );
    const pulse = 0.6 + 0.4 * Math.sin(now / 400);
    c.globalAlpha = pulse;
    this.text('Press R to play again', 640, 400, 'bold 20px Georgia, serif', won ? '#7a2e35' : '#efe0bd', 'center');
    c.globalAlpha = 1;
  },
};
