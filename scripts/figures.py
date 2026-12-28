"""Genera els dibuixos (originals, esquemàtics) per a les preguntes de «toca a la imatge».

Ús: python3 scripts/figures.py  →  escriu src/figures/figures.json
Cada figura té un viewBox, un traç decoratiu (contorn del cos, etc.) i unes regions amb id, nom i camí SVG.
L'ordre de les regions no importa: les preguntes guarden l'id de cada opció (`regions`).
"""
import json, math, os

def f(x): return f'{x:.1f}'.rstrip('0').rstrip('.')

def poly(pts, close=True):
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + (' Z' if close else '')

def ellipse(cx, cy, rx, ry, rot=0):
    # el·lipse com a camí (dos arcs), girada `rot` graus
    a = math.radians(rot); dx, dy = rx * math.cos(a), rx * math.sin(a)
    return (f'M{f(cx-dx)} {f(cy-dy)} A{f(rx)} {f(ry)} {f(rot)} 1 0 {f(cx+dx)} {f(cy+dy)} '
            f'A{f(rx)} {f(ry)} {f(rot)} 1 0 {f(cx-dx)} {f(cy-dy)} Z')

def bone(x1, y1, x2, y2, w, k1=1.0, k2=1.0):
    """Os llarg esquemàtic: canya + dos caps arrodonits."""
    ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
    L = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / L, (y2 - y1) / L; px, py = -uy, ux
    h = w / 2
    shaft = poly([(x1 + px*h + ux*w*0.6, y1 + py*h + uy*w*0.6), (x2 + px*h - ux*w*0.6, y2 + py*h - uy*w*0.6),
                  (x2 - px*h - ux*w*0.6, y2 - py*h - uy*w*0.6), (x1 - px*h + ux*w*0.6, y1 - py*h + uy*w*0.6)])
    return ' '.join([shaft, ellipse(x1, y1, w*0.95*k1, w*0.8*k1, ang), ellipse(x2, y2, w*0.95*k2, w*0.8*k2, ang)])

def along(pts, t):
    """Punt a la fracció t d'una polilínia."""
    seg = [math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]) for i in range(len(pts)-1)]
    d = t * sum(seg)
    for i, s in enumerate(seg):
        if d <= s or i == len(seg) - 1:
            r = d / s if s else 0
            return (pts[i][0] + (pts[i+1][0]-pts[i][0])*r, pts[i][1] + (pts[i+1][1]-pts[i][1])*r,
                    math.degrees(math.atan2(pts[i+1][1]-pts[i][1], pts[i+1][0]-pts[i][0])))
        d -= s

def rrect(cx, cy, w, h, rot):
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    pts = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]
    return poly([(cx + x*c - y*s, cy + x*s + y*c) for x, y in pts])

def vertebrae(path, n, w, h, t0=0.0, t1=1.0, spine=0.0):
    out = []
    for i in range(n):
        t = t0 + (t1 - t0) * (i + 0.5) / n
        x, y, a = along(path, t)
        out.append(rrect(x, y, w, h, a))
        if spine:
            r = math.radians(a - 90 - 12)
            out.append(poly([(x - 2, y - h/2), (x + spine*math.cos(r) - 2, y + spine*math.sin(r)),
                             (x + spine*math.cos(r) + 3, y + spine*math.sin(r)), (x + 3, y - h/2)]))
    return ' '.join(out)

def rib(x1, y1, x2, y2, bulge, w=4):
    mx, my = (x1 + x2) / 2 - bulge, (y1 + y2) / 2
    return (f'M{f(x1)} {f(y1)} Q{f(mx)} {f(my)} {f(x2)} {f(y2)} L{f(x2+w)} {f(y2)} '
            f'Q{f(mx+w)} {f(my)} {f(x1+w)} {f(y1)} Z')

