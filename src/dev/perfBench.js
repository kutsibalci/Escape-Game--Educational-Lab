// Geliştirme ölçüm aracı (yalnızca `npm run dev` iken yüklenir).
// Tarayıcı konsolunda:  await __lpBench()
// Aynı senaryoyu çalıştırıp render süresi, çizim çağrısı ve üçgen sayısını ölçer;
// performans değişikliklerinin önce/sonra karşılaştırması için kullanılır.
import { cullWorldByCamera } from '../world/worldBuilder.js';

const median = (a) => {
  if (!a.length) return 0;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
const round = (v) => Math.round(v * 100) / 100;

function renderFrame(game, gl) {
  const opts = game._cullOpts;
  opts.encounters = game.survivors?.encounters;
  opts.zombies = game.zombies?.zombies;
  opts.bridge = game.bridge;
  opts.checkpoints = game.checkpoints;
  opts.mirrorRearZ = null;
  game._applyDrawDistance?.();
  const t0 = performance.now();
  cullWorldByCamera(game.world, game.camera, opts);
  game.renderer.render(game.scene, game.camera);
  gl.finish();
  return performance.now() - t0;
}

/**
 * @param {object} game VadiKacisiGame örneği
 * @param {{ seconds?: number, difficulty?: string, graphics?: 'low'|'medium'|'high' }} opts
 */
export async function runPerfBench(game, { seconds = 25, difficulty = 'normal', graphics = null } = {}) {
  const gl = game.renderer.getContext();
  const info = game.renderer.info;
  const prevDifficulty = game.difficultyId;
  const prevGraphics = game.graphicsQuality;
  if (graphics) game._applyGraphicsQuality(graphics, false);

  // Ölçüm sırasında yol kenarı NPC / tüccar pencereleri açılıp sürüşü kesmesin
  const patched = ['openEncounterChoice', 'openTraderModal', 'openLuckyHelperModal'].filter(
    (k) => typeof game[k] === 'function'
  );
  const originals = {};
  for (const k of patched) {
    originals[k] = game[k];
    game[k] = () => {};
  }

  // 1) Sefer başlangıcı: kamera yerine otursun diye önce kısa bir adım
  if (game.state === 'splash') game.dismissSplashScreen();
  game.setDifficulty(difficulty);
  game.deployToLevel({ playIntroIfFirst: false });
  for (let i = 0; i < 30; i++) game._step(1 / 60);
  for (let i = 0; i < 3; i++) renderFrame(game, gl); // ısınma (shader derleme)
  const startMs = [];
  for (let i = 0; i < 15; i++) startMs.push(renderFrame(game, gl));
  const start = {
    renderMs: round(median(startMs)),
    calls: info.render.calls,
    triangles: info.render.triangles,
  };

  // 2) Sürüş: saniyede bir kare ölçülür, oyun 60 adım/sn ilerletilir
  const renderMs = [];
  const stepMs = [];
  let calls = 0;
  let tris = 0;
  let worst = 0;
  game.input.forward = true;
  let t = 0;
  for (; t < seconds && game.state === 'playing'; t++) {
    const s0 = performance.now();
    for (let i = 0; i < 60 && game.state === 'playing'; i++) game._step(1 / 60);
    stepMs.push((performance.now() - s0) / 60);
    if (game.state !== 'playing') break;
    const r = renderFrame(game, gl);
    renderMs.push(r);
    worst = Math.max(worst, r);
    calls = Math.max(calls, info.render.calls);
    tris = Math.max(tris, info.render.triangles);
    // Takılmaları göstermek için ilk render'ı ayrıca say (yeni bölge, yeni shader)
    await new Promise((res) => setTimeout(res, 0));
  }
  game.input.forward = false;

  const result = {
    start,
    drive: {
      seconds: t,
      renderMsMedian: round(median(renderMs)),
      renderMsWorst: round(worst),
      stepMsMedian: round(median(stepMs)),
      maxCalls: calls,
      maxTriangles: tris,
    },
    memory: {
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      programs: info.programs?.length ?? null,
      jsHeapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    },
  };

  for (const k of patched) game[k] = originals[k];
  game.setDifficulty(prevDifficulty);
  if (graphics) game._applyGraphicsQuality(prevGraphics, false);
  game.returnToMainMenu();
  console.table({
    'başlangıç render ms': result.start.renderMs,
    'başlangıç çizim çağrısı': result.start.calls,
    'sürüş render ms (ortanca)': result.drive.renderMsMedian,
    'sürüş render ms (en kötü)': result.drive.renderMsWorst,
    'oyun adımı ms (ortanca)': result.drive.stepMsMedian,
    'sürüş en fazla çizim çağrısı': result.drive.maxCalls,
    'sürüş en fazla üçgen': result.drive.maxTriangles,
  });
  return result;
}
