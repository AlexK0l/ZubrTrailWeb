import {products} from '../products.mjs';
import {readFileSync,readdirSync} from 'node:fs';
export const config=JSON.parse(readFileSync(new URL('./content.json',import.meta.url)));
export const groups={
 cargo:{grain:'Зерно',stone:'Щебень и инертные материалы',wood:'Щепа и опилки',pallet:'Паллеты',peat:'Торф и RDF'},
 type:{grain:'Зерновозы',tipper:'Самосвалы',moving:'С подвижным полом'},
 industry:{agro:'Сельское хозяйство',build:'Строительство',roads:'Дорожное строительство',wood:'Деревообработка',transport:'Транспорт и логистика',industry:'Промышленность'},
 task:{harvest:'Вывоз урожая',quarry:'Карьерные перевозки',shed:'Выгрузка под навесом',mixed:'Смешанные рейсы'},
 unload:{rear:'Задняя',side:'Боковая',floor:'Подвижный пол'},
 material:{alu:'Алюминий',steel:'Сталь'},
 available:{yes:'В наличии',check:'Уточнить наличие',order:'Под заказ'}
};
const defaults={
 500:['grain stone pallet','tipper grain','agro build roads transport industry','harvest quarry mixed','rear'],
 510:['grain','grain','agro transport','harvest','side rear'],
 515:['grain','grain','agro transport','harvest','side'],
 545:['stone grain','tipper','roads build industry agro transport','quarry harvest','rear'],
 118:['stone','tipper','roads build transport industry','quarry','rear'],
 '118g':['grain','tipper grain','agro transport','harvest','rear'],
 150:['wood grain pallet peat','moving','wood transport industry agro','shed mixed harvest','floor rear']
};
export const names=['cargo','type','industry','task','unload'];
export const flat=s=>s.split('/').at(-1);
export function source(){
 return products.filter(m=>Object.hasOwn(defaults,m.id.split(' ')[1])).map(m=>{
  const id=m.id.split(' ')[1], grain=m.key==='sat118-grain',kind=grain?'118g':id;
  const specs={...m.specs};
  if(grain){
   specs['Объём кузова, м³']='40 / 45 / 50 / 55';
   specs['Грузоподъёмность, т']='30 / 35 / 40 / 55';
   delete specs['Объем кузова, м3'];delete specs['Грузоподъемность, т'];
  }
  const notes=[m.sheet?.warning];
  if(grain)notes.push('Завод приводит несколько объёмов и грузоподъёмностей без разбивки по сочетаниям. Совместимость параметров нужно подтвердить при заказе.');
  if(id==='118'&&m.sheet?.page>=39&&m.sheet.page<=47)notes.push('В каталоге сумма нагрузок на оси и ССУ составляет 49 500 кг при полной массе 51 000 кг. Уточните нагрузки у завода.');
  return {key:m.key,id,specs,material:id==='118'?'steel':'alu',photos:m.photos.map(flat),source:m.source,
   page:m.sheet?.page||null,drawing:m.sheet?flat(m.sheet.diagram):'',note:notes.filter(Boolean).join(' '),
   ...Object.fromEntries(names.map((k,i)=>[k,defaults[kind][i].split(' ')]))};
 });
}
const unique=a=>[...new Set(a)];
// The main catalog and Hebrew use branded copies where available. Monolit keeps factory photos.
const media=new Set(readdirSync(new URL('./media/',import.meta.url)));
const catalogPhoto=name=>media.has('zt-'+name)?'zt-'+name:name;
export function prepare(c,{brandedPhotos=true}={}){
 const families=c.families.filter(f=>f.visible!==false),base=source(),byKey=new Map(base.map(m=>[m.key,m]));
 for(const item of c.editions)byKey.set(item.key,{...byKey.get(item.key),...item});
 const models=[];
 if(new Set(families.map(f=>f.id)).size!==families.length)throw Error('Повторяется номер модели');
 for(const f of families)if(!/^[A-Za-z0-9.-]+$/.test(f.id)||!f.name)throw Error('Проверьте номер и название серии');
 for(const a of [...c.articles,...c.promotions])if(!/^[a-z0-9-]+$/.test(a.slug)||!a.title)throw Error('Укажите заголовок и адрес материала');
 if(!c.slides.length)throw Error('Добавьте главный баннер');
 for(const url of [...c.slides.map(s=>s.link),...c.families.map(f=>f.video),...c.editions.map(m=>m.source),...c.shipments.map(s=>s.url),...[...c.promotions,...c.articles].map(a=>a.link)])if(url&&!/^(https:\/\/[^\s]+|[\w-]+\.(?:html|mp4|webm)(?:[?#][^\s]*)?|#[\w-]+)$/i.test(url))throw Error('Проверьте ссылку '+url);
 for(const raw of byKey.values()){
  const m={...raw};const f=families.find(f=>f.id===m.id);if(!f||m.visible===false)continue;
  const s=m.specs;
  m.vol=String(s['Объём кузова, м³']||s['Объем кузова, м3']||'').split(' / ').map(Number);
  m.ax=s['Схема осей']||s['Количество осей, шт'];
  m.make=(s['Оси (производитель)']||s['Марка осевого агрегата']||'').split(' ')[0].toUpperCase().replace(/^OSMAN$/,'OSMAN KOC');
  m.payload=s['Груз, кг']?[Number(s['Груз, кг'])/1000]:String(s['Грузоподъёмность, т']||s['Грузоподъемность, т']).replace('не более ','').replace(',','.').split(' / ').map(Number);
  if(!m.key.match(/^[a-z0-9-]+$/)||!m.ax||!m.make||![...m.vol,...m.payload].every(n=>n>0&&Number.isFinite(n)))throw Error('Проверьте параметры '+m.key);
  const stock=c.stock.find(t=>t.key===m.key)||{};
  m.available=stock.status||'check';m.price=stock.price||'';m.terms=stock.terms||'';
  m.index=s['Индекс исполнения']||'';
  m.name=m.customName||[m.vol.length>1?'Зерновоз':m.vol[0]+' м³',s['Форма кузова'],m.ax==='3+1'?m.ax:m.ax+' оси',m.make,m.index&&'инд. '+m.index].filter(Boolean).join(' · ');
  if(models.some(n=>n.id===m.id&&n.name===m.name))m.name+=' · стр. '+m.page;
  const photos=[...f.photos,...m.photos];
  m.photos=unique(brandedPhotos?photos.map(catalogPhoto):photos);
  if(!m.photos.length)throw Error('Добавьте фотографию для '+m.id);
  models.push(m);
 }
 for(const f of families){
  const family=models.filter(m=>m.id===f.id);if(!family.length)throw Error('Нет исполнений для '+f.id);
  f.main=family.find(m=>m.key===f.cover)||family[0];
 }
 return {...c,editions:undefined,stock:undefined,models,families,groups};
}