def scale_path(d, k, pivot):
    """Escala un camí (només ordres M C L Z m a amb coordenades absolutes o relatives) respecte d'un punt."""
    import re
    px, py = pivot
    out = []; rel = False; arc = 0
    for tok in re.findall(r'[MCLZmazAQ]|-?\d+(?:\.\d+)?', d):
        if tok.isalpha():
            rel = tok.islower(); arc = 0 if tok.lower() != 'a' else 1; out.append(tok); idx = 0; continue
        v = float(tok)
        if rel:
            # coordenades relatives i radis: només s'escalen (els angles i les banderes dels arcs, no)
            if arc:
                pos = (idx % 7); v = v * k if pos in (0, 1, 5, 6) else v
            else:
                v = v * k
        else:
            v = (v - px) * k + px if idx % 2 == 0 else (v - py) * k + py
        out.append(f(v)); idx += 1
    return ' '.join(out)

def skeleton(sp):
    """Esquelet de quadrúpede en vista lateral (cap a l'esquerra). `sp` són les coordenades de l'espècie."""
    R = []
    add = lambda i, label, d: R.append({'id': i, 'label': label, 'd': d})
    add('crani', 'Crani', scale_path(sp['skull'], sp['headscale'], sp['headpivot']))
    add('mandibula', 'Mandíbula', scale_path(sp['jaw'], sp['headscale'], sp['headpivot']))
    S = sp['spine']
    add('cervicals', 'Vèrtebres cervicals', vertebrae(S['cerv'], 7, sp['vw'] * 1.8, sp['vh'] * 1.05, 0.02, 1.0))
    add('toraciques', 'Vèrtebres toràciques', vertebrae(S['tor'], 13, sp['vw'], sp['vh'], spine=sp['spinous']))
    add('lumbars', 'Vèrtebres lumbars', vertebrae(S['lum'], 7, sp['vw'] * 1.3, sp['vh'] * 1.1, spine=sp['spinous'] * 0.45))
    add('sacre', 'Sacre', vertebrae(S['sac'], 1, sp['vw'] * 3.2, sp['vh'] * 1.05))
    cd = S['caud']
    add('caudals', 'Vèrtebres caudals', ' '.join(rrect(*along(cd, (i + 0.5) / sp['ncaud'])[:2], sp['vw'] * 1.1 * (1 - i / sp['ncaud'] * 0.55), sp['vh'] * 0.7 * (1 - i / sp['ncaud'] * 0.5), along(cd, (i + 0.5) / sp['ncaud'])[2]) for i in range(sp['ncaud'])))
    tor = S['tor']; st = sp['sternum']
    ribs = []
    for i in range(13):
        x1, y1, _ = along(tor, (i + 0.5) / 13)
        y1 += sp['vh'] / 2
        if i < 9:
            x2, y2, _ = along(st, (i + 0.5) / 9)
        else:
            j = i - 8; x2, y2 = st[-1][0] + j * sp['ribstep'], st[-1][1] - j * sp['ribrise']
        ribs.append(rib(x1, y1, x2, y2, sp['ribbulge'] * (1 - abs(i - 6) / 14)))
    add('costelles', 'Costelles', ' '.join(ribs))
    add('esternum', 'Estèrnum', vertebrae(st, 8, sp['vw'] * 0.95, sp['vh'] * 0.55))
    add('escapula', 'Escàpula', sp['scap'])
    J = sp['j']
    add('humer', 'Húmer', bone(*J['shoulder'], *J['elbow'], sp['lw']))
    ex, ey = J['elbow']; wx, wy = J['wrist']
    add('radi', 'Radi', bone(ex - 3, ey + 4, wx - 2, wy - 4, sp['lw'] * 0.7))
    ol = sp['olecranon']
    add('ulna', 'Ulna (amb l’olècranon)', bone(ol[0], ol[1], wx + 5, wy - 8, sp['lw'] * 0.5, 1.4, 0.8))
    add('carp', 'Carp', rrect(wx, wy + sp['lw'] * 0.55, sp['lw'] * 1.25, sp['lw'] * 1.0, sp['footang'][0]))
    mx, my = J['mc']; tx, ty = J['toe']
    add('metacarp', 'Metacarpians', bone(wx, wy + sp['lw'] * 1.1, mx, my, sp['lw'] * 0.75, 0.6, 0.6))
    add('falanges_t', 'Falanges (membre toràcic)', bone(mx, my, tx, ty, sp['lw'] * 0.6, 0.6, 0.55))
    add('pelvis', 'Pelvis (coxal)', sp['pelvis'])
    hx, hy = J['hip']; kx, ky = J['stifle']; ax, ay = J['hock']
    add('femur', 'Fèmur', bone(hx, hy, kx, ky, sp['lw'] * 1.05))
    pt = sp['patella']
    add('rotula', 'Ròtula', ellipse(pt[0], pt[1], sp['lw'] * 0.45, sp['lw'] * 0.65, 20))
    add('tibia', 'Tíbia', bone(kx, ky + 4, ax - 2, ay - 4, sp['lw'] * 0.9))
    add('fibula', 'Fíbula', bone(kx + sp['lw'] * 0.9, ky + 10, ax + 4, ay - 10, sp['lw'] * 0.32, 1.2, 1.0))
    cx_, cy_ = sp['calc']
    add('calcani', 'Calcani', bone(ax + 2, ay + 6, cx_, cy_, sp['lw'] * 0.55, 0.9, 1.2))
    add('tars', 'Tars (altres ossos)', rrect(ax - 2, ay + sp['lw'] * 0.9, sp['lw'] * 1.2, sp['lw'] * 1.05, sp['footang'][1]))
    m2x, m2y = J['mt']; t2x, t2y = J['toe2']
    add('metatars', 'Metatarsians', bone(ax - 2, ay + sp['lw'] * 1.5, m2x, m2y, sp['lw'] * 0.75, 0.6, 0.6))
    add('falanges_p', 'Falanges (membre pelvià)', bone(m2x, m2y, t2x, t2y, sp['lw'] * 0.6, 0.6, 0.55))
    return R

