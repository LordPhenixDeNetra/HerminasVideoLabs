// Base commune des plans 3D : rendu, ciel HDRI, terre texturee (Poly Haven CC0), feuilles, ombres de contact, flou.
// Les modeles viennent de Blender (modeles/agro.glb) ; chaque plan (plans/*.js) compose sa scene et ses animations.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export { THREE };
export const L = 1080, H = 1920;
const RES = 'ressources/';

let graine = 7;
export const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
export const doux = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const entre = (a, b, x) => a + (b - a) * x;

export async function creerMonde({ ciel = 'bloem_field_sunrise', exposition = 1.0, brouillard = [3, 14] } = {}) {
  const rendu = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  rendu.setSize(L, H);
  rendu.setPixelRatio(1);
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.toneMapping = THREE.AgXToneMapping;
  rendu.toneMappingExposure = exposition;
  document.body.appendChild(rendu.domElement);

  const scene = new THREE.Scene();
  // Ciel et lumiere d'ambiance : une vraie photo panoramique HDR (le ciel visible ET la lumiere qui eclaire la scene).
  const hdr = await new HDRLoader().loadAsync(`${RES}${ciel}_1k.hdr`);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr;
  scene.background = hdr;
  scene.backgroundBlurriness = 0.03;
  scene.environmentIntensity = 0.9;
  scene.fog = new THREE.Fog('#d9c3a0', brouillard[0], brouillard[1]);

  const soleil = new THREE.DirectionalLight('#ffe2bd', 2.6);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 12 });
  soleil.shadow.bias = -0.0003;
  soleil.shadow.normalBias = 0.02;
  scene.add(soleil, soleil.target);
  const appoint = new THREE.DirectionalLight('#fff0dc', 1.2);  // eclairage d'appoint cote camera (faces a contre-jour)
  appoint.position.set(0.8, 0.9, 3.0);
  scene.add(appoint);

  const camera = new THREE.PerspectiveCamera(38, L / H, 0.01, 60);
  const composition = new EffectComposer(rendu);
  composition.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, L, H);  // ombres de contact (pieds des plants, sous la gaine, cailloux)
  ao.updateGtaoMaterial({ radius: 0.12, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 12 });
  composition.addPass(ao);
  const flou = new BokehPass(scene, camera, { focus: 1.0, aperture: 0.0015, maxblur: 0.006 });
  composition.addPass(flou);
  composition.addPass(new OutputPass());

  const modeles = await new GLTFLoader().loadAsync('modeles/agro.glb');
  const proto = {};
  for (const o of modeles.scene.children) proto[o.name] = o;
  const materiaux = materiauxAgro();
  modeles.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (materiaux[o.material.name]) o.material = materiaux[o.material.name];
  });

  return {
    rendu, scene, camera, soleil, flou, materiaux,
    /** Copie d'un modele Blender (Terre, Gaine, Goutteur, Plant, Cailloux, Reservoir). */
    modele: (nom) => proto[nom].clone(),
    viser(cible) { camera.lookAt(cible); flou.uniforms.focus.value = camera.position.distanceTo(cible); },
    dessiner() { composition.render(); },
  };
}

