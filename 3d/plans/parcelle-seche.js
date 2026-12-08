// Accroche : parcelle assoiffee sous le soleil de midi (sol craquele, plants jaunis et tombants), la camera descend.
import { THREE, creerMonde, doux, entre, hasard, plant } from '../commun.js';

export async function creer() {
  const monde = await creerMonde({ ciel: 'countrytrax_midday', exposition: 1.1, brouillard: [6, 22] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(0.6, 4, -0.8);
  soleil.intensity = 3.4;

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), materiaux.Craquele);
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);
  for (let rang = 0; rang < 7; rang++) {
    for (let i = 0; i < 14; i++) {
      if (hasard() < 0.15) continue;  // quelques manquants : des plants deja morts
      plant(monde, -3.2 + 0.5 * i + 0.1 * hasard(), 1.2 - 0.7 * rang + 0.1 * hasard(), 0.9 + 0.4 * hasard(), true);
    }
  }
  const cible = new THREE.Vector3(0, 0.05, 0);
  return (p) => {
    const q = doux(p);
    camera.position.set(entre(-0.6, 0.2, q), entre(3.4, 1.5, q), entre(3.6, 2.4, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
