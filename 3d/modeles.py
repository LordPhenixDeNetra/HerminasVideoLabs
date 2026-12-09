"""Modeles 3D des videos, fabriques par script et exportes en glTF (3d/modeles/agro.glb).

Blender ne fait QUE les modeles : scenes, animations et rendu sont faits par Three.js (3d/plan.html + 3d/plans/*.js).
Les materiaux portent un nom que Three.js remplace par ses propres materiaux (3d/commun.js).
blender -b -P 3d/modeles.py
Reperes Blender (Z en haut) : la coupe du sol est la face y = -0.5, la gaine court le long de X en y = -0.42.
"""
import math
import os
import random

import bmesh
import bpy
from mathutils import noise, Vector

ICI = os.path.dirname(os.path.abspath(__file__))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)


def hexa(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)) + (1.0,)


def materiau(nom, couleur, rugosite=0.5, metal=0.0, double=False):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hexa(couleur)
    p.inputs["Roughness"].default_value = rugosite
    p.inputs["Metallic"].default_value = metal
    m.use_backface_culling = not double
    return m


def objet_actif():
    return bpy.context.view_layer.objects.active


# --- Bloc de terre : surface irreguliere (petites mottes), faces de coupe planes ----------------------------------
# La matiere « Terre » est remplacee dans Three.js par un shader (grain, strates, bulbe d'humidite anime).
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.4))
bloc = objet_actif()
bloc.name = "Terre"
bloc.scale = (2.0, 1.0, 0.8)
bpy.ops.object.transform_apply(scale=True)
bm = bmesh.new()
bm.from_mesh(bloc.data)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=48, use_grid_fill=True)
for v in bm.verts:
    if v.co.z > -0.001:  # surface du sol uniquement
        n = noise.noise(Vector((v.co.x * 9, v.co.y * 9, 0.0))) + 0.4 * noise.noise(Vector((v.co.x * 31, v.co.y * 31, 3.0)))
        v.co.z += 0.012 * n
bm.to_mesh(bloc.data)
bm.free()
bloc.data.materials.append(materiau("Terre", "#7a5030", 0.95))
bpy.ops.object.shade_smooth()

# --- Gaine (polyethylene noir) et goutteur (anneau vert) ----------------------------------------------------------
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.018, depth=2.6, location=(0, -0.42, 0.018),
                                    rotation=(0, math.pi / 2, 0))
gaine = objet_actif()
gaine.name = "Gaine"
noir = materiau("Gaine", "#121212", 0.32)
gaine.data.materials.append(noir)
bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.023, depth=0.07, location=(0, -0.42, 0.018),
                                    rotation=(0, math.pi / 2, 0))
goutteur = objet_actif()
goutteur.name = "Goutteur"
goutteur.data.materials.append(materiau("Goutteur", "#1f7a40", 0.35))
bpy.ops.object.shade_smooth()

# --- Jeune plant : tige + 5 feuilles arquees (grilles subdivisees pour que la courbure s'applique) ----------------
vert = materiau("Feuille", "#4f9a3a", 0.5, double=True)


