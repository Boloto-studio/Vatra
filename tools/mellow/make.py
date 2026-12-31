#!/usr/bin/env python3
"""Makes shaderpacks/Mellow-Vatra.zip, the Steam Deck's shaders, from Mellow v3.5.1 (MIT, by TheCMK, https://modrinth.com/shader/mellow):
    python3 -I tools/mellow/make.py "Mellow v3.5.1.zip" [BASE STEEP WAVES]
It gets nicer water and brighter evenings. Which of its options are on is in Vatra Colonies (OtherMods.mellow).
BASE: how much is reflected looking straight down; STEEP: lower means more reflection at an angle; WAVES: how strong the ripples are."""
import sys, zipfile, pathlib, re
original, target = sys.argv.pop(1), pathlib.Path(__file__).resolve().parents[2] / 'shaderpacks/Mellow-Vatra.zip'
base, steep, waves = (sys.argv[1:] + ['0.18', '2.2', '1.3'][len(sys.argv) - 1:])[:3]
# added to Mellow's own colors: a brighter, more golden evening
evening = dict(SUNSET_RED=.75, SUNSET_GREEN=.45, SUNSET_BLUE=.15, SUNSET_SKY_G_R=.6, SUNSET_SKY_G_G=.36, SUNSET_SKY_G_B=.15, SUNSET_SKY_T_R=.12, SUNSET_SKY_T_G=.12, SUNSET_SKY_T_B=.22, SUNSET_AMBIENT=.35)
src = zipfile.ZipFile(original); n = [0, 0, 0]
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as out:
    for i in src.infolist():
        d = src.read(i)
        if i.filename.endswith(('.fsh', '.vsh', '.glsl')):
            t = d.decode()
            a = 'float Fresnel = schlick(-ViewPosN, WaterNormal, 0.02);'
            n[0] += t.count(a); t = t.replace(a, f'float Fresnel = mix({base}, 1.0, pow(1.0 - clamp(dot(-ViewPosN, WaterNormal), 0.0, 1.0), {steep})); // Vatra: water reflects more')
            a = 'BaseColor.rgb += Reflection * Fresnel;'
            n[1] += t.count(a); t = t.replace(a, 'BaseColor = mix(BaseColor, vec4(Reflection, 1.0), Fresnel); // Vatra: and hides what is below it')
            t, k = re.subn(r'(vec2 noise_water\(vec2 Coords, float Dist\) \{.*?return color \* Attenuation)', rf'\1 * {waves}', t, flags=re.S); n[2] += k
            t = t.replace('sqrt(1 - (N.x * N.x + N.y * N.y))', 'sqrt(max(0.05, 1 - (N.x * N.x + N.y * N.y)))')
            for k, v in evening.items(): t = re.sub(rf'(#define {k}) 0\.0\b', rf'\g<1> {v}', t)
            d = t.encode()
        out.writestr(i, d)
print('changed', n)
