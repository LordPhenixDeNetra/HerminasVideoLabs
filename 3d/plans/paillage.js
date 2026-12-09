// Le geste : la paille se pose sur la parcelle, en couche de 5 à 10 cm, en laissant libre le pied de chaque plant.
import { THREE, creerMonde, doux, entre, hasard, plant } from '../commun.js';
import { paille } from '../effets.js';

export async function creer() {
  const monde = await creerMonde({ ciel: 'bloem_field_sunrise', exposition: 1.05, brouillard: [3, 14] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(-2, 2.6, 1.2);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), materiaux.Champ);
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  const pieds = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) {
    const x = -1.9 + 0.34 * i + 0.04 * hasard(), z = 0.3 - 0.55 * r;
    plant(monde, x, z, 1.05 + 0.3 * hasard());
    pieds.push([x, z, 0.065]);                                           // anneau libre autour de la tige
  }
  const couche = paille(monde, { x0: -2.1, x1: 2.1, z0: -2.4, z1: 0.75, n: 14000, epaisseur: 0.075, trous: pieds });

  // une règle plantée au bord : repères à 5 et 10 cm
  const regle = new THREE.Group();
  const bois = new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.6 });
  regle.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.004), bois));
  for (const h of [0.05, 0.1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.005), new THREE.MeshStandardMaterial({ color: '#1b7a46' })); m.position.y = h - 0.08; regle.add(m); }
  regle.position.set(0.22, 0.08, 0.5);
  scene.add(regle);

  const cible = new THREE.Vector3(0.05, 0.04, 0.25);
  return (p) => {
    couche.poser(p * 1.15);
    regle.scale.setScalar(Math.max(0.001, doux((p - 0.72) / 0.12)));
    const q = doux(p);
    camera.position.set(entre(1.1, 0.42, q), entre(0.75, 0.24, q), entre(1.7, 0.95, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
