// Kar yağışı (Faz 4.7 — Bölüm 4: Karlı Geçit).
//
// Kameranın etrafındaki bir kutuda düşen tek bir THREE.Points (tek çizim çağrısı).
// Taneler kutunun altına inince tepeye sarılır; kutu kamerayla birlikte taşınır.
// Ayrıca zemin (vertex color) karla örtülmüş gibi beyaza çekilir.
import * as THREE from 'three';

const BOX_W = 70; // x/z genişliği
const BOX_H = 34; // yükseklik

// Yuvarlak, kenarı yumuşak kar tanesi dokusu (tek sefer üretilir)
let flakeTexture = null;
function getFlakeTexture() {
  if (flakeTexture) return flakeTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.85)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  flakeTexture = new THREE.CanvasTexture(c);
  return flakeTexture;
}

export class Snowfall {
  constructor(scene, count = 1400) {
    this.scene = scene;
    this.count = count;
    const pos = new Float32Array(count * 3);
    this.speed = new Float32Array(count);
    this.phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * BOX_W;
      pos[i * 3 + 1] = Math.random() * BOX_H;
      pos[i * 3 + 2] = (Math.random() - 0.5) * BOX_W;
      this.speed[i] = 2.2 + Math.random() * 2.4;
      this.phase[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.21,
      map: getFlakeTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      fog: true,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.name = 'snowfall';
    scene.add(this.points);
    this.time = 0;
  }

  /** @param {THREE.Vector3} center  genelde kamera konumu */
  update(dt, center) {
    this.time += dt;
    const pos = this.points.geometry.attributes.position.array;
    const wind = Math.sin(this.time * 0.35) * 1.4 + 1.2; // hafif yan rüzgâr
    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      pos[k + 1] -= this.speed[i] * dt;
      pos[k] += (wind + Math.sin(this.time * 1.7 + this.phase[i]) * 0.6) * dt;
      if (pos[k + 1] < 0) {
        pos[k + 1] += BOX_H;
        pos[k] = (Math.random() - 0.5) * BOX_W;
        pos[k + 2] = (Math.random() - 0.5) * BOX_W;
      }
      if (pos[k] > BOX_W / 2) pos[k] -= BOX_W;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    // Kutunun tabanı kameranın biraz altında dursun
    this.points.position.set(center.x, center.y - BOX_H * 0.45, center.z);
  }

  dispose() {
    this.scene.remove(this.points);
    this.points.geometry.dispose();
    this.material.dispose();
  }
}

/**
 * Zemin ve dağların köşe renklerini kar rengine doğru çeker.
 * Ağaç gibi nesnelerin geometrileri bölümler arasında paylaşılan bir önbellekte durduğu
 * için renkler yerinde değiştirilir ama özgün değerler saklanır; dönen fonksiyon
 * çağrılınca her şey eski rengine döner (bölüm değişince / üsse dönünce).
 * @param {THREE.Mesh[]} meshes
 * @param {number} amount 0..1
 * @returns {() => void} geri alma fonksiyonu
 */
export function whitenTerrain(meshes, amount = 0.55, snow = new THREE.Color(0xeef3f8)) {
  const saved = new Map();
  const paint = (obj) => {
    const col = obj?.geometry?.attributes?.color;
    if (!col || saved.has(col) || !(col.array instanceof Float32Array)) return;
    saved.set(col, col.array.slice());
    const a = col.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i] += (snow.r - a[i]) * amount;
      a[i + 1] += (snow.g - a[i + 1]) * amount;
      a[i + 2] += (snow.b - a[i + 2]) * amount;
    }
    col.needsUpdate = true;
  };
  for (const root of meshes) {
    if (root?.traverse) root.traverse(paint);
    else paint(root);
  }
  return () => {
    for (const [col, orig] of saved) {
      col.array.set(orig);
      col.needsUpdate = true;
    }
    saved.clear();
  };
}