function texture(nom, couleur = false, repetition = 1) {
  const t = new THREE.TextureLoader().load(`${RES}${nom}.jpg`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repetition, repetition);
  t.anisotropy = 8;
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Feuille : degrade du vert sombre (base) au vert clair, nervure centrale et fines nervures paralleles. */
function textureFeuille(teinte) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 512;
  const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 512, 0, 0);
  d.addColorStop(0, teinte[0]); d.addColorStop(0.6, teinte[1]); d.addColorStop(1, teinte[2]);
  g.fillStyle = d; g.fillRect(0, 0, 64, 512);
  g.strokeStyle = 'rgba(255,255,230,0.35)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 512); g.stroke();
  g.strokeStyle = 'rgba(0,40,0,0.18)'; g.lineWidth = 1;
  for (const x of [10, 18, 25, 39, 46, 54]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Materiaux qui remplacent ceux exportes par Blender (memes noms). */
function materiauxAgro() {
  const sol = (nom, rep) => ({ map: texture(`${nom}_diff`, true, rep), normalMap: texture(`${nom}_nor`, false, rep),
    roughnessMap: texture(`${nom}_rough`, false, rep) });
  return {
    Feuille: new THREE.MeshStandardMaterial({ map: textureFeuille(['#2f6b25', '#4f9a3a', '#8cc063']), roughness: 0.55,
      side: THREE.DoubleSide, emissive: '#1d3d10', emissiveIntensity: 0.12 }),
    FeuilleSeche: new THREE.MeshStandardMaterial({ map: textureFeuille(['#6b5a2a', '#a08a45', '#c9b06a']), roughness: 0.7,
      side: THREE.DoubleSide }),
    Champ: new THREE.MeshStandardMaterial({ ...sol('red_dirt_mud_01', 6), normalScale: new THREE.Vector2(1.2, 1.2) }),
    Craquele: new THREE.MeshStandardMaterial({ ...sol('dry_ground_01', 4), normalScale: new THREE.Vector2(1.4, 1.4) }),
    Laterite: new THREE.MeshStandardMaterial({ ...sol('red_laterite_soil_stones', 4), normalScale: new THREE.Vector2(1.3, 1.3) }),
    Dior: new THREE.MeshStandardMaterial({ ...sol('farm_soil', 4), normalScale: new THREE.Vector2(1.2, 1.2) }),
    Gaine: new THREE.MeshPhysicalMaterial({ color: '#101010', roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
    Goutteur: new THREE.MeshPhysicalMaterial({ color: '#1f7a40', roughness: 0.4, clearcoat: 0.3 }),
    Reservoir: new THREE.MeshPhysicalMaterial({ color: '#1b5e8c', roughness: 0.45, clearcoat: 0.3 }),
    Metal: new THREE.MeshStandardMaterial({ color: '#8a8f94', roughness: 0.4, metalness: 0.8 }),
    Caillou: new THREE.MeshStandardMaterial({ color: '#6f6152', roughness: 0.92 }),
  };
}

/**
 * Terre « en coupe » : surface texturee (photo de sol), face de coupe en strates, bulbe d'humidite anime (uniforms.uRayon)
 * centre sur uniforms.uSource. Projection par la position dans le monde : pas de texture etiree sur le bloc.
 */
export function materiauCoupe(materiaux) {
  const champ = materiaux.Champ;
  const uniformes = {
    uRayon: { value: 0.0 }, uSource: { value: new THREE.Vector3(0, 0, 0.42) },
    uDiff: { value: champ.map }, uNor: { value: champ.normalMap },
    uSombre: { value: new THREE.Color('#5a3a22') }, uClair: { value: new THREE.Color('#a06a3c') },
    uSable: { value: new THREE.Color('#c08f5c') }, uHumide: { value: new THREE.Color('#2a1b11') },
  };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMonde; varying vec3 vNormaleMonde;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vNormaleMonde = normalize(mat3(modelMatrix) * objectNormal);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vMonde; varying vec3 vNormaleMonde;
        uniform float uRayon; uniform vec3 uSource, uSombre, uClair, uSable, uHumide; uniform sampler2D uDiff, uNor;
        float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float bruit(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.0), f.x), f.y), f.z);
        }
        float mouille() {
          vec3 d = (vMonde - uSource) * vec3(1.0, 0.72, 1.0);
          return 1.0 - smoothstep(uRayon - 0.045, uRayon, length(d) + 0.05 * (bruit(vMonde * 18.0) - 0.5));
        }
        bool dessus() { return vNormaleMonde.y > 0.5; }
        vec2 uvMonde() { return dessus() ? vMonde.xz * 0.9 : vMonde.xy * 1.6; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 photo = texture2D(uDiff, uvMonde()).rgb;
        float g = dot(photo, vec3(0.33));
        vec3 coupe = mix(uSombre, uClair, smoothstep(0.25, 0.7, bruit(vMonde * 20.0) * 0.6 + g * 0.8));
        coupe = mix(coupe, uSable, smoothstep(-0.10, -0.24, vMonde.y));                       // strates
        vec3 sol = dessus() ? photo : coupe * (0.75 + 0.5 * g);
        diffuseColor.rgb = mix(sol, uHumide * (0.85 + 0.3 * g), mouille() * 0.92);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 t = texture2D(uNor, uvMonde()).xyz * 2.0 - 1.0;
          vec3 nm = dessus() ? normalize(vec3(t.x, t.z, -t.y)) : normalize(vec3(t.x, t.y, t.z));
          normal = normalize(mix(normal, normalize((viewMatrix * vec4(nm, 0.0)).xyz), dessus() ? 0.85 : 0.45));
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.6, mouille());`);
  };
  return { materiau: m, uniformes };
}

/** Plant (modele Blender) place au sol ; « sec » : feuilles jaunies et tombantes. */
export function plant(monde, x, z, echelle = 1, sec = false) {
  const p = monde.modele('Plant');
  p.position.set(x, 0, z);
  p.scale.set(echelle, echelle * (sec ? 0.75 : 1), echelle);
  p.rotation.y = hasard() * Math.PI * 2;
  if (sec) {
    p.rotation.z = (hasard() - 0.5) * 0.4;
    p.traverse((o) => { if (o.isMesh) o.material = monde.materiaux.FeuilleSeche; });
  }
  monde.scene.add(p);
  return p;
}
