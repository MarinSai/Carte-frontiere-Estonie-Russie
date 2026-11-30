"""Prépare src/data.json : fond Natural Earth 10 m (Mercator), points de passage calés sur la frontière.
Unités carte : Mercator, 1° de longitude = K unités (K = 100·cos 58,5°), origine (19° E, 62° N), y vers le bas.
Usage : python3 build_data.py <dossier Natural Earth> ../src/data.json"""
import sys, json, math
import geopandas as gpd
from shapely.ops import unary_union, nearest_points
from shapely import make_valid
from shapely.geometry import box, Point, Polygon, MultiPolygon, LineString, MultiLineString, GeometryCollection
from pyproj import Geod
base, out = sys.argv[1], sys.argv[2]
geod = Geod(ellps='WGS84')
LON0, LAT0, LATK = 19.0, 62.0, 58.5
K = 100 * math.cos(math.radians(LATK))
merc = lambda lat: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))
def P(lon, lat): return ((lon - LON0) * K, (merc(LAT0) - merc(lat)) * K)

BB = (17.5, 54.6, 36.5, 63.2)
fr = box(*BB)
def polys(g):
    if g is None or g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)): return [p for q in g.geoms for p in polys(q)]
    return []
def lines(g):
    if g is None or g.is_empty: return []
    if isinstance(g, LineString): return [g]
    if isinstance(g, (MultiLineString, GeometryCollection)): return [p for q in g.geoms for p in lines(q)]
    return []
def ring(coords):
    pts = [P(x, y) for x, y in coords]
    return 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts[:-1]) + 'Z'
def path(g, tol=0.004, minarea=0.0004):
    g = g.simplify(tol, preserve_topology=True)
    return ''.join(ring(p.exterior.coords) + ''.join(ring(i.coords) for i in p.interiors if Polygon(i).area > minarea)
                   for p in polys(g) if p.area > minarea)
def chaikin(pts, n=2):
    for _ in range(n):
        if len(pts) < 3: return pts
        q = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            q += [(0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1])]
        q.append(pts[-1]); pts = q
    return pts
