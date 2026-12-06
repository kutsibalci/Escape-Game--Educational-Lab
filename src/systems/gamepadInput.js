// Gamepad desteği (Faz 4.5).
//
// Oyun içinde gamepad düğmeleri "sanal tuşlara" çevrilir: basılınca window'a keydown,
// bırakılınca keyup gönderilir. Böylece oyunun klavye mantığı (tuş atamaları, yetenek
// slotları, duraklatma…) hiç değişmeden gamepad'le de çalışır.
// Menü ve pencerelerde ise yön tuşları / sol çubuk ekrandaki en yakın düğmeye odaklanır,
// A tıklar, B geri (ESC) işlevi görür.
//
// Standart (Xbox düzeni) düğme numaraları:
//   0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 Geri · 9 Menü/Start
//   10 LS · 11 RS · 12 ↑ · 13 ↓ · 14 ← · 15 →

const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const STICK_DEAD = 0.45;
const TRIGGER_DEAD = 0.3;
const NAV_REPEAT_FIRST = 0.38;
const NAV_REPEAT = 0.13;

// Yetenek slotlarına bağlanan düğmeler (slot sırasıyla)
const SLOT_BUTTONS = [BTN.RB, BTN.A, BTN.X, BTN.Y];

// Slotlardaki normalleştirilmiş tuş adı → gerçek KeyboardEvent.code
const toEventCode = (key) => (key === 'Shift' ? 'ShiftLeft' : key);

const FOCUSABLE = 'button, a[href], input[type="range"], [role="button"], [tabindex="0"]';

export class GamepadInput {
  /**
   * @param {object} game  VadiKacisiGame örneği (state, skills, inVehicle, cameraRig, showToast)
   * @param {(key: string, params?: object) => string} t  çeviri fonksiyonu
   */
  constructor(game, t) {
    this.game = game;
    this.t = t;
    this.index = null; // bağlı gamepad'in indeksi
    this.held = new Set(); // şu an basılı tuttuğumuz sanal tuş kodları
    this.prevButtons = [];
    this.navDir = null;
    this.navTimer = 0;
    this.focused = null;

    window.addEventListener('gamepadconnected', (e) => {
      this.index = e.gamepad.index;
      game.showToast?.(t('pad.connected'), 'sliders');
    });
    window.addEventListener('gamepaddisconnected', (e) => {
      if (e.gamepad.index !== this.index) return;
      this.releaseAll();
      this.index = null;
      game.showToast?.(t('pad.disconnected'), 'sliders');
    });
  }

  get connected() {
    return this._pad() != null;
  }

