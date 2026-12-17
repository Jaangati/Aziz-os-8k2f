import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const guide=read('DESIGN.md'),sheet=read('app/foundations.css');
test('Design contract covers nine sections and implementation palette',()=>{
 assert.equal(guide.match(/^## \d+\./gm)?.length,9);
 for(const [,key,value] of guide.matchAll(/^  (\w+): "?(#[0-9a-f]{6}|\d+px)/gm)){
  const alias={graphite:'ink',line:'border',selection:'tint',control:'control-radius',icon:'icon-radius'}[key]||key;
  assert.ok(sheet.includes('--atlas-'+alias+':'+value),key);
 }
});
test('Control height stays separate from shape and reduced motion is supported',()=>{
 for(const file of ['app/foundations.css','pages/workspace.css','app/globals.css']){
  assert.doesNotMatch(read(file),/border-radius:\s*var\(--atlas-control\)/);
 }
 assert.match(sheet,/prefers-reduced-motion:reduce/);
 assert.match(sheet,/focus-visible/);
});