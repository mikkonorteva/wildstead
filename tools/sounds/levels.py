"""How loud each sound file is as the ear has it: python tools/sounds/levels.py -> src/soundlevels.js

K-weighted (ITU-R BS.1770). An air (amb_*): over the whole of it. Anything else: its loudest 0.4 s. The game sets each to
the level of its kind by this (src/soundfiles.js). To be run again whenever a file in src/assets/sounds is new or changed."""
import os, re, subprocess, json
from concurrent.futures import ThreadPoolExecutor
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); DIR = os.path.join(ROOT, 'src', 'assets', 'sounds')
B1, A1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]   # at 48 kHz
B2, A2 = [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]

def weighted(x):
    n = len(x) + 4800; z = np.exp(-2j * np.pi * np.fft.rfftfreq(n)); over = lambda b, a: (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.fft.irfft(np.fft.rfft(x, n) * over(B1, A1) * over(B2, A2), n)

def loud(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(DIR, name), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    p = weighted(np.frombuffer(raw, np.float32).astype(float)) ** 2
    if name.startswith('amb_'): e = p.mean()
    else: c = np.cumsum(np.pad(p, (19201, 19200))); e = (c[19200:] - c[:-19200]).max() / 19200
    return round(float(10 * np.log10(e + 1e-12)) - 0.7, 1)

if __name__ == '__main__':
    names = sorted(f for f in os.listdir(DIR) if f.endswith('.ogg'))
    with ThreadPoolExecutor(6) as pool: got = dict(zip([n[:-4] for n in names], pool.map(loud, names)))
    ids = {}
    for n, v in got.items(): ids.setdefault(re.sub(r'-\d+$', '', n), []).append(f'"{n}": {v}')
    with open(os.path.join(ROOT, 'src', 'soundlevels.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// Made by tools/sounds/levels.py: how loud each sound file is as the ear has it (dB, K-weighted). Not to be written by hand.\nexport const LOUD = {\n')
        for v in ids.values(): f.write('    ' + ', '.join(v) + ',\n')
        f.write('};\n')
    print(len(got), 'files')
