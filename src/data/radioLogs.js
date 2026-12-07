// Telsiz kayıtları (Faz 6.5): her bölümde yolun kenarına saklanmış 2 kayıt.
// Toplanan kayıt kalıcıdır (sefer başarısız olsa da) ve BAŞARIMLAR > TELSİZ ARŞİVİ'nde okunur.
// Metinler i18n sözlüğünde: log.<id>.title / log.<id>.from / log.<id>.body
//  frac: başlangıçtan hedefe yolun oranı (0..1), side: yolun sağı (1) ya da solu (-1)

export const RADIO_LOGS = [
  { id: 'log_1', levelId: 'level_1', frac: 0.3, side: 1 },
  { id: 'log_2', levelId: 'level_1', frac: 0.72, side: -1 },
  { id: 'log_3', levelId: 'level_2', frac: 0.26, side: -1 },
  { id: 'log_4', levelId: 'level_2', frac: 0.64, side: 1 },
  { id: 'log_5', levelId: 'level_3', frac: 0.34, side: 1 },
  { id: 'log_6', levelId: 'level_3', frac: 0.68, side: -1 },
  { id: 'log_7', levelId: 'level_4', frac: 0.28, side: -1 },
  { id: 'log_8', levelId: 'level_4', frac: 0.76, side: 1 },
];

export const RADIO_LOG_IDS = RADIO_LOGS.map((l) => l.id);

export function getRadioLogsForLevel(levelId, collected = []) {
  const have = new Set(collected);
  return RADIO_LOGS.filter((l) => l.levelId === levelId && !have.has(l.id));
}
