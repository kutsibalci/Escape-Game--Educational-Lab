// Sefer yan görevleri (Faz 4.13): her seferde havuzdan rastgele 2 küçük görev.
// Tamamlanan görevler sefer başarıyla biterse (bitiş ya da tahliye) ek malzeme verir.
//  final: true  → değer sefer sonunda ölçülür (yolcu sayısı, gövde yüzdesi)
//  final: false → sefer içinde hedefe ulaşınca tamamlanır ve öyle kalır

export const SIDE_OBJECTIVES = [
  { id: 'rescue', final: true, target: () => 2, reward: { parts: 2 } },
  { id: 'nitro', final: false, target: () => 5, reward: { fuel: 2 } },
  { id: 'zombies', final: false, target: (order) => 15 + (order - 1) * 5, reward: { scrap: 3 } },
  { id: 'pickups', final: false, target: () => 6, reward: { metal: 2 } },
  { id: 'hull', final: true, target: () => 50, reward: { parts: 1, metal: 2 } },
];

/** Bölüm sırasına göre birbirinden farklı `count` görev seçer. */
export function pickSideObjectives(levelOrder = 1, count = 2, rng = Math.random) {
  const order = Math.max(1, Number(levelOrder) || 1);
  const pool = SIDE_OBJECTIVES.slice();
  const out = [];
  while (out.length < count && pool.length) {
    const def = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    out.push({ id: def.id, final: def.final, target: def.target(order), reward: { ...def.reward }, done: false });
  }
  return out;
}