DOG = dict(
    skull='M205 128 C190 104 150 98 122 108 C96 117 74 136 52 158 C44 166 44 176 54 179 L104 184 C130 186 158 182 184 172 C202 165 214 150 205 128 Z '
          'M150 128 m-11 0 a11 9 0 1 0 22 0 a11 9 0 1 0 -22 0 Z',
    jaw='M190 176 C176 196 150 204 112 202 L62 194 C52 192 52 185 62 184 L108 189 C138 191 162 186 182 172 Z',
    spine={'cerv': [(208, 150), (238, 172), (268, 197), (302, 214)],
           'tor': [(304, 214), (360, 205), (420, 205), (470, 212)],
           'lum': [(470, 212), (520, 210), (570, 216)],
           'sac': [(572, 217), (608, 228)],
           'caud': [(612, 230), (650, 246), (690, 274), (720, 312), (738, 356)]},
    vw=8, vh=13, spinous=30, ncaud=20,
    sternum=[(314, 352), (360, 372), (412, 380), (440, 377)],
    ribstep=12, ribrise=22, ribbulge=26,
    scap='M318 202 C336 196 362 196 378 204 L350 262 C340 280 326 296 318 300 C310 290 306 268 306 248 Z',
    j={'shoulder': (316, 300), 'elbow': (344, 384), 'wrist': (330, 470), 'mc': (322, 498), 'toe': (302, 510),
       'hip': (604, 262), 'stifle': (578, 360), 'hock': (628, 452), 'mt': (616, 498), 'toe2': (594, 510)},
    lw=12, olecranon=(362, 372), footang=(-8, 10),
    pelvis='M560 210 C580 200 606 204 618 214 L614 240 C626 252 652 262 662 276 C654 290 634 292 618 284 L600 276 C592 262 588 248 578 238 Z',
    patella=(566, 352), calc=(650, 438), headscale=0.8, headpivot=(208, 150),
)

