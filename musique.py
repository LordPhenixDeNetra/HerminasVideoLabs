"""Musique de fond legere generee par calcul (libre de droits) : nappe d'accords, arpege facon marimba, battement doux.
Usage : python musique.py <duree_s> <sortie.wav> [enjouee|grave|calme]"""
import math
import struct
import sys
import wave

DUREE = float(sys.argv[1])
SORTIE = sys.argv[2]
HUMEUR = sys.argv[3] if len(sys.argv) > 3 else "enjouee"
SR = 22050
BPM = {"enjouee": 100, "grave": 88, "calme": 76}[HUMEUR]
TEMPS = 60 / BPM
MESURE = 4 * TEMPS

note = lambda n: 440 * 2 ** ((n - 69) / 12)  # numero MIDI -> Hz
# Progressions (MIDI) : enjouee = Do Sol Lam Fa ; grave = Lam Fa Do Sol (plus tendue pour les alertes)
ACCORDS = {
    "enjouee": [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
    "grave": [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
    "calme": [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53]],  # Fa Do Rém Sib, sans battement
}[HUMEUR]
CALME = HUMEUR == "calme"

echantillons = []
for i in range(int(DUREE * SR)):
    t = i / SR
    accord = ACCORDS[int(t / MESURE) % len(ACCORDS)]
    tm = t % MESURE
    # Nappe : sinus doux, attaque lente en debut de mesure
    env_nappe = min(1, tm / 0.6) * (0.85 + 0.15 * math.sin(2 * math.pi * 0.5 * t))
    nappe = sum(math.sin(2 * math.pi * note(n - 12) * t) for n in accord) / 3 * 0.22 * env_nappe
    # Arpege en croches : note de l'accord une octave au-dessus, decroissance rapide (marimba)
    croche = TEMPS if CALME else TEMPS / 2  # calme : une note par temps
    k = int(t / croche)
    tc = t % croche
    n_arp = accord[[0, 1, 2, 1][k % 4]] + 12
    arpege = (math.sin(2 * math.pi * note(n_arp) * tc) + 0.3 * math.sin(4 * math.pi * note(n_arp) * tc)) \
        * math.exp(-9 * tc) * 0.20
    # Battement doux sur les temps 1 et 3 (sinus descendant 110 -> 50 Hz)
    tb = t % (2 * TEMPS)
    battement = math.sin(2 * math.pi * (50 + 60 * math.exp(-25 * tb)) * tb) * math.exp(-10 * tb) * 0.35
    v = nappe + arpege * (0.8 if CALME else 1) + (0 if CALME else battement)
    fondu = min(1, t / 1.0, (DUREE - t) / 1.5)  # entree et sortie en fondu
    echantillons.append(max(-1, min(1, v * fondu)))

with wave.open(SORTIE, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(s * 32000)) for s in echantillons))
print(f"{SORTIE} : {DUREE:.1f} s, humeur {HUMEUR}")
