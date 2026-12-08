// Plan de controle : un plant seul, vu de pres (pour regler le modele).
import { THREE, creerMonde, plant } from '../commun.js';

export async function creer() {
  const monde = await creerMonde();
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), monde.materiaux.Champ);
  sol.rotation.x = -Math.PI / 2;
  monde.scene.add(sol);
  plant(monde, 0, 0, 1);
  monde.camera.position.set(0, 0.25, 0.6);
  return () => { monde.viser(new THREE.Vector3(0, 0.12, 0)); monde.dessiner(); };
}