CAT = dict(
    skull='M196 132 C190 104 160 92 132 96 C108 100 88 116 80 136 C74 148 72 160 80 166 L112 172 C140 176 170 170 188 158 C198 150 200 142 196 132 Z '
          'M142 128 m-13 0 a13 12 0 1 0 26 0 a13 12 0 1 0 -26 0 Z',
    jaw='M184 160 C172 180 148 188 120 186 L88 178 C80 176 80 170 88 170 L116 174 C140 176 160 170 178 156 Z',
    spine={'cerv': [(198, 150), (226, 170), (256, 192), (290, 208)],
           'tor': [(292, 208), (350, 202), (410, 204), (456, 212)],
           'lum': [(456, 212), (512, 206), (566, 216)],
           'sac': [(568, 218), (600, 226)],
           'caud': [(604, 228), (650, 236), (700, 230), (740, 206), (762, 168), (770, 128)]},
    vw=7.5, vh=11, spinous=18, ncaud=22,
    sternum=[(302, 340), (350, 360), (400, 368), (430, 366)],
    ribstep=11, ribrise=20, ribbulge=24,
    scap='M306 196 C322 190 346 190 360 198 L336 252 C328 270 316 286 308 290 C300 280 296 260 296 240 Z',
    j={'shoulder': (306, 290), 'elbow': (334, 378), 'wrist': (322, 468), 'mc': (316, 496), 'toe': (298, 508),
       'hip': (596, 258), 'stifle': (566, 360), 'hock': (624, 450), 'mt': (612, 496), 'toe2': (592, 508)},
    lw=10, olecranon=(350, 366), footang=(-8, 10),
    pelvis='M552 210 C572 200 598 204 610 214 L606 238 C618 250 642 260 650 272 C642 286 624 288 608 280 L592 272 C584 258 580 246 570 236 Z',
    patella=(554, 352), calc=(646, 436), headscale=0.85, headpivot=(198, 150),
)

def last_first(regs, ids):
    """Posa al final (dibuixades a sobre) les regions indicades."""
    return [r for r in regs if r['id'] not in ids] + [r for r in regs if r['id'] in ids]

def long_bone_external():
    """Os llarg (vista externa): regions i estructures que es veuen per fora."""
    cx = 150
    def band(y1, y2, w1, w2):
        return poly([(cx - w1, y1), (cx + w1, y1), (cx + w2, y2), (cx - w2, y2)])
    epi_p = 'M70 70 C70 30 110 14 150 14 C190 14 230 30 230 70 C230 92 214 104 200 110 L100 110 C86 104 70 92 70 70 Z'
    epi_d = 'M80 530 C80 566 112 586 150 586 C188 586 220 566 220 530 C220 512 206 500 192 494 L108 494 C94 500 80 512 80 530 Z'
    return [
        {'id': 'cartilag', 'label': 'Cartílag articular', 'd': 'M78 52 C88 26 116 14 150 14 C184 14 212 26 222 52 C206 40 180 32 150 32 C120 32 94 40 78 52 Z '
                                                             'M86 552 C100 574 124 586 150 586 C176 586 200 574 214 552 C198 562 176 568 150 568 C124 568 102 562 86 552 Z'},
        {'id': 'epifisi_p', 'label': 'Epífisi proximal', 'd': epi_p},
        {'id': 'fisi_p', 'label': 'Línia (placa) epifisària', 'd': band(110, 120, 50, 46) + ' ' + band(484, 494, 44, 42)},
        {'id': 'metafisi_p', 'label': 'Metàfisi proximal', 'd': band(120, 170, 46, 32)},
        {'id': 'diafisi', 'label': 'Diàfisi', 'd': band(170, 430, 32, 30)},
        {'id': 'metafisi_d', 'label': 'Metàfisi distal', 'd': band(430, 484, 30, 42)},
        {'id': 'epifisi_d', 'label': 'Epífisi distal', 'd': epi_d},
        # el periosti, una membrana fina per fora de l'os (aquí, una franja als costats de la canya)
        {'id': 'periosti', 'label': 'Periosti', 'd': poly([(cx - 52, 120), (cx - 46, 120), (cx - 32, 170), (cx - 30, 430), (cx - 42, 484), (cx - 48, 484), (cx - 36, 430), (cx - 38, 170)]) + ' ' +
                                                   poly([(cx + 52, 120), (cx + 46, 120), (cx + 32, 170), (cx + 30, 430), (cx + 42, 484), (cx + 48, 484), (cx + 36, 430), (cx + 38, 170)])},
        {'id': 'forat', 'label': 'Forat nutrici', 'd': ellipse(150, 300, 6, 9)},
    ]