def lpath(g, tol=0.004, lisse=False):
    s = []
    g = unary_union(lines(g))
    try:
        from shapely.ops import linemerge; g = linemerge(g)
    except Exception: pass
    for l in lines(g.simplify(tol)):
        pts = list(l.coords)
        if lisse: pts = chaikin(pts)
        pts = [P(x, y) for x, y in pts]
        s.append('M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts))
    return ''.join(s)

ne = gpd.read_file(f'{base}/ne_10m_admin_0_countries.geojson', bbox=BB)
C = {}
for _, r in ne.iterrows():
    g = make_valid(r.geometry).intersection(fr)
    if not g.is_empty: C[r.ADM0_A3] = g
print('pays', list(C))
data = {'K': K, 'lon0': LON0, 'mercLat0': merc(LAT0), 'latK': LATK}
data['land'] = path(unary_union(list(C.values())), tol=0.003, minarea=0.0015)
data['rus'] = path(C['RUS'], tol=0.003, minarea=0.0015)

# lacs (Peïpous, Pskov, Võrtsjärv, Ladoga, lacs finlandais…)
lk = gpd.read_file(f'{base}/ne_10m_lakes.geojson', bbox=BB)
lk = lk[lk.geometry.notna()]
lk_g = unary_union([make_valid(g) for g in lk.geometry]).intersection(fr)
data['lakes'] = path(lk_g, tol=0.003, minarea=0.004)
print('lacs', [(r['name'], round(r.geometry.area, 3)) for _, r in lk.iterrows() if r.geometry.area > 0.05])

# frontières terrestres (lissées), dont la frontière estono-russe à part
def frontiere(a, b):
    return C[a].boundary.intersection(C[b].buffer(0.01))
paires = []
keys = list(C)
for i, a in enumerate(keys):
    for b in keys[i + 1:]:
        s = frontiere(a, b)
        if not s.is_empty and s.length > 0.05: paires.append(((a, b), s))
print('frontières', [p[0] for p in paires])
data['borders'] = lpath(unary_union([s for _, s in paires]), tol=0.003, lisse=True)
data['estRus'] = lpath(frontiere('EST', 'RUS'), tol=0.003, lisse=True)
data['finRus'] = lpath(frontiere('FIN', 'RUS'), tol=0.003, lisse=True)
data['lvaRus'] = lpath(frontiere('LVA', 'RUS'), tol=0.003, lisse=True)
# longueur de la frontière terrestre estono-russe NE (contrôle ; la frontière officielle compte 294 km dont le lac)
le = sum(geod.line_length(*zip(*l.coords)) for l in lines(frontiere('EST', 'RUS'))) / 1000
print('frontière EST-RUS (NE, terre seule)', round(le), 'km')

rd = gpd.read_file(f'{base}/ne_10m_roads.geojson', bbox=BB)
rd = rd[rd.geometry.notna() & rd['type'].isin(['Major Highway', 'Secondary Highway'])]
data['roads'] = lpath(unary_union([g for g in rd.geometry]).intersection(fr), tol=0.01)
ur = gpd.read_file(f'{base}/ne_10m_urban_areas.geojson', bbox=BB)
data['urban'] = path(unary_union([make_valid(g) for g in ur.geometry if g is not None]).intersection(fr), tol=0.003, minarea=0.0006)

# points de passage : coordonnées connues (± 1 km), calées sur la frontière Natural Earth la plus proche
POINTS = {
  # Estonie-Russie
  'narva1': ((28.199, 59.377), ('EST', 'RUS')), 'narva2': ((28.203, 59.362), ('EST', 'RUS')),
  'narvaRail': ((28.207, 59.371), ('EST', 'RUS')),
  'koidula': ((27.596, 57.826), ('EST', 'RUS')), 'koidulaRail': ((27.699, 57.825), ('EST', 'RUS')),
  'luhamaa': ((27.362, 57.598), ('EST', 'RUS')), 'saatse': ((27.84, 57.905), ('EST', 'RUS')),
  # Lettonie-Russie
  'grebneva': ((27.826, 56.865), ('LVA', 'RUS')), 'terehova': ((28.185, 56.353), ('LVA', 'RUS')),
  'vientuli': ((27.765, 57.136), ('LVA', 'RUS')), 'pededze': ((27.47, 57.528), ('LVA', 'RUS')),
  'karsavaRail': ((27.748, 56.865), ('LVA', 'RUS')), 'zilupeRail': ((28.165, 56.387), ('LVA', 'RUS')),
  # Finlande-Russie
  'vaalimaa': ((27.875, 60.593), ('FIN', 'RUS')), 'nuijamaa': ((28.53, 60.951), ('FIN', 'RUS')),
  'imatra': ((28.862, 61.116), ('FIN', 'RUS')), 'vainikkala': ((28.338, 60.86), ('FIN', 'RUS')),
}
pts = {}
for k, ((lon, lat), (a, b)) in POINTS.items():
    f = frontiere(a, b)
    q = nearest_points(f, Point(lon, lat))[0]
    d = geod.inv(lon, lat, q.x, q.y)[2] / 1000
    pts[k] = {'p': [round(v, 2) for v in P(q.x, q.y)], 'll': [round(q.x, 4), round(q.y, 4)], 'ecart_km': round(d, 1)}
    print(f'{k:12s} vrai {lat:.3f},{lon:.3f} -> frontière {q.y:.3f},{q.x:.3f}  écart {d:.1f} km')
data['pts'] = pts

def km(a, b): return round(geod.inv(*a, *b)[2] / 1000)
print('Narva-1 → Grebņeva', km(POINTS['narva1'][0], POINTS['grebneva'][0]), 'km à vol d’oiseau')
print('Koidula → Grebņeva', km(POINTS['koidula'][0], POINTS['grebneva'][0]))
print('Luhamaa → Grebņeva', km(POINTS['luhamaa'][0], POINTS['grebneva'][0]))
print('Narva → Vaalimaa', km(POINTS['narva1'][0], POINTS['vaalimaa'][0]))
data['km'] = {'narvaGreb': km(POINTS['narva1'][0], POINTS['grebneva'][0])}
json.dump(data, open(out, 'w'), separators=(',', ':'))
import os
print('data.json', os.path.getsize(out), {k: len(v) for k, v in data.items() if isinstance(v, str)})
