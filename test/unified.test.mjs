import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {prepare,config} from '../src/unified/data.mjs';
import {comparison,payment,matches,facets,model,origin,e} from '../src/unified/shared.mjs';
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

test('Unified homepage · the opening slide renders its title, paragraphs and primary image',()=>{
 const html=readFileSync(root+'index.html','utf8');
 const intro=html.split('<div class="slide"')[1].split('<div class="wrap slide-foot')[0];
 const first=config.slides[0];
 const heading=intro.match(/<h1>(.*?)<\/h1>/)[1].replace(/<[^>]+>/g,'');
 assert.equal(heading,e(first.title.replaceAll('|',' ')));
 const paragraphs=[...intro.matchAll(/<p class="motion-lead">(.*?)<\/p>/g)].map(m=>m[1]);
 assert.equal(paragraphs.join('\n\n'),e(first.text));
 assert.ok(intro.includes('src="media/'+first.image+'"'));
 assert.ok(intro.includes('fetchpriority="high"'));
 assert.ok(html.match(/property="og:image" content="([^"]+)"/)[1].endsWith('/media/'+first.image));
});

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

test('Unified catalog · navigation, modules and data use the same version',()=>{
 const app=readFileSync(root+'app.js','utf8');
 const rev=app.match(/catalog\.js\?v=([a-f0-9]{16})'/)?.[1];
 assert.ok(rev);
 assert.ok(app.includes("from './shared.js?v="+rev+"'"));
 for(const path of readdirSync(root).filter(name=>name.endsWith('.html'))){
  const html=readFileSync(root+path,'utf8');
  assert.ok(html.includes('src="app.js?v='+rev+'"'),path);
  for(const [,href] of html.matchAll(/href="((?:catalog|(?:type|industry|cargo)-[a-z-]+)\.html[^"]*)"/g)){
   assert.equal(new URL(href,'https://example.org/').searchParams.get('v'),rev,path+' '+href);
  }
 }
 assert.ok(readFileSync(root+'index.html','utf8').includes('catalog.html?v='+rev+'&amp;unload=side'));
 assert.ok(!readFileSync(root+'sitemap.xml','utf8').includes('?v='));
 const published=JSON.parse(readFileSync(root+'catalog.js','utf8').slice('export default '.length,-1));
 const visible=config.families.filter(f=>f.visible!==false).map(f=>f.id).sort();
 assert.deepEqual([...new Set(published.models.map(m=>m.id))].sort(),visible);
 assert.deepEqual(readdirSync(root).filter(p=>p.startsWith('model-')).sort(),visible.map(id=>'model-'+id+'.html'));
});
