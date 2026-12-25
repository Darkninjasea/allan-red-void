"""Scatters points over the real mask geometry for the particle version. python3 mask_points.py ../../src/living/mask-points.json"""
import base64, json, sys
import numpy as np
N = 18000
rng = np.random.default_rng(4)
tri, kind = [], []
for o in json.load(open('mask.json')):
    key = o['key'].split('-')[-1]
    if key == 'core': continue
    t = np.array(o['v'], float).reshape(-1, 3, 3); tri.append(t); kind += [{'bone': 0, 'iron': 1, 'eye': 2}[key]] * len(t)
tri = np.concatenate(tri); kind = np.array(kind)
n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); area = np.linalg.norm(n, axis=1); n /= np.maximum(area, 1e-12)[:, None]
# Only what faces outward to the front half matters; eyes get extra points so they burn.
weight = area * np.choose(kind, [1.5, 0.8, 9]) * np.where(n[:, 2] > -0.25, 1, 0.12)
pick = rng.choice(len(tri), N, p=weight / weight.sum()); a, b = np.sqrt(rng.random(N)), rng.random(N)
p = tri[pick, 0] * (1 - a)[:, None] + tri[pick, 1] * (a * (1 - b))[:, None] + tri[pick, 2] * (a * b)[:, None]
lo, hi = p.min(0), p.max(0); p = (p - (lo + hi) / 2) / ((hi[1] - lo[1]) / 2)
light = np.array([-0.55, 0.6, 0.6]); light /= np.linalg.norm(light)
shade = np.clip(n[pick] @ light, 0, 1) ** 1.6
out = np.zeros((N, 4), np.int16); out[:, :3] = np.round(p * 20000); out[:, 3] = kind[pick] * 1000 + np.round(shade * 999)
json.dump(base64.b64encode(out.tobytes()).decode(), open(sys.argv[1], 'w')); print(np.abs(p).max(0), np.bincount(kind[pick]))
