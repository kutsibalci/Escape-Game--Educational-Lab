// Beklenmeyen hata ekranı (Faz 6.1).
// Yakalanmamış bir JS hatası ya da reddedilmiş Promise oyunu sessizce dondurmasın diye
// oyuncuya kısa bir açıklama, "devam et" ve "yeniden yükle" seçenekleri gösterilir.
// Kayıt localStorage'da durduğu için yeniden yükleme ilerlemeyi silmez.
import { t } from '../i18n/index.js';

// Tarayıcının kendi ürettiği, oyunu bozmayan bildirimler
const IGNORE = [
  /ResizeObserver loop/i,
  /NotAllowedError/i, // ses otomatik oynatma izni
  /AbortError/i,
  /play\(\) request was interrupted/i,
  /Script error\.?$/i, // başka kaynaktan gelen, ayrıntısız hata
];

let overlay = null;
// Aynı hata her karede tekrar edebilir: her farklı hata bir kez, oturumda en fazla 3 farklı hata gösterilir
const shown = new Set();
const MAX_SHOWN = 3;

function safeT(key, fallback) {
  try {
    const s = t(key);
    return s && s !== key ? s : fallback;
  } catch {
    return fallback;
  }
}

function describe(err) {
  if (!err) return 'Unknown error';
  if (err instanceof Error) return `${err.name}: ${err.message}\n${(err.stack || '').split('\n').slice(1, 6).join('\n')}`;
  try {
    return typeof err === 'string' ? err : JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function build() {
  const el = document.createElement('div');
  el.className = 'lp-error';
  el.setAttribute('role', 'alertdialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `
    <div class="lp-error__card">
      <h2 class="lp-error__title"></h2>
      <p class="lp-error__body"></p>
      <details class="lp-error__details"><summary></summary><pre></pre></details>
      <div class="lp-error__actions">
        <button type="button" class="lp-error__btn" data-act="continue"></button>
        <button type="button" class="lp-error__btn lp-error__btn--primary" data-act="reload"></button>
      </div>
    </div>`;
  el.addEventListener('click', (e) => {
    const act = e.target?.closest?.('[data-act]')?.dataset.act;
    if (act === 'continue') hide();
    else if (act === 'reload') window.location.reload();
  });
  document.body.appendChild(el);
  return el;
}

function hide() {
  if (overlay) overlay.classList.remove('is-open');
}

export function showErrorOverlay(err) {
  if (typeof document === 'undefined' || !document.body) return;
  const text = describe(err);
  if (IGNORE.some((r) => r.test(text))) return;
  const sig = text.split('\n')[0];
  if (shown.has(sig) || shown.size >= MAX_SHOWN) return;
  shown.add(sig);
  if (!overlay) overlay = build();
  overlay.querySelector('.lp-error__title').textContent = safeT('err.title', 'Bir şeyler ters gitti');
  overlay.querySelector('.lp-error__body').textContent = safeT(
    'err.body',
    'Oyunda beklenmeyen bir hata oluştu. İlerlemen kayıtlı; devam etmeyi deneyebilir ya da oyunu yeniden yükleyebilirsin.',
  );
  overlay.querySelector('.lp-error__details summary').textContent = safeT('err.details', 'Teknik ayrıntı');
  overlay.querySelector('.lp-error__details pre').textContent = text;
  overlay.querySelector('[data-act="continue"]').textContent = safeT('err.continue', 'DEVAM ET');
  overlay.querySelector('[data-act="reload"]').textContent = safeT('err.reload', 'YENİDEN YÜKLE');
  overlay.classList.add('is-open');
  overlay.querySelector('[data-act="reload"]').focus?.();
}

export function installErrorOverlay(onError) {
  if (typeof window === 'undefined') return;
  const handle = (err) => {
    try {
      onError?.(err);
    } catch {
      // oyunu duraklatma denemesi başarısız olsa da ekran gösterilir
    }
    showErrorOverlay(err);
  };
  window.addEventListener('error', (e) => {
    // Kaynak (resim/ses) yükleme hataları ErrorEvent değildir; onları gösterme
    if (!(e instanceof ErrorEvent)) return;
    handle(e.error || e.message);
  });
  window.addEventListener('unhandledrejection', (e) => handle(e.reason));
}
