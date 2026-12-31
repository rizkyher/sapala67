#!/usr/bin/env python3
"""Bake real elevation data into the assets the site ships.

Source: AWS Terrain Tiles (terrarium), https://registry.opendata.aws/terrain-tiles/
Usage:  python3 scripts/build-terrain.py [tile-cache-dir]
Needs:  numpy, pillow, contourpy

Writes static/terrain/{ciremai,atlas}.png  height in metres = R * 256 + G
       static/terrain/{ciremai,atlas}.svg  contour lines as reusable symbols
       src/lib/data/terrain.json           bounds, preloader ring, ridge lines, summit profile
"""
import json, math, sys, urllib.request
from pathlib import Path

import numpy as np
from contourpy import contour_generator
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'node_modules/.cache/terrain'
URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

# north, south, west, east
CIREMAI = dict(bounds=(-6.79, -6.99, 108.30, 108.51), zoom=12, grid=(300, 288))
ATLAS = dict(bounds=(-6.74, -7.60, 107.92, 108.66), zoom=10, grid=(240, 281))


def tile_xy(lat, lon, z):
    n = 2**z
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
    return (lon + 180) / 360 * n, y * n


def load(bounds, zoom, grid):
    n, s, w, e = bounds
    (x0, y0), (x1, y1) = tile_xy(n, w, zoom), tile_xy(s, e, zoom)
    X0, Y0, X1, Y1 = int(x0), int(y0), int(x1), int(y1)
    big = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256))
    for x in range(X0, X1 + 1):
        for y in range(Y0, Y1 + 1):
            path = CACHE / f'z{zoom}' / f'{x}_{y}.png'
            if not path.exists():
                path.parent.mkdir(parents=True, exist_ok=True)
                urllib.request.urlretrieve(URL.format(z=zoom, x=x, y=y), path)
            rgb = np.asarray(Image.open(path).convert('RGB')).astype(float)
            r, c = (y - Y0) * 256, (x - X0) * 256
            big[r : r + 256, c : c + 256] = rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
    crop = big[int((y0 - Y0) * 256) : int((y1 - Y0) * 256), int((x0 - X0) * 256) : int((x1 - X0) * 256)]
    small = Image.fromarray(np.maximum(crop, 0).astype('float32')).resize(grid, Image.LANCZOS)
    return blur(np.maximum(np.asarray(small), 0))


def blur(h):
    k = np.array([1, 4, 6, 4, 1]) / 16
    p = np.pad(h, 2, mode='edge')
    p = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, p)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, p)


def save_height(h, name):
    m = np.round(h).astype(int)
    rgb = np.stack([m >> 8, m & 255, np.zeros_like(m)], -1).astype('uint8')
    Image.fromarray(rgb).save(ROOT / f'static/terrain/{name}.png', optimize=True)


def simplify(pts, tol):
    """Douglas-Peucker."""
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    d = b - a
    rel = pts - a
    norm = np.hypot(*d)
    dist = np.abs(d[0] * rel[:, 1] - d[1] * rel[:, 0]) / norm if norm > 1e-9 else np.hypot(rel[:, 0], rel[:, 1])
    i = int(dist.argmax())
    if dist[i] <= tol:
        return np.array([a, b])
    return np.vstack([simplify(pts[: i + 1], tol)[:-1], simplify(pts[i:], tol)])


def svg_path(line, scale, tol):
    pts = simplify(line * scale, tol)
    if len(pts) < 4:
        return ''
    closed = np.allclose(line[0], line[-1])
    out, prev = [], None
    for p in np.round(pts).astype(int)[: -1 if closed else None]:
        out.append(f'M{p[0]} {p[1]}' if prev is None else f'l{p[0]-prev[0]} {p[1]-prev[1]}')
        prev = p
    return ''.join(out) + ('z' if closed else '')


def rounded(line, scale, tol):
    """Chaikin corner cutting, for the one contour that fills the screen when it opens."""
    p = simplify(line * scale, tol)[:-1]
    for _ in range(2):
        q = np.roll(p, -1, axis=0)
        p = np.stack([p * 0.75 + q * 0.25, p * 0.25 + q * 0.75], 1).reshape(-1, 2)
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) + 'z'


def save_contours(h, name, levels, tol, min_len):
    """One cacheable file. Pages draw it with <use href="/terrain/NAME.svg#kontur">."""
    size, (rows, cols) = 1000, h.shape
    scale = size / (cols - 1)
    gen = contour_generator(z=h)
    paths = []
    for level in levels:
        lines = [l for l in gen.lines(level) if np.hypot(*np.diff(l, axis=0).T).sum() * scale > min_len]
        d = ''.join(svg_path(l, scale, tol) for l in lines)
        if d:
            paths.append(f'<path pathLength="1" d="{d}"/>')
    box = f'0 0 {size} {round(size * (rows - 1) / (cols - 1))}'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><symbol id="kontur" viewBox="{box}" preserveAspectRatio="xMidYMid slice">{"".join(paths)}</symbol></svg>'
    (ROOT / f'static/terrain/{name}.svg').write_text(svg)
    print(name, 'levels', len(paths), 'bytes', len(svg))


def ridges(h, bands, width, height):
    """Silhouettes of successive depth bands seen from the south: far to near."""
    out = []
    for lo, hi in bands:
        band = h[int(lo * h.shape[0]) : int(hi * h.shape[0])].max(axis=0)
        y = height - band / 3100 * height
        x = np.linspace(0, width, len(band))
        pts = np.round(simplify(np.stack([x, y], 1), 1.2)).astype(int)
        out.append('M' + 'L'.join(f'{a} {b}' for a, b in pts))
    return out


if __name__ == '__main__':
    peak, area = load(**CIREMAI), load(**ATLAS)
    save_height(peak, 'ciremai')
    save_height(area, 'atlas')
    row, col = np.unravel_index(peak.argmax(), peak.shape)
    ring = max(contour_generator(z=peak).lines(2300), key=len)
    save_contours(peak, 'ciremai', range(300, 3000, 150), 1.3, 90)
    save_contours(area, 'atlas', range(200, 3000, 200), 1.6, 70)
    data = {
        'ciremai': {
            'bounds': CIREMAI['bounds'],
            'ring': rounded(ring, 1000 / (peak.shape[1] - 1), 1.5),
            'ridges': ridges(peak, [(0.42, 0.56), (0.56, 0.72), (0.72, 0.88)], 1600, 400),
            'profile': [int(v) for v in peak[row, :: max(1, peak.shape[1] // 100)]],
        },
        'atlas': {'bounds': ATLAS['bounds']},
    }
    (ROOT / 'src/lib/data/terrain.json').write_text(json.dumps(data, separators=(',', ':')))
    print('peak', peak.max(), 'at', col / (peak.shape[1] - 1), row / (peak.shape[0] - 1))
