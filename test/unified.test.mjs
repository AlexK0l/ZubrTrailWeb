import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {sheets} from '../src/sheets.mjs';
import {prepare,config,source} from '../src/unified/data.mjs';
import {comparison,payment,matches,facets,model,origin,card,modelPath,page,search} from '../src/unified/shared.mjs';
import {motionHead,motionLayers,powerCSS,powerJS} from '../src/motion/shared.mjs';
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

test('Unified project · every page ships the same Motion Edition engine as variant 12',()=>{
 assert.equal(readFileSync(root+'power-motion.js','utf8'),powerJS);
 assert.ok(readFileSync(root+'motion.css','utf8').startsWith(powerCSS));
 for(const path of readdirSync(root).filter(name=>name.endsWith('.html'))){
  const html=readFileSync(root+path,'utf8');
  assert.match(html,/href="motion\.css(?:\?[^"]*)?"/,path);
  for(const part of [motionHead,motionLayers,'data-version="motion"','src="power-motion.js"']){
   assert.ok(html.includes(part),path+' is missing '+part.slice(0,40));
  }
  assert.equal(html.includes('motion-hero'),path==='index.html',path);
 }
});

test('Unified catalog · one entry per technical sheet, including equal indices',()=>{
 const editions=source();
 assert.deepEqual(editions.map(m=>m.page),sheets.map(s=>s.page));
 assert.equal(new Set(editions.map(m=>m.key)).size,sheets.length);
 for(const [i,s] of sheets.entries()){
  const m=editions[i];
  assert.equal(m.id,s.model);
  assert.equal(m.drawing,s.diagram);
  assert.equal(m.specs['Индекс исполнения']||null,s.number);
  for(const name of ['Груз, кг','Полная масса, кг','Нагрузка на ось, кг','Оси (производитель)']){
   assert.equal(m.specs[name],s.data[name],name+' · '+s.page);
  }
  assert.equal(m.specs['Снаряжённая масса, кг (±3%)'],s.data['Снаряженная масса, кг (±3%)']);
 }
 assert.equal(d.models.filter(m=>matches(m,{q:'2216'},d)).length,2);
 assert.ok(!d.models.some(m=>matches(m,{vol:'40',payload:'55'},d)));
 assert.equal(d.models.find(m=>m.page===48).specs['Нагрузка на ось, кг'],'1000');
 for(const m of d.models.filter(m=>m.page>=39&&m.page<=47))assert.match(m.note,/49 500/);
});
test('Unified catalog · new vehicle types and search in both alphabets',()=>{
 for(const term of ['SAT47К','47K','ZubrTrail 47к']){
  assert.deepEqual(d.models.filter(m=>search(m,term,d)).map(m=>m.page),[56,57,58]);
 }
 assert.equal(modelPath('47К'),'model-47k');
 for(const m of d.models.filter(m=>m.page>49)){
  assert.deepEqual(m.vol,[]);
  assert.ok(existsSync(root+page(m).split('?')[0]));
  const html=card(d,d.families.find(f=>f.id===m.id),[m],'edition');
  assert.doesNotMatch(html,/м³|NaN|Infinity|undefined/);
 }
 assert.equal(d.models.find(m=>m.key==='sat133').specs['Прицеп/ полуприцеп'],'Прицеп');
 const table=comparison(d,['sat47k','sat133','sat700','sat197'],false);
 for(const text of ['3 отсека','Сталь','12650','7900','Нагрузка на дышло','9,23'])assert.ok(table.includes(text),text);
 assert.doesNotMatch(table,/NaN|Infinity|undefined/);
});
