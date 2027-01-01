"""Copie l'icône de l'application dans les dossiers d'icônes du projet Android généré par Capacitor.

Usage : python3 scripts/make-icons.py icon-512.png android/app/src/main/res
Les icônes adaptatives (mipmap-anydpi-v26) sont supprimées pour que Android utilise ces PNG.
"""
import os
import shutil
import sys

from PIL import Image

src, res = sys.argv[1], sys.argv[2]
sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}

shutil.rmtree(os.path.join(res, "mipmap-anydpi-v26"), ignore_errors=True)

base = Image.open(src).convert("RGBA")
for density, px in sizes.items():
    folder = os.path.join(res, f"mipmap-{density}")
    os.makedirs(folder, exist_ok=True)
    img = base.resize((px, px), Image.LANCZOS)
    for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
        img.save(os.path.join(folder, name))

print("Icônes générées dans", res)
