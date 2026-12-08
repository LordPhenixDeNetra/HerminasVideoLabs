// Gros plan « goutteur en coupe » : la goutte tombe, l'humidite s'etend en bulbe dans le sol, les racines la suivent.
import { THREE, creerMonde, doux, entre, hasard, materiauCoupe, plant } from '../commun.js';

export async function creer() {
  const monde = await creerMonde({ ciel: 'bloem_field_sunrise', exposition: 1.05, brouillard: [2.5, 11] });
  const { scene, camera, soleil, materiaux } = monde;
  soleil.position.set(-1.6, 1.8, -1.2);

  const coupe = materiauCoupe(materiaux);
  const bloc = monde.modele('Terre');
  bloc.traverse((o) => { if (o.isMesh) o.material = coupe.materiau; });
  scene.add(bloc, monde.modele('Gaine'), monde.modele('Goutteur'), monde.modele('Cailloux'));

  const champ = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), materiaux.Champ);  // le champ continue derriere
  champ.rotation.x = -Math.PI / 2;
  champ.position.set(0, -0.002, -15.5);
  champ.receiveShadow = true;
  scene.add(champ);
  const gaineRang = (z) => { const g = monde.modele('Gaine'); g.position.z = z - 0.42; g.scale.x = 4; scene.add(g); };

  plant(monde, 0.12, 0.36, 1.0);
  for (let rang = 0; rang < 4; rang++) {
    const z = -0.9 - 0.9 * rang;
    gaineRang(z + 0.08);
    for (let i = 0; i < 18; i++) plant(monde, -2.4 + 0.28 * i + 0.06 * hasard(), z + 0.05 * hasard(), 1.2 + 0.35 * hasard());
  }

  const matRacine = new THREE.MeshStandardMaterial({ color: '#c8a874', roughness: 0.75 });
  const racines = [];
  for (let r = 0; r < 11; r++) {
    const pts = [new THREE.Vector3(0.12, -0.012, 0.503)];
    let angle = -Math.PI / 2 + (hasard() - 0.5) * 1.9;
    for (let k = 0; k < 8; k++) {
      angle += (hasard() - 0.5) * 0.8;
      const p = pts[pts.length - 1];
      pts.push(new THREE.Vector3(p.x + 0.042 * Math.cos(angle) - 0.008, Math.max(-0.7, p.y + 0.042 * Math.sin(angle)), 0.503));
    }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 70, 0.001 + 0.0008 * hasard(), 6), matRacine);
    scene.add(m);
    racines.push(m);
  }

  const goutte = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: '#eef8ff', roughness: 0.03, transmission: 1, thickness: 0.02, ior: 1.33 }));
  scene.add(goutte);
  const cible = new THREE.Vector3(0.06, -0.08, 0.42);

  return (p, t) => {
    coupe.uniformes.uRayon.value = 0.02 + 0.32 * (1 - Math.pow(1 - p, 1.6));
    const croissance = 0.25 + 0.75 * doux(p);
    for (const m of racines) m.geometry.setDrawRange(0, Math.floor((m.geometry.index.count / 6) * croissance) * 6);
    const c = t % 1;  // une goutte par seconde : se forme, tombe, entre dans la terre
    const chute = doux((c - 0.55) / 0.15), absorbe = Math.max(0, (c - 0.7) / 0.12);
    const taille = c < 0.7 ? doux(c / 0.55) : Math.max(0, 1 - absorbe);
    goutte.scale.set(taille, taille * 1.35, taille);
    goutte.position.set(0, 0.012 - 0.016 * chute * chute, 0.443);
    const q = doux(p);
    camera.position.set(entre(0.34, 0.18, q), entre(0.42, 0.3, q), entre(1.95, 1.6, q));
    monde.viser(cible);
    monde.dessiner();
  };
}