def long_bone_section():
    """Os llarg (tall longitudinal): estructures internes."""
    return [
        {'id': 'cartilag', 'label': 'Cartílag articular', 'd': 'M78 52 C88 26 116 14 150 14 C184 14 212 26 222 52 C206 40 180 32 150 32 C120 32 94 40 78 52 Z '
                                                             'M86 552 C100 574 124 586 150 586 C176 586 200 574 214 552 C198 562 176 568 150 568 C124 568 102 562 86 552 Z'},
        {'id': 'esponjos', 'label': 'Os esponjós', 'd': 'M84 64 C92 42 120 32 150 32 C180 32 208 42 216 64 C222 88 206 104 192 116 L176 160 L124 160 L108 116 C94 104 78 88 84 64 Z '
                                                   'M92 540 C104 560 126 568 150 568 C174 568 196 560 208 540 C214 520 200 506 188 498 L174 448 L126 448 L112 498 C100 506 86 520 92 540 Z'},
        {'id': 'compacte', 'label': 'Os compacte', 'd': 'M104 120 L124 160 L124 448 L110 494 L94 494 L118 440 L118 168 L96 120 Z '
                                                   'M196 120 L176 160 L176 448 L190 494 L206 494 L182 440 L182 168 L204 120 Z'},
        {'id': 'medul_la', 'label': 'Cavitat medul·lar (medul·la groga)', 'd': 'M124 160 L176 160 L176 448 L124 448 Z'},
        {'id': 'periosti', 'label': 'Periosti', 'd': 'M90 120 L96 120 L118 168 L118 440 L94 494 L88 494 L112 440 L112 168 Z '
                                                 'M210 120 L204 120 L182 168 L182 440 L206 494 L212 494 L188 440 L188 168 Z'},
    ]

FIGS = {
    'esquelet-gos': {'title': 'Esquelet del gos (vista lateral)', 'viewBox': '30 80 760 450', 'regions': skeleton(DOG),
                     'decor': 'M60 182 C120 230 230 250 320 320 L330 480 M344 384 L330 470 M604 262 L640 340'},
    'esquelet-gat': {'title': 'Esquelet del gat (vista lateral)', 'viewBox': '60 70 730 460', 'regions': skeleton(CAT), 'decor': ''},
    'os-llarg': {'title': 'Os llarg (vista externa)', 'viewBox': '0 0 300 600', 'regions': last_first(long_bone_external(), ['cartilag', 'forat']), 'decor': ''},
    'os-llarg-tall': {'title': 'Os llarg (tall longitudinal)', 'viewBox': '0 0 300 600', 'regions': last_first(long_bone_section(), ['cartilag']), 'decor': ''},
}
VIEWS = {
    'esquelet-gos': {'cap': '30 80 330 260', 'toracic': '260 180 200 350', 'pelvia': '520 190 220 340', 'tronc': '180 120 620 320'},
    'esquelet-gat': {'cap': '60 70 300 250', 'toracic': '250 170 200 350', 'pelvia': '510 180 220 340', 'tronc': '170 110 620 320'},
}
for k, v in FIGS.items():
    v['decor'] = ''  # sense traç decoratiu: només els ossos
    v['views'] = VIEWS.get(k, {})
os.makedirs('src/figures', exist_ok=True)
json.dump(FIGS, open('src/figures/figures.json', 'w'), ensure_ascii=False, indent=1)
print({k: len(v['regions']) for k, v in FIGS.items()})
