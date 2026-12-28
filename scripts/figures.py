"""Genera els dibuixos originals de les preguntes de «toca a la imatge».

Ús: python3 scripts/figures.py  →  escriu src/figures/figures.json
Cada figura té un viewBox, unes regions (id, nom, camí SVG i color de base opcional) i traços de detall
(`detail`, `fine`) que no es poden tocar: relleus, forats i textura.
Els ids de les regions no poden canviar: les preguntes guarden l'id de cada opció (`regions`).
Totes les formes plenes es desen en sentit horari i els forats en sentit antihorari (regla «nonzero»).
"""
import json, math, os, random

def f(x): return f'{x:.1f}'.rstrip('0').rstrip('.')

# ---------- geometria bàsica ----------
def area(pts):
    return sum(pts[i][0] * pts[(i+1) % len(pts)][1] - pts[(i+1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2

def orient(pts, cw=True):
    return pts if (area(pts) > 0) == cw else pts[::-1]

def cr(pts, closed=True, k=1/6):
    """Corba suau (Catmull-Rom → Bézier) que passa pels punts."""
    n = len(pts); out = f'M{f(pts[0][0])} {f(pts[0][1])}'
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i-1) % n] if closed or i > 0 else pts[0]
        p1 = pts[i]; p2 = pts[(i+1) % n]
        p3 = pts[(i+2) % n] if closed or i + 2 < n else pts[-1]
        c1 = (p1[0] + (p2[0]-p0[0])*k, p1[1] + (p2[1]-p0[1])*k)
        c2 = (p2[0] - (p3[0]-p1[0])*k, p2[1] - (p3[1]-p1[1])*k)
        out += f' C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}'
    return out + (' Z' if closed else '')

def shape(pts, hole=False, smooth=True):
    pts = orient(pts, not hole)
    return cr(pts) if smooth else 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + ' Z'

def open_curve(pts): return cr(pts, closed=False)

def ell_pts(cx, cy, rx, ry, rot=0, n=24):
    a = math.radians(rot)
    return [(cx + rx*math.cos(t)*math.cos(a) - ry*math.sin(t)*math.sin(a),
             cy + rx*math.cos(t)*math.sin(a) + ry*math.sin(t)*math.cos(a)) for t in (2*math.pi*i/n for i in range(n))]

def ellipse(cx, cy, rx, ry, rot=0, hole=False): return shape(ell_pts(cx, cy, rx, ry, rot, 16), hole)

def rot_pts(pts, ang, c):
    a = math.radians(ang); cs, sn = math.cos(a), math.sin(a)
    return [(c[0] + (x-c[0])*cs - (y-c[1])*sn, c[1] + (x-c[0])*sn + (y-c[1])*cs) for x, y in pts]

def scale_pts(pts, k, c): return [(c[0] + (x-c[0])*k, c[1] + (y-c[1])*k) for x, y in pts]

def offset(pts, d):
    """Desplaça un contorn tancat cap endins (d > 0) seguint la normal de cada vèrtex (aproximat)."""
    pts = orient(pts, True); n = len(pts); out = []
    for i in range(n):
        ax, ay = pts[i-1]; bx, by = pts[i]; cx, cy = pts[(i+1) % n]
        tx, ty = cx - ax, cy - ay; L = math.hypot(tx, ty) or 1
        out.append((bx - ty/L*d, by + tx/L*d))
    return out

def inside(p, pts):
    x, y = p; c = False
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i-1], pts[i]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1) + x1: c = not c
    return c

def frame(p1, p2):
    L = math.hypot(p2[0]-p1[0], p2[1]-p1[1]); ux, uy = (p2[0]-p1[0])/L, (p2[1]-p1[1])/L
    return L, ux, uy, -uy, ux

def gauss(t, c, w): return math.exp(-((t-c)/w)**2)

def profile(p1, p2, half, n=20, caps=True):
    """Contorn d'un os allargat. `half(t, side)` dona la mitja amplada a la fracció t (side −1 = davant/esquerra, +1 = darrere)."""
    L, ux, uy, px, py = frame(p1, p2)
    ts = [i/n for i in range(n+1)]
    left = [(p1[0]+ux*L*t + px*half(t, -1), p1[1]+uy*L*t + py*half(t, -1)) for t in ts]
    right = [(p1[0]+ux*L*t - px*half(t, 1), p1[1]+uy*L*t - py*half(t, 1)) for t in ts]
    pts = left
    if caps:  # cap arrodonit a la punta distal
        r = (half(1, -1) + half(1, 1)) / 2
        mx = (left[-1][0] + right[-1][0]) / 2; my = (left[-1][1] + right[-1][1]) / 2
        pts = pts + [(mx + ux*r*0.55, my + uy*r*0.55)]
    pts = pts + right[::-1]
    if caps:
        r = (half(0, -1) + half(0, 1)) / 2
        mx = (left[0][0] + right[0][0]) / 2; my = (left[0][1] + right[0][1]) / 2
        pts = pts + [(mx - ux*r*0.55, my - uy*r*0.55)]
    return pts

