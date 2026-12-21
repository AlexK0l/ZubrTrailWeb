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
const models=products.map(m=>({model:slug(m),kind:m.kind,cargo:String(m.cargo),terms:[m.id,m.name,types[m.cargo],m.tags].join(' ')}));
const known=models.map(m=>m.model);

test('Поиск по параметрам, латинским и кириллическим кодам',()=>{
 for(const [text,ids] of [['САТ-500',['sat500']],['sat 510',['sat510']],['САТ 47К',['sat47k']],['траЛ',['sat183','sat133']],['пшеница',['sat500','sat510']],['тракторный завод',[]]]){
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
test('Страница выбора открывает восемь версий',()=>{
 const f=join(root,'index.html');
 checkLinks(f,root);
 for(const v of Object.keys(variants))assert.ok(read(f).includes(v+'/index.html'));
});
for(const v of Object.keys(variants)){
 const dir=join(root,v);
 test(v+' · 18 независимых HTML-страниц и все локальные ресурсы',()=>{
  const files=readdirSync(dir).filter(p=>p.endsWith('.html'));
  assert.equal(files.length,18);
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
 assert.match(read(join(root,'works/catalog.html')),/class="stock-list"/);
 assert.equal((read(join(root,'works/select.html')).match(/data-family=/g)||[]).length,6);
 const order=read(join(root,'works/request.html'));
 assert.equal((order.match(/<section data-stage/g)||[]).length,3);
 for(const field of ['load','truck','unload','topic','model','note','person','contact'])assert.match(order,new RegExp('name="'+field+'"'));
});
test('Галерея содержит все восемь страниц и два режима',()=>{
 const index=read(join(root,'index.html'));
 assert.equal((index.match(/<iframe /g)||[]).length,8);
 for(const screen of ['desktop','mobile'])assert.ok(index.includes('data-screen="'+screen+'"'));
 new Script(index.split('<script>')[1].split('</script>')[0]);
});


const additions=['panorama','bureau','mosaic','indexer','podium'];
test('Пять новых композиций наследуют заказ и навигацию «Завода»',()=>{
  const counts=[[/<button [^>]+data-scene>/g,4],[/class="pin"/g,4],[/class="tile"/g,5],[/class="folio-line/g,6],[/data-unit="/g,products.length]];
  for(const [i,v] of additions.entries()){
    const home=read(join(root,v,'index.html')), [selector,count]=counts[i];
    assert.equal((home.match(selector)||[]).length,count,v);
    assert.ok(home.includes('data-menu')&&home.includes('id="nav"')&&home.includes('request.html?topic=1'));
    const form=read(join(root,v,'request.html'));
    assert.equal((form.match(/<section data-stage/g)||[]).length,3);
    for(const field of ['load','truck','unload','topic','model','note','person','contact'])assert.match(form,new RegExp('name="'+field+'"'));
  }
});
test('Вариант 3 и его продолжения стоят рядом. Нумерация сохранена',()=>{
  const gallery=read(join(root,'index.html'));
  const keys=[...gallery.matchAll(/<iframe [^>]*src="(\w+)\/index.html"/g)].map(m=>m[1]);
  assert.deepEqual(keys,['works',...additions,'drive','pro']);
  assert.deepEqual([...gallery.matchAll(/Вариант (\d+)/g)].map(m=>m[1]),['3','4','5','6','7','8','1','2']);
});
test('Схема, карточки моделей и витрина используют одни параметры',()=>{
  for(const m of products){
    const deck=read(join(root,'podium/index.html')).split('data-deck="'+slug(m)+'"')[1].split('</article>')[0];
    assert.ok(deck.includes('href="'+page(m)+'"'));
    for(const value of Object.values(m.params).slice(0,2))assert.ok(deck.includes(value));
    if(m.cargo===0){
      const bureau=read(join(root,'bureau/index.html'));
      assert.ok(bureau.includes('href="'+page(m)+'"'));
      assert.ok(Object.values(m.params).every(value=>bureau.includes(value)));
    }
  }
});
test('Публикация охватывает все восемь независимых сайтов',()=>{
  const workflow=read(join(root,'../.github/workflows/pages.yml'));
  for(const prefix of ['for variant in','git add -- .nojekyll','for section in']){
    const line=workflow.split('\n').find(line=>line.includes(prefix));
    for(const v of Object.keys(variants))assert.ok(line.includes(' '+v),v);
  }
});

test('Подиум передаёт модель в ссылку запроса КП',()=>{
  const header=file=>read(join(root,'podium',file)).split('</header>')[0];
  assert.ok(header('index.html').includes('request.html?topic=0&amp;model=sat500'));
  for(const m of products)assert.ok(header(page(m)).includes('request.html?topic=0&amp;model='+slug(m)));
});

test('Один видимый вход в каталог вне раскрывающегося меню, логотип и отдельные ссылки из галереи',()=>{
 const gallery=read(join(root,'index.html'));
 assert.match(gallery,/drive\/assets\/logo-white.svg/);
 for(const v of Object.keys(variants)){
  const dir=join(root,v);
  assert.ok(gallery.includes('href="'+v+'/catalog.html"'));
  for(const path of readdirSync(dir).filter(p=>p.endsWith('.html'))){
   const header=read(join(dir,path)).split('<header ')[1].split('</header>')[0].split('<nav ')[0];
   assert.match(header,/class="catalog-link" href="catalog.html"[^>]*>.*Каталог<\/a>/,v+'/'+path);
   assert.ok(header.includes('src="assets/'+(['pro','podium','bureau'].includes(v)?'logo':'logo-white')+'.svg"'));
   assert.ok(!header.includes('bison.svg'));
  }
  for(const asset of ['logo','logo-white']){
   const svg=read(join(dir,'assets',asset+'.svg'));
   const supplied=read(join(root,'../src/brand/logo.svg'));
   assert.equal((svg.match(/<path/g)||[]).length,21);
   for(const path of svg.match(/<path[^>]+\/>/g))assert.ok(supplied.includes(path));
   assert.ok(!svg.includes('path88'));
  }
 }
});
test('Во всех каталогах фильтры по типу и грузу, поиск, девять видимых моделей',()=>{
 for(const v of Object.keys(variants)){
  const catalog=read(join(root,v,'catalog.html'));
  assert.ok(catalog.includes('id="filters"')&&catalog.includes('name="cargo"')&&catalog.includes('name="q"'));
  assert.equal((catalog.match(/name="kind"/g)||[]).length,3);
  assert.equal((catalog.match(/data-model=/g)||[]).length,9);
  for(const m of products){
   const card=catalog.split('data-model="'+slug(m)+'"')[1].split('</article>')[0];
   assert.ok(card.includes('data-kind="'+m.kind+'"')&&card.includes('href="'+page(m)+'"'));
   assert.ok(card.includes('data-compare="'+slug(m)+'"'));
   assert.ok(card.includes('class="art'));
  }
 }
});
test('Фильтры работают вместе для прицепов и полуприцепов',()=>{
 const query=(kind,cargo='',word='')=>models.filter(m=>logic.matches(m,cargo,word,kind)).map(m=>m.model);
 assert.deepEqual(query('trailer'),['sat135v','sat133']);
 assert.equal(query('semi').length,7);
 assert.deepEqual(query('trailer','1','САТ-135В'),['sat135v']);
 assert.deepEqual(query('trailer','3'),['sat133']);
 assert.deepEqual(query('semi','3'),['sat183']);
 assert.deepEqual(query('semi','3','сат133'),[]);
});
