// Builds the map outlines in public/geo from Natural Earth (run once; needs the two downloads below).
//   curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
//   curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
// Usage: node tools/build-geo.mjs <folder with both files>
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
const ours = JSON.parse(readFileSync('src/data/countries.json', 'utf8')).map((c) => c.id);
mkdirSync('public/geo/regions', { recursive: true });
const ms = (args) => execFileSync('npx', ['--yes', 'mapshaper', ...args], { stdio: 'inherit', shell: true });

// countries: id, German name, label point
ms([
  join(src, 'ne_50m_admin_0_countries.geojson'),
  '-each', '"id=(ISO_A2_EH && ISO_A2_EH!==\'-99\' ? ISO_A2_EH : ISO_A2).toLowerCase(), de=NAME_DE, lx=LABEL_X, ly=LABEL_Y"',
  '-filter-fields', 'id,de,lx,ly',
  '-simplify', '20%', 'keep-shapes',
  '-o', 'public/geo/countries.json', 'format=geojson', 'precision=0.001',
]);

// regions (admin 1) of the countries we have metas for, one file per country
const tmp = join(src, 'admin1-ours.geojson');
const all = JSON.parse(readFileSync(join(src, 'ne_10m_admin_1_states_provinces.geojson'), 'utf8'));
all.features = all.features
  .filter((f) => ours.includes(String(f.properties.iso_a2).toLowerCase()))
  .map((f) => ({
    type: 'Feature',
    geometry: f.geometry,
    properties: {
      cc: String(f.properties.iso_a2).toLowerCase(),
      name: f.properties.name,
      de: f.properties.name_de || f.properties.name,
      lx: f.properties.longitude,
      ly: f.properties.latitude,
    },
  }));
writeFileSync(tmp, JSON.stringify(all));
ms([tmp, '-simplify', '4%', 'keep-shapes', '-split', 'cc', '-o', 'public/geo/regions/', 'format=geojson', 'precision=0.001']);
