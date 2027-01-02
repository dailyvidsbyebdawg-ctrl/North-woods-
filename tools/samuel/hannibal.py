#!/usr/bin/env python3
"""Stand-in for the A-Square Hannibal in .577 Tyrannosaur: the CZ 550 safari model made heavier, with a bull barrel.
Run from the repo root. A real model under the same file name replaces it; then take the 'hannibal' entry in guns.json from that model."""
import gzip, io, json, struct
import numpy as np
from PIL import Image
S = 1.10            # the whole rifle, across its length
B = 1.34            # the barrel on top of that
L = .6096 / .635    # 24 inch barrel
raw = gzip.decompress(open('assets/guns/cz550.glb', 'rb').read())
n = struct.unpack('<I', raw[12:16])[0]
j = json.loads(raw[20:20 + n]); o = 28 + n
buf = bytearray(raw[o:])
def view(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    k = {'VEC3': 3, 'VEC4': 4, 'VEC2': 2, 'SCALAR': 1}[a['type']]
    assert a['componentType'] == 5126 and not v.get('byteStride') or v.get('byteStride') == 4 * k, v
    return np.frombuffer(buf, '<f4', a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
barrel = [q for q in j['nodes'] if q['name'] == 'barrel'][0]
bp = view(j['meshes'][barrel['mesh']]['primitives'][0]['attributes']['POSITION']).copy()
def rad(x):         # radius of the old barrel at x
    m = abs(bp[:, 0] - x) < .03
    return float(np.hypot(bp[m, 1], bp[m, 2]).max()) if m.any() else .009
lift = {k: rad(x) * S * (B - 1) for k, x in (('sight_rear', .12), ('sight_front', .61))}
for q in j['nodes']:
    nm = q['name']; p = j['meshes'][q['mesh']]['primitives'][0]['attributes']
    P = view(p['POSITION']); P.flags.writeable = False
    ac = j['accessors'][p['POSITION']]; v = j['bufferViews'][ac['bufferView']]; at = v.get('byteOffset', 0) + ac.get('byteOffset', 0)
    N = P.copy(); N[:, 1:] *= S
    if nm == 'barrel': N[:, 1:] *= B; N[:, 0] *= L
    if nm in lift:
        N[:, 0] += (L - 1) * (.12 if nm == 'sight_rear' else .61)
        # the band around the barrel grows with it, the blade and leaf only ride higher
        ring = np.hypot(N[:, 1], N[:, 2]) < .0135 * S
        N[ring, 1:] *= B; N[~ring, 1] += lift[nm]
    if nm == 'stock': N[:, 2] *= 1.07
    if q.get('translation'): q['translation'] = [q['translation'][0], q['translation'][1] * S, q['translation'][2] * S]
    del P
    buf[at:at + N.nbytes] = N.astype('<f4').tobytes()
    ac['min'] = [float(x) for x in N.min(0)]; ac['max'] = [float(x) for x in N.max(0)]
j['materials'][0]['name'] = 'hannibal'
# darker, redder walnut
im = j['images'][0]; v = j['bufferViews'][im['bufferView']]; a = v.get('byteOffset', 0)
x = np.asarray(Image.open(io.BytesIO(bytes(buf[a:a + v['byteLength']]))).convert('RGB')).astype(float)
w = np.clip((x[..., 0] - x[..., 2] * 1.25) / 30, 0, 1)[..., None]
x = x * (1 - w) + x * np.array([.74, .58, .52]) * w
b = io.BytesIO(); Image.fromarray(x.clip(0, 255).astype('u1')).save(b, 'WEBP', quality=90, method=6)
new = {im['bufferView']: b.getvalue()}; out = bytearray()
for i, v in enumerate(j['bufferViews']):
    d = new.get(i) or bytes(buf[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
    while len(out) % 4: out += b'\0'
    v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
while len(out) % 4: out += b'\0'
j['buffers'][0]['byteLength'] = len(out)
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
g = struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(out)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(out), 0x4E4942) + bytes(out)
open('assets/guns/hannibal.glb', 'wb').write(gzip.compress(g, 9, mtime=0))
G = json.load(open('assets/guns/guns.json')); m = json.loads(json.dumps(G['cz550'])); m['id'] = 'hannibal'
for k, p in m['pts'].items(): m['pts'][k] = [round(p[0], 4), round(p[1] * S, 4), round(p[2] * S, 4)]
m['pts']['muzzle'][0] = .6096
m['pts']['rear'] = [round(.103 * L, 4), round(.0265 * S + lift['sight_rear'], 4), 0]
m['pts']['front'] = [round(.6185 - .61 * (1 - L), 4), round(.0265 * S + lift['sight_front'], 4), 0]
G['hannibal'] = m; G['att']['bipod']['hannibal'] = [.197, -.045, 0]
json.dump(G, open('assets/guns/guns.json', 'w'), separators=(',', ':'))
print(lift, m['pts'])
