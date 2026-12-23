import {readFileSync, writeFileSync} from 'node:fs'

const root = new URL('.', import.meta.url).pathname
const skill = new URL('../', import.meta.url).pathname
const read = path => readFileSync(path, 'utf8')

function inlineModule(source, exportsList, globalName, label, imports = []) {
  let code = source
  for (const [pattern, replacement] of imports) {
    code = code.replace(pattern, (match, ...groups) =>
      replacement.replace(/\$(\d+)/g, (_, index) => groups[Number(index) - 1] ?? ''))
  }
  code = code.replace(/^export\s+(function|const|let|var|class)\s+/gm, '$1 ')
  if (/^\s*export\s/m.test(code)) throw new Error(`unhandled export syntax in ${label}`)
  if (/^\s*import\s/m.test(code)) throw new Error(`unhandled import syntax in ${label}`)
  return `(function(){\n'use strict';\n${code}\nglobalThis.${globalName}=Object.freeze({${exportsList.join(',')}});\n})();`
}

const motion = inlineModule(read(`${skill}motion.mjs`),
  ['info', 'ids', 'glyphs', 'lettering', 'sample', 'frame', 'play', 'scrub', 'hover', 'inView', 'scores', 'tracks', 'scene', 'sequence'],
  'MF', 'motion.mjs')
const themes = inlineModule(read(`${skill}themes.mjs`),
  ['palettes', 'styles', 'theme', 'paint'],
  'Themes', 'themes.mjs')
const kit = inlineModule(read(`${skill}kit.mjs`),
  ['kitParts', 'kit'],
  'MFKit', 'kit.mjs', [[/import\s*\{([^}]+)\}\s*from\s*['"]\.\/themes\.mjs['"]/, 'const {$1}=globalThis.Themes']])
const cinema = inlineModule(read(`${skill}cinema.mjs`),
  ['shots', 'shotInfo', 'renderShot'],
  'MFCinema', 'cinema.mjs', [[/import\s*\{([^}]+)\}\s*from\s*['"]\.\/themes\.mjs['"]/, 'const {$1}=globalThis.Themes']])
const model = inlineModule(read(`${skill}model.mjs`),
  ['createModel'],
  'MFModel', 'model.mjs', [[/import\s*\{([^}]+)\}\s*from\s*['"]\.\/themes\.mjs['"]/, 'const {$1}=globalThis.Themes']])

const shell = read(`${root}src/shell.html`)
const style = `${read(`${root}src/style.css`)}\n${read(`${root}src/plates.css`)}`
const plates = read(`${root}src/plates.js`).replace(/\s*$/, ';')
const app = read(`${root}src/app.js`)

const html = shell
  .replace('/*__STYLE__*/', () => style)
  .replace('/*__MOTION__*/', () => motion)
  .replace('/*__THEMES__*/', () => themes)
  .replace('/*__KIT__*/', () => kit)
  .replace('/*__CINEMA__*/', () => cinema)
  .replace('/*__MODEL__*/', () => model)
  .replace('/*__PLATES__*/', () => plates)
  .replace('/*__APP__*/', () => app)

writeFileSync(`${root}index.html`, html)
console.log(`built index.html ${(html.length / 1024).toFixed(1)} KB`)