def long_half(shaft, e0, e1, f0=0.22, f1=0.22, bumps=(), taper=0.0):
    """Mitja amplada d'un os llarg: canya prima, extrems eixamplats i protuberàncies (t, costat, alçada, amplada)."""
    def h(t, side):
        g0 = max(0.0, 1 - t/f0) ** 2; g1 = max(0.0, 1 - (1-t)/f1) ** 2
        w = shaft * (1 - taper*t) + (e0 - shaft)*g0 + (e1 - shaft)*g1
        for (c, s, a, wd) in bumps:
            if s == side or s == 0: w += a * gauss(t, c, wd)
        return w
    return h

def shaft_lines(p1, p2, half, t0=0.25, t1=0.75, k=0.45):
    """Traç de volum: una línia a cada costat de la canya, per donar sensació de cilindre."""
    L, ux, uy, px, py = frame(p1, p2)
    ts = [t0 + (t1-t0)*i/8 for i in range(9)]
    a = [(p1[0]+ux*L*t - px*half(t, 1)*k, p1[1]+uy*L*t - py*half(t, 1)*k) for t in ts]
    return open_curve(a)

def P(pts): return shape(pts)

# ---------- esquelet ----------
def vert(x, y, ang, bw, bh, spin=0, sang=-100, sw=0.0, trans=0, tang=150, lam=True):
    """Vèrtebra en vista lateral: cos arrodonit, arc, apòfisi espinosa i, si cal, transversa."""
    c = (x, y)
    body = rot_pts([(x-bw/2, y-bh*0.15), (x-bw/2+1, y-bh/2), (x+bw/2-1, y-bh/2), (x+bw/2, y-bh*0.15),
                    (x+bw/2, y+bh*0.35), (x+bw/2-1.5, y+bh/2), (x-bw/2+1.5, y+bh/2), (x-bw/2, y+bh*0.35)], ang, c)
    parts = [shape(body)]
    if spin:
        a = math.radians(ang + sang); bx, by = x, y - bh*0.45
        tx, ty = bx + spin*math.cos(a), by + spin*math.sin(a)
        w = sw or bw*0.55
        nx, ny = -math.sin(a), math.cos(a)
        parts.append(shape([(bx - nx*w/2 - 0.0, by - ny*w/2), (tx - nx*w*0.28, ty - ny*w*0.28), (tx + nx*w*0.12, ty + ny*w*0.12),
                            (bx + nx*w/2, by + ny*w/2)], smooth=False))
    if trans:
        a = math.radians(ang + tang); bx, by = x, y
        tx, ty = bx + trans*math.cos(a), by + trans*math.sin(a)
        nx, ny = -math.sin(a), math.cos(a); w = bh*0.35
        parts.append(shape([(bx - nx*w, by - ny*w), (tx - nx*w*0.3, ty - ny*w*0.3), (tx + nx*w*0.3, ty + ny*w*0.3), (bx + nx*w, by + ny*w)], smooth=False))
    return ' '.join(parts)

def along(pts, t):
    seg = [math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]) for i in range(len(pts)-1)]
    d = t * sum(seg)
    for i, s in enumerate(seg):
        if d <= s or i == len(seg) - 1:
            r = d / s if s else 0
            return (pts[i][0] + (pts[i+1][0]-pts[i][0])*r, pts[i][1] + (pts[i+1][1]-pts[i][1])*r,
                    math.degrees(math.atan2(pts[i+1][1]-pts[i][1], pts[i+1][0]-pts[i][0])))
        d -= s

def qcurve(a, b, c, n=14): return [((1-t)**2*a[0] + 2*(1-t)*t*b[0] + t*t*c[0], (1-t)**2*a[1] + 2*(1-t)*t*b[1] + t*t*c[1]) for t in (i/n for i in range(n+1))]

def band(curve, w0, w1):
    """Banda que segueix una corba i s'aprima de w0 a w1 (costelles)."""
    n = len(curve) - 1; L, R = [], []
    for i, (x, y) in enumerate(curve):
        a = curve[max(i-1, 0)]; b = curve[min(i+1, n)]
        tx, ty = b[0]-a[0], b[1]-a[1]; l = math.hypot(tx, ty) or 1
        w = (w0 + (w1-w0)*i/n) / 2
        L.append((x - ty/l*w, y + tx/l*w)); R.append((x + ty/l*w, y - tx/l*w))
    return L + R[::-1]

def digit(base, tip, lw, nb=3, claw=True):
    """Dit: falanges proximal, mitjana i distal (amb l'urpa)."""
    out = []; L, ux, uy, px, py = frame(base, tip)
    fr = [0, 0.42, 0.72, 1.0]
    for i in range(nb):
        a = (base[0]+ux*L*fr[i], base[1]+uy*L*fr[i]); b = (base[0]+ux*L*fr[i+1]*0.97, base[1]+uy*L*fr[i+1]*0.97)
        if i == nb - 1 and claw:
            w = lw*0.3
            out.append(shape([(a[0]+px*w, a[1]+py*w), (b[0]+px*w*0.2 + ux*3, b[1]+py*w*0.2 + uy*3 + 2), (a[0]-px*w, a[1]-py*w)], smooth=False))
        else:
            out.append(P(profile(a, b, long_half(lw*0.18, lw*0.3, lw*0.27, 0.3, 0.3), n=10)))
    return out

