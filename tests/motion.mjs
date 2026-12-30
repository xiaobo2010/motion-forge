import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sample, ids, info, frame, scene } from '../motion.mjs';

const KINDS = new Set(['one', 'pair', 'group', 'fx']);
const PHASES = new Set(['enter', 'exit', 'accent', 'loop', 'cut']);
const COSTS = new Set(['low', 'medium', 'high']);
const BAD_STRINGS = new Set(['NaN', 'Infinity', '-Infinity', 'undefined', 'null']);

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidStyleKey(key) {
  if (typeof key !== 'string' || key.length === 0) return false;
  if (key.startsWith('--')) return /^--[A-Za-z0-9_-]+$/.test(key);
  return /^[a-z][A-Za-z0-9]*$/.test(key) || /^(Webkit|Moz|ms|O)[A-Z][A-Za-z0-9]*$/.test(key);
}

function assertValidValue(value, label, seen = new WeakSet()) {
  if (value === null) assert.fail(`${label}: value is null`);
  if (value === undefined) assert.fail(`${label}: value is undefined`);
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${label}: non-finite number ${String(value)}`);
    return;
  }
  if (typeof value === 'string') {
    assert.ok(!BAD_STRINGS.has(value), `${label}: invalid string value ${JSON.stringify(value)}`);
    assert.ok(!/NaN|Infinity/.test(value), `${label}: invalid numeric text in value ${JSON.stringify(value)}`);
    return;
  }
  if (typeof value === 'boolean') return;
  if (Array.isArray(value)) {
    assert.ok(!seen.has(value), `${label}: circular array value`);
    seen.add(value);
    for (let index = 0; index < value.length; index += 1) {
      assert.ok(index in value, `${label}[${index}]: sparse array entry`);
      assertValidValue(value[index], `${label}[${index}]`, seen);
    }
    return;
  }
  if (isPlainObject(value)) {
    assert.ok(!seen.has(value), `${label}: circular object value`);
    seen.add(value);
    for (const [key, nested] of Object.entries(value)) {
      assertValidValue(nested, `${label}.${key}`, seen);
    }
    return;
  }
  assert.fail(`${label}: unsupported value type ${typeof value}`);
}

function assertFrames(frames, expectedLength, label) {
  assert.ok(Array.isArray(frames), `${label}: sample must return an array`);
  assert.strictEqual(frames.length, expectedLength, `${label}: expected ${expectedLength} frames, got ${frames.length}`);
  for (let index = 0; index < frames.length; index += 1) {
    assert.ok(index in frames, `${label}[${index}]: sparse frames array entry`);
    const frame = frames[index];
    const frameLabel = `${label}[${index}]`;
    assert.ok(isPlainObject(frame), `${frameLabel}: frame must be a plain style object`);
    for (const [key, value] of Object.entries(frame)) {
      assert.ok(isValidStyleKey(key), `${frameLabel}: style key must be camelCase, got ${JSON.stringify(key)}`);
      assertValidValue(value, `${frameLabel}.${key}`);
    }
  }
}

function collectStrings(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

const gameKinds = {draw:'one',flip:'pair',rare:'fx',hit:'one',cast:'fx',status:'one'};
for (const [name,kind] of Object.entries(gameKinds)) {
  const id = `game-${name}`;
  assert.equal(info(id).kind, kind);
  for (const quality of ['lite','full']) {
    const opts = {quality, color:'#b26e11', alt:'#ecead5'};
    const {ms} = info(id);
    const snapshots = [0, .15, .45, .56, .75, 1].map(p=>sample(id, ms*p, opts));
    assert.ok(new Set(snapshots.map(s=>JSON.stringify(s))).size >= 4,id);
    if (kind==='fx') {
      assert.ok(snapshots.at(-1).every(s=>s.opacity===0),id);
      for (const color of [opts.color,opts.alt]) assert.ok(JSON.stringify(snapshots[2]).includes(color),id);
    }
    assert.deepEqual(frame(id, 9, 30, opts),sample(id, 300, opts));
    assert.deepEqual(sample(id, ms*.45, opts),snapshots[2]);
  }
}
for (const id of ids) {
  const {ms,kind,count} = info(id);
  const opts = {quality:'lite'};
  const n = sample(id,0,opts).length;
  if (kind==='fx') assert.ok(n>0 && n<=count,id);
  else assert.equal(n,count,id);
  for (const time of [0,ms*.34,ms*.76,ms]) {
    assert.deepEqual(sample(id,time,{quality:'full'}),sample(id,time),id);
    const styles = sample(id,time,opts);
    assertFrames(styles,n,`${id} lite`);
    assert.ok(styles.every(s=>!('filter' in s || 'clipPath' in s)),id);
    assert.deepEqual(sample(id,time,{...opts,reduced:true}),sample(id,0,{...opts,reduced:true}),id);
  }
}
for (const id of ['game-rare','game-cast','globe','speed-lines']) {
  assert.ok(sample(id,100,{quality:'lite'}).length<info(id).count,id);
}
assert.throws(()=>sample('game-cast',0,{quality:'auto'}),RangeError);
assert.deepEqual(scene('game-reveal',933).faces.map(s=>s.opacity),[1,0]);
assert.deepEqual(scene('game-reveal',934).faces.map(s=>s.opacity),[0,1]);
assert.deepEqual(scene('game-reveal',1000,{quality:'lite'}).aura,sample('game-rare',266,{quality:'lite'}));
assert.deepEqual(scene('game-reveal',1000,{quality:'lite',slots:{aura:{quality:'full'}}}).aura,sample('game-rare',266));
console.log(`checked ${Object.keys(gameKinds).length} game effects, game-reveal and full/lite sampling for ${ids.length} effects`);

const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));

assert.ok(isPlainObject(manifest), 'manifest must be an object');
assert.strictEqual(manifest.version, 1, 'manifest.version must be 1');
assert.ok(Array.isArray(manifest.effects), 'manifest.effects must be an array');
assert.ok(manifest.effects.length > 0, 'manifest.effects must not be empty');
assert.ok(Array.isArray(manifest.recipes), 'manifest.recipes must be an array');

const effectIds = new Set();

for (const [index, effect] of manifest.effects.entries()) {
  const label = `effects[${index}]`;
  assert.ok(isPlainObject(effect), `${label} must be an object`);
  assert.ok(isNonEmptyString(effect.id), `${label}.id must be a non-empty string`);
  assert.ok(!effectIds.has(effect.id), `${label}.id duplicates another effect: ${JSON.stringify(effect.id)}`);
  effectIds.add(effect.id);
  assert.ok(isNonEmptyString(effect.name), `${label}.name must be a non-empty string`);
  assert.ok(isNonEmptyString(effect.family), `${label}.family must be a non-empty string`);
  assert.ok(KINDS.has(effect.kind), `${label}.kind must be one of one, pair, group, fx; got ${JSON.stringify(effect.kind)}`);
  assert.ok(PHASES.has(effect.phase), `${label}.phase must be one of enter, exit, accent, loop, cut; got ${JSON.stringify(effect.phase)}`);
  assert.ok(Number.isInteger(effect.energy) && effect.energy >= 1 && effect.energy <= 5, `${label}.energy must be an integer in 1..5; got ${JSON.stringify(effect.energy)}`);
  assert.ok(COSTS.has(effect.cost), `${label}.cost must be one of low, medium, high; got ${JSON.stringify(effect.cost)}`);
  assert.ok(typeof effect.ms === 'number' && Number.isFinite(effect.ms) && effect.ms > 0, `${label}.ms must be a finite number > 0; got ${JSON.stringify(effect.ms)}`);
  assert.ok(Array.isArray(effect.tags), `${label}.tags must be an array`);
  effect.tags.forEach((tag, tagIndex) => {
    assert.ok(isNonEmptyString(tag), `${label}.tags[${tagIndex}] must be a non-empty string`);
  });
  assert.ok(Number.isInteger(effect.count) && effect.count > 0, `${label}.count must be a positive integer; got ${JSON.stringify(effect.count)}`);

  for (const field of ['web', 'video']) {
    const example = effect[field];
    assert.ok(example !== null && example !== undefined, `${label}.${field} example is required`);
    const texts = collectStrings(example).filter((text) => text.trim().length > 0);
    assert.ok(texts.length > 0, `${label}.${field} example must contain non-empty text`);
    assert.ok(texts.some((text) => text.includes(effect.id)), `${label}.${field} example must include effect id ${JSON.stringify(effect.id)}`);
  }
}

const recipeIds = new Set();

for (const [index, recipe] of manifest.recipes.entries()) {
  const label = `recipes[${index}]`;
  assert.ok(isPlainObject(recipe), `${label} must be an object`);
  assert.ok(isNonEmptyString(recipe.id), `${label}.id must be a non-empty string`);
  assert.ok(!recipeIds.has(recipe.id), `${label}.id duplicates another recipe: ${JSON.stringify(recipe.id)}`);
  recipeIds.add(recipe.id);
  assert.ok(isNonEmptyString(recipe.name), `${label}.name must be a non-empty string`);
  assert.ok(Array.isArray(recipe.tracks), `${label}.tracks must be an array`);
  recipe.tracks.forEach((track, trackIndex) => {
    const trackLabel = `${label}.tracks[${trackIndex}]`;
    assert.ok(isPlainObject(track), `${trackLabel} must be an object`);
    assert.ok(typeof track.id === 'string' && effectIds.has(track.id), `${trackLabel}.id must reference an existing effect id; got ${JSON.stringify(track.id)}`);
    assert.ok(typeof track.at === 'number' && Number.isFinite(track.at) && track.at >= 0, `${trackLabel}.at must be a finite number >= 0; got ${JSON.stringify(track.at)}`);
    assert.ok(isNonEmptyString(track.slot), `${trackLabel}.slot must be a non-empty string`);
  });
}

const trajectories = new Map();
function checkEffect(effect) {
  const { id, ms, count, kind } = effect;
  const label = `effect ${id}`;

  const call = (time, options, expectedLength, tag) => {
    const frames = options === undefined ? sample(id, time) : sample(id, time, options);
    assertFrames(frames, expectedLength, `${label} ${tag} at ${time}`);
    return frames;
  };

  const inRangeTimes = [0, ms * 0.1, ms * 0.25, ms * 0.5, ms * 0.75, ms * 0.9, ms];
  const negativeTimes = [-1, -ms];
  const overtimeTimes = [ms + 1, ms * 2 + 7];
  const allTimes = [...inRangeTimes, ...negativeTimes, ...overtimeTimes];

  const forward = new Map();
  for (const time of allTimes) {
    forward.set(time, call(time, undefined, count, 'normal'));
  }

  for (const time of [...allTimes].reverse()) {
    const frames = call(time, undefined, count, 'normal-reversed');
    assert.deepStrictEqual(frames, forward.get(time), `${label}: repeated sampling at ${time} must deep-equal regardless of order`);
  }

  const atStart = forward.get(0);
  const atEnd = forward.get(ms);
  for (const time of negativeTimes) {
    assert.deepStrictEqual(forward.get(time), atStart, `${label}: time ${time} must clamp to 0`);
  }
  for (const time of overtimeTimes) {
    assert.deepStrictEqual(forward.get(time), atEnd, `${label}: time ${time} must clamp to ${ms}`);
  }

  const path = inRangeTimes.map((time) => JSON.stringify(forward.get(time)));
  const signature = path.join('\n');
  assert.ok(!trajectories.has(signature), `${label} matches ${trajectories.get(signature)} at all sampled points`);
  trajectories.set(signature, id);
  const signatures = new Set(path);
  assert.ok(signatures.size >= 2, `${label}: expected at least two distinct valid frames across 0..${ms}`);

  const reducedTimes = [-ms, 0, ms * 0.25, ms * 0.5, ms, ms * 2 + 7];
  let reducedReference;
  for (const time of reducedTimes) {
    const frames = call(time, { reduced: true }, count, 'reduced');
    if (reducedReference === undefined) {
      reducedReference = frames;
    } else {
      assert.deepStrictEqual(frames, reducedReference, `${label}: reduced mode must return the same static frames at any time`);
    }
  }

  if (kind === 'group') {
    for (const groupCount of [1, 7]) {
      const frames = call(ms * 0.5, { count: groupCount }, groupCount, `group count ${groupCount}`);
      assert.strictEqual(frames.length, groupCount, `${label}: group count option ${groupCount} must return ${groupCount} frames`);
    }
  }
}

for (const effect of manifest.effects) {
  checkEffect(effect);
}

let unknownId = '__motion_forge_unknown_id__';
while (effectIds.has(unknownId)) unknownId += '_';
let unknownThrew = false;
try {
  sample(unknownId, 0);
} catch {
  unknownThrew = true;
}
assert.ok(unknownThrew, `sample must throw for unknown id ${JSON.stringify(unknownId)}`);

console.log(`checked ${manifest.effects.length} effects and ${manifest.recipes.length} recipes`);

import {theme, styles, palettes} from '../themes.mjs'
import * as runtime from '../motion.mjs'
const lum = hex => {
  assert.match(hex,/^#[0-9a-f]{6}$/i)
  return hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*(x<.04045?x/12.92:((x+.055)/1.055)**2.4),0)
}
const ratios=[]
for(const {id,colors:c} of palettes){
  for(const [fg,bg] of [[c.ink,c.surface],[c.ink,c.bg],[c.onAccent,c.accent]]){
    const a=lum(fg),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
    assert.ok(ratio>=4.5,`${id}: ${ratio}`)
    ratios.push(ratio)
  }
}
assert.deepEqual(manifest.palettes,palettes)
assert.deepEqual(manifest.styles.map(({web,video,...s})=>s),styles)
for(const s of styles){
  const d=theme(s.id)
  assert.equal(d.palette,s.palette)
  assert.ok(s.pace>0 && s.effects.length>0)
  for(const e of s.effects) runtime.info(e)
  for(const p of palettes){
    const t=theme(s.id,p.id)
    assert.equal(t.title.fontFamily,d.title.fontFamily)
    assert.equal(t.recipe,d.recipe)
    assert.equal(t.label.color,p.colors.onAccent)
    assert.equal(t.body.color,p.colors.ink)
    assert.equal(t.fx.color,p.colors.accent)
    assert.equal(t.fx.themeId,s.id)
  }
  const end=manifest.recipes.find(r=>r.id===s.recipe).ms
  for(const ms of [0,end*.321,end*1.01]) assert.deepEqual(runtime.scene(s.recipe,ms*s.pace,{pace:s.pace}),runtime.scene(s.recipe,ms),s.id)
}
function checkThemeTracks(recipe,expected,quality){
  const {ms,tracks}=manifest.recipes.find(r=>r.id===recipe)
  const themes=styles.filter(s=>s.recipe===recipe)
  assert.deepEqual(themes.map(s=>s.id).sort(),expected)
  const paths=new Map()
  for(const {id} of themes){
    const opts={...theme(id,'marine').fx,quality}
    const read=p=>scene(recipe,ms*p,opts)
    const path=[.13,.31,.48,.67,.86].map(read)
    assert.deepEqual(read(.31),path[1],`${id} ${quality} reverse seek`)
    assert.deepEqual(scene(recipe,0,{...opts,reduced:true}),scene(recipe,ms,{...opts,reduced:true}),`${id} ${quality} reduced`)
    for(const frame of path)for(const {slot,id:effect} of tracks){
      const parts=frame[slot]
      assertFrames(parts,info(effect).count,`${id} ${quality} ${slot}`)
      if(quality==='lite')assert.ok(parts.every(s=>!('clipPath' in s||'filter' in s)),`${id} lite ${slot}`)
    }
    for(const {slot} of tracks){
      const key=JSON.stringify([slot,path.map(frame=>frame[slot])])
      assert.ok(!paths.has(key),`${id} and ${paths.get(key)}: identical ${quality} ${recipe}/${slot}`)
      paths.set(key,id)
    }
  }
  console.log(`checked ${paths.size} ${recipe} track trajectories at fixed palette and pace (${quality})`)
}
for(const quality of ['full','lite']){
  checkThemeTracks('orbit-boot',['mecha','sci-fi','terminal'],quality)
  checkThemeTracks('blue-hour',['dream','ocean','shojo'],quality)
}
assert.throws(()=>theme('unknown'),RangeError)
assert.throws(()=>theme('anime','unknown'),RangeError)
assert.throws(()=>runtime.scene('essay-open',0,{pace:0}),RangeError)
console.log('checked',styles.length*palettes.length,'themes, lowest solid contrast',Math.min(...ratios).toFixed(3))
