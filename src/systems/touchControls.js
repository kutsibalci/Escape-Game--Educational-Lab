// Dokunmatik kontroller (Faz 4.8).
//
// Gamepad'deki gibi dokunuşlar "sanal tuşlara" çevrilir (window'a keydown/keyup), böylece
// oyunun klavye mantığı değişmeden telefon ve tablette de çalışır:
//   - Ekranın sol yarısı: dokunulan yerde beliren sanal çubuk → W/A/S/D
//     (araçta gaz/fren/direksiyon, yayada yürüme)
//   - Sağ yarısı: sürükleyince 1. kişi kamerada etrafa bakış, yayada nişan;
//     kısa dokunuş yayada vuruş/atış (fare tıklamasıyla aynı)
//   - Sağdaki yuvarlak düğmeler: F etkileşim, R tamir/parça, G ateş çemberi
// Yetenek kartları, duraklat, kamera, telsiz ve araca bin/in düğmeleri zaten HUD'da
// dokunulabilir olduğu için ayrıca eklenmez.
import { icon } from '../ui/icons.js';

const STICK_RADIUS = 56; // px — çubuğun en fazla gidebileceği mesafe
const STICK_ON = 0.35; // bu oranın üstünde yön tuşu basılı sayılır
const LOOK_GAIN = 1.6; // sürükleme → fare hareketi çarpanı
const TAP_MAX_MOVE = 12; // px
const TAP_MAX_TIME = 280; // ms
const ROTATE_HINT_MS = 6000; // dikey ekranda "yatay çevir" ipucunun süresi
const ACTIVE_STATES = new Set(['playing', 'base', 'cabin']);

const ACTIONS = [
  { code: 'KeyF', icon: 'target', label: 'touch.interact', main: true },
  { code: 'KeyR', icon: 'wrench', label: 'touch.repair', foot: true },
  { code: 'KeyG', icon: 'fire', label: 'touch.fire', foot: true },
];

/** Cihaz öncelikle dokunmatik mi? (dokunmatik ekranlı dizüstünde fare varsa hayır) */
export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  const mm = (q) => window.matchMedia?.(q).matches;
  return !!(mm('(pointer: coarse)') || (navigator.maxTouchPoints > 0 && mm('(hover: none)')));
}

export class TouchControls {
  /**
   * @param {object} game  VadiKacisiGame örneği
   * @param {(key: string, params?: object) => string} t  çeviri fonksiyonu
   */
  constructor(game, t) {
    this.game = game;
    this.t = t;
    this.enabled = false;
    this.visible = false;
    this.held = new Set(); // çubuktan basılı tutulan sanal tuşlar
    this.moveId = null;
    this.moveOrigin = null;
    this.lookId = null;
    this.lookLast = null;
    this.lookStart = null;
    this._build();
  }

  _build() {
    const layer = document.createElement('div');
    layer.id = 'touch-layer';
    layer.className = 'touch-layer hidden';
    layer.innerHTML = `
      <div class="touch-zone touch-zone--move"></div>
      <div class="touch-zone touch-zone--look"></div>
      <div class="touch-stick hidden"><div class="touch-stick__knob"></div></div>
      <div class="touch-actions"></div>`;
    document.body.appendChild(layer);
    this.layer = layer;
    this.moveZone = layer.querySelector('.touch-zone--move');
    this.lookZone = layer.querySelector('.touch-zone--look');
    this.stick = layer.querySelector('.touch-stick');
    this.knob = layer.querySelector('.touch-stick__knob');

    const actions = layer.querySelector('.touch-actions');
    this.buttons = ACTIONS.map((a) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `touch-btn${a.main ? ' touch-btn--main' : ''}`;
      btn.dataset.code = a.code;
      btn.innerHTML = `${icon(a.icon, a.main ? 24 : 18)}<span data-i18n="${a.label}">${this.t(a.label)}</span>`;
      const press = (e) => {
        e.preventDefault();
        this.game.sound?.unlock?.();
        btn.classList.add('is-down');
        this._key(a.code, true);
      };
      const release = () => {
        if (!btn.classList.contains('is-down')) return;
        btn.classList.remove('is-down');
        this._key(a.code, false);
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
      actions.appendChild(btn);
      return { def: a, el: btn };
    });
    this.mainBtn = this.buttons[0].el;

    const rotate = document.createElement('div');
    rotate.id = 'touch-rotate';
    rotate.className = 'touch-rotate hidden';
    rotate.innerHTML = `${icon('restart', 18)}<span data-i18n="touch.rotate">${this.t('touch.rotate')}</span>`;
    document.body.appendChild(rotate);
    this.rotateHint = rotate;

    // Uzun basışta bağlam menüsü / seçim çıkmasın
    layer.addEventListener('contextmenu', (e) => e.preventDefault());

    this.moveZone.addEventListener('pointerdown', (e) => this._moveStart(e));
    this.lookZone.addEventListener('pointerdown', (e) => this._lookStart(e));
    window.addEventListener('pointermove', (e) => this._pointerMove(e));
    window.addEventListener('pointerup', (e) => this._pointerEnd(e));
    window.addEventListener('pointercancel', (e) => this._pointerEnd(e, true));
  }

  /** 'auto' | 'on' | 'off' */
  setMode(mode) {
    this.mode = mode;
    this.enabled = mode === 'on' || (mode === 'auto' && isTouchDevice());
    document.body.classList.toggle('lp-touch', this.enabled);
    if (!this.enabled) this._hide();
  }

