"""The area's local frame, exactly as the app reads it (template.html LL): x east, y north, metres from region.origin,
KX = region.kx or 111320·cos(lat0), KY = region.ky or 111190. The app's z is -y. The terrain grid starts at the bbox's
south-west corner; row 0 of hm.txt is the north edge."""
import math
import numpy as np


class Frame:
    def __init__(self, reg, step):
        o = reg['origin']
        self.lat0, self.lon0 = o['lat'], o['lon']
        self.kx = reg.get('kx') or 111320 * math.cos(math.radians(self.lat0))
        self.ky = reg.get('ky') or 111190
        bb = reg['bbox']
        self.step = float(step)
        X0, Y0 = self.xy(bb['s'], bb['w'])
        X1, Y1 = self.xy(bb['n'], bb['e'])
        self.nx = int(round((X1 - X0) / step)) + 1
        self.ny = int(round((Y1 - Y0) / step)) + 1
        self.X0, self.Y0 = X0, Y0
        self.X1, self.Y1 = X0 + (self.nx - 1) * step, Y0 + (self.ny - 1) * step

    def xy(self, lat, lon):
        return ((lon - self.lon0) * self.kx, (lat - self.lat0) * self.ky)

    def ll(self, x, y):
        return (self.lat0 + y / self.ky, self.lon0 + x / self.kx)

    def app(self, lat, lon):
        """app coordinates (x, z) in whole metres"""
        x, y = self.xy(lat, lon)
        return round(x), round(-y)

    def grid_ll(self):
        """lat, lon arrays (ny, nx) of the grid nodes, row 0 north"""
        xs = self.X0 + np.arange(self.nx) * self.step
        ys = self.Y1 - np.arange(self.ny) * self.step
        gx, gy = np.meshgrid(xs, ys)
        return self.lat0 + gy / self.ky, self.lon0 + gx / self.kx

    def grid_json(self):
        return dict(nx=self.nx, ny=self.ny, x0=round(self.X0, 1), x1=round(self.X1, 1), y0=round(self.Y0, 1), y1=round(self.Y1, 1))

    def inside(self, lat, lon, margin=0):
        x, y = self.xy(lat, lon)
        return self.X0 + margin < x < self.X1 - margin and self.Y0 + margin < y < self.Y1 - margin


class Terrain:
    """Heights on the frame's grid (H[j, i], row 0 north) with bilinear sampling, as the app's coarse grid does."""
    def __init__(self, fr, H):
        self.fr, self.H = fr, H

    def at_xy(self, x, y):
        fr = self.fr
        gx = (x - fr.X0) / fr.step; gy = (fr.Y1 - y) / fr.step
        i = int(np.clip(gx, 0, fr.nx - 2)); j = int(np.clip(gy, 0, fr.ny - 2)); fx = gx - i; fy = gy - j
        H = self.H
        return float(H[j, i] * (1 - fx) * (1 - fy) + H[j, i + 1] * fx * (1 - fy) + H[j + 1, i] * (1 - fx) * fy + H[j + 1, i + 1] * fx * fy)

    def at(self, lat, lon):
        return self.at_xy(*self.fr.xy(lat, lon))


def plen(P):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(P, P[1:]))


def resample(P, step=20.0):
    """Points every `step` metres along polyline P (x, y), keeping both ends (the app's run spacing)."""
    if len(P) < 2: return list(P)
    out = [P[0]]; carry = 0.0
    for a, b in zip(P, P[1:]):
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        t = step - carry
        while t <= d:
            out.append((a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d)); t += step
        carry = d - (t - step)
    if math.hypot(out[-1][0] - P[-1][0], out[-1][1] - P[-1][1]) > 4: out.append(P[-1])
    return out


def simplify(P, tol):
    """Douglas-Peucker on (x, y) or (lat, lon) points (tol in the same units)."""
    if len(P) < 3: return list(P)
    a, b = P[0], P[-1]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1e-12
    k, dm = 0, -1
    for i in range(1, len(P) - 1):
        d = abs(dy * (P[i][0] - a[0]) - dx * (P[i][1] - a[1])) / L
        if d > dm: k, dm = i, d
    if dm <= tol: return [a, b]
    return simplify(P[:k + 1], tol)[:-1] + simplify(P[k:], tol)


def seg_dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy
    t = 0 if L2 == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def poly_dist(p, P):
    return min(seg_dist(p, a, b) for a, b in zip(P, P[1:])) if len(P) > 1 else math.hypot(p[0] - P[0][0], p[1] - P[0][1])
