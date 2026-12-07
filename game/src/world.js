// Keeper of the Last Light — game state and interaction rules.
// Pure logic: no drawing, no DOM. The render module reads this state;
// the input module calls interact() and selectItem().

const World = {
  // Phases: 'title' (how-to screen), 'play', 'beam' (lamp lit, boat sailing),
  // 'won', 'lost'.
  phase: 'title',
  seed: 1,

  // Progress flags.
  chestOpen: false,
  hasLens: false,
  lensFitted: false,
  lampLit: false,
  candleLit: false,
  stoveLit: false,
  matches: 2,
  wastedMatches: 0,

  // Inventory: ordered list of item ids currently held.
  inventory: ['matches', 'key'],
  selected: null, // item id or null

  dialogue: '',
  dialogueSpeaker: 'Momo',
  beamAt: 0, // ms timestamp when the beam started (for the sweep animation)
  now: 0, // ms clock the loop feeds in

  newGame(seed) {
    this.phase = 'play';
    this.seed = seed || 1;
    this.chestOpen = false;
    this.hasLens = false;
    this.lensFitted = false;
    this.lampLit = false;
    this.candleLit = false;
    this.stoveLit = false;
    this.matches = CFG.items.matches.startCount;
    this.wastedMatches = 0;
    this.inventory = ['matches', 'key'];
    this.selected = null;
    this.dialogue = CFG.dialogue.intro;
    this.dialogueSpeaker = 'Momo';
    this.beamAt = 0;
    return this;
  },

  titleScreen() {
    this.phase = 'title';
    this.dialogue = CFG.dialogue.intro;
    return this;
  },

  say(text, speaker) {
    this.dialogue = text;
    if (speaker) this.dialogueSpeaker = speaker;
  },

  // Spend one match. Returns true if a match was available.
  spendMatch() {
    if (this.matches <= 0) return false;
    this.matches -= 1;
    this.wastedMatches += 1;
    if (this.matches <= 0 && !this.lampLit) {
      this.phase = 'lost';
      this.say(CFG.dialogue.lose, 'Night');
      AudioFX.low();
    }
    return true;
  },

  selectItem(itemId) {
    if (!this.inventory.includes(itemId)) return false;
    this.selected = this.selected === itemId ? null : itemId;
    return true;
  },

  selectByIndex(index) {
    const id = this.inventory[index];
    if (!id) return false;
    return this.selectItem(id);
  },

  hint() {
    if (!this.chestOpen) return CFG.dialogue.hintStart;
    if (!this.lensFitted) return CFG.dialogue.hintHasLens;
    if (!this.lampLit) return CFG.dialogue.hintLensFitted;
    return CFG.dialogue.lampLit;
  },

  // The one entry point for every click on a hotspot.
  interact(hotspotId) {
    if (this.phase !== 'play') return;
    const sel = this.selected;

    if (hotspotId === 'momo') {
      this.say(this.hint());
      AudioFX.click();
      return;
    }

    if (hotspotId === 'window') {
      this.say(this.lampLit ? CFG.dialogue.windowLit : CFG.dialogue.windowDark);
      AudioFX.click();
      return;
    }

    if (hotspotId === 'chest') {
      if (this.chestOpen) {
        this.say(CFG.dialogue.chestEmpty);
      } else if (sel === 'matches') {
        this.say(CFG.dialogue.chestMatches);
      } else if (sel === 'key') {
        this.chestOpen = true;
        this.hasLens = true;
        this.inventory.push('lens');
        this.selected = null;
        this.say(CFG.dialogue.chestOpen);
        AudioFX.chime();
      } else {
        this.say(CFG.dialogue.chestLocked);
      }
      AudioFX.click();
      return;
    }

    if (hotspotId === 'lamp') {
      if (this.lampLit) {
        this.say(CFG.dialogue.lampLit);
      } else if (sel === 'key') {
        this.say(CFG.dialogue.lampKey);
      } else if (!this.lensFitted) {
        if (sel === 'lens') {
          this.lensFitted = true;
          this.selected = null;
          this.say(CFG.dialogue.hintHasLens);
          AudioFX.chime();
        } else {
          this.say(CFG.dialogue.lampNoLens);
        }
      } else if (sel === 'matches') {
        // Light the lamp first, then spend the match: spending the last
        // match must not trip the lost check while the lamp is being lit.
        if (this.matches > 0) {
          this.lampLit = true;
          this.spendMatch();
          this.phase = 'beam';
          this.beamAt = this.now;
          this.selected = null;
          this.say(CFG.dialogue.win, 'Momo');
          AudioFX.fanfare();
        } else {
          this.say('No matches left. The night is very dark now.');
        }
      } else {
        this.say(CFG.dialogue.lampNeedFlame);
      }
      if (this.phase === 'play') AudioFX.click();
      return;
    }

    if (hotspotId === 'candle') {
      if (this.candleLit) {
        this.say(CFG.dialogue.candleAgain);
      } else if (sel === 'matches') {
        this.candleLit = true;
        this.spendMatch();
        if (this.phase === 'play') this.say(CFG.dialogue.candleLit);
        AudioFX.strike();
      } else {
        this.say('A stub of a candle. It would burn a match for nothing much.');
      }
      return;
    }

    if (hotspotId === 'stove') {
      if (this.stoveLit) {
        this.say(CFG.dialogue.stoveAgain);
      } else if (sel === 'matches') {
        this.stoveLit = true;
        this.spendMatch();
        if (this.phase === 'play') this.say(CFG.dialogue.stoveLit);
        AudioFX.strike();
      } else {
        this.say('A cold little stove. A match would warm it — and nothing else.');
      }
      return;
    }
  },

  // Called every frame with the loop clock.
  update(now) {
    this.now = now;
    if (this.phase === 'beam' && now - this.beamAt > 2200) {
      this.phase = 'won';
    }
  },

  // What the shots driver uses to jump straight to a staged state.
  stage(name) {
    this.newGame(1);
    if (name === 'start') {
      // Fresh play state with the intro line: the cover shot.
      return;
    }
    if (name === 'play') {
      // Mid-play: chest opened, lens fitted, one match spent on the candle,
      // Momo hinting at the lamp. Inventory shows all three objects.
      this.chestOpen = true;
      this.hasLens = true;
      this.inventory.push('lens');
      this.lensFitted = true;
      this.matches = 1;
      this.wastedMatches = 1;
      this.candleLit = true;
      this.say(CFG.dialogue.hintLensFitted);
      return;
    }
    if (name === 'end') {
      // The win, as the beam phase: lamp lit, beam sweeping to the window,
      // boat home on the beam, win line in the dialogue bar. (The 'won'
      // panel covers the scene, so the shot shows the payoff instead.)
      this.chestOpen = true;
      this.hasLens = true;
      this.inventory.push('lens');
      this.lensFitted = true;
      this.lampLit = true;
      this.matches = 1;
      this.wastedMatches = 0;
      this.phase = 'beam';
      this.beamAt = 0;
      this.now = 2400;
      this.say(CFG.dialogue.win, 'Momo');
      return;
    }
  },
};