  _pad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (this.index != null && pads[this.index]) return pads[this.index];
    // Bağlanma olayı kaçtıysa (sayfa açılmadan önce takılı) ilk geçerli gamepad'i al
    for (const p of pads) {
      if (p && p.connected) {
        this.index = p.index;
        return p;
      }
    }
    return null;
  }

  /** Her karede çağrılır. */
  poll(dt) {
    const pad = this._pad();
    if (!pad) return;
    const pressed = pad.buttons.map((b) => b.pressed || b.value > TRIGGER_DEAD);
    const down = (i) => pressed[i] && !this.prevButtons[i];
    const state = this.game.state;

    if (state === 'splash') {
      if (pressed.some((p, i) => p && !this.prevButtons[i])) this._tap('Enter');
    } else if (state === 'intro' || state === 'base_discovery') {
      if (down(BTN.A) || down(BTN.START) || down(BTN.B)) this._tap('Space');
    } else if (state === 'playing' || state === 'base' || state === 'cabin') {
      this._gameplay(pad, pressed, down);
    } else if (state !== 'skills' || !this.game.skillsListeningSlot) {
      this._menus(pad, pressed, down, dt);
    }
    if (state !== 'playing' && state !== 'base' && state !== 'cabin') this.releaseAll();

    this.prevButtons = pressed;
  }

  // ---------------------------------------------------------------------------
  // Oyun içi: sanal tuşlar
  // ---------------------------------------------------------------------------
  _gameplay(pad, pressed, down) {
    this._clearFocus();
    const [lx = 0, ly = 0, rx = 0, ry = 0] = pad.axes;
    const want = new Set();
    if (pressed[BTN.RT] || ly < -STICK_DEAD) want.add('KeyW');
    if (pressed[BTN.LT] || ly > STICK_DEAD) want.add('KeyS');
    if (lx < -STICK_DEAD) want.add('KeyA');
    if (lx > STICK_DEAD) want.add('KeyD');

    // Sağ çubuk yalnızca araç içi 1. kişi kamerada bakış için (ok tuşları başka
    // durumlarda yürüme sayıldığı için o zaman kullanılmaz)
    const g = this.game;
    const inVeh = g.state === 'base' ? g.baseInVehicle : g.inVehicle;
    if (inVeh && g.cameraRig?.mode === 'fp') {
      if (rx < -STICK_DEAD) want.add('ArrowLeft');
      if (rx > STICK_DEAD) want.add('ArrowRight');
      if (ry < -STICK_DEAD) want.add('ArrowUp');
      if (ry > STICK_DEAD) want.add('ArrowDown');
    }

    // Yetenek slotları (tuş ataması değişse de slot sırası korunur)
    if (g.state === 'playing') {
      const slots = g.skills?.getSlots(inVeh ? 'vehicle' : 'foot') || [];
      SLOT_BUTTONS.forEach((b, i) => {
        if (pressed[b] && slots[i]?.key) want.add(toEventCode(slots[i].key));
      });
    }

    for (const code of this.held) if (!want.has(code)) this._key(code, false);
    for (const code of want) if (!this.held.has(code)) this._key(code, true);

    // Tek seferlik eylemler
    if (down(BTN.START)) this._tap('Escape');
    if (down(BTN.B)) this._tap('KeyE');
    if (down(BTN.LB)) this._tap('KeyF');
    if (down(BTN.UP)) this._tap('KeyR');
    if (down(BTN.DOWN)) this._tap('KeyB');
    if (down(BTN.LEFT)) this._tap('KeyG');
    if (down(BTN.RIGHT) || down(BTN.BACK)) this._tap('KeyC');
  }

  _key(code, isDown) {
    if (isDown) this.held.add(code);
    else this.held.delete(code);
    window.dispatchEvent(new KeyboardEvent(isDown ? 'keydown' : 'keyup', { code, key: '', bubbles: true }));
  }

  _tap(code) {
    this._key(code, true);
    this._key(code, false);
  }

  releaseAll() {
    for (const code of [...this.held]) this._key(code, false);
  }

  // ---------------------------------------------------------------------------
  // Menüler: odak gezinme
  // ---------------------------------------------------------------------------
  _menus(pad, pressed, down, dt) {
    const [lx = 0, ly = 0] = pad.axes;
    let dir = null;
    if (pressed[BTN.UP] || ly < -0.6) dir = 'up';
    else if (pressed[BTN.DOWN] || ly > 0.6) dir = 'down';
    else if (pressed[BTN.LEFT] || lx < -0.6) dir = 'left';
    else if (pressed[BTN.RIGHT] || lx > 0.6) dir = 'right';

    if (dir !== this.navDir) {
      this.navDir = dir;
      this.navTimer = NAV_REPEAT_FIRST;
      if (dir) this._navigate(dir);
    } else if (dir) {
      this.navTimer -= dt;
      if (this.navTimer <= 0) {
        this.navTimer = NAV_REPEAT;
        this._navigate(dir);
      }
    }

    if (down(BTN.A)) {
      const el = this._validFocus();
      if (el) el.click();
      else this._focus(this._defaultCandidate());
    }
    if (down(BTN.B)) this._tap('Escape');
    if (down(BTN.START)) this._tap(this.game.state === 'title' ? 'Enter' : 'Escape');
  }

  _isUsable(el) {
    if (el.disabled || el.closest('.hidden,[hidden],[aria-hidden="true"]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
    // Üstünde başka bir pencere varsa (örn. duraklatma ekranı) seçilemez
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2));
    const cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const hit = document.elementFromPoint(cx, cy);
    return !!hit && (hit === el || el.contains(hit));
  }

  _candidates() {
    return [...document.querySelectorAll(FOCUSABLE)].filter((el) => this._isUsable(el));
  }

  /** İlk odak: ekranın ana düğmesi (data-gp-default) varsa o, yoksa ilk düğme. */
  _defaultCandidate(list = this._candidates()) {
    return list.find((el) => el.hasAttribute('data-gp-default')) || list[0];
  }

  _validFocus() {
    return this.focused && document.contains(this.focused) && this._isUsable(this.focused) ? this.focused : null;
  }

  _navigate(dir) {
    const cur = this._validFocus();
    // Odaktaki kaydırıcıyı sola/sağa oynat
    if (cur && cur.type === 'range' && (dir === 'left' || dir === 'right')) {
      const step = Number(cur.step) || 1;
      cur.value = String(Number(cur.value) + (dir === 'right' ? step : -step));
      cur.dispatchEvent(new Event('input', { bubbles: true }));
      cur.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const list = this._candidates();
    if (!cur) {
      this._focus(this._defaultCandidate(list));
      return;
    }
    const a = cur.getBoundingClientRect();
    const ax = a.left + a.width / 2;
    const ay = a.top + a.height / 2;
    let best = null;
    let bestScore = Infinity;
    for (const el of list) {
      if (el === cur) continue;
      const b = el.getBoundingClientRect();
      const dx = b.left + b.width / 2 - ax;
      const dy = b.top + b.height / 2 - ay;
      let main;
      let side;
      if (dir === 'up') [main, side] = [-dy, dx];
      else if (dir === 'down') [main, side] = [dy, dx];
      else if (dir === 'left') [main, side] = [-dx, dy];
      else [main, side] = [dx, dy];
      if (main <= 2) continue;
      const score = main + Math.abs(side) * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (best) this._focus(best);
  }

  _focus(el) {
    if (!el) return;
    this._clearFocus();
    this.focused = el;
    el.classList.add('gp-focus');
    el.focus({ preventScroll: true });
    // Menü panelleri odak/fareyle değişiyor; pencere odakta değilse focus olayı
    // gelmeyebileceği için elle de gönderilir
    el.dispatchEvent(new FocusEvent('focus'));
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  _clearFocus() {
    if (this.focused) this.focused.classList.remove('gp-focus');
    this.focused = null;
  }

  /** Sarsıntıyla birlikte kısa titreşim (erişilebilirlikte sarsıntı kapalıysa çağrılmaz). */
  rumble(intensity = 0.4, duration = 0.25) {
    const pad = this._pad();
    const act = pad?.vibrationActuator;
    if (!act?.playEffect) return;
    const s = Math.min(1, intensity * 1.6);
    act
      .playEffect('dual-rumble', {
        duration: Math.round(Math.min(0.6, duration) * 1000),
        strongMagnitude: s,
        weakMagnitude: Math.min(1, s * 0.7),
      })
      .catch(() => {});
  }
}
