#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HELP = `Usage: node scripts/find.mjs [query ...] [options]
       node scripts/find.mjs --files ID [ID ...] [--types] [--react] [--json]

Search effects, recipes, styles, palettes, kits, films and assets.

Query:
  Positional arguments are split on whitespace into tokens.
  Every token must match (case-insensitive substring, AND) somewhere in the item's
  metadata, excluding web/video example code fields.

Options:
  --kind <value>     effect (or one/pair/group/fx), recipe, style, palette,
                     kit, film, module or asset
  --style <value>    Select recommended effects, or a kit/film/asset with --kind
  --family <value>   Exact filter on family
  --phase <value>    Exact filter on phase
  --cost <value>     Exact filter on cost
  --energy <1..5>    Exact filter on energy
  --files            List project files for exact IDs, without copying anything
  --types            Include TypeScript declarations with --files
  --react            Include FrameMotion and its runtime with --files
  --json             Print records (or source/target/bytes for --files) as JSON
  --help             Show this help

Output:
  A single positional argument that uniquely matches an item id prints that full
  object as indented JSON (unless --json is given).
  Compact results group matching style, kit and film IDs by style.
  --kind film groups presets by shot family. --json keeps all records.

Exit codes:
  0  success
  1  no matches
  2  invalid input, manifest or required file
