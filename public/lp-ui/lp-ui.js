/* ==========================================================================
   Last Pulse — Arayüz paketi davranışları
   window.LastPulseUI üzerinden oyuna açılır. Oyun mantığı (oyunu başlatma,
   duraklatma vb.) oyunun kendi main.js'inde kalır; butonlar oyunun mevcut
   id'lerini kullandığı için mevcut addEventListener bağlantıları aynen çalışır.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const RADIO_TEXT = "> Sabah 05:45. Vadiye sürü indi. KAÇIŞ-35 hazır; yolda kimi bulursan al, Tahliye Tepesi'ne çık. 1160 metre...";
  const LOAD_TIPS = [
    'Dur ve görünme: birkaç saniye sonra zombiler izini kaybeder.',
    'Şişeyi boş zemine at, zombiler sese koşar. Kafaya isabet sersemletir.',
    'Ateş çemberinin içine zombiler giremez; dışarıda bekler.'
  ];
  const BITE_MS = 3400;

  let typeTimer = null;

  const UI = {
    /** Sadece verilen ekranı göster: 'start-overlay' | 'lp-loading' | 'hud' | 'pause-overlay' | 'end-overlay' */
    show(id) {
      $$('.lp-screen').forEach((s) => s.classList.toggle('is-active', s.id === id));
      if (id === 'start-overlay') UI.setMenuPanel('play');
    },
    /** HUD'u başka bir ekranın altında açık tutmak için (ör. duraklatma) */
    showOver(baseId, overId) {
      $$('.lp-screen').forEach((s) => s.classList.toggle('is-active', s.id === baseId || s.id === overId));
    },

    /* ---------------- Ana menü ---------------- */
    setMenuPanel(name) {
      $$('[data-lp-panel]').forEach((b) => b.classList.toggle('is-active', b.dataset.lpPanel === name));
      $$('.lp-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === name));
      if (name === 'play') UI.typeRadio();
    },
    typeRadio(text = RADIO_TEXT) {
      const el = $('#lp-radio');
      if (!el) return;
      clearInterval(typeTimer);
      let i = 0;
      typeTimer = setInterval(() => {
        i += 1;
        el.textContent = text.slice(0, i) + (i < text.length ? '▌' : '');
        if (i >= text.length) clearInterval(typeTimer);
      }, 30);
    },

    /* ---------------- Yükleme ---------------- */
    /** p: 0–100 */
    setLoading(p) {
      const v = Math.max(0, Math.min(100, p));
      const root = $('#lp-loading');
      if (!root) return;
      $('.lp-load', root).style.setProperty('--p', v);
      const heads = $$('.lp-load__head', root);
      const lit = Math.floor((v / 100) * heads.length + 1e-6);
      heads.forEach((h, i) => h.classList.toggle('is-on', i < lit));
      $('#lp-load-pct').textContent = '%' + Math.floor(v);
      $('#lp-load-tip').textContent = LOAD_TIPS[Math.min(LOAD_TIPS.length - 1, Math.floor(v / 34))];
      const bar = $('.lp-load__bar', root);
      bar.setAttribute('aria-valuenow', String(Math.floor(v)));
    },

    /* ---------------- HUD ---------------- */
    /** Yetenek bekleme süresi: remaining ve max saniye. remaining 0 olunca buton bir kez parlar. */
    setCooldown(buttonId, remaining, max) {
      const btn = document.getElementById(buttonId);
      if (!btn) return;
      const cd = $('.lp-sq__cd', btn);
      if (remaining > 0) {
        cd.hidden = false;
        cd.style.setProperty('--cd', Math.min(1, remaining / max));
        cd.textContent = remaining >= 1 ? String(Math.ceil(remaining)) : remaining.toFixed(1);
        btn.dataset.cooling = '1';
      } else {
        cd.hidden = true;
        if (btn.dataset.cooling === '1') UI.flashReady(buttonId);
        btn.dataset.cooling = '';
      }
    },
    flashReady(buttonId) {
      const btn = document.getElementById(buttonId);
      if (!btn) return;
      btn.classList.remove('is-ready');
      void btn.offsetWidth;
      btn.classList.add('is-ready');
      setTimeout(() => btn.classList.remove('is-ready'), 1900);
    },
    /** Sayaç rozetleri: 'cnt-bottle', 'cnt-battery', 'cnt-scrap', 'cnt-medkit' */
    setCount(countId, n) {
      const el = document.getElementById(countId);
      if (!el) return;
      el.textContent = String(n);
      const btn = el.closest('.lp-sq');
      if (btn) btn.classList.toggle('is-empty', n <= 0);
    },
    /** Yaya (true) / araç (false) moduna göre alt bar */
    setFootMode(onFoot) {
      const foot = $('#lp-dock-foot');
      const car = $('#lp-dock-car');
      if (foot) foot.hidden = !onFoot;
      if (car) car.hidden = onFoot;
      const label = $('#car-toggle-label');
      if (label) label.textContent = onFoot ? 'Araca bin' : 'Araçtan in';
    },
    showCarHint(visible) {
      const hint = $('#lp-car-hint');
      if (hint) hint.hidden = !visible;
    },
    /** Nabız paneli: { bpm, hp (0-100), stamina (0-100), danger } */
    setPulse({ bpm, hp, stamina, danger } = {}) {
      if (bpm != null) $('#lp-bpm').textContent = String(Math.round(bpm));
      if (hp != null) { $('#lp-hp-fill').style.width = hp + '%'; $('#lp-hp-val').textContent = String(Math.round(hp)); }
      if (stamina != null) { $('#lp-st-fill').style.width = stamina + '%'; $('#lp-st-val').textContent = String(Math.round(stamina)); }
      if (danger != null) $('#lp-pulse-panel').classList.toggle('is-danger', !!danger);
    },
    /** Araç/harita paneli: { hp, energy, dist (m), eta (sn) } */
    setVehicle({ hp, energy, dist, eta } = {}) {
      if (hp != null) $('#lp-car-hp').style.width = hp + '%';
      if (energy != null) $('#lp-car-en').style.width = energy + '%';
      if (dist != null) $('#lp-dist').textContent = Math.round(dist) + 'm';
      if (eta != null) $('#lp-eta').textContent = '· ' + Math.round(eta) + 'sn';
    },
    setZone(name) {
      $$('[data-lp-zone]').forEach((el) => { el.textContent = name; });
    },

    /* ---------------- Ölüm ekranı ---------------- */
    /** { title, subtitle, rescued, rep, rank, time, log: [] } */
    setEnd({ subtitle, rescued, rep, rank, time, log } = {}) {
      if (subtitle != null) $('#end-subtitle').textContent = subtitle;
      if (rescued != null) $('#es-rescued').textContent = rescued;
      if (rep != null) $('#es-rep').textContent = rep;
      if (rank != null) $('#es-rank').textContent = rank;
      if (time != null) $('#es-time').textContent = time;
      if (Array.isArray(log)) {
        const ul = $('#end-log-list');
        ul.innerHTML = '';
        log.forEach((line) => { const li = document.createElement('li'); li.textContent = line; ul.appendChild(li); });
      }
      const end = $('#end-overlay .lp-death');
      if (end) { end.style.animation = 'none'; void end.offsetWidth; end.style.animation = ''; }
    },

    /* ---------------- Isırık geçişi ---------------- */
    /** Çene kapanır, çiğner, sonra açılır. Promise, ağız tamamen açılınca biter.
        onClosed: ağız kapalıyken (ekran kapalıyken) çalışır; menüyü o anda açmak için. */
    playBite(onClosed) {
      const el = $('#lp-bite');
      if (!el) return Promise.resolve();
      el.classList.remove('is-playing');
      void el.offsetWidth;
      el.classList.add('is-playing');
      if (typeof onClosed === 'function') setTimeout(onClosed, BITE_MS * 0.5);
      return new Promise((resolve) => setTimeout(() => { el.classList.remove('is-playing'); resolve(); }, BITE_MS));
    },

    /* ---------------- Kurulum ---------------- */
    init() {
      $$('[data-lp-panel]').forEach((btn) => {
        const go = () => UI.setMenuPanel(btn.dataset.lpPanel);
        btn.addEventListener('mouseenter', go);
        btn.addEventListener('focus', go);
        btn.addEventListener('click', go);
      });
      $$('.lp-seg').forEach((seg) => {
        seg.addEventListener('click', (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          $$('button', seg).forEach((x) => x.classList.toggle('is-on', x === b));
        });
      });
      $$('input[type=range][data-lp-out]').forEach((r) => {
        const out = document.getElementById(r.dataset.lpOut);
        const sync = () => { if (out) out.textContent = r.value; };
        r.addEventListener('input', sync);
        sync();
      });
      const restart = $('#btn-pause-restart');
      const confirm = $('#lp-restart-confirm');
      if (restart && confirm) {
        restart.addEventListener('click', (e) => {
          if (restart.dataset.confirmed === '1') { restart.dataset.confirmed = ''; return; }
          e.stopImmediatePropagation();
          restart.hidden = true;
          confirm.hidden = false;
        }, true);
        $('#lp-restart-no').addEventListener('click', () => { confirm.hidden = true; restart.hidden = false; });
        $('#lp-restart-yes').addEventListener('click', () => {
          confirm.hidden = true;
          restart.hidden = false;
          restart.dataset.confirmed = '1';
          restart.click();
        });
      }
      UI.setLoading(0);
      if ($('#start-overlay.is-active')) UI.setMenuPanel('play');
    }
  };

  window.LastPulseUI = UI;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', UI.init);
  else UI.init();
})();
