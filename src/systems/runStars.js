// Sefer yıldızları (Faz 4.11): bölüm sonunda 0–3 yıldız.
//  ★1 bölümü bitir (tahliye noktasından erken çıkış yıldız vermez)
//  ★2 en az STAR_RESCUE_MIN yolcu kurtar
//  ★3 bölümü hedef sürenin altında bitir
// Yıldızlar birbirinden bağımsız sayılır ama bitirme olmadan hiçbiri verilmez.

export const STAR_RESCUE_MIN = 2;

/** Bölüm sırasına göre hedef süre (sn). Sonraki bölümler biraz daha uzun sürer. */
export function getParTimeSec(levelOrder = 1) {
  const order = Math.max(1, Number(levelOrder) || 1);
  return 240 + (order - 1) * 30;
}

/**
 * @returns {{ stars: number, checks: { id: string, ok: boolean, params: object }[] }}
 */
export function computeRunStars({ outcome, rescued = 0, runTimeSec = 0, levelOrder = 1 }) {
  const completed = outcome === 'completed';
  const par = getParTimeSec(levelOrder);
  const checks = [
    { id: 'finish', ok: completed, params: {} },
    { id: 'rescue', ok: completed && rescued >= STAR_RESCUE_MIN, params: { n: STAR_RESCUE_MIN } },
    { id: 'time', ok: completed && runTimeSec > 0 && runTimeSec <= par, params: { time: formatMMSS(par) } },
  ];
  return { stars: checks.filter((c) => c.ok).length, checks };
}

export function formatMMSS(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
