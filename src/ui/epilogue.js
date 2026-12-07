// Final sahnesi ve jenerik (Faz 6.4).
// Son bölüm ilk kez bitirilince oynar; HAKKINDA panelinden yeniden izlenebilir.
// Satırlar sırayla belirir, ardından jenerik akar. ESC / Enter / düğme ile her an geçilebilir.
import { t } from '../i18n/index.js';

const LINE_KEYS = ['epi.line1', 'epi.line2', 'epi.line3', 'epi.line4', 'epi.line5'];
const LINE_GAP_MS = 2300;

let open = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/**
 * @param {object} opts
 * @param {string[]} [opts.team]       Jenerikte yazılacak adlar
 * @param {string[]} [opts.rescued]    Kurtarılan yolcuların adları (en fazla 12 gösterilir)
 * @param {boolean} [opts.unlockNightmare] "KABUS açıldı" rozetini göster
 * @param {boolean} [opts.reduceMotion]
 * @param {() => void} [opts.onClose]
 */
export function showEpilogue({ team = [], rescued = [], unlockNightmare = false, reduceMotion = false, onClose } = {}) {
  if (open) return;
  const el = document.createElement('div');
  el.className = 'lp-epi';
  el.classList.toggle('is-static', reduceMotion);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', t('epi.title'));
  const rescuedList = rescued.slice(0, 12);
  el.innerHTML = `
    <div class="lp-epi__inner">
      <div class="lp-epi__story">
        <div class="lp-epi__kicker">${esc(t('epi.kicker'))}</div>
        <h1 class="lp-epi__title">${esc(t('epi.title'))}</h1>
        ${LINE_KEYS.map((k, i) => `<p class="lp-epi__line" style="--d:${i}">${esc(t(k))}</p>`).join('')}
      </div>
      <div class="lp-epi__credits">
        <div class="lp-epi__roll">
          <h2>LAST PULSE</h2>
          <p class="lp-epi__sub">${esc(t('about.subtitle'))}</p>
          <h3>${esc(t('about.team'))}</h3>
          ${team.map((n) => `<p>${esc(n)}</p>`).join('')}
          ${rescuedList.length ? `<h3>${esc(t('epi.rescued'))}</h3><p class="lp-epi__names">${rescuedList.map(esc).join(' · ')}</p>` : ''}
          <h3>${esc(t('about.tech'))}</h3>
          <p>Three.js · Vite · Electron · Web Audio API</p>
          <p class="lp-epi__thanks">${esc(t('about.thanks'))}</p>
          ${unlockNightmare ? `<div class="lp-epi__unlock">${esc(t('epi.nightmareUnlocked'))}</div>` : ''}
        </div>
      </div>
      <button type="button" class="lp-epi__skip">${esc(t('epi.continue'))}</button>
    </div>`;
  document.body.appendChild(el);

  const timers = [];
  const close = () => {
    if (!open) return;
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', onKey, true);
    el.classList.add('is-closing');
    setTimeout(() => el.remove(), reduceMotion ? 0 : 400);
    open = null;
    onClose?.();
  };
  const onKey = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else {
      // Arkadaki menü ya da oyun tuşları tetiklenmesin
      e.stopPropagation();
    }
  };
  window.addEventListener('keydown', onKey, true);
  el.querySelector('.lp-epi__skip').addEventListener('click', close);

  if (!reduceMotion) {
    requestAnimationFrame(() => el.classList.add('is-in'));
    // Hikâye satırları bitince jenerik başlar
    timers.push(setTimeout(() => el.classList.add('is-credits'), 900 + LINE_KEYS.length * LINE_GAP_MS + 1500));
  }
  el.querySelector('.lp-epi__skip').focus?.();
  open = { el, close };
  return open;
}

export function isEpilogueOpen() {
  return !!open;
}
