import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve, dirname } from 'node:path';
import { Script } from 'node:vm';
import { variants as classic, allVariants, interactive, products, types, topics, slug, page } from '../src/data.mjs';
import logic from '../src/logic.js';
import {production,plantImage} from '../src/production.mjs';

const variants={...classic,motion:allVariants.motion};
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const read=f=>readFileSync(f,'utf8');
const models=products.map(m=>({model:slug(m),kind:m.kind,side:String(m.side),rear:String(m.rear),cargo:String(m.cargo),terms:[m.id,m.name,types[m.cargo],m.tags].join(' ')}));
const known=models.map(m=>m.model);

test('Поиск по параметрам, латинским и кириллическим кодам',()=>{
 for(const [text,ids] of [['ZubrTrail 500',['sat500','sat500-3','sat500-4']],['zubrtrail197.2',['sat197-2']],['ZubrTrail ТПС6-01',['tps6-01']],['САТ-500',['sat500','sat500-3','sat500-4']],['sat 510',['sat510','sat510-offset']],['САТ 47К',['sat47k']],['траЛ',['sat173','sat133']],['пшеница',['sat500','sat510','sat500-3','sat500-4','sat510-offset','sat515','sat118-grain']],['ТПС6-01',['tps6-01']],['тракторный завод',[]]]){
  assert.deepEqual(models.filter(m=>logic.matches(m,'',text)).map(m=>m.model),ids);
 }
 assert.equal(models.filter(m=>logic.matches(m,'1','зерно')).length,0);
});
test('Подбор по всем видам груза и способу разгрузки',()=>{
 types.forEach((t,i)=>assert.ok(models.some(m=>logic.pick(m,String(i),'')),t));
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','')).map(m=>m.model),['sat500','sat510','sat500-3','sat500-4','sat510-offset','sat515','sat118-grain']);
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','side')).map(m=>m.model),['sat510','sat510-offset','sat515']);
 assert.deepEqual(models.filter(m=>logic.pick(m,'0','rear')).map(m=>m.model),['sat500','sat510','sat500-3','sat500-4','sat510-offset','sat118-grain']);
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
  assert.ok(path.startsWith(base)||path.startsWith(join(root,'photos')+'/'),path);
  assert.ok(existsSync(path),path);
  if(u.hash)assert.ok(read(path).includes('id="'+u.hash.slice(1)+'"'),raw);
  if(u.searchParams.has('model'))assert.ok(known.includes(u.searchParams.get('model')),raw);
 }
}
test('Страница выбора открывает двенадцать версий',()=>{
 const f=join(root,'index.html');
 checkLinks(f,root);
 for(const v of Object.keys(allVariants))assert.ok(read(f).includes(v+'/index.html'));
});
for(const v of Object.keys(variants)){
 const dir=join(root,v);
 test(v+' · все страницы и локальные ресурсы',()=>{
  const files=readdirSync(dir).filter(p=>p.endsWith('.html'));
  assert.equal(files.length,12+products.length);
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
   assert.ok(file.includes('href="'+m.source+'"'));
   assert.equal((file.match(/data-frame>/g)||[]).length,m.photos.length);
   for(const path of m.photos)assert.ok(file.includes('../photos/'+path.split('/').at(-1)));
   for(const value of Object.values(m.specs))assert.ok(file.includes('<dd>'+value+'</dd>'),m.key+'/'+value);
  }
 });
}