  // ---------------------------------------------------------------------------
  // Sol yarı: sanal çubuk
  // ---------------------------------------------------------------------------
  _moveStart(e) {
    if (this.moveId != null) return;
    e.preventDefault();
    this.game.sound?.unlock?.();
    this.moveId = e.pointerId;
    this.moveOrigin = { x: e.clientX, y: e.clientY };
    this.stick.style.left = `${e.clientX}px`;
    this.stick.style.top = `${e.clientY}px`;
    this.knob.style.transform = 'translate(-50%, -50%)';
    this.stick.classList.remove('hidden');
  }

  _updateStick(x, y) {
    let dx = x - this.moveOrigin.x;
    let dy = y - this.moveOrigin.y;
    const len = Math.hypot(dx, dy);
    if (len > STICK_RADIUS) {
      dx = (dx / len) * STICK_RADIUS;
      dy = (dy / len) * STICK_RADIUS;
    }
    this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const nx = dx / STICK_RADIUS;
    const ny = dy / STICK_RADIUS;
    const want = new Set();
    if (ny < -STICK_ON) want.add('KeyW');
    if (ny > STICK_ON) want.add('KeyS');
    if (nx < -STICK_ON) want.add('KeyA');
    if (nx > STICK_ON) want.add('KeyD');
    this._setHeld(want);
  }

  _setHeld(want) {
    for (const code of [...this.held]) if (!want.has(code)) this._key(code, false);
    for (const code of want) if (!this.held.has(code)) this._key(code, true);
  }

  _endMove() {
    this.moveId = null;
    this.moveOrigin = null;
    this.stick.classList.add('hidden');
    this._setHeld(new Set());
  }

  // ---------------------------------------------------------------------------
  // Sağ yarı: bakış / nişan / dokunuş
  // ---------------------------------------------------------------------------
  _lookStart(e) {
    if (this.lookId != null) return;
    e.preventDefault();
    this.game.sound?.unlock?.();
    this.lookId = e.pointerId;
    this.lookLast = { x: e.clientX, y: e.clientY };
    this.lookStart = { x: e.clientX, y: e.clientY, time: performance.now() };
  }

  _pointerMove(e) {
    if (e.pointerId === this.moveId) {
      this._updateStick(e.clientX, e.clientY);
    } else if (e.pointerId === this.lookId) {
      const dx = e.clientX - this.lookLast.x;
      const dy = e.clientY - this.lookLast.y;
      this.lookLast = { x: e.clientX, y: e.clientY };
      if (dx || dy) this.game._handleLockedMouseLook?.(dx * LOOK_GAIN, dy * LOOK_GAIN);
    }
  }

  _pointerEnd(e, cancelled = false) {
    if (e.pointerId === this.moveId) {
      this._endMove();
    } else if (e.pointerId === this.lookId) {
      const s = this.lookStart;
      const isTap =
        !cancelled &&
        Math.hypot(e.clientX - s.x, e.clientY - s.y) <= TAP_MAX_MOVE &&
        performance.now() - s.time <= TAP_MAX_TIME;
      this.lookId = null;
      this.lookLast = null;
      this.lookStart = null;
      if (isTap) this.game._footClickAt?.(e.clientX, e.clientY);
    }
  }

  // ---------------------------------------------------------------------------
  _key(code, isDown) {
    if (isDown) this.held.add(code);
    else this.held.delete(code);
    window.dispatchEvent(new KeyboardEvent(isDown ? 'keydown' : 'keyup', { code, key: '', bubbles: true }));
  }

  releaseAll() {
    if (this.moveId != null) this._endMove();
    for (const code of [...this.held]) this._key(code, false);
    for (const b of this.buttons) b.el.classList.remove('is-down');
    this.lookId = null;
  }

  _hide() {
    if (!this.visible && this.layer.classList.contains('hidden')) return;
    this.visible = false;
    this.releaseAll();
    this.layer.classList.add('hidden');
    this.rotateHint.classList.add('hidden');
  }

  /** Her karede çağrılır: görünürlük ve düğme durumları. */
  update() {
    const g = this.game;
    if (!this.enabled || !ACTIVE_STATES.has(g.state)) {
      this._hide();
      return;
    }
    if (!this.visible) {
      this.visible = true;
      this.layer.classList.remove('hidden');
    }
    const onFoot = g.state === 'playing' && !g.inVehicle;
    for (const b of this.buttons) {
      if (b.def.foot) b.el.classList.toggle('hidden', !onFoot);
    }
    // Yakında etkileşilecek bir şey varsa F düğmesi parlar
    const prompt = g.ui?.contextPrompt;
    this.mainBtn.classList.toggle('is-ready', !!prompt && !prompt.classList.contains('hidden'));
    // Dikey tutulunca "yatay çevir" ipucu birkaç saniye görünür (dikey oynamak isteyeni
    // sürekli rahatsız etmesin); cihaz yatay çevrilip tekrar dikey olunca yine gösterilir.
    const portrait = window.innerHeight > window.innerWidth;
    if (!portrait) this._portraitSince = null;
    else if (this._portraitSince == null) this._portraitSince = performance.now();
    const showHint = portrait && performance.now() - this._portraitSince < ROTATE_HINT_MS;
    this.rotateHint.classList.toggle('hidden', !showHint);
  }
}
