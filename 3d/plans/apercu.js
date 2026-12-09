// Planche d'aperçu d'un élément de la base : plan.html?plan=apercu&objet=Mil&sol=Champ (p = angle de vue autour de l'objet).
// objet = nom d'un modèle Blender (Mil, Mais, Arachide, Niebe, Oignon, Tomate, Plant…) ou « aucun » pour un sol seul.
import { THREE, creerMonde, entre } from '../commun.js';

export async function creer() {
  const q = new URLSearchParams(location.search), nom = q.get('objet') ?? 'Plant', sol = q.get('sol') ?? 'Champ';
  const monde = await creerMonde({ ciel: 'countrytrax_midday', exposition: 1.0, brouillard: [4, 16] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(-1.8, 2.6, 1.4);
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), materiaux[sol]);
  plan.rotation.x = -Math.PI / 2; plan.receiveShadow = true; scene.add(plan);
  let h = 0.6;
  if (nom !== 'aucun') {
    const o = monde.modele(nom); scene.add(o);
    h = Math.max(0.25, new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y);
  }
  const cible = new THREE.Vector3(0, nom === 'aucun' ? 0 : h * 0.5, 0);
  return (p) => {
    const a = p * Math.PI * 1.4 - 0.4, d = nom === 'aucun' ? 2.2 : h * 1.9 + 0.35;
    camera.position.set(Math.sin(a) * d, nom === 'aucun' ? 1.1 : h * 0.75, Math.cos(a) * d);
    monde.viser(cible);
    monde.dessiner();
  };
}
