import {test} from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {prepare,config} from '../src/unified/data.mjs';
import {comparison,payment,matches,facets,model,origin,e,wordmark,brandText} from '../src/unified/shared.mjs';
import {motionHead,renderMotionLayers,powerCSS,powerJS} from '../src/motion/shared.mjs';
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

test('Unified homepage · opening copy and consistent versions of the banner photos',()=>{
 const html=readFileSync(root+'index.html','utf8');
 const carousel=html.split('<div class="slides">')[1].split('<div class="wrap slide-foot')[0];
 const intro=carousel.split('<div class="slide"')[1];
 const first=config.slides[0];
 const heading=intro.match(/<h1>(.*?)<\/h1>/)[1].replace(/<[^>]+>/g,'');
 assert.equal(heading,e(first.title.replaceAll('|',' ')));
 const paragraphs=[...intro.matchAll(/<p class="motion-lead">(.*?)<\/p>/g)].map(m=>m[1]);
 assert.equal(paragraphs.join('\n\n'),brandText(first.text));
 assert.ok(intro.includes('fetchpriority="high"'));
 const css=readFileSync(root+'motion.css','utf8');
 for(const slide of config.slides){
  const path='media/'+slide.image;
  const hash=createHash('sha256').update(readFileSync(root+path)).digest('hex').slice(0,16);
  const url=path+'?v='+hash;
  assert.ok((slide===first?intro:carousel).includes('src="'+url+'"'),path);
  if(css.includes('url("'+path))assert.ok(css.includes('url("'+url+'")'),path);
  if(slide===first)assert.ok(html.match(/property="og:image" content="([^"]+)"/)[1].endsWith('/'+url));
 }
});

test('Factory history · anniversary, chronological sections and complete photo archive',()=>{
 const html=readFileSync(root+'factory.html','utf8');
 const story=html.match(/<article id="history"[^>]*>([\s\S]+?)<\/article>/)[1];
 assert.ok(story.includes('<h1><span>80 лет</span> заводу «СпецАвтотехника»</h1>'));
 assert.deepEqual([...story.matchAll(/<h2>(.*?)<\/h2>/g)].map(m=>m[1]),[
  'От ремонта автомобилей к выпуску прицепов','Как менялось производство','Завод сегодня'
 ]);
 assert.deepEqual([...story.matchAll(/<img src="media\/history-([\w-]+)\.webp"/g)].map(m=>m[1]),
  ['factory','1973','1982','side','rear']);
 assert.equal((story.match(/<figcaption>/g)||[]).length,3);
 assert.match(story,/в 1946 году в Бобруйске[\s\S]+В 1960 году[\s\S]+В 1997 году[\s\S]+К 2001 году[\s\S]+В 2018 году[\s\S]+В 2024 году[\s\S]+В 2026 году/);
 assert.match(html,/property="og:image" content="[^"]+\/media\/history-factory\.webp"/);
 assert.ok(html.includes('Отгрузки и эксплуатация'));
});

test('Unified brand · case, weight markup and plain metadata remain consistent',()=>{
 assert.equal(wordmark,'<span class="zt-name"><b>ZUBR</b>trail</span>');
 assert.equal(brandText('<i>ZUBRTRAIL</i>'),`&lt;i&gt;${wordmark}&lt;/i&gt;`);
 const file=name=>readFileSync(root+name,'utf8');
 const typeface='fonts/RobotoSlab.woff2';
 const font=readFileSync(root+typeface);
 assert.equal(font.toString('ascii',0,4),'wOF2');
 assert.ok(font.equals(readFileSync('src/unified/'+typeface)));
 assert.ok(file('fonts/RobotoSlab-LICENSE.txt').includes('Apache License'));
 assert.ok(file('style.css').includes('url('+typeface+')'));
 assert.ok(file('style.css').includes('font-weight:100 900'));
 assert.ok(file('motion.css').includes('.zt-name>b{font-weight:900'));
 for(const logo of ['logo.svg','logo-outline.svg']){
  const mark=file(logo).split('aria-label="ZUBRtrail">')[1].split('</g>')[0];
  assert.equal((mark.match(/<path /g)||[]).length,4);
  assert.match(mark,/<text [^>]+>trail<\/text>/);
 }
 assert.ok(file('index.html').includes('прицепной техники — '+wordmark+','));
 assert.ok(file('factory.html').includes('прицепной техники — '+wordmark+'.'));
 for(const path of readdirSync(root).filter(f=>f.endsWith('.html'))){
  const html=file(path);
  assert.ok(html.includes('© '+wordmark),path);
  assert.ok(html.includes('href="'+typeface+'" as="font" type="font/woff2"'),path);
  assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'][0].brand,'ZUBRtrail');
  assert.doesNotMatch(html.replaceAll('ZubrTrailWeb',''),/ZubrTrail|ZUBRTRAIL|ZUBR TRAIL/,path);
 }
 for(const m of d.models){
  assert.ok(model(d,m,true).includes('<h2>'+wordmark+' '+m.id+'</h2>'));
  const spec=file('specs/'+m.key+'.html');
  assert.ok(spec.includes('<h1>'+wordmark+' '+m.id+'</h1>'));
  assert.ok(spec.includes('data:font/woff2;base64,'+font.toString('base64')));
  assert.ok(spec.includes('Apache License'));
  assert.ok(matches(m,{q:'ZUBRtrail '+m.id},d));
 }
});

test('Unified project · every page ships the same Motion Edition engine as variant 12',()=>{
 assert.equal(readFileSync(root+'power-motion.js','utf8'),powerJS);
 assert.ok(readFileSync(root+'motion.css','utf8').startsWith(powerCSS));
 for(const path of readdirSync(root).filter(name=>name.endsWith('.html'))){
  const html=readFileSync(root+path,'utf8');
  assert.match(html,/href="motion\.css(?:\?[^"]*)?"/,path);
  assert.match(html,/src="power-motion\.js\?v=[a-f0-9]{16}"/,path);
  for(const part of [motionHead,renderMotionLayers(wordmark),'data-version="motion"']){
   assert.ok(html.includes(part),path+' is missing '+part.slice(0,40));
  }
  assert.equal(html.includes('motion-hero'),path==='index.html',path);
 }
});

test('Unified catalog · branded photos are shared by covers, cards and galleries',()=>{
 const catalog=readFileSync(root+'catalog.html','utf8');
 const photos=new Set(d.models.flatMap(m=>m.photos));
 for(const name of readdirSync('src/unified/media').filter(f=>/^zt-\w+\.webp$/.test(f))){
  const original=name.slice(3);
  assert.ok(!photos.has(original),original);
 }
 for(const f of d.families){
  const cover=f.main.photos[0];
  assert.match(cover,/^zt-/);
  assert.ok(catalog.includes('media/'+cover),f.id);
  const page=readFileSync(root+'model-'+f.id+'.html','utf8');
  assert.ok(page.includes('media/'+cover),f.id);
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