test('У главных разные маршруты и навигация',()=>{
 const [film,desk,factory]=['drive','pro','works'].map(v=>read(join(root,v,'index.html')));
 assert.equal((film.match(/data-slide/g)||[]).length,3);
 assert.match(film,/class="cargos"/);
 assert.match(desk,/class="rail"/);
 assert.equal((desk.match(/data-machine="/g)||[]).length,products.length);
 assert.equal((desk.match(/data-material="/g)||[]).length,types.length);
 assert.equal((factory.match(/class="chapter"/g)||[]).length,3);
 for(const text of [desk,factory])assert.doesNotMatch(text,/class="(?:top|foot-grid|cinema|card|owners)"/);
});
test('Вариантам соответствуют три способа просмотра моделей',()=>{
 assert.match(read(join(root,'drive/catalog.html')),/class="grid"/);
 assert.match(read(join(root,'pro/catalog.html')),/id="order"/);
 assert.match(read(join(root,'works/catalog.html')),/class="stock-list"/);
 assert.equal((read(join(root,'works/select.html')).match(/data-family=/g)||[]).length,types.length);
 const order=read(join(root,'works/request.html'));
 assert.equal((order.match(/<section data-stage/g)||[]).length,3);
 for(const field of ['load','truck','unload','topic','model','note','person','contact'])assert.match(order,new RegExp('name="'+field+'"'));
});
test('Галерея содержит все двенадцать страниц и два режима',()=>{
 const index=read(join(root,'index.html'));
 assert.equal((index.match(/<iframe /g)||[]).length,12);
 for(const screen of ['desktop','mobile'])assert.ok(index.includes('data-screen="'+screen+'"'));
 new Script(index.split('<script>')[1].split('</script>')[0]);
});


const additions=['panorama','bureau','mosaic','indexer','podium'];
test('Пять новых композиций наследуют заказ и навигацию «Завода»',()=>{
  const counts=[[/<button [^>]+data-scene>/g,4],[/class="pin"/g,4],[/class="tile"/g,5],[/class="folio-line/g,7],[/data-unit="/g,products.length]];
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
  assert.deepEqual(keys,['cargo','fleet','passport','motion','drive','pro','works',...additions]);
  assert.deepEqual([...gallery.matchAll(/Вариант (\d+)/g)].map(m=>m[1]),['9','10','11','12','1','2','3','4','5','6','7','8']);
});
test('Схема, карточки моделей и витрина используют одни параметры',()=>{
  for(const m of products){
    const deck=read(join(root,'podium/index.html')).split('data-deck="'+slug(m)+'"')[1].split('</article>')[0];
    assert.ok(deck.includes('href="'+page(m)+'"'));
    for(const value of Object.values(m.params).slice(0,2))assert.ok(deck.includes(value));
    if(['sat500','sat510'].includes(m.key)){
      const bureau=read(join(root,'bureau/index.html'));
      assert.ok(bureau.includes('href="'+page(m)+'"'));
      assert.ok(Object.values(m.params).every(value=>bureau.includes(value)));
    }
  }
});
test('Публикация охватывает все двенадцать независимых сайтов',()=>{
  const workflow=read(join(root,'../.github/workflows/pages.yml'));
  for(const prefix of ['for variant in','git add -- .nojekyll','for section in']){
    const line=workflow.split('\n').find(line=>line.includes(prefix));
    for(const v of Object.keys(allVariants))assert.ok(line.includes(' '+v),v);
  }
});

test('Подиум передаёт модель в ссылку запроса КП',()=>{
  const header=file=>read(join(root,'podium',file)).split('</header>')[0];
  assert.ok(header('index.html').includes('request.html?topic=0&amp;model=sat500'));
  for(const m of products)assert.ok(header(page(m)).includes('request.html?topic=0&amp;model='+slug(m)));
});

test('Один видимый вход в каталог вне раскрывающегося меню, логотип и отдельные ссылки из галереи',()=>{
 const gallery=read(join(root,'index.html'));
 assert.match(gallery,/drive\/assets\/logo-outline.svg/);
 for(const v of Object.keys(variants)){
  const dir=join(root,v);
  assert.ok(gallery.includes('href="'+v+'/catalog.html"'));
  for(const path of readdirSync(dir).filter(p=>p.endsWith('.html'))){
   const header=read(join(dir,path)).split('<header ')[1].split('</header>')[0].split('<nav ')[0];
   assert.match(header,/class="catalog-link" href="catalog.html"[^>]*>.*Каталог<\/a>/,v+'/'+path);
   assert.ok(header.includes('src="assets/'+(['pro','podium','bureau'].includes(v)?'logo':'logo-outline')+'.svg"'));
   assert.ok(!header.includes('bison.svg'));
  }
  for(const asset of ['logo','logo-outline']){
   const svg=read(join(dir,'assets',asset+'.svg'));
   const supplied=read(join(root,'../src/brand/logo.svg'));
   assert.equal((svg.match(/<path/g)||[]).length,21);
   for(const path of svg.match(/<path[^>]+\/>/g))assert.ok(supplied.includes(path));
   assert.ok(!svg.includes('path88'));
   assert.ok(!svg.includes('!important')&&!svg.includes('<style'));
   assert.doesNotMatch(svg,/<(?:rect|polygon|image)\b/);
   assert.equal(svg.includes('stroke="#fff"'),asset==='logo-outline');
   if(asset==='logo-outline')assert.match(svg,/<use href="#ink" stroke="#fff".*\/><use href="#ink"\/>/);
  }
 }
});
test('Во всех каталогах фильтры по типу и грузу, поиск, все исполнения',()=>{
 for(const v of Object.keys(variants)){
  const catalog=read(join(root,v,'catalog.html'));
  assert.ok(catalog.includes('id="filters"')&&catalog.includes('name="cargo"')&&catalog.includes('name="q"'));
  assert.equal((catalog.match(/name="kind"/g)||[]).length,3);
  assert.equal((catalog.match(/data-model=/g)||[]).length,products.length);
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
 assert.deepEqual(query('trailer'),['sat133']);
 assert.equal(query('semi').length,21);
 assert.deepEqual(query('trailer','1','САТ-135В'),[]);
 assert.deepEqual(query('trailer','3'),['sat133']);
 assert.deepEqual(query('semi','3'),['sat173']);
 assert.deepEqual(query('semi','6'),['sat197','sat197-2']);
});

import {verifyAlbum} from '../src/photos.mjs';
import {range} from '../src/range.mjs';
test('Полная выгрузка завода и фотографии во всех карточках',()=>{
 assert.deepEqual(known.slice().sort(),Object.keys(range).sort());
 assert.equal(new Set(products.map(m=>m.source)).size,22);
 assert.equal(new Set(products.map(m=>m.label)).size,22);
 assert.equal(products.reduce((n,m)=>n+m.photos.length,0),196);
 assert.equal(products.reduce((n,m)=>n+Object.keys(m.specs).length,0),341);
 assert.equal(verifyAlbum(join(root,'photos')),193);
 for(const m of products){
  assert.match(m.source,/^https:\/\/www\.satpricep\.by\/catalog\//);
  assert.deepEqual(m.photos.slice().sort(),range[m.key].photos.slice().sort());
  assert.equal(Object.keys(m.params).length,4);
 }
});

test('Архив завода на страницах о производстве и локальные копии оригиналов',()=>{
 const used=new Set();
 const files=Object.values(production).map(p=>p.file);
 assert.equal(new Set(files).size,6);
 for(const photo of Object.values(production)){
  assert.match(photo.source,/^https:\/\/www\.satpricep\.by\/upload\/dev2fun\.imagecompress\/webp\/assets\/images\/news\/45\/.+\.webp$/);
 }
 for(const v of Object.keys(variants)){
  const dir=join(root,v);
  const about=read(join(dir,'about.html'));
  assert.ok(about.includes(plantImage('assembly'))&&about.includes(production.assembly.alt),v);
  const html=readdirSync(dir).filter(p=>p.endsWith('.html')).map(p=>read(join(dir,p))).join('\n');
  const present=readdirSync(join(dir,'assets/img')).filter(name=>name.startsWith('hd-'));
  assert.ok(about.includes('восстановлены с помощью ИИ'));
  assert.deepEqual(present.sort(),files.map(file=>'hd-'+file).filter(file=>html.includes('assets/img/'+file)).sort());
  for(const file of present){
   const name=file.slice(3);
   used.add(name);
   const original=readFileSync(join(root,'../src/production/hd',name));
   assert.ok(existsSync(join(root,'../src/production',name)));
   assert.equal(original.toString('ascii',8,12),'WEBP');
   assert.deepEqual(readFileSync(join(dir,'assets/img',file)),original);
  }
 }
 assert.deepEqual([...used].sort(),files.sort());
});

import {closeups,mockName} from '../src/brand/plates.mjs';
import {picture} from '../src/equipment.mjs';

test('Только пять согласованных крупных планов. Остальные кадры исходные',()=>{
 const previews=['500.webp','510.webp','515.webp','545-detail.webp','545.webp'];
 assert.deepEqual(Object.values(closeups).sort(),previews);
 assert.deepEqual(readdirSync(join(root,'photos/zubr')).sort(),previews);
 for(const file of readdirSync(join(root,'../src/photos'))){
  assert.ok(readFileSync(join(root,'photos',file)).equals(readFileSync(join(root,'../src/photos',file))),file);
 }
 for(const m of products){
  const frames=m.photos.map(url=>{
   const name=url.split('/').at(-1);
   const preview=mockName(name);
   return ['../photos/'+(preview?'zubr/'+preview:name),'../photos/'+name];
  });
  for(const v of Object.keys(variants)){
   const content=read(join(root,v,page(m)));
   const shown=[...content.matchAll(/<img src="([^"]+)" data-original="([^"]+)"/g)].map(match=>match.slice(1));
   assert.deepEqual(shown,frames,v+' '+m.key);
  }
 }
});
test('Три интерактивных сайта используют те же данные и реальные кадры',()=>{
 for(const v of Object.keys(interactive)){
  const dir=join(root,v),js=read(join(dir,'assets/site.js'));
  new Script(js);
  const items=JSON.parse(js.split('const items=')[1].split(',goods=')[0]);
  assert.equal(items.length,products.length);
  for(const m of products){
   assert.ok(read(join(dir,page(m))).includes('data-page="'+m.key+'"'));
   assert.deepEqual(items[m.n].specs,m.specs);
   assert.deepEqual(items[m.n].pics,m.photos.map((_,i)=>[picture(m,i),picture(m,i,true)===picture(m,i)?null:picture(m,i,true)]));
  }
  assert.ok(read(join(dir,'catalog.html')).includes('data-page="catalog"'));
  for(const name of ['cargo','hd-welding','hd-cutting','hd-assembly'])assert.ok(existsSync(join(dir,'assets/img/'+name+'.webp')));
  assert.doesNotMatch(js,/media\/|function analysis/);
 }
});
test('Общий оранжевый акцент и ссылки на каталоги',()=>{
 for(const v of Object.keys(allVariants)){
  const css=read(join(root,v,'assets/site.css'));
  assert.ok(css.includes('--orange:#FFAB00;'));
  assert.doesNotMatch(css,/#(?:ff781d|ff8426|ff8942|f87420|ff711f|f65425|ffa959|ee7b17)/i);
  assert.ok(read(join(root,'index.html')).includes('href="'+v+'/catalog.html"'));
 }
});

test('Движение · заставка, отдельные строки и переходы по каталогу',()=>{
 const dir=join(root,'motion');
 const css=read(join(dir,'assets/site.css')),js=read(join(dir,'assets/site.js'));
 for(const file of readdirSync(dir).filter(p=>p.endsWith('.html'))){
  const html=read(join(dir,file));
  assert.ok(html.includes('power-page-wipe__layer--red')&&html.includes('power-page-wipe__layer--dark'),file);
  const head=html.split('<head>')[1].split('</head>')[0];
  const boot=head.split('<script>')[1].split('</script>')[0];
  new Script(boot);
  assert.ok(head.indexOf('power-entering')<head.indexOf('assets/site.css'));
  assert.ok(boot.includes('prefers-reduced-motion')&&boot.includes('self!==top'));
 }
 assert.equal((read(join(dir,'index.html')).match(/class="power-headline-inner"/g)||[]).length,3);
 for(const name of ['power-hero-breathe','power-line-rise','power-marquee','power-eyebrow','power-scroll-drop','power-direct-logo']){
  assert.ok(css.includes('@keyframes '+name),name);
 }
 assert.match(js,/IntersectionObserver/);
 assert.match(js,/pageshow/);
 assert.match(js,/power-leaving/);
 assert.match(js,/pointermove/);
});

test('Все 12 сайтов подключают общие переходы и подбирают анимации по текущему варианту',()=>{
 for(const v of Object.keys(allVariants)){
  const dir=join(root,v);
  const css=read(join(dir,'assets/site.css')),js=read(join(dir,'assets/site.js'));
  new Script(js);
  assert.match(css,/@keyframes power-marquee/);
  if(v!=='motion')assert.match(css,/@keyframes edition-rise/);
  assert.match(js,/power-paused/);
  assert.ok(js.includes(v+':['));
  for(const name of readdirSync(dir).filter(p=>p.endsWith('.html'))){
   const html=read(join(dir,name));
   const tag=v+'/'+name;
   assert.ok(html.includes('data-version="'+v+'"'),tag);
   assert.equal((html.match(/class="power-page-wipe"/g)||[]).length,1,tag);
   assert.equal((html.match(/class="motion-progress"/g)||[]).length,1,tag);
   const boot=html.indexOf('power-entering');
   assert.ok(boot>=0&&boot<html.indexOf('assets/site.css'),tag);
  }
 }
});
