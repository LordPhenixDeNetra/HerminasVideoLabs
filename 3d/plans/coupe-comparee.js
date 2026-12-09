// Côte à côte, en coupe : à gauche le sol paillé garde son eau, à droite le sol nu sèche.
import { THREE, creerMonde, doux, entre, materiauCoupe, plant } from '../commun.js';
import { paille } from '../effets.js';

export async function creer() {
  const monde = await creerMonde({ ciel: 'countrytrax_midday', exposition: 1.05, brouillard: [3, 14] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(0.3, 3, 0.8);

  const moitie = (x, sx, sy) => {                                        // un bloc de 40 cm de large, sa propre humidité
    const c = materiauCoupe(materiaux);
    c.uniformes.uSource.value.set(x + sx, sy, 0.42);
    const b = monde.modele('Terre');
    b.scale.x = 0.2;
    b.position.x = x;
    b.traverse((o) => { if (o.isMesh) o.material = c.materiau; });
    scene.add(b);
    return c;
  };
  const avec = moitie(-0.2, 0, -0.32), sans = moitie(0.2, 0, -0.62);
  avec.uniformes.uHumide.value.set('#4a3122');                           // humide, sans devenir un bloc noir
  const champ = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), materiaux.Champ);
  champ.rotation.x = -Math.PI / 2;
  champ.position.set(0, -0.002, -15.5);
  scene.add(champ);

  plant(monde, -0.2, 0.15, 1.15);
  plant(monde, 0.2, 0.15, 0.95, true);
  const couche = paille(monde, { x0: -0.4, x1: -0.01, z0: -0.48, z1: 0.48, n: 2600, epaisseur: 0.075, trous: [[-0.2, 0.15, 0.05]] });
  couche.poser(1);

  const cible = new THREE.Vector3(0, -0.2, 0.42);
  return (p, t) => {
    avec.uniformes.uRayon.value = 0.42;                                  // reste humide
    sans.uniformes.uRayon.value = entre(0.42, 0.12, doux(p * 1.3));       // sèche
    const q = doux(p);
    camera.position.set(0, entre(0.22, 0.16, q), entre(2.4, 2.2, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
