import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {prepare,config} from '../src/unified/data.mjs';
import {comparison,payment,matches,facets,model,origin} from '../src/unified/shared.mjs';
const d=prepare(config),root='dist/motion/site/';
test('Unified project · compatible selectors and valid products',()=>{
 assert.ok(d.models.length>0);
 for(const m of d.models){
  const q=m.index||m.id;
  assert.ok(matches(m,{q},d));
  for(const k of ['industry','type','cargo','task','unload'])assert.ok(m[k].every(v=>d.groups[k][v]));
  for(const v of [...m.photos,m.drawing].filter(Boolean))assert.ok(existsSync(root+'media/'+v));
  assert.ok(model(d,m).includes(origin(m)));
  assert.ok(existsSync(root+'specs/'+m.key+'.html'));
 }
 assert.ok(facets(d,{cargo:'wood'}).includes('disabled'));
 assert.ok(comparison(d,d.models.slice(0,4).map(m=>m.key),false).includes('Габариты'));
 assert.equal(payment(100000,20,0,40).monthly,2000);
 assert.equal(payment(100000,20,5,0),null);
});
test('Unified project · static pages, internal paths and structured data',()=>{
 const files=readdirSync(root).filter(p=>p.endsWith('.html'));
 assert.ok(files.length>20);
 for(const file of files){
  const html=readFileSync(root+file,'utf8');
  assert.equal((html.match(/<h1>/g)||[]).length,1);
  assert.ok(!html.includes('<iframe'));
  assert.ok(JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'].length>1);
  for(const [,uri] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(/^(?:https?:|tel:|mailto:|#)/.test(uri))continue;
   assert.ok(existsSync(root+uri.split(/[?#]/)[0]),file+' '+uri)
  }
 }
})
