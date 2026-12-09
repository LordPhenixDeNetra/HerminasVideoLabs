// L'eau d'un sol nu s'en va : en coupe, la zone humide recule vers le fond sous le soleil de midi.
import { THREE, creerMonde, doux, entre, materiauCoupe, plant } from '../commun.js';

export async function creer() {
  const monde = await creerMonde({ ciel: 'countrytrax_midday', exposition: 1.1, brouillard: [2.5, 12] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(0.4, 3, 0.6);
  soleil.intensity = 3.2;

  const coupe = materiauCoupe(materiaux);
  coupe.uniformes.uSource.value.set(0, -0.62, 0.42);
  const bloc = monde.modele('Terre');
  bloc.traverse((o) => { if (o.isMesh) o.material = coupe.materiau; });
  scene.add(bloc, monde.modele('Cailloux'));
  const champ = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), materiaux.Craquele);
  champ.rotation.x = -Math.PI / 2;
  champ.position.set(0, -0.002, -15.5);
  champ.receiveShadow = true;
  scene.add(champ);
  for (let i = 0; i < 7; i++) plant(monde, -0.75 + 0.25 * i, 0.12, 0.9, true);
  for (let r = 1; r < 4; r++) for (let i = 0; i < 14; i++) plant(monde, -2 + 0.3 * i, -0.8 * r, 1, true);

  const cible = new THREE.Vector3(0, -0.22, 0.4);
  return (p, t) => {
    coupe.uniformes.uRayon.value = entre(0.62, 0.18, doux(p));           // l'humidité recule vers le fond
    const q = doux(p);
    camera.position.set(entre(0.2, 0.1, q), entre(0.3, 0.24, q), entre(2.3, 2.0, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
