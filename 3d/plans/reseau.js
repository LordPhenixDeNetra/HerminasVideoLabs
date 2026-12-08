// Le systeme : reservoir, conduite principale, puis les gaines se deroulent le long de chaque rang, goutteurs compris.
import { THREE, creerMonde, doux, entre, hasard, plant } from '../commun.js';

const RANGS = 6, X0 = -1.7, X1 = 2.2, PAS_RANG = 0.55, Z0 = 1.1;

export async function creer() {
  const monde = await creerMonde({ ciel: 'bloem_field_sunrise', exposition: 1.05, brouillard: [5, 18] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(-2.5, 3, -2);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), materiaux.Champ);
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  const reservoir = monde.modele('Reservoir');
  const zFond = Z0 - PAS_RANG * (RANGS - 1);
  reservoir.position.set(X0 - 0.4, 0, zFond - 0.75);
  reservoir.scale.setScalar(0.9);
  scene.add(reservoir);

  // Tuyau qui « pousse » depuis son debut : geometrie deplacee pour que l'echelle parte de l'origine.
  const tuyau = (rayon, longueur, materiau) => {
    const g = new THREE.CylinderGeometry(rayon, rayon, longueur, 24);
    g.rotateZ(-Math.PI / 2);
    g.translate(longueur / 2, 0, 0);
    const m = new THREE.Mesh(g, materiau);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  // Conduite principale : du pied du reservoir vers l'avant, le long du debut des rangs.
  const principale = tuyau(0.032, Z0 - zFond + 0.75, materiaux.Gaine);
  principale.rotation.y = -Math.PI / 2;
  principale.position.set(X0 - 0.1, 0.032, zFond - 0.6);

  const gaines = [], goutteurs = [];
  for (let r = 0; r < RANGS; r++) {
    const z = Z0 - PAS_RANG * r;
    const g = tuyau(0.016, X1 - X0, materiaux.Gaine);
    g.position.set(X0 - 0.1, 0.016, z + 0.07);
    gaines.push(g);
    for (let i = 0; i < 12; i++) {
      const x = X0 + 0.33 * i + 0.05 * hasard();
      plant(monde, x, z, 0.85 + 0.3 * hasard());
      const gt = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.05, 20).rotateZ(Math.PI / 2), materiaux.Goutteur);
      gt.position.set(x, 0.016, z + 0.07);
      gt.castShadow = true;
      scene.add(gt);
      goutteurs.push({ gt, rang: r, x });
    }
  }

  const cible = new THREE.Vector3(-0.3, 0.15, -0.6);
  return (p) => {
    // La conduite principale sort du reservoir (0 a 25 %), puis chaque gaine se deroule, un rang apres l'autre.
    principale.scale.x = Math.max(0.001, doux(p / 0.25));
    gaines.forEach((g, r) => {
      const debut = 0.2 + r * 0.09;
      g.scale.x = Math.max(0.001, doux((p - debut) / 0.3));
    });
    for (const { gt, rang, x } of goutteurs) {
      const atteint = gaines[rang].scale.x * (X1 - X0) + X0 - 0.1 >= x;
      gt.scale.setScalar(atteint ? 1 : 0.001);
    }
    const q = doux(p);
    camera.position.set(entre(2.4, 1.3, q), entre(2.8, 2.1, q), entre(3.6, 2.9, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
