// İlk oyun öğreticisi (Faz 4.3).
//
// Yalnızca öğretici henüz bitmemişken Bölüm 1'de, araçla başlanan seferde çalışır.
// Her adım bir koşul gerçekleşince (ya da süresi dolunca) bir sonrakine geçer.
// İlk adımlarda sürü bekletilir ki yeni oyuncu ilk kez okurken kovalanmasın.
//
// Oyun her karede `update(dt, ctx)` çağırır; ctx:
//   { movedDist, nitroActive, pickupsCollected, inVehicle }
// Öğretici yalnızca kendi kutusunu (#tutorial-box) yönetir; metinler i18n'den gelir.

import { t } from '../i18n/index.js';

/**
 * Adım listesi.
 *  - done(ctx, s): adımın tamamlanma koşulu (s = adım başındaki değerler)
 *  - minTime: okunabilsin diye adım en az bu kadar ekranda kalır
 *  - maxTime: koşul gerçekleşmese de bu süreden sonra geçilir (yoksa beklenir)
 *  - holdHorde: bu adım sürerken sürü yerinde bekler
 */
export const TUTORIAL_STEPS = [
  {
    id: 'drive',
    keys: () => ['W', 'A', 'S', 'D'],
    touchBody: true, // dokunmatikte tut.<id>.bodyTouch metni
    holdHorde: true,
    minTime: 2,
    done: (c, s) => c.movedDist - s.movedDist > 20,
  },
  {
    id: 'nitro',
    keys: (g) => [g.nitroKey || 'SHIFT'],
    touchBody: true,
    holdHorde: true,
    minTime: 1.5,
    maxTime: 15,
    done: (c) => c.nitroActive,
  },
  { id: 'horde', keys: () => [], minTime: 7, maxTime: 7 },
  {
    id: 'loot',
    keys: () => [],
    minTime: 3,
    maxTime: 25,
    done: (c, s) => c.pickupsCollected > s.pickupsCollected,
  },
  { id: 'goal', keys: () => [], minTime: 7, maxTime: 7 },
  { id: 'pause', keys: () => ['ESC', 'P'], touchBody: true, minTime: 7, maxTime: 7 },
];

export class Tutorial {
  /**
   * @param {object} opts
   * @param {HTMLElement} opts.box     öğretici kutusu
   * @param {() => string} opts.nitroKey  nitro tuşunun etiketi (tuş ataması değişebilir)
   * @param {() => void} opts.onFinish  tüm adımlar bittiğinde ya da geçildiğinde
   */
  constructor({ box, nitroKey, touch, onFinish }) {
    this.box = box;
    this.nitroKey = nitroKey;
    this.touch = touch; // dokunmatik kontroller açıksa tuş yerine dokunma anlatılır
    this.onFinish = onFinish;
    this.index = -1;
    this.resumeIndex = 0; // sefer yarıda kalırsa bir sonraki seferde buradan devam edilir
    this.stepTime = 0;
    this.start = null;
    this.finished = false;
    this._els = box
      ? {
          count: box.querySelector('[data-tut="count"]'),
          title: box.querySelector('[data-tut="title"]'),
          body: box.querySelector('[data-tut="body"]'),
          keys: box.querySelector('[data-tut="keys"]'),
          bar: box.querySelector('[data-tut="bar"]'),
        }
      : {};
  }

  get active() {
    return !this.finished && this.index >= 0;
  }

  get step() {
    return TUTORIAL_STEPS[this.index] || null;
  }

  /** Sürü bu adımda bekletiliyor mu? */
  get holdsHorde() {
    return this.active && !!this.step?.holdHorde;
  }

  begin(ctx) {
    this.finished = false;
    this._goTo(Math.min(this.resumeIndex, TUTORIAL_STEPS.length - 1), ctx);
    this.box?.classList.remove('hidden');
  }

  update(dt, ctx) {
    if (!this.active) return;
    const step = this.step;
    this.stepTime += dt;
    const ready = this.stepTime >= (step.minTime || 0);
    const met = step.done ? step.done(ctx, this.start) : false;
    const timedOut = step.maxTime != null && this.stepTime >= step.maxTime;
    if (ready && (met || timedOut)) {
      this._goTo(this.index + 1, ctx);
      return;
    }
    // Süreli adımlarda kalan süreyi ince bir çubukla göster
    if (this._els.bar) {
      const frac = step.maxTime ? Math.min(1, this.stepTime / step.maxTime) : 0;
      this._els.bar.style.transform = `scaleX(${frac.toFixed(3)})`;
    }
  }

  /** Dil değişince açık adımın metnini yeniler. */
  refresh() {
    if (this.active) this._render();
  }

  skip() {
    if (!this.active) return;
    this.finish();
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.index = -1;
    this.resumeIndex = 0;
    this.box?.classList.add('hidden');
    this.onFinish?.();
  }

  /** Bitirmeden kapatır (sefer bitti, menüye dönüldü); bir sonraki seferde yeniden gösterilir. */
  hide() {
    if (this.index >= 0) this.resumeIndex = this.index;
    this.finished = true;
    this.index = -1;
    this.box?.classList.add('hidden');
  }

  _goTo(i, ctx) {
    if (i >= TUTORIAL_STEPS.length) {
      this.finish();
      return;
    }
    this.index = i;
    this.stepTime = 0;
    this.start = { ...ctx };
    this._render();
  }

  _render() {
    const step = this.step;
    if (!step || !this.box) return;
    const e = this._els;
    if (e.count) e.count.textContent = `${this.index + 1}/${TUTORIAL_STEPS.length}`;
    if (e.title) e.title.textContent = t(`tut.${step.id}.title`);
    const touch = !!this.touch?.();
    if (e.body) e.body.textContent = t(`tut.${step.id}.${touch && step.touchBody ? 'bodyTouch' : 'body'}`);
    if (e.keys) {
      e.keys.replaceChildren(
        ...(touch ? [] : step.keys({ nitroKey: this.nitroKey?.() })).map((k) => {
          const kbd = document.createElement('kbd');
          kbd.textContent = k;
          return kbd;
        }),
      );
    }
    if (e.bar) e.bar.style.transform = 'scaleX(0)';
    // Yeni adımda kutuyu hafifçe vurgula
    this.box.classList.remove('is-new');
    void this.box.offsetWidth;
    this.box.classList.add('is-new');
  }
}
