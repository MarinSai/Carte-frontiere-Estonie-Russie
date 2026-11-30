// Globe de situation (projection orthographique), rayon 100, centré en (0,0)
import { geoOrthographic, geoPath, geoGraticule } from 'd3-geo';
import { feature } from 'topojson-client';
import fs from 'fs';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);

const proj = geoOrthographic().rotate([-17, -53]).scale(235).translate([0, 0]).clipAngle(Math.asin(100 / 235) * 180 / Math.PI).precision(0.3);
const path = geoPath(proj).digits(1);
const bord = [];
for (let x = 21; x <= 33; x++) bord.push([x, 61.5]);
for (let x = 33; x >= 21; x--) bord.push([x, 56]);
bord.push([21, 61.5]);
const cadre = { type: 'Polygon', coordinates: [[[21, 56], ...bord.slice(0, -1).reverse().reverse(), [21, 56]]] };
const out = { land: path(land), grille: path(geoGraticule().step([10, 10])()), cadre: path(cadre) };
fs.writeFileSync('src/globe.json', JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), out.cadre);
