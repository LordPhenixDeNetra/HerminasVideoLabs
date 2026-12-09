// Effets partagés des plans « paillage » : brins de paille qui tombent et se posent (une seule InstancedMesh).
// Tout est déterministe (hasard() de commun.js).
import { THREE, hasard, doux } from './commun.js';

const TEINTES = ['#d9bf74', '#c9a95a', '#e6d08f', '#b8954a', '#cdb06b'];

/**
 * Couche de paille sur la zone [x0, x1] × [z0, z1], épaisse d'environ `epaisseur` (m), sauf dans les `trous`
 * ([x, z, rayon] : l'anneau libre autour de chaque tige). `poser(p)` : 0 = rien, 1 = tout posé ; les brins tombent
 * par vagues de gauche à droite.
 */
export function paille(monde, { x0, x1, z0, z1, n = 6000, epaisseur = 0.07, trous = [] }) {
  const geo = new THREE.CylinderGeometry(0.0016, 0.0016, 1, 5).rotateZ(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, color: '#ffffff' });
  const brins = [];
  while (brins.length < n) {
    const x = x0 + (x1 - x0) * hasard(), z = z0 + (z1 - z0) * hasard();
    if (trous.some(([tx, tz, r]) => Math.hypot(x - tx, z - tz) < r)) continue;
    brins.push({ x, z, y: 0.003 + epaisseur * Math.pow(hasard(), 1.6), lg: 0.06 + 0.1 * hasard(),
      ry: hasard() * Math.PI, rz: (hasard() - 0.5) * 0.35, rx: (hasard() - 0.5) * 0.3,
      retard: (x - x0) / (x1 - x0) * 0.75 + hasard() * 0.15, teinte: TEINTES[Math.floor(hasard() * TEINTES.length)] });
  }
  const mesh = new THREE.InstancedMesh(geo, mat, brins.length);
  mesh.castShadow = mesh.receiveShadow = true;
  const c = new THREE.Color();
  brins.forEach((b, i) => mesh.setColorAt(i, c.set(b.teinte)));
  monde.scene.add(mesh);
  const o = new THREE.Object3D();
  return {
    mesh,
    poser(p) {
      brins.forEach((b, i) => {
        const k = doux((p - b.retard) / 0.12);                       // chute de 0,6 m puis repos
        o.position.set(b.x, b.y + 0.6 * (1 - k) * (1 - k), b.z);
        o.rotation.set(b.rx + (1 - k) * 1.2, b.ry + (1 - k) * 2, b.rz);
        o.scale.set(k > 0 ? b.lg : 0.0001, 1, 1);
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

