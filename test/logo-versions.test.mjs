import {test} from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join,dirname} from 'node:path';

const root='dist/motion/site';
const read=file=>readFileSync(join(root,file),'utf8');
const assetURL=(id,name)=>{
 const source=readFileSync(join('src/unified/logos',id,name));
 assert.ok(source.equals(readFileSync(join(root,id,'banner',name))));
 return 'banner/'+name+'?v='+createHash('sha256').update(source).digest('hex').slice(0,16);
};
test('Trailer banners · five matching views per mark, including the moving body',()=>{
 const versions=new Set();
 for(const id of ['hebrew','monolit']){
  const html=read(id+'/index.html'),css=read(id+'/versions.css');
  for(const view of ['harvest','rear','front','road','assembly-red']){
   const name='zt500-'+view+'.avif';
   const url=assetURL(id,name);
   assert.ok(html.includes('src="'+url+'"'),url);
   assert.ok(!html.includes('media/'+name),name);
   assert.ok(read('index.html').includes('src="media/'+name+'?v='));
   if(view!=='assembly-red')assert.ok(css.includes('background-image:url("'+url+'")'));
   if(view==='harvest')assert.ok(html.includes('/'+id+'/'+url+'"'));
   versions.add(url);
  }
  const decal=assetURL(id,'decal.webp');
  const body=html.split('data-piece="0"')[1].split('data-piece="2"')[0];
  assert.ok(body.includes('<image href="'+decal+'"'));
  assert.equal(body.includes('data-model-mark="500"'),id==='monolit');
 }
 assert.equal(versions.size,10);
 assert.ok(!read('index.html').includes('banner/decal.webp'));
});
const pages=dir=>readdirSync(join(root,dir)).filter(p=>p.endsWith('.html')).sort();
test('Monolit · three series covers precede the complete factory galleries',()=>{
 const catalog=prefix=>JSON.parse(read(prefix+'catalog.js').slice('export default '.length,-1));
 const expected=catalog(''),actual=catalog('monolit/');
 const files=new Set();
 for(const m of [...expected.models,...expected.families.map(f=>f.main)]){
  m.photos=m.photos.map(name=>name.replace(/^zt-/,''));
  for(const name of m.photos)files.add(name);
  if(['500','510','515'].includes(m.id))m.photos.unshift('monolit-'+m.id+'.webp');
 }
 assert.deepEqual(actual,expected);
 for(const file of files){
  const original=readFileSync(join('src/photos',file));
  assert.ok(original.equals(readFileSync(join(root,'media',file))),file);
 }
 for(const path of pages('monolit')){
  const html=read('monolit/'+path);
  assert.ok(!html.includes('media/zt-'),path);
  if(path!=='index.html')assert.ok(!html.includes('banner/'),path);
  if(path.startsWith('news'))assert.ok(!html.includes('media/monolit-'),path);
  for(const prefix of ['','hebrew/'])assert.ok(!read(prefix+path).includes('media/monolit-'),path);
 }
 for(const {id,main} of actual.families){
  const cover='media/'+main.photos[0];
  const custom=['500','510','515'].includes(id);
  if(custom){
   assert.ok(readFileSync(join('src/unified',cover)).equals(readFileSync(join(root,cover))));
   const detail=read('monolit/model-'+id+'.html');
   assert.ok(detail.includes('media/'+main.photos[1]+'"'));
   assert.ok(detail.includes('property="og:image" content="https://alexk0l.github.io/ZubrTrailWeb/motion/site/'+cover+'"'));
  }
  for(const file of ['index.html','catalog.html','model-'+id+'.html']){
   assert.ok(read('monolit/'+file).includes('src="../'+cover+'"'),file+' '+id);
   assert.ok(read('hebrew/'+file).includes('src="../media/zt-'+main.photos[custom?1:0]+'"'),file+' '+id);
  }
 }
});
test('Monolit alone ships Merriweather Regular with Roboto Slab Black headings',()=>{
 const rules=readFileSync('src/unified/logos/monolit/type.css','utf8');
 const name='Merriweather-Regular.woff2';
 const bytes=readFileSync('src/unified/logos/monolit/'+name);
 const url='fonts/'+name+'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,16);
 assert.ok(bytes.equals(readFileSync(join(root,'monolit/fonts',name))));
 assert.ok(read('monolit/fonts/Merriweather-OFL.txt').includes('SIL OPEN FONT LICENSE'));
 assert.ok(read('monolit/versions.css').includes('url("'+url+'")'));
 assert.ok(rules.includes('--typeface:Merriweather'));
 assert.ok(rules.includes('font-weight:900'));
 for(const path of pages('')){
  assert.ok(read('monolit/'+path).includes('href="'+url+'" as="font"'),path);
  for(const other of ['', 'hebrew/'])assert.ok(!read(other+path).includes(name),path);
 }
 assert.ok(read('style.css').includes('--typeface:"Roboto Slab"'));
 assert.ok(!rules.includes('sans-serif'));
 assert.ok(rules.includes('font-family:"Roboto Slab"'));
 assert.ok(!rules.includes('@font-face'));
 assert.ok(read('monolit/versions.css').includes(rules));
 assert.ok(!read('hebrew/versions.css').includes(rules));
 assert.ok(!read('style.css').includes(rules));
 const embedded='data:font/woff2;base64,'+bytes.toString('base64');
 for(const file of pages('specs')){
  const spec=read('monolit/specs/'+file);
  assert.ok(spec.includes(rules)&&spec.includes(embedded),file);
  assert.ok(spec.includes('SIL OPEN FONT LICENSE'),file);
  assert.equal(spec.split('data:font/woff2;base64,').length,3,file);
  assert.ok(!read('hebrew/specs/'+file).includes(rules),file);
  assert.ok(!read('specs/'+file).includes(rules),file);
 }
});
const links=file=>{
 const html=read(file);
 for(const [,uri] of html.matchAll(/\s(?:href|src|action)="([^"]+)"/g)){
  if(/^(?:https?:|tel:|mailto:|data:|#)/.test(uri))continue;
  const path=uri.split(/[?#]/)[0];
  assert.ok(existsSync(join(root,dirname(file),path)),file+' → '+path);
 }
 return html;
};

test('Logo comparison · both choices use the supplied images and open complete sites',()=>{
 const comparison=links('logos/index.html');
 for(const [id,other] of [['hebrew','monolit'],['monolit','hebrew']]){
  assert.ok(comparison.includes('href="../'+id+'/index.html"'));
  assert.ok(read('logos/compare.css').includes('../fonts/RobotoSlab.woff2'));
  assert.ok(comparison.includes('href="../'+id+'/catalog.html"'));
  const original=readFileSync('src/unified/logos/'+id+'.webp');
  assert.ok(original.equals(readFileSync(join(root,id,'logo.webp'))));
  assert.deepEqual(pages(id),pages(''));
  for(const name of pages('')){
   const file=id+'/'+name,html=links(file);
   assert.ok(html.includes('href="../fonts/RobotoSlab.woff2" as="font"'),file);
   assert.equal((html.match(/<img src="logo\.webp\?v=/g)||[]).length,3,file);
   assert.ok(!html.includes('logo.svg')&&!html.includes('logo-outline.svg'),file);
   assert.ok(html.includes('href="../'+other+'/'+name+'" data-other-mark'),file);
   assert.ok(html.includes('href="../logos/index.html"'),file);
   assert.ok(html.includes('href="index.html" class="brand"'),file);
  }
  const catalog=id==='monolit'?'./catalog.js':'../catalog.js';
  assert.ok(read(id+'/app.js').includes("from '"+catalog+"?v="));
  assert.ok(read(id+'/shared.js').includes('src="../media/'));
  assert.deepEqual(pages(id+'/specs'),pages('specs'));
  const embedded='src="data:image/webp;base64,'+original.toString('base64')+'"';
  for(const name of pages('specs')){
   const file=id+'/specs/'+name;
   const spec=read(file);
   assert.ok(spec.includes(embedded),file);
   assert.ok(spec.includes('data:font/woff2;base64,'),file);
   assert.equal(spec.includes('alt="Чертёж"'),read('specs/'+name).includes('alt="Чертёж"'),file);
  }
 }
});