def skeleton(sp):
    R = []; D = []; F = []
    add = lambda i, label, d: R.append({'id': i, 'label': label, 'd': d})
    lw = sp['lw']; k, piv = sp['headscale'], sp['headpivot']
    H = lambda pts: scale_pts(pts, k, piv)
    add('crani', 'Crani', shape(H(sp['skull'])) + ' ' + shape(H(ell_pts(*sp['orbit'], 18)), hole=True))
    add('mandibula', 'Mandíbula', shape(H(sp['jaw'])))
    for d in sp['skull_detail']: D.append(open_curve(H(d)))
    for d in sp['teeth']: F.append('M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in H(d)))
    S = sp['spine']; vw, vh = sp['vw'], sp['vh']
    cv = []
    for i in range(7):
        x, y, a = along(S['cerv'], 0.04 + 0.96*(i+0.5)/7)
        if i == 0:   # atles, amb les ales
            cv.append(shape(rot_pts(ell_pts(x, y, vw*1.4, vh*0.9, 0), a, (x, y))))
        elif i == 1: # axis, amb la cresta dorsal llarga
            cv.append(vert(x, y, a, vw*2.2, vh, 0)); 
            cv.append(shape(rot_pts([(x-vw*1.4, y-vh*0.4), (x-vw*0.8, y-vh*1.2), (x+vw*1.3, y-vh*1.1), (x+vw*1.1, y-vh*0.4)], a, (x, y))))
        else:
            cv.append(vert(x, y, a, vw*1.9, vh*1.05, spin=vh*0.22*(i-1)/2 + 2, sang=-95))
            cv.append(shape(rot_pts([(x-vw*0.9, y+vh*0.35), (x-vw*1.2, y+vh*0.95), (x+vw*0.2, y+vh*0.85), (x+vw*0.6, y+vh*0.4)], a, (x, y))))
    add('cervicals', 'Vèrtebres cervicals', ' '.join(cv))
    tv = []
    for i in range(13):
        x, y, a = along(S['tor'], (i+0.5)/13)
        sl = sp['spinous'] * (1.0 - 0.6*i/12) if i < 10 else sp['spinous']*0.35
        tv.append(vert(x, y, a, vw*1.15, vh, spin=sl, sang=-100 - (12 if i < 10 else -15), sw=vw*0.75))
    add('toraciques', 'Vèrtebres toràciques', ' '.join(tv))
    lv = []
    for i in range(7):
        x, y, a = along(S['lum'], (i+0.5)/7)
        lv.append(vert(x, y, a, vw*1.55, vh*1.1, spin=sp['spinous']*0.42, sang=-78, sw=vw*1.1))
        F.append(open_curve(rot_pts([(x-vw*0.3, y+vh*0.1), (x-vw*1.1, y+vh*0.55)], a, (x, y))))
    add('lumbars', 'Vèrtebres lumbars', ' '.join(lv))
    x, y, a = along(S['sac'], 0.5)
    sac = vert(x, y, a, vw*4.0, vh*1.05, 0)
    sac += ' ' + shape(rot_pts([(x-vw*1.8, y-vh*0.45), (x-vw*1.2, y-vh*1.05), (x+vw*1.6, y-vh*0.85), (x+vw*1.9, y-vh*0.4)], a, (x, y)))
    add('sacre', 'Sacre', sac)
    cd = S['caud']; n = sp['ncaud']; cdv = []
    for i in range(n):
        t0, t1 = i/n, (i+0.86)/n
        a = along(cd, t0)[:2]; b = along(cd, t1)[:2]; s = 1 - i/n*0.6
        cdv.append(P(profile(a, b, long_half(vh*0.22*s, vh*0.36*s, vh*0.36*s, 0.35, 0.35), n=10)))
    add('caudals', 'Vèrtebres caudals', ' '.join(cdv))
    tor = S['tor']; st = sp['sternum']; ribs = []
    for i in range(13):
        x1, y1, _ = along(tor, (i+0.5)/13); y1 += vh*0.3
        if i < 9: x2, y2, _ = along(st, (i+0.5)/9)
        else: j = i - 8; x2, y2 = st[-1][0] + j*sp['ribstep'], st[-1][1] - j*sp['ribrise']
        bl = sp['ribbulge'] * (1 - abs(i-6)/16)
        mid = ((x1+x2)/2 - bl, (y1+y2)/2 + 6)
        c = qcurve((x1, y1), mid, (x2, y2))
        ribs.append(shape(band(c, vw*0.62, vw*0.42)))
        j = int(len(c)*0.74); F.append(open_curve([band(c, vw*0.62, vw*0.42)[j], band(c, vw*0.62, vw*0.42)[-j-1]]))
    add('costelles', 'Costelles', ' '.join(ribs))
    sb = []
    for i in range(8):
        x, y, a = along(st, (i+0.5)/8)
        sb.append(P(profile(along(st, i/8+0.006)[:2], along(st, (i+1)/8-0.006)[:2], long_half(vh*0.2, vh*0.3, vh*0.3, 0.4, 0.4), n=8)))
    add('esternum', 'Estèrnum', ' '.join(sb))
    add('escapula', 'Escàpula', shape(sp['scap']))
    D.append(open_curve(sp['scap_spine']))
    J = sp['j']
    hum = long_half(lw*0.36, lw*0.75, lw*0.62, 0.24, 0.2, bumps=[(0.04, -1, lw*0.35, 0.08), (0.95, 1, lw*0.15, 0.06)])
    add('humer', 'Húmer', P(profile(J['shoulder'], J['elbow'], hum))); D.append(shaft_lines(J['shoulder'], J['elbow'], hum))
    ex, ey = J['elbow']; wx, wy = J['wrist']; ol = sp['olecranon']
    rad = long_half(lw*0.3, lw*0.42, lw*0.55, 0.15, 0.2)
    add('radi', 'Radi', P(profile((ex-3, ey+5), (wx-2, wy-3), rad))); D.append(shaft_lines((ex-3, ey+5), (wx-2, wy-3), rad))
    uln = long_half(lw*0.24, lw*0.52, lw*0.22, 0.2, 0.15, taper=0.3, bumps=[(0.12, -1, lw*0.25, 0.05)])
    add('ulna', 'Ulna (amb l’olècranon)', P(profile(ol, (wx+5, wy-6), uln)))
    # carp: dues files d'ossets i l'os accessori, que sobresurt cap enrere
    cb = [ellipse(wx - lw*0.42 + i*lw*0.42, wy + lw*0.2, lw*0.24, lw*0.2) for i in range(3)]
    cb += [ellipse(wx - lw*0.55 + i*lw*0.37, wy + lw*0.62, lw*0.2, lw*0.18) for i in range(4)]
    cb.append(ellipse(wx + lw*0.78, wy + lw*0.25, lw*0.28, lw*0.2, 20))
    add('carp', 'Carp', ' '.join(cb))
    mx, my = J['mc']; tx, ty = J['toe']
    mcs, fts = [], []
    for i, dx in enumerate((-1.5, -0.5, 0.5, 1.5)):
        o = dx * lw*0.22; b0 = (wx + o, wy + lw*0.85); b1 = (mx + o*1.3, my - abs(dx)*1.5)
        mcs.append(P(profile(b0, b1, long_half(lw*0.17, lw*0.26, lw*0.27, 0.2, 0.2), n=14)))
        fts += digit((b1[0] - 1, b1[1] + 1.5), (tx + o*1.6 - abs(dx)*2, ty - abs(dx)*1.2), lw)
    add('metacarp', 'Metacarpians', ' '.join(mcs))
    add('falanges_t', 'Falanges (membre toràcic)', ' '.join(fts))
    add('pelvis', 'Pelvis (coxal)', shape(sp['pelvis']) + ' ' + shape(ell_pts(*sp['obturator'], 16), hole=True))
    hx, hy = J['hip']; D.append(cr(ell_pts(hx, hy, lw*0.62, lw*0.62, 0, 14)))
    kx, ky = J['stifle']; ax, ay = J['hock']
    fem = long_half(lw*0.4, lw*0.62, lw*0.72, 0.18, 0.2, bumps=[(0.06, 1, lw*0.45, 0.07), (0.93, 1, lw*0.25, 0.07)])
    add('femur', 'Fèmur', P(profile((hx-1, hy-2), (kx, ky), fem))); D.append(shaft_lines((hx, hy), (kx, ky), fem))
    pt = sp['patella']
    add('rotula', 'Ròtula', shape(rot_pts([(pt[0], pt[1]-lw*0.75), (pt[0]+lw*0.4, pt[1]-lw*0.2), (pt[0]+lw*0.3, pt[1]+lw*0.5),
                                           (pt[0]-lw*0.05, pt[1]+lw*0.7), (pt[0]-lw*0.38, pt[1]+lw*0.2), (pt[0]-lw*0.3, pt[1]-lw*0.45)], 20, pt)))
    tib = long_half(lw*0.32, lw*0.78, lw*0.5, 0.2, 0.18, bumps=[(0.14, -1, lw*0.3, 0.07)])
    add('tibia', 'Tíbia', P(profile((kx-1, ky+5), (ax-2, ay-3), tib))); D.append(shaft_lines((kx, ky+5), (ax-2, ay-3), tib))
    fib = long_half(lw*0.11, lw*0.24, lw*0.22, 0.12, 0.1)
    add('fibula', 'Fíbula', P(profile((kx+lw*0.75, ky+8), (ax+lw*0.4, ay-2), fib)))
    cx_, cy_ = sp['calc']
    add('calcani', 'Calcani', P(profile((ax+lw*0.15, ay+lw*0.7), (cx_, cy_), long_half(lw*0.26, lw*0.4, lw*0.42, 0.3, 0.3), n=14)))
    tb = [ellipse(ax - lw*0.15, ay + lw*0.15, lw*0.42, lw*0.32, 10)]
    tb += [ellipse(ax - lw*0.55 + i*lw*0.4, ay + lw*0.75 + (i % 2)*lw*0.35, lw*0.22, lw*0.18) for i in range(3)]
    tb += [ellipse(ax - lw*0.45 + i*lw*0.36, ay + lw*1.25, lw*0.19, lw*0.16) for i in range(3)]
    add('tars', 'Tars (altres ossos)', ' '.join(tb))
    m2x, m2y = J['mt']; t2x, t2y = J['toe2']; mts, fps = [], []
    for i, dx in enumerate((-1.5, -0.5, 0.5, 1.5)):
        o = dx * lw*0.22; b0 = (ax - 2 + o, ay + lw*1.45); b1 = (m2x + o*1.3, m2y - abs(dx)*1.5)
        mts.append(P(profile(b0, b1, long_half(lw*0.17, lw*0.26, lw*0.27, 0.2, 0.2), n=14)))
        fps += digit((b1[0] - 1, b1[1] + 1.5), (t2x + o*1.6 - abs(dx)*2, t2y - abs(dx)*1.2), lw)
    add('metatars', 'Metatarsians', ' '.join(mts))
    add('falanges_p', 'Falanges (membre pelvià)', ' '.join(fps))
    D.append(open_curve(sp['pelvis_line']))
    return R, ' '.join(D), ' '.join(F)

def zig(x0, x1, y, h, n):
    return [(x0 + (x1-x0)*i/n, y + (h if i % 2 else 0)) for i in range(n+1)]

DOG = dict(
    skull=[(210, 140), (212, 126), (204, 112), (190, 103), (172, 99), (152, 101), (134, 106), (120, 113), (104, 122), (86, 133),
           (68, 145), (54, 155), (47, 161), (46, 168), (52, 175), (60, 178), (66, 184), (72, 178), (90, 181), (110, 183), (130, 183),
           (150, 181), (166, 178), (180, 172), (188, 170), (194, 176), (202, 174), (208, 162), (212, 150)],
    orbit=(146, 128, 14, 11.5, -10),
    skull_detail=[[(112, 150), (134, 156), (160, 157), (188, 150)], [(116, 158), (140, 164), (170, 163), (190, 157)],
                  [(54, 160), (60, 156), (64, 162)], [(176, 108), (190, 120), (196, 136)], [(96, 147), (99, 150)]],
    teeth=[zig(70, 180, 179, 4, 22), [(64, 184), (67, 176), (71, 180)], [(66, 186), (70, 196), (73, 188)], zig(76, 176, 187, -4, 20)],
    jaw=[(206, 172), (199, 166), (196, 156), (192, 136), (184, 140), (180, 158), (172, 177), (152, 187), (126, 190), (100, 191),
         (78, 189), (64, 188), (57, 193), (61, 200), (80, 204), (108, 206), (136, 206), (162, 204), (184, 200), (200, 194), (210, 186), (208, 178)],
    spine={'cerv': [(208, 150), (238, 172), (268, 197), (302, 214)],
           'tor': [(304, 214), (360, 205), (420, 205), (470, 212)],
           'lum': [(470, 212), (520, 210), (570, 216)],
           'sac': [(572, 217), (608, 228)],
           'caud': [(612, 230), (650, 246), (690, 274), (720, 312), (738, 356)]},
    vw=8, vh=13, spinous=30, ncaud=20,
    sternum=[(314, 352), (360, 372), (412, 380), (440, 377)],
    ribstep=12, ribrise=22, ribbulge=26,
    scap=[(314, 206), (330, 197), (352, 195), (372, 198), (384, 205), (376, 220), (364, 240), (350, 262), (340, 280),
          (332, 291), (328, 300), (318, 306), (308, 300), (308, 288), (305, 270), (305, 248), (307, 228), (310, 214)],
    scap_spine=[(352, 199), (344, 230), (334, 262), (324, 290), (318, 292)],
    j={'shoulder': (316, 300), 'elbow': (344, 384), 'wrist': (330, 470), 'mc': (322, 500), 'toe': (300, 512),
       'hip': (604, 262), 'stifle': (578, 360), 'hock': (628, 452), 'mt': (614, 500), 'toe2': (592, 512)},
    lw=12, olecranon=(364, 372),
    pelvis=[(554, 208), (562, 199), (576, 199), (590, 209), (601, 224), (611, 242), (628, 252), (646, 256), (660, 262), (668, 272),
            (663, 283), (647, 286), (629, 285), (612, 282), (598, 276), (592, 265), (588, 252), (578, 236), (566, 222)],
    obturator=(630, 272, 9, 5, 8),
    pelvis_line=[(562, 208), (582, 220), (600, 240)],
    patella=(568, 350), calc=(652, 436), headscale=0.8, headpivot=(208, 150),
)

CAT = dict(
    skull=[(198, 140), (198, 124), (190, 108), (174, 96), (152, 92), (130, 94), (112, 102), (98, 114), (90, 126), (82, 136),
           (76, 146), (74, 156), (78, 162), (84, 166), (90, 173), (96, 166), (112, 168), (130, 170), (150, 168), (166, 164),
           (178, 160), (186, 166), (194, 164), (200, 152)],
    orbit=(138, 128, 16, 14.5, -5),
    skull_detail=[[(110, 150), (132, 156), (158, 156), (182, 148)], [(114, 157), (138, 162), (164, 160), (184, 154)],
                  [(78, 152), (83, 148), (86, 154)], [(170, 100), (186, 114), (192, 132)]],
    teeth=[zig(94, 170, 167, 3.5, 12), [(86, 166), (89, 176), (93, 168)]],
    jaw=[(194, 172), (190, 162), (184, 150), (180, 132), (174, 140), (172, 154), (164, 162), (144, 168), (120, 170),
         (100, 170), (92, 172), (90, 179), (98, 185), (120, 187), (148, 185), (170, 181), (186, 176)],
    spine={'cerv': [(198, 150), (226, 170), (256, 192), (290, 208)],
           'tor': [(292, 208), (350, 202), (410, 204), (456, 212)],
           'lum': [(456, 212), (512, 206), (566, 216)],
           'sac': [(568, 218), (600, 226)],
           'caud': [(604, 228), (650, 236), (700, 230), (740, 206), (762, 168), (770, 128)]},
    vw=7.5, vh=11, spinous=18, ncaud=22,
    sternum=[(302, 340), (350, 360), (400, 368), (430, 366)],
    ribstep=11, ribrise=20, ribbulge=24,
    scap=[(304, 198), (320, 191), (342, 190), (360, 195), (366, 202), (358, 218), (346, 238), (334, 260), (324, 278),
          (316, 290), (306, 296), (298, 290), (296, 276), (295, 256), (296, 234), (299, 214)],
    scap_spine=[(342, 194), (334, 224), (322, 256), (312, 282), (306, 284)],
    j={'shoulder': (306, 290), 'elbow': (334, 378), 'wrist': (322, 468), 'mc': (316, 496), 'toe': (296, 508),
       'hip': (596, 258), 'stifle': (566, 360), 'hock': (624, 450), 'mt': (612, 496), 'toe2': (590, 508)},
    lw=10, olecranon=(352, 366),
    pelvis=[(548, 208), (556, 199), (570, 199), (583, 208), (594, 222), (603, 240), (620, 249), (636, 253), (648, 259), (655, 268),
            (650, 279), (636, 282), (620, 281), (604, 278), (590, 272), (584, 261), (580, 248), (570, 233), (558, 220)],
    obturator=(620, 268, 8.5, 4.8, 8),
    pelvis_line=[(556, 208), (574, 220), (592, 238)],
    patella=(556, 350), calc=(648, 434), headscale=0.85, headpivot=(198, 150),
)

# ---------- os llarg ----------
CX = lambda y: 150 + 5*math.sin((y - 110) / 380 * math.pi)       # eix lleugerament corbat
def HW(y):  # mitja amplada de la canya (amb el trocànter menor)
    t = (y - 118) / (488 - 118)
    w = 29 + 21*max(0, 1 - t/0.18)**2 + 14*max(0, 1 - (1-t)/0.17)**2
    return w
SHAFT = (118, 488)
EPI_P = [(98, 118), (90, 108), (76, 98), (60, 86), (46, 72), (40, 56), (44, 38), (56, 24), (74, 16), (94, 17), (110, 28), (118, 42),
         (132, 50), (152, 48), (170, 40), (186, 28), (202, 22), (214, 28), (218, 44), (214, 64), (208, 86), (204, 104), (202, 118)]
EPI_D = [(190, 488), (200, 500), (212, 518), (220, 538), (218, 558), (208, 574), (192, 582), (176, 580), (164, 570), (156, 560),
         (148, 562), (140, 572), (126, 582), (108, 582), (92, 572), (84, 554), (86, 532), (96, 512), (108, 498), (112, 488)]

def epi_pts(base, y_cut, top):
    """Contorn tancat d'una epífisi: corba fins al tall de la fisi i tram recte."""
    L = CX(y_cut) - HW(y_cut); R = CX(y_cut) + HW(y_cut)
    pts = list(base); pts[0] = (L, y_cut) if top else (R, y_cut); pts[-1] = (R, y_cut) if top else (L, y_cut)
    return pts

def side(y0, y1, sgn, d=0.0, n=12):
    return [(CX(y) + sgn*(HW(y) + d), y) for y in (y0 + (y1-y0)*i/n for i in range(n+1))]

def shaft_band(y0, y1, d_in=None, d_out=0.0):
    """Tram de canya entre y0 i y1 (sencer o, amb d_in, només la paret entre −d_out i d_in)."""
    if d_in is None:
        return side(y0, y1, -1, d_out) + side(y1, y0, 1, d_out)
    return side(y0, y1, -1, d_out) + side(y1, y0, -1, -d_in), side(y0, y1, 1, -d_in) + side(y1, y0, 1, d_out)

def cap_crescent(pts, i0, i1, th):
    seg = pts[i0:i1+1]
    cx = sum(p[0] for p in seg)/len(seg); cy = sum(p[1] for p in seg)/len(seg) + (th*3 if seg[0][1] < 300 else -th*3)
    inner = []
    for x, y in seg:
        dx, dy = cx - x, cy - y; L = math.hypot(dx, dy) or 1
        inner.append((x + dx/L*th, y + dy/L*th))
    return seg + inner[::-1]

def long_bone_external():
    ep = epi_pts(EPI_P, SHAFT[0] - 8, True); ed = epi_pts(EPI_D, SHAFT[1] + 8, False)
    fis = shape(shaft_band(SHAFT[0] - 8, SHAFT[0])) + ' ' + shape(shaft_band(SHAFT[1], SHAFT[1] + 8))
    peri_l, peri_r = shaft_band(SHAFT[0] + 2, SHAFT[1] - 2, d_in=0, d_out=6)
    regs = [
        {'id': 'epifisi_p', 'label': 'Epífisi proximal', 'd': shape(ep)},
        {'id': 'fisi_p', 'label': 'Línia (placa) epifisària', 'd': fis, 'tone': '#d6c9a6'},
        {'id': 'metafisi_p', 'label': 'Metàfisi proximal', 'd': shape(shaft_band(SHAFT[0], 172))},
        {'id': 'diafisi', 'label': 'Diàfisi', 'd': shape(shaft_band(172, 432))},
        {'id': 'metafisi_d', 'label': 'Metàfisi distal', 'd': shape(shaft_band(432, SHAFT[1]))},
        {'id': 'epifisi_d', 'label': 'Epífisi distal', 'd': shape(ed)},
        {'id': 'periosti', 'label': 'Periosti', 'd': shape(peri_l) + ' ' + shape(peri_r), 'tone': '#e3bfae'},
        {'id': 'forat', 'label': 'Forat nutrici', 'd': ellipse(CX(300) - 4, 300, 5.5, 8.5, -15), 'tone': '#7a6a4f'},
        {'id': 'cartilag', 'label': 'Cartílag articular', 'd': shape(cap_crescent(EPI_P, 4, 11, 7)) + ' ' + shape(cap_crescent(EPI_D, 3, 16, 7)), 'tone': '#cfe2e6'},
    ]
    detail = [open_curve([(CX(y) + 0.55*HW(y), y) for y in range(185, 425, 20)]),       # volum de la canya
              open_curve([(CX(y) - 0.7*HW(y), y) for y in range(200, 410, 30)]),
              open_curve([(118, 44), (124, 70), (130, 96)]),                            # coll del fèmur
              open_curve([(170, 44), (178, 70), (186, 96)]),                            # línia intertrocantèrica
              open_curve([(156, 562), (154, 540), (150, 524)]),                         # fossa intercondília
              open_curve([(CX(300) - 1, 308), (CX(300) + 6, 330)])]                      # canal nutrici
    rnd = random.Random(3); fine = []
    for _ in range(90):  # porus de la superfície de les epífisis
        for base in (ep, ed):
            x = rnd.uniform(40, 220); y = rnd.uniform(20, 116) if base is ep else rnd.uniform(492, 580)
            if inside((x, y), offset(base, 10)): fine.append(f'M{f(x)} {f(y)} l0.8 0.6')
    return regs, ' '.join(detail), ' '.join(fine)

def long_bone_section():
    ep = epi_pts(EPI_P, SHAFT[0], True); ed = epi_pts(EPI_D, SHAFT[1], False)
    T = lambda y: 3 + 10*math.sin(max(0, min(1, (y - 150) / 300)) * math.pi)   # gruix de l'os compacte
    def wall(y0, y1, sgn, n=24):
        return [(CX(y) + sgn*(HW(y) - T(y)), y) for y in (y0 + (y1-y0)*i/n for i in range(n+1))]
    cav0, cav1 = 186, 420
    # os esponjós: dins de cada epífisi i de la metàfisi, fins a la cúpula de la cavitat medul·lar
    ep_in = offset(ep, 4)[1:-1]; ed_in = offset(ed, 4)[1:-1]
    top_dome = [(CX(cav0) + (HW(cav0) - T(cav0))*math.cos(a), cav0 - 14*math.sin(a)) for a in (math.pi*i/10 for i in range(11))]
    bot_dome = [(CX(cav1) - (HW(cav1) - T(cav1))*math.cos(a), cav1 + 14*math.sin(a)) for a in (math.pi*i/10 for i in range(11))]
    sp_p = [p for p in ep_in if p[1] < SHAFT[0]] + wall(SHAFT[0], cav0, 1) + top_dome + wall(cav0, SHAFT[0], -1)
    sp_d = [p for p in ed_in if p[1] > SHAFT[1]] + wall(SHAFT[1], cav1, -1) + bot_dome + wall(cav1, SHAFT[1], 1)
    med = top_dome[::-1] + wall(cav0, cav1, -1) + bot_dome[::-1] + wall(cav1, cav0, 1)
    med = [(x, y) for x, y in med]
    # os compacte: parets de la canya + escorça fina de les epífisis
    full = ep[:-1] + side(SHAFT[0], SHAFT[1], 1)[1:] + ed[1:-1] + side(SHAFT[1], SHAFT[0], -1)[1:]
    comp_outer = full
    inner = [p for p in ep_in if p[1] < SHAFT[0]] + wall(SHAFT[0], SHAFT[1], 1) + [p for p in ed_in if p[1] > SHAFT[1]] + wall(SHAFT[1], SHAFT[0], -1)
    peri_l, peri_r = shaft_band(SHAFT[0] + 2, SHAFT[1] - 2, d_in=0, d_out=6)
    regs = [
        {'id': 'compacte', 'label': 'Os compacte', 'd': shape(comp_outer) + ' ' + shape(inner, hole=True), 'tone': '#e6dbc0'},
        {'id': 'esponjos', 'label': 'Os esponjós', 'd': shape(sp_p) + ' ' + shape(sp_d), 'tone': '#e9c9a8'},
        {'id': 'medul_la', 'label': 'Cavitat medul·lar (medul·la groga)', 'd': shape(med), 'tone': '#f2d77e'},
        {'id': 'periosti', 'label': 'Periosti', 'd': shape(peri_l) + ' ' + shape(peri_r), 'tone': '#e3bfae'},
        {'id': 'cartilag', 'label': 'Cartílag articular', 'd': shape(cap_crescent(EPI_P, 4, 11, 7)) + ' ' + shape(cap_crescent(EPI_D, 3, 16, 7)), 'tone': '#cfe2e6'},
    ]
    rnd = random.Random(7); tr = []
    for poly_ in (sp_p, sp_d):  # trabècules de l'os esponjós
        xs = [p[0] for p in poly_]; ys = [p[1] for p in poly_]
        for _ in range(260):
            x, y = rnd.uniform(min(xs), max(xs)), rnd.uniform(min(ys), max(ys))
            if inside((x, y), poly_) and inside((x, y), offset(poly_, 3)):
                a = rnd.uniform(0, math.pi); l = rnd.uniform(4, 8)
                tr.append(f'M{f(x)} {f(y)} q{f(l*0.5*math.cos(a+0.8))} {f(l*0.5*math.sin(a+0.8))} {f(l*math.cos(a))} {f(l*math.sin(a))}')
    lam = []
    for sgn in (-1, 1):  # làmines de l'os compacte
        for k in (0.3, 0.6):
            lam.append(open_curve([(CX(y) + sgn*(HW(y) - T(y)*k), y) for y in range(200, 420, 20)]))
    fis = [open_curve([(CX(y_) - HW(y_) + 6, y_ + 0.0), (CX(y_), y_ + 3), (CX(y_) + HW(y_) - 6, y_)]) for y_ in (SHAFT[0] - 4, SHAFT[1] + 4)]
    return regs, ' '.join(lam + fis), ' '.join(tr)

def last_first(regs, ids): return [r for r in regs if r['id'] not in ids] + [r for r in regs if r['id'] in ids]

def fig(title, vb, data, front=()):
    regs, det, fine = data
    return {'title': title, 'viewBox': vb, 'regions': last_first(regs, front), 'detail': det, 'fine': fine}

FIGS = {
    'esquelet-gos': fig('Esquelet del gos (vista lateral)', '30 80 760 450', skeleton(DOG)),
    'esquelet-gat': fig('Esquelet del gat (vista lateral)', '60 70 730 460', skeleton(CAT)),
    'os-llarg': fig('Os llarg (vista externa)', '20 0 260 600', long_bone_external(), ['cartilag', 'forat']),
    'os-llarg-tall': fig('Os llarg (tall longitudinal)', '20 0 260 600', long_bone_section(), ['cartilag']),
}
VIEWS = {
    'esquelet-gos': {'cap': '30 80 330 260', 'toracic': '260 180 200 350', 'pelvia': '520 190 220 340', 'tronc': '180 120 620 320'},
    'esquelet-gat': {'cap': '60 70 300 250', 'toracic': '250 170 200 350', 'pelvia': '510 180 220 340', 'tronc': '170 110 620 320'},
}
for k, v in FIGS.items(): v['views'] = VIEWS.get(k, {})
os.makedirs('src/figures', exist_ok=True)
json.dump(FIGS, open('src/figures/figures.json', 'w'), ensure_ascii=False, indent=1)
print({k: len(v['regions']) for k, v in FIGS.items()}, os.path.getsize('src/figures/figures.json') // 1024, 'KB')