def feuille(longueur, largeur, inclinaison, azimut, hauteur, courbure=70, vrille=25):
    """Feuille facon jeune mais, construite point par point (pas de modificateurs) : la nervure part presque verticale
    (inclinaison en degres depuis la verticale) et s'arque de `courbure` degres ; la lame s'elargit puis s'effile,
    pliee en V le long de la nervure et vrillee de `vrille` degres jusqu'a la pointe."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=6, y_subdivisions=24, size=1, location=(0, 0, 0))
    f = objet_actif()
    n = 24
    # Nervure : on avance pas a pas en tournant progressivement vers l'exterieur et le bas.
    centre, direction = [Vector((0, 0, 0))], []
    for i in range(n + 1):
        phi = math.radians(inclinaison + courbure * (i / n) ** 1.6)
        direction.append(Vector((0, math.sin(phi), math.cos(phi))))
        if i < n:
            centre.append(centre[-1] + direction[-1] * (longueur / n))
    bm = bmesh.new()
    bm.from_mesh(f.data)
    for v in bm.verts:
        u, t = v.co.x * 2, v.co.y + 0.5      # u : -1..1 en travers, t : 0..1 de la base a la pointe
        i = min(n, round(t * n))
        demi = largeur * (0.55 + 0.9 * t) * (1 - t ** 3)
        tangente = direction[i]
        travers = Vector((1, 0, 0))
        normale = tangente.cross(travers).normalized()
        tau = math.radians(vrille) * t       # vrille progressive
        cote = travers * math.cos(tau) + normale * math.sin(tau)
        haut = tangente.cross(cote).normalized()
        v.co = centre[i] + cote * (u * demi) + haut * (abs(u) * demi * 0.45)  # pli en V
    bm.to_mesh(f.data)
    bm.free()
    f.rotation_euler = (0, 0, math.radians(azimut))
    f.location.z = hauteur
    f.data.materials.append(vert)
    bpy.ops.object.shade_smooth()
    return f


bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.006, depth=0.16, location=(0, 0, 0.08))
tige = objet_actif()
tige.data.materials.append(vert)
morceaux = [tige] + [feuille(0.3 - 0.025 * k, 0.011, 18 + 4 * k, 137.5 * k + random.uniform(-10, 10), 0.02 + 0.028 * k,
                             courbure=random.uniform(55, 85), vrille=random.uniform(10, 35)) for k in range(6)]
bpy.ops.object.select_all(action="DESELECT")
for m in morceaux:
    m.select_set(True)
bpy.context.view_layer.objects.active = tige
bpy.ops.object.join()
plant = objet_actif()
plant.name = "Plant"  # a l'origine : Three.js le place et le duplique

# --- Cailloux poses sur la surface ------------------------------------------------------------------------------
gris = materiau("Caillou", "#7d6d5b", 0.9)
cailloux = []
for _ in range(45):
    r = random.uniform(0.005, 0.017)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r,
                                          location=(random.uniform(-0.95, 0.95), random.uniform(-0.47, 0.47), r * 0.3))
    c = objet_actif()
    c.scale = (1, random.uniform(0.6, 1), random.uniform(0.4, 0.7))
    c.data.materials.append(gris)
    cailloux.append(c)
bpy.ops.object.select_all(action="DESELECT")
for c in cailloux:
    c.select_set(True)
bpy.context.view_layer.objects.active = cailloux[0]
bpy.ops.object.join()
objet_actif().name = "Cailloux"

# --- Reservoir d'eau sur pieds (plan « reseau ») ------------------------------------------------------------------
bleu, metal = materiau("Reservoir", "#1b5e8c", 0.45), materiau("Metal", "#8a8f94", 0.4, metal=0.8)
pieces = []
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.35, depth=0.7, location=(0, 0, 1.05))
pieces.append(objet_actif()); objet_actif().data.materials.append(bleu)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=12, radius=0.35, location=(0, 0, 1.4))
dome = objet_actif()
dome.scale.z = 0.25
dome.data.materials.append(bleu)
pieces.append(dome)
for k in range(4):  # pieds et traverses
    a = math.pi / 4 + k * math.pi / 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.02, depth=0.72, location=(0.3 * math.cos(a), 0.3 * math.sin(a), 0.36))
    objet_actif().data.materials.append(metal)
    pieces.append(objet_actif())
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.7))
plateau = objet_actif()
plateau.scale = (0.66, 0.66, 0.03)
plateau.data.materials.append(metal)
pieces.append(plateau)
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.03, depth=0.75, location=(0.3, 0, 0.36))  # descente d'eau
descente = objet_actif()
descente.data.materials.append(noir)
pieces.append(descente)
bpy.ops.object.select_all(action="DESELECT")
for p in pieces:
    p.select_set(True)
bpy.context.view_layer.objects.active = pieces[0]
bpy.ops.object.join()
objet_actif().name = "Reservoir"
bpy.ops.object.shade_smooth()

# --- Cultures de la base d'éléments (3d/cultures.py) ---------------------------------------------------------------
import sys
sys.path.insert(0, ICI)
import cultures
cultures.construire(feuille, materiau, objet_actif)

os.makedirs(os.path.join(ICI, "modeles"), exist_ok=True)
sortie = os.path.join(ICI, "modeles", "agro.glb")
bpy.ops.export_scene.gltf(filepath=sortie, export_format="GLB", export_apply=True, export_yup=True)
print("MODELES_EXPORTES", sortie, os.path.getsize(sortie) // 1024, "Ko")
