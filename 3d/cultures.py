"""Cultures de la base d'éléments 3D (appelé par modeles.py, dans Blender) : Mil, Mais, Arachide, Niebe, Oignon, Tomate.
Chaque culture est un seul objet, à l'origine, posé au sol (Z en haut, mètres). Tailles adultes réalistes ; Three.js
les met à l'échelle si besoin. Les matériaux « Feuille » et « FeuilleSeche » sont remplacés par ceux de commun.js ;
les autres (épi, cosse, fruit, bulbe) gardent leur couleur Blender.
"""
import math
import random

import bpy
from mathutils import Vector


def construire(feuille, materiau, objet_actif):
    vert = bpy.data.materials["Feuille"]
    epi = materiau("Epi", "#c9a25a", 0.8)
    cosse = materiau("Cosse", "#8f9a52", 0.7)
    rouge = materiau("Tomate", "#b8261a", 0.5)
    verte = materiau("TomateVerte", "#7fae4a", 0.45)
    bulbe = materiau("Bulbe", "#7a2f4a", 0.45)
    spathe = materiau("Spathe", "#a8b65a", 0.6)

    def joindre(nom, morceaux):
        bpy.ops.object.select_all(action="DESELECT")
        for m in morceaux:
            m.select_set(True)
        bpy.context.view_layer.objects.active = morceaux[0]
        bpy.ops.object.join()
        o = objet_actif()
        o.name = nom
        bpy.ops.object.shade_smooth()
        o.location.x = 0
        return o

    def cylindre(r, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), n=12):
        bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=loc, rotation=rot)
        o = objet_actif(); o.data.materials.append(mat); return o

    def ovale(rx, ry, rz, mat, loc, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=loc, rotation=rot)
        o = objet_actif(); o.scale = (rx, ry, rz); o.data.materials.append(mat); return o

    def tige_courbe(points, r, mat):
        """Tige qui passe par des points (tube de courbe Bézier converti en maillage)."""
        c = bpy.data.curves.new("tige", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 2
        s = c.splines.new("POLY"); s.points.add(len(points) - 1)
        for p, q in zip(s.points, points): p.co = (*q, 1)
        o = bpy.data.objects.new("tige", c); bpy.context.collection.objects.link(o)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target="MESH")
        o = objet_actif(); o.data.materials.append(mat); return o

    # --- Mil (mil à chandelle) : tige 1,4 m, feuilles longues et fines, épi cylindrique en haut -------------------------
    m = [cylindre(0.011, 1.4, vert, (0, 0, 0.7))]
    m += [feuille(0.62 - 0.03 * k, 0.022, 28 + 3 * k, 137.5 * k + random.uniform(-15, 15), 0.12 + 0.13 * k,
                  courbure=random.uniform(55, 80), vrille=random.uniform(10, 30)) for k in range(8)]
    e = cylindre(0.017, 0.28, epi, (0, 0, 1.52), n=16)
    for v in e.data.vertices: v.co.x *= 1 + 0.25 * math.sin(v.co.z * 60); v.co.y *= 1 + 0.25 * math.cos(v.co.z * 60)
    m.append(e)
    joindre("Mil", m)

    # --- Maïs : tige épaisse 1,6 m, feuilles larges, panicule en haut, un épi dans sa spathe ---------------------------
    m = [cylindre(0.016, 1.6, vert, (0, 0, 0.8))]
    m += [feuille(0.75 - 0.04 * k, 0.04, 30 + 2 * k, 180 * k + random.uniform(-20, 20), 0.15 + 0.14 * k,
                  courbure=random.uniform(60, 85), vrille=random.uniform(15, 35)) for k in range(9)]
    for k in range(7):                                                     # panicule : brins fins en éventail
        a = k / 7 * 2 * math.pi
        m.append(tige_courbe([(0, 0, 1.58), (0.08 * math.cos(a), 0.08 * math.sin(a), 1.7), (0.14 * math.cos(a), 0.14 * math.sin(a), 1.68)], 0.003, epi))
    m.append(ovale(0.028, 0.028, 0.11, spathe, (0.05, 0, 0.85), (0, math.radians(25), 0)))
    m.append(ovale(0.022, 0.022, 0.05, epi, (0.085, 0, 0.94), (0, math.radians(25), 0)))
    joindre("Mais", m)

    # --- Arachide : touffe basse et dense (≈ 20 cm), tiges rampantes, feuilles à 4 folioles bien ouvertes ----------
    m = []
    for k in range(30):
        a, l = random.uniform(0, 2 * math.pi), random.uniform(0.04, 0.17)
        bout = (l * math.cos(a), l * math.sin(a), random.uniform(0.07, 0.2))
        m.append(tige_courbe([(0, 0, 0.01), (bout[0] * 0.6, bout[1] * 0.6, bout[2] * 0.6), bout], 0.0022, vert))
        for j in range(4):
            b = a + (j - 1.5) * 0.7
            m.append(ovale(0.03, 0.017, 0.003, vert, (bout[0] + 0.03 * math.cos(b), bout[1] + 0.03 * math.sin(b), bout[2] + 0.004 * j), (0, random.uniform(-.25, .25), b)))
    joindre("Arachide", m)

    # --- Niébé : buisson (≈ 35 cm) de feuilles à 3 grandes folioles, gousses fines qui pendent ---------------------------
    m = []
    for k in range(20):
        a, l = random.uniform(0, 2 * math.pi), random.uniform(0.05, 0.2)
        bout = (l * math.cos(a), l * math.sin(a), random.uniform(0.15, 0.36))
        m.append(tige_courbe([(0, 0, 0.01), (bout[0] * 0.5, bout[1] * 0.5, bout[2] * 0.75), bout], 0.0028, vert))
        for da, s in [(0, 1.0), (1.4, 0.8), (-1.4, 0.8)]:
            b = a + da
            m.append(ovale(0.06 * s, 0.035 * s, 0.004, vert, (bout[0] + 0.055 * s * math.cos(b), bout[1] + 0.055 * s * math.sin(b), bout[2]), (0, random.uniform(-.3, .3), b)))
    for k in range(4):
        a = k * 1.6 + 0.4
        x, y = 0.09 * math.cos(a), 0.09 * math.sin(a)
        m.append(tige_courbe([(x, y, 0.24), (x * 1.25, y * 1.25, 0.17), (x * 1.4, y * 1.4, 0.06)], 0.0035, cosse))
    joindre("Niebe", m)

    # --- Oignon (violet de Galmi) : feuilles tubulaires dressées, bulbe à moitié enterré -----------------------------
    m = [ovale(0.034, 0.034, 0.03, bulbe, (0, 0, 0.018))]
    for k in range(8):
        a, inc = k * 2.4, random.uniform(0.05, 0.3)
        h = random.uniform(0.32, 0.45)
        m.append(tige_courbe([(0, 0, 0.05), (math.sin(inc) * h * 0.3 * math.cos(a), math.sin(inc) * h * 0.3 * math.sin(a), h * 0.55),
                              (math.sin(inc) * h * 0.8 * math.cos(a), math.sin(inc) * h * 0.8 * math.sin(a), h)], 0.006, vert))
    joindre("Oignon", m)

    # --- Tomate : pied touffu (≈ 60 cm), rameaux obliques, feuilles composées larges, fruits rouges et verts -----------
    m = [tige_courbe([(0, 0, 0), (0.02, 0, 0.3), (-0.01, 0.01, 0.6)], 0.009, vert)]
    for k in range(14):
        a, z = k * 2.4, 0.08 + 0.035 * k
        l = random.uniform(0.16, 0.26)
        bout = (l * math.cos(a), l * math.sin(a), z + random.uniform(0.02, 0.1))
        m.append(tige_courbe([(0, 0, z), (bout[0] * 0.5, bout[1] * 0.5, z + 0.06), bout], 0.0045, vert))
        for j in range(4):
            t = (j + 1.5) / 5.5
            p = Vector((bout[0] * t, bout[1] * t, z + (bout[2] - z) * t + 0.02))
            for s in (-1, 1):
                b = a + s * 1.1
                m.append(ovale(0.034, 0.02, 0.003, vert, (p.x + 0.028 * math.cos(b), p.y + 0.028 * math.sin(b), p.z), (random.uniform(-.3, .3), 0, b)))
        m.append(ovale(0.03, 0.018, 0.003, vert, (bout[0] * 1.08, bout[1] * 1.08, bout[2] + 0.015), (0, 0, a)))
    for k in range(8):
        a, z = k * 1.9, random.uniform(0.18, 0.42)
        r = 0.03 if k < 6 else 0.025
        m.append(ovale(r, r, r * 0.88, rouge if k < 6 else verte, (0.1 * math.cos(a), 0.1 * math.sin(a), z)))
    joindre("Tomate", m)
