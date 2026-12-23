import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join,dirname} from 'node:path';

const root='dist/motion/site';
const read=file=>readFileSync(join(root,file),'utf8');
const pages=dir=>readdirSync(join(root,dir)).filter(p=>p.endsWith('.html')).sort();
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
  assert.ok(comparison.includes('href="../'+id+'/catalog.html"'));
  const original=readFileSync('src/unified/logos/'+id+'.webp');
  assert.ok(original.equals(readFileSync(join(root,id,'logo.webp'))));
  assert.deepEqual(pages(id),pages(''));
  for(const name of pages('')){
   const file=id+'/'+name,html=links(file);
   assert.equal((html.match(/<img src="logo\.webp\?v=/g)||[]).length,3,file);
   assert.ok(!html.includes('logo.svg')&&!html.includes('logo-outline.svg'),file);
   assert.ok(html.includes('href="../'+other+'/'+name+'" data-other-mark'),file);
   assert.ok(html.includes('href="../logos/index.html"'),file);
   assert.ok(html.includes('href="index.html" class="brand"'),file);
  }
  assert.ok(read(id+'/app.js').includes("from '../catalog.js?v="));
  assert.ok(read(id+'/shared.js').includes('src="../media/'));
  assert.deepEqual(pages(id+'/specs'),pages('specs'));
  const embedded='src="data:image/webp;base64,'+original.toString('base64')+'"';
  for(const name of pages('specs')){
   const file=id+'/specs/'+name;
   const spec=read(file);
   assert.ok(spec.includes(embedded),file);
   assert.equal(spec.includes('alt="Чертёж"'),read('specs/'+name).includes('alt="Чертёж"'),file);
  }
 }
});
