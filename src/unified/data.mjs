import {products} from '../products.mjs';
import {readFileSync} from 'node:fs';
export const config=JSON.parse(readFileSync(new URL('./content.json',import.meta.url)));
export const groups={
 cargo:{grain:'Зерно',stone:'Щебень и инертные материалы',wood:'Щепа и опилки',pallet:'Паллеты',peat:'Торф и RDF',containers:'Контейнеры',animals:'Скот',panels:'Панели и плиты',machines:'Спецтехника'},
 type:{grain:'Зерновозы',tipper:'Самосвалы',moving:'С подвижным полом',container:'Контейнеровозы',livestock:'Скотовозы',panel:'Панелевозы',lowbed:'Низкорамные тралы'},
 industry:{agro:'Сельское хозяйство',build:'Строительство',roads:'Дорожное строительство',wood:'Деревообработка',transport:'Транспорт и логистика',industry:'Промышленность'},
 task:{harvest:'Вывоз урожая',quarry:'Карьерные перевозки',shed:'Выгрузка под навесом',mixed:'Смешанные рейсы',terminal:'Доставка контейнеров',farm:'Перевозка скота',construction:'Доставка панелей',equipment:'Перевозка спецтехники'},
 unload:{rear:'Задняя',side:'Боковая',floor:'Подвижный пол',top:'Верхняя',ramp:'Трап'},
 material:{alu:'Алюминий',steel:'Сталь'},
 available:{yes:'В наличии',check:'Уточнить наличие',order:'Под заказ'}
};
const defaults={
 500:['grain stone pallet','tipper grain','agro build roads transport industry','harvest quarry mixed','rear'],
 510:['grain','grain','agro transport','harvest','side rear'],
 545:['stone grain','tipper','roads build industry agro transport','quarry harvest','rear'],
 118:['stone','tipper','roads build transport industry agro','quarry','rear'],
 700:['containers','container','transport industry','terminal',''],
 '47К':['animals','livestock','agro transport','farm','rear ramp'],
 197:['panels','panel','build transport industry','construction','top side'],
 133:['machines','lowbed','roads build transport agro','equipment','top rear ramp'],
 173:['machines','lowbed','roads build transport industry','equipment','top rear ramp'],
 150:['wood grain pallet peat','moving','wood transport industry agro','shed mixed harvest','floor rear']
};
export const names=['cargo','type','industry','task','unload'];
export const flat=s=>s.split('/').at(-1);
// A technical sheet defines one edition, including variants with the same index.
export function source(){
 return products.filter(m=>m.sheet).sort((a,b)=>a.sheet.page-b.sheet.page).map(m=>{
  const id=m.id.split(' ')[1],{page,diagram,warning,rated,axles}=m.sheet;
  const specs={...m.specs},options=defaults[id];
  if(!options)throw Error('Нет классификации для листа '+page);
  const notes=[warning];
  if(page>=39&&page<=47)notes.push('В каталоге сумма нагрузок на оси и ССУ составляет 49 500 кг при полной массе 51 000 кг. Уточните нагрузки у завода.');
  return {key:m.key,id,specs,material:specs['Материал кузова / платформы']==='Сталь'?'steel':'alu',
   photos:m.photos.map(flat),page,drawing:flat(diagram),note:notes.filter(Boolean).join(' '),
   summary:{rated,axles},...Object.fromEntries(names.map((k,i)=>[k,options[i].split(' ').filter(Boolean)]))};
 });
}
const unique=a=>[...new Set(a)];
export function prepare(c){
 const families=c.families.filter(f=>f.visible!==false),base=source(),byKey=new Map(base.map(m=>[m.key,m]));
 for(const item of c.editions)byKey.set(item.key,{...byKey.get(item.key),...item});
 const models=[];
 if(new Set(families.map(f=>f.id)).size!==families.length)throw Error('Повторяется номер модели');
 for(const f of families)if(!/^(?:[A-Za-z0-9.-]+|47К)$/.test(f.id)||!f.name)throw Error('Проверьте номер и название серии');
 for(const a of [...c.articles,...c.promotions])if(!/^[a-z0-9-]+$/.test(a.slug)||!a.title)throw Error('Укажите заголовок и адрес материала');
 if(!c.slides.length)throw Error('Добавьте главный баннер');
 for(const url of [...c.slides.map(s=>s.link),...c.families.map(f=>f.video),...c.editions.map(m=>m.source),...c.shipments.map(s=>s.url),...[...c.promotions,...c.articles].map(a=>a.link)])if(url&&!/^(https:\/\/[^\s]+|[\w-]+\.(?:html|mp4|webm)(?:[?#][^\s]*)?|#[\w-]+)$/i.test(url))throw Error('Проверьте ссылку '+url);
 for(const raw of byKey.values()){
  const m={...raw};const f=families.find(f=>f.id===m.id);if(!f||m.visible===false)continue;
  const s=m.specs;
  const volume=s['Объём кузова, м³']||s['Объем кузова, м3'];
  m.vol=volume?volume.split(' / ').map(Number):[];
  if(!m.vol.length&&!['container','panel','livestock','lowbed'].some(k=>m.type.includes(k)))throw Error('Не указан объём '+m.key);
  m.ax=s['Схема осей']||s['Количество осей, шт'];
  m.make=(s['Оси (производитель)']||s['Марка осевого агрегата']||'').split(' ')[0].toUpperCase().replace(/^OSMAN$/,'OSMAN KOC');
  m.payload=s['Груз, кг']?[Number(s['Груз, кг'])/1000]:String(s['Грузоподъёмность, т']||s['Грузоподъемность, т']).replace('не более ','').replace(',','.').split(' / ').map(Number);
  if(!m.key.match(/^[a-z0-9-]+$/)||!m.ax||!m.make||![...m.vol,...m.payload].every(n=>n>0&&Number.isFinite(n)))throw Error('Проверьте параметры '+m.key);
  const stock=c.stock.find(t=>t.key===m.key)||{};
  m.available=stock.status||'check';m.price=stock.price||'';m.terms=stock.terms||'';
  m.index=s['Индекс исполнения']||'';
  const platform=s['Длина грузовой части платформы, мм'],capacity=s['Вместимость КРС (МРС)'];
  const size=m.vol.length?m.vol.join(' / ')+' м³':platform?platform+' мм':capacity?capacity+' гол.':m.payload.join(' / ').replace('.',',')+' т';
  m.name=m.customName||[size,s['Форма кузова'],m.ax==='3+1'?m.ax:m.ax+' оси',m.make,m.index&&'инд. '+m.index].filter(Boolean).join(' · ');
  if(models.some(n=>n.id===m.id&&n.name===m.name))m.name+=' · стр. '+m.page;
  m.photos=unique([...f.photos,...m.photos]);
  if(!m.photos.length)throw Error('Добавьте фотографию для '+m.id);
  models.push(m);
 }
 for(const f of families){
  const family=models.filter(m=>m.id===f.id);if(!family.length)throw Error('Нет исполнений для '+f.id);
  f.main=family.find(m=>m.key===f.cover)||family[0];
 }
 return {...c,editions:undefined,stock:undefined,models,families,groups};
}
