"""Adapta els esquelets de Przemek Maksim (CC BY-SA 3.0, vegeu scripts/figures-src/LLEGEIX-ME.md) a figures de «toca a la imatge».

Ús: pip install svgelements cairocffi opencv-python-headless numpy && python3 scripts/esquelets.py  →  escriu src/figures/esquelets.json
Cada camí del dibuix original s'assigna, pel seu número d'ordre, a una zona (os o grup d'ossos), a un traç de detall,
a les potes del costat de darrere (`under`, no es poden tocar) o al contorn del cos (`outline`).
"""
import json, math, re
import xml.etree.ElementTree as ET
import svgelements as se

NS = '{http://www.w3.org/2000/svg}'; IK = '{http://www.inkscape.org/namespaces/inkscape}'

def load(fn):
    lay = {}
    for g in ET.parse(fn).getroot():
        if g.tag == NS + 'g':
            for e in g.iter():
                if e.get('id'): lay[e.get('id')] = g.get(IK + 'label')
    out = []
    for e in se.SVG.parse(fn, reify=True).elements():
        if isinstance(e, se.Shape) and not isinstance(e, se.Text):
            p = se.Path(e); p.reify()
            if len(p) == 0 or p.bbox() is None: continue
            out.append({'i': len(out), 'path': p, 'bb': p.bbox(), 'layer': lay.get(e.id)})
    return out

def num(s): return re.sub(r'-?\d+\.\d+', lambda m: f'{float(m.group()):.1f}'.rstrip('0').rstrip('.'), s)

def clockwise(p):
    """Tots els subcamins en sentit horari, perquè cap peça interior no faci de forat (regla nonzero)."""
    out = []
    for sp in p.as_subpaths():
        sp = se.Path(sp)
        if len(sp) == 0: continue
        pts = [sp.point(t / 24) for t in range(25)]
        a = sum(pts[k].x * pts[k+1].y - pts[k+1].x * pts[k].y for k in range(24))
        if a < 0: sp = sp.reverse()
        d = sp.d(relative=False)
        out.append(d if d.rstrip().endswith(('z', 'Z')) else d + ' Z')
    return ' '.join(out)

def rng(a, b): return list(range(a, b + 1))
def cx(P, i): b = P[i]['bb']; return (b[0] + b[2]) / 2

SC = 4  # resolució de la silueta: 4 píxels per unitat

def draw(ctx, p):
    for seg in p:
        if isinstance(seg, se.Move): ctx.move_to(seg.end.x * SC, seg.end.y * SC)
        elif isinstance(seg, se.Close): ctx.close_path()
        elif isinstance(seg, se.Line): ctx.line_to(seg.end.x * SC, seg.end.y * SC)
        elif isinstance(seg, (se.CubicBezier, se.QuadraticBezier, se.Arc)):
            curves = [seg] if isinstance(seg, se.CubicBezier) else (list(seg.as_cubic_curves()) if isinstance(seg, se.Arc) else [se.CubicBezier(seg.start, seg.start + (seg.control - seg.start) * (2/3), seg.end + (seg.control - seg.end) * (2/3), seg.end)])
            for c in curves: ctx.curve_to(c.control1.x * SC, c.control1.y * SC, c.control2.x * SC, c.control2.y * SC, c.end.x * SC, c.end.y * SC)

def silhouette(paths, extra_d='', hull=False):
    """Zona que es pot tocar: el contorn ple de tots els ossos de la zona (els traços oberts també tanquen la forma)."""
    import cairocffi as cairo, numpy as np, cv2
    xs = [b for p in paths for b in (p.bbox()[0], p.bbox()[2])] + ([] if not extra_d else [se.Path(extra_d).bbox()[0], se.Path(extra_d).bbox()[2]])
    ys = [b for p in paths for b in (p.bbox()[1], p.bbox()[3])] + ([] if not extra_d else [se.Path(extra_d).bbox()[1], se.Path(extra_d).bbox()[3]])
    x0, y0 = min(xs) - 4, min(ys) - 4; W = int((max(xs) - x0 + 4) * SC); H = int((max(ys) - y0 + 4) * SC)
    surf = cairo.ImageSurface(cairo.FORMAT_A8, W, H); ctx = cairo.Context(surf)
    ctx.translate(-x0 * SC, -y0 * SC); ctx.set_line_width(1.6 * SC); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for p in paths + ([se.Path(extra_d)] if extra_d else []):
        ctx.new_path(); draw(ctx, p); ctx.fill_preserve(); ctx.stroke()
    surf.flush()
    img = np.ndarray((H, surf.get_stride()), np.uint8, surf.get_data())[:, :W].copy()
    m = (img > 100).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    if hull:  # os dibuixat només amb les dues vores: s'agafa tot l'espai entre elles
        pts = cv2.findNonZero(m); m = np.zeros_like(m); cv2.fillConvexPoly(m, cv2.convexHull(pts), 255)
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    parts = []
    for k, c in enumerate(cs):
        a = cv2.contourArea(c)
        is_hole = hier[0][k][3] >= 0
        if (is_hole and a < 900 * SC * SC / 16) or a < 6 * SC * SC: continue   # forats petits: interior de l'os
        c = cv2.approxPolyDP(c, 0.9, True)
        if len(c) < 3: continue
        parts.append('M' + ' L'.join(f'{x / SC + x0:.1f} {y / SC + y0:.1f}' for x, y in c[:, 0, :]) + ' Z')
    return ' '.join(parts)

