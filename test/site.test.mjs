import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve, dirname } from 'node:path';
import { Script } from 'node:vm';
import { variants, products, types, topics, slug, page } from '../src/data.mjs';
import logic from '../src/logic.js';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const read=f=>readFileSync(f,'utf8');
const models=products.map(m=>({model:slug(m),cargo:String(m.cargo),terms:[m.id,m.name,types[m.cargo],m.tags].join(' ')}));
const known=models.map(m=>m.model);

test('Поиск по параметрам, латинским и кириллическим кодам',()=>{
 for(const [text,ids] of [['САТ-500',['sat500']],['sat 510',['sat510']],['САТ 47К',['sat47k']],['траЛ',['sat183']],['пшеница',['sat500','sat510']],['тракторный завод',[]]]){
  assert.deepEqual(models.filter(m=>logic.matches(m,'',text)).map(m=>m.model),ids);
 }
 assert.equal(models.filter(m=>logic.matches(m,'1','зерно')).length,0);
});
test('Подбор по шести грузам и способу разгрузки',()=>{
 types.forEach((t,i)=>assert.ok(models.some(m=>logic.pick(m,String(i),'')),t));
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','')).map(m=>m.model),['sat500','sat510']);
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','side')).map(m=>m.model),['sat510']);
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','rear')).map(m=>m.model),['sat500']);
});
test('Сравнение принимает до трёх уникальных известных кодов',()=>{
 assert.deepEqual(logic.selectedModels(['sat150','sat150','missing','sat510','sat500','sat183'],known),['sat150','sat510','sat500']);
});
test('Проверка телефона или почты',()=>{
 for(const s of ['test@example.org','+375 (29) 000-00-00','+79510000000'])assert.ok(logic.goodContact(s));
 for(const s of ['','   ','123','hello@','foo12345678'])assert.equal(logic.goodContact(s),false);
});
test('Темы, модели и данные технического задания в черновике',()=>{
 for(const subject of topics)for(const m of products){
  const f={person:'Иван',company:'А & Б',city:'Минск',contact:'test@example.org',note:'Ящики 6 + 7',load:'Зерно',truck:'Тягач',unload:'Сбоку'};
  const r=logic.makeLetter(subject,m.id,f);
  const u=new URL(r.href);
  assert.equal(u.pathname,'info@satpricep.by');
  assert.equal(u.searchParams.get('subject'),subject+' · '+m.id);
  assert.equal(u.searchParams.get('body'),r.text);
  assert.ok(Object.values(f).every(val=>r.text.includes(val)));
 }
});
function checkLinks(file,base){
 const text=read(file);
 assert.ok(!text.includes('undefined'));
 assert.equal((text.match(/<h1[> ]/g)||[]).length,1);
 for(const [,raw] of text.matchAll(/(?:href|src|action)="([^"]+)"/g)){
  if(/^(https?:|tel:|mailto:)/.test(raw))continue;
  const u=new URL(raw.replaceAll('&amp;','&'),'file://'+file);
  const path=fileURLToPath(u);
  assert.ok(path.startsWith(base),path);
  assert.ok(existsSync(path),path);
  if(u.hash)assert.ok(read(path).includes('id="'+u.hash.slice(1)+'"'),raw);
  if(u.searchParams.has('model'))assert.ok(known.includes(u.searchParams.get('model')),raw);
 }
}
test('Страница выбора открывает три версии',()=>{
 const f=join(root,'index.html');
 checkLinks(f,root);
 for(const v of Object.keys(variants))assert.ok(read(f).includes(v+'/index.html'));
});
for(const v of Object.keys(variants)){
 const dir=join(root,v);
 test(v+' · 16 независимых HTML-страниц и все локальные ресурсы',()=>{
  const files=readdirSync(dir).filter(p=>p.endsWith('.html'));
  assert.equal(files.length,16);
  files.forEach(f=>checkLinks(join(dir,f),dir+'/'));
  const css=join(dir,'assets/site.css');
  for(const [,url] of read(css).matchAll(/url\(([^)]+)\)/g)){
   if(!url.includes('data:'))assert.ok(existsSync(resolve(dirname(css),url)),url);
  }
  new Script(read(join(dir,'assets/site.js')));
 });
 test(v+' · характеристики из каталога и ссылки на запрос для каждой модели',()=>{
  const catalog=read(join(dir,'catalog.html'));
  const compare=read(join(dir,'compare.html'));
  for(const m of products){
   const file=read(join(dir,page(m)));
   assert.ok(catalog.includes('href="'+page(m)+'"'));
   assert.ok(compare.includes('data-col="'+slug(m)+'"'));
   assert.ok(file.includes('request.html?model='+slug(m)));
   assert.ok(Object.values(m.params).every(value=>file.includes(value)));
  }
 });
}


test('У главных разные маршруты и навигация',()=>{
 const [film,desk,factory]=['drive','pro','works'].map(v=>read(join(root,v,'index.html')));
 assert.equal((film.match(/data-slide/g)||[]).length,3);
 assert.match(film,/class="cargos"/);
 assert.match(desk,/class="rail"/);
 assert.equal((desk.match(/data-machine="/g)||[]).length,7);
 assert.equal((desk.match(/data-material="/g)||[]).length,6);
 assert.equal((factory.match(/class="chapter"/g)||[]).length,3);
 for(const text of [desk,factory])assert.doesNotMatch(text,/class="(?:top|foot-grid|cinema|card|owners)"/);
});
test('Вариантам соответствуют три способа просмотра моделей',()=>{
 assert.match(read(join(root,'drive/catalog.html')),/class="grid"/);
 assert.match(read(join(root,'pro/catalog.html')),/id="order"/);
 assert.equal((read(join(root,'works/catalog.html')).match(/data-family=/g)||[]).length,6);
 const order=read(join(root,'works/request.html'));
 assert.equal((order.match(/<section data-stage/g)||[]).length,3);
 for(const field of ['load','truck','unload','topic','model','note','person','contact'])assert.match(order,new RegExp('name="'+field+'"'));
});
test('Галерея содержит три встроенные страницы и два режима',()=>{
 const index=read(join(root,'index.html'));
 assert.equal((index.match(/<iframe /g)||[]).length,3);
 for(const screen of ['desktop','mobile'])assert.ok(index.includes('data-screen="'+screen+'"'));
 new Script(index.split('<script>')[1].split('</script>')[0]);
});