`;

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(2);
}

const VALUE_FLAGS = new Set(['kind', 'style', 'family', 'phase', 'cost', 'energy']);
const opts = {
  kind: null,
  style: null,
  family: null,
  phase: null,
  cost: null,
  energy: null,
  json: false,
  help: false,
};
const positional = [];
const args = process.argv.slice(2);
let flagsDone = false;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (!flagsDone && arg === '--') {
    flagsDone = true;
    continue;
  }
  if (!flagsDone && arg === '--help') {
    opts.help = true;
    continue;
  }
  if (!flagsDone && ['--json', '--files', '--react', '--types'].includes(arg)) {
    opts[arg.slice(2)] = true;
    continue;
  }
  if (!flagsDone && arg.startsWith('--')) {
    const eq = arg.indexOf('=');
    const name = eq >= 0 ? arg.slice(2, eq) : arg.slice(2);
    if (!VALUE_FLAGS.has(name)) fail(`unknown option: --${name}`);
    let value;
    if (eq >= 0) {
      value = arg.slice(eq + 1);
    } else {
      if (i + 1 >= args.length || args[i + 1].startsWith('--')) {
        fail(`missing value for --${name}`);
      }
      value = args[++i];
    }
    if (value === '') fail(`missing value for --${name}`);
    opts[name] = value;
    continue;
  }
  if (!flagsDone && arg.startsWith('-') && arg !== '-') {
    fail(`unknown option: ${arg}`);
  }
  positional.push(arg);
}

if (opts.help) {
  process.stdout.write(HELP);
  process.exit(0);
}

let energyFilter = null;
if (opts.energy !== null) {
  if (!/^[1-5]$/.test(opts.energy)) fail(`--energy must be an integer from 1 to 5`);
  energyFilter = Number(opts.energy);
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(scriptDir, '../manifest.json');
let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (error) {
  fail(`cannot load manifest at ${manifestPath}: ${error.message}`);
}
if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
  fail('invalid manifest: expected a JSON object');
}

const byId = new Map();
function add(items, section, catalog) {
  if (!Array.isArray(items)) fail(`invalid manifest: expected ${section}s array`);
  for (const item of items) {
    if (typeof item?.id !== 'string' || !item.id || byId.has(item.id)) fail(`invalid or duplicate ${section} id: ${item?.id}`);
    byId.set(item.id, {item, section, catalog});
  }
}
for (const [filename, kind] of [['kit.manifest.json','kit'], ['video.manifest.json','film'], ['asset.manifest.json','asset']]) {
  const file = path.resolve(scriptDir, '..', filename);
  if (!existsSync(file)) {
    if (opts.kind === kind || opts.files || positional.some(id => id.startsWith(kind+'-'))) fail(`missing ${filename}`);
    console.error(`warning: missing ${filename}, ${kind} results unavailable`);
    continue;
  }
  try {
    const catalog = JSON.parse(readFileSync(file, 'utf8'));
    add(catalog[kind+'s'], kind, catalog);
  } catch (error) { fail(`cannot load ${filename}: ${error.message}`); }
}
const sections = ['effect','recipe','style','palette'];
if (!sections.some(k => Array.isArray(manifest[k+'s']))) fail('invalid manifest: expected entry arrays');
for (const kind of sections) add(manifest[kind+'s'] ?? [], kind, manifest);
add(manifest.modules ?? [], 'module', manifest);
const entries = [...byId.values()];

function listFiles() {
  if (!positional.length || [...VALUE_FLAGS].some(k => opts[k] !== null)) fail('--files requires exact IDs without search filters');
  const sources = new Set(['LICENSE']);
  for (const id of positional) {
    const entry = byId.get(id);
    if (!entry) {
      console.error(`unknown ID: ${id}`);
      process.exit(1);
    }
    const {item, section, catalog} = entry;
    let files;
    if (section === 'asset' || section === 'module') files = item.files ?? [item.path];
    else if (section === 'style' || section === 'palette') files = [catalog.themeEntry];
    else if (section === 'kit' || section === 'film') {
      if (!Array.isArray(catalog.imports)) fail(`invalid imports for ${id}`);
      files = [catalog.entry, ...catalog.imports];
    } else files = [catalog.entry];
    if (!Array.isArray(files) || !files.length || files.some(file => typeof file !== 'string' || !file)) fail(`invalid files for ${id}`);
    for (const file of files) sources.add(file);
  }
  if (opts.react) {
    if (typeof manifest.entry !== 'string') fail('missing motion runtime entry');
    sources.add(manifest.entry);
    sources.add('FrameMotion.jsx');
    if (opts.types) sources.add('FrameMotion.d.ts');
  }
  if (opts.types) for (const file of [...sources]) {
    if (file.endsWith('.mjs')) sources.add(file.slice(0,-4)+'.d.mts');
  }
  const targets = new Set();
  const rows = [...sources].map(source => {
    if (typeof source !== 'string' || path.isAbsolute(source) || source.split(/[\\/]/).includes('..')) fail(`invalid source: ${source}`);
    const target = path.basename(source);
    if (targets.has(target)) fail(`target name conflict: ${target}; use separate directories`);
    targets.add(target);
    const stat = statSync(path.resolve(scriptDir, '..', source), {throwIfNoEntry:false});
    if (!stat?.isFile() || !stat.size) fail(`missing or empty file: ${source}`);
    return {source, target, bytes:stat.size};
  });
  console.log(opts.json ? JSON.stringify(rows,null,2) : rows.map(r => `${r.source} -> ${r.target} (${r.bytes} B)`).join('\n'));
}

if (opts.files) {
  listFiles();
  process.exit(0);
}
if (opts.types || opts.react) fail('--types and --react require --files');

function collectValues(value, out) {
  if (value === null || value === undefined) return;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    out.push(String(value));
  } else if (Array.isArray(value)) {
    for (const entry of value) collectValues(entry, out);
  } else if (typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      if (key === 'web' || key === 'video') continue;
      collectValues(nested, out);
    }
  }
}

function metadataText(item, section) {
  const fields = [];
  const design = section === 'style' || section === 'palette';
  collectValues(design ? [item.id, item.name, item.tags, item.usage] : item, fields);
  return fields.join('\n').toLowerCase();
}

function matchFlags(entry) {
  const { item } = entry;
  if (opts.kind !== null && opts.kind !== entry.section && opts.kind !== item.kind) return false;
  if (opts.family !== null && item.family !== opts.family) return false;
  if (opts.phase !== null && item.phase !== opts.phase) return false;
  if (opts.cost !== null && item.cost !== opts.cost) return false;
  if (energyFilter !== null && item.energy !== energyFilter) return false;
  return true;
}

function formatLine(entry) {
  const { item, section } = entry;
  const parts = [];
  if (item.id !== undefined && item.id !== null) parts.push(String(item.id));
  if (item.name !== undefined && item.name !== null) parts.push(String(item.name));
  const kind = item.kind ?? (section === 'recipe' ? 'recipe' : null);
  const fields = [
    ['kind', kind],
    ['family', item.family],
    ['phase', item.phase],
    ['cost', item.cost],
    ['energy', item.energy],
    ['ms', item.ms],
    ['palette', item.palette],
    ['recipe', item.recipe],
    ['tone', item.tone],
  ];
  for (const [key, value] of fields) {
    if (value !== undefined && value !== null) parts.push(`${key}=${value}`);
  }
  if (Array.isArray(item.tags)) parts.push(`tags=${item.tags.join(',')}`);
  return parts.join(' | ');
}

function compact(matches) {
  if (opts.kind && opts.kind !== 'film') return matches.map(formatLine);
  const byFamily = opts.kind === 'film';
  const groups = new Map();
  for (const entry of matches) {
    const {item} = entry;
    const key = byFamily || entry.section === 'asset' ? item.family : item.style ?? item.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  return Array.from(groups, ([key, rows]) => {
    if (rows.length === 1) return formatLine(rows[0]);
    if (byFamily) {
      const variants = rows.map(({item}) => `${item.id} (${item.ms}ms)`);
      return `${key} | ${rows[0].item.usage} | ${variants.join(', ')}`;
    }
    const main = rows.find(e => e.section === 'style') ?? rows[0];
    const links = rows.filter(e => e !== main).map(e => e.item.id);
    return `${formatLine(main)} | ${links.join(', ')}`;
  });
}

const tokens = positional
  .flatMap((arg) => arg.split(/\s+/))
  .filter(Boolean)
  .map((token) => token.toLowerCase());

const filtersActive = opts.kind !== null || opts.family !== null || opts.phase !== null || opts.cost !== null || opts.energy !== null || opts.style !== null;

let baseEntries;
if (opts.style !== null && ['kit','film','asset'].includes(opts.kind)) {
  baseEntries=entries.filter(e=>e.item.style===opts.style);
} else if (opts.style !== null) {
  const styleEntry = byId.get(opts.style);
  if (styleEntry?.section !== 'style') {
    baseEntries = [];
  } else {
    const effectIds = new Set(
      (Array.isArray(styleEntry.item.effects) ? styleEntry.item.effects : []).filter((id) => typeof id === 'string'),
    );
    baseEntries = entries.filter((entry) => entry.section === 'effect' && effectIds.has(entry.item.id));
  }
} else if (!filtersActive && tokens.length === 0) {
  baseEntries = entries.filter((entry) => entry.section === 'effect' || entry.section === 'recipe');
} else {
  baseEntries = entries;
}

let results = baseEntries.filter(matchFlags);

let exactIdItem = null;
if (tokens.length === 1 && positional.length === 1 && !/\s/.test(positional[0])) {
  const raw = positional[0];
  const exact = results.filter((entry) => entry.item.id === raw);
  if (exact.length === 1) exactIdItem = exact[0];
}

if (!exactIdItem && tokens.length > 0) {
  results = results.filter((entry) => {
    const text = metadataText(entry.item, entry.section);
    return tokens.every((token) => text.includes(token));
  });
} else if (exactIdItem) {
  results = [exactIdItem];
}

if (results.length === 0) {
  console.error('no matches');
  process.exit(1);
}

if (opts.json) {
  process.stdout.write(`${JSON.stringify(results.map((entry) => entry.item), null, 2)}\n`);
} else if (exactIdItem) {
  process.stdout.write(`${JSON.stringify(exactIdItem.item, null, 2)}\n`);
} else {
  process.stdout.write(`${compact(results).join('\n')}\n`);
}