def build(P, zones, details, under, outline, labels, extra=None, hulls=()):
    regs = []; art = []
    for rid, idx in zones.items():
        ex = (extra or {}).get(rid, '')
        regs.append({'id': rid, 'label': labels[rid], 'd': silhouette([P[i]['path'] for i in idx], ex, rid in hulls), '_bb': [P[i]['bb'] for i in idx] or [None]})
        art += [P[i]['path'].d(relative=False) for i in idx] + ([ex] if ex else [])
    art += [P[i]['path'].d(relative=False) for i in details]
    und = num(' '.join(P[i]['path'].d(relative=False) for i in under))
    out = num(' '.join(P[i]['path'].d(relative=False) for i in outline))
    return regs, num(' '.join(art)), und, out

LABELS = {'crani': 'Crani', 'mandibula': 'Mandíbula', 'cervicals': 'Vèrtebres cervicals', 'toraciques': 'Vèrtebres toràciques',
          'lumbars': 'Vèrtebres lumbars', 'sacre': 'Sacre', 'caudals': 'Vèrtebres caudals', 'costelles': 'Costelles',
          'esternum': 'Estèrnum', 'escapula': 'Escàpula', 'humer': 'Húmer', 'radi': 'Radi', 'ulna': 'Ulna (amb l’olècranon)',
          'carp': 'Carp', 'metacarp': 'Metacarpians', 'falanges_t': 'Falanges (membre toràcic)', 'pelvis': 'Pelvis (coxal)',
          'femur': 'Fèmur', 'rotula': 'Ròtula', 'tibia': 'Tíbia', 'fibula': 'Fíbula', 'calcani': 'Calcani',
          'tars': 'Tars (altres ossos)', 'metatars': 'Metatarsians', 'falanges_p': 'Falanges (membre pelvià)'}

def capsule(a, b, w):
    L = math.hypot(b[0]-a[0], b[1]-a[1]); ux, uy = (b[0]-a[0])/L, (b[1]-a[1])/L; px, py = -uy*w/2, ux*w/2
    r = w/2
    return (f'M{a[0]+px:.1f} {a[1]+py:.1f} L{b[0]+px:.1f} {b[1]+py:.1f} A{r:.1f} {r:.1f} 0 0 0 {b[0]-px:.1f} {b[1]-py:.1f} '
            f'L{a[0]-px:.1f} {a[1]-py:.1f} A{r:.1f} {r:.1f} 0 0 0 {a[0]+px:.1f} {a[1]+py:.1f} Z')

def dog():
    P = load('scripts/figures-src/esquelet-gos.svg')
    sp = rng(50, 77)
    z = {
        'crani': [11, 12], 'mandibula': [13], 'cervicals': rng(15, 22),
        'toraciques': [i for i in sp if cx(P, i) < 575], 'lumbars': [i for i in sp if 575 <= cx(P, i) < 680],
        'sacre': [i for i in sp if cx(P, i) >= 680], 'caudals': rng(147, 163), 'costelles': rng(78, 101), 'esternum': [],
        'escapula': [23, 24, 25], 'humer': [26], 'radi': [27], 'ulna': [28], 'carp': rng(29, 33), 'metacarp': [34, 36, 37],
        'falanges_t': [35] + rng(38, 49), 'pelvis': [119, 120, 146], 'femur': [121], 'rotula': [123], 'tibia': [124],
        'fibula': [125], 'calcani': [126], 'tars': rng(127, 130), 'metatars': rng(131, 133), 'falanges_p': rng(134, 145),
    }
    # l'estèrnum no surt al dibuix original (queda amagat pels cartílags): s'hi afegeixen les estèrnebres
    line = [(398, 384), (414, 396), (434, 408), (458, 418), (484, 423), (510, 421), (532, 414)]
    st = []
    for k in range(len(line) - 1):
        a, b = line[k], line[k+1]; t0 = 0.08; t1 = 0.92
        st.append(capsule((a[0] + (b[0]-a[0])*t0, a[1] + (b[1]-a[1])*t0 + 3), (a[0] + (b[0]-a[0])*t1, a[1] + (b[1]-a[1])*t1 + 3), 7))
    regs, det, und, out = build(P, z, [14, 122] + rng(102, 118), rng(164, 209), [10], LABELS, {'esternum': ' '.join(st)})
    for r in regs:
        if r['id'] == 'esternum': r['_bb'] = [(398, 380, 536, 430)]
    return regs, det, und, out

def cat():
    P = load('scripts/figures-src/esquelet-gat.svg')
    sp = [i for i in rng(70, 128) if i not in (103, 108)]
    z = {
        'crani': rng(43, 59) + [270], 'cervicals': rng(60, 65),
        'toraciques': [i for i in sp if cx(P, i) < 567], 'lumbars': [i for i in sp if 567 <= cx(P, i) < 705],
        'sacre': [i for i in sp if 705 <= cx(P, i) < 750], 'caudals': [i for i in sp if cx(P, i) >= 750],
        'costelles': rng(188, 210), 'esternum': rng(211, 222),
        'escapula': rng(66, 69), 'humer': [129, 130, 131], 'radi': [133, 134], 'ulna': [132], 'carp': rng(135, 140),
        'metacarp': rng(141, 143), 'falanges_t': rng(144, 156), 'pelvis': [103, 108, 157, 160], 'femur': [158, 161],
        'rotula': [159], 'tibia': [162, 166, 167, 168], 'fibula': [163, 164], 'calcani': [169, 170, 171], 'tars': [165, 172, 173],
        'metatars': [174, 175], 'falanges_p': rng(176, 187),
    }
    outline = [p['i'] for p in P if p['layer'] in ('zarys ', 'zarys2')]
    return build(P, z, [], rng(223, 269), outline, LABELS, hulls=('radi',))

def bbox_of(regs, ids, pad):
    xs, ys = [], []
    for r in regs:
        if r['id'] in ids:
            for b in r['_bb']:
                if b: xs += [b[0], b[2]]; ys += [b[1], b[3]]
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    return f'{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}'

CREDIT = 'Dibuix adaptat de Przemek Maksim (Wikimedia Commons), CC BY-SA 3.0'
FIGS = {}
for key, title, fn in (('esquelet-gos', 'Esquelet del gos (vista lateral)', dog), ('esquelet-gat', 'Esquelet del gat (vista lateral)', cat)):
    regs, det, und, out = fn()
    allb = bbox_of(regs, [r['id'] for r in regs], 14)
    views = {'cap': bbox_of(regs, ['crani', 'mandibula', 'cervicals'], 12),
             'toracic': bbox_of(regs, ['escapula', 'humer', 'radi', 'ulna', 'carp', 'metacarp', 'falanges_t'], 12),
             'pelvia': bbox_of(regs, ['pelvis', 'femur', 'rotula', 'tibia', 'fibula', 'calcani', 'tars', 'metatars', 'falanges_p'], 12),
             'tronc': bbox_of(regs, ['cervicals', 'toraciques', 'lumbars', 'sacre', 'costelles', 'esternum', 'pelvis'], 12)}
    for r in regs: r.pop('_bb')
    FIGS[key] = {'title': title, 'viewBox': allb, 'regions': regs, 'detail': det, 'under': und, 'outline': out,
                 'views': views, 'credit': CREDIT, 'style': 'line'}
json.dump(FIGS, open('src/figures/esquelets.json', 'w'), ensure_ascii=False)
import os; print({k: len(v['regions']) for k, v in FIGS.items()}, os.path.getsize('src/figures/esquelets.json') // 1024, 'KB')
for k, v in FIGS.items(): print(k, v['viewBox'], v['views'])
