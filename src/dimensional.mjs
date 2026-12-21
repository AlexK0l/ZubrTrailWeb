import {sheets} from './sheets.mjs';

// Pages 3, 5–6 and 36 describe families. Keep summary figures separate from
// the numbers on the individual sheets, even if they differ.
const alloy='Высокопрочный алюминиевый сплав';
const steel='Сталь';
const families={
 500:['Зерно, нерудные материалы, сельхозпродукция, паллеты','Задняя, клапан-ворота','33–44','3, 3+1, 4',alloy,'Универсальный самосвал'],
 510:['Зерно, сельхозпродукция','Задняя, клапан-ворота. Боковая, люки справа','27–32','3, 3+1, 4',alloy,'Зерновоз'],
 545:['Зерно, нерудные материалы, сельхозпродукция','Задняя, клапан или клапан-ворота','28–47','3, 4',alloy,'Самосвал для инертных грузов'],
 150:['Щепа, торф, RDF, зерно, паллеты','Задняя, подвижный пол','40','3, 4',alloy,'Подвижный пол'],
 118:['Сыпучие и нерудные материалы, сельхозпродукция','Задняя, клапан','32–42','3, 4',steel,'Стальной самосвал'],
 700:['Контейнеры 20, 30 и 40 футов','','41','3+1',steel,'Контейнеровоз'],
 '47К':['КРС, МРС, свиньи','Задняя, трап','21','2',steel,'Скотовоз'],
 197:['Панели и плиты ДСК','Верхняя и боковая','24','2, 3',steel,'Кассетный панелевоз'],
 133:['Спецтехника','Верхняя и задняя, трап','9','2',steel,'Низкорамный прицеп'],
 173:['Спецтехника','Верхняя и задняя, трап','44','3',steel,'Низкорамный полуприцеп']
};
// The original URLs and order are used in favorites, configured links and photo galleries.
const primary={
 sat500:12,sat150:27,sat173:61,sat545:25,sat700:54,sat47k:56,sat510:18,sat133:60,
 'sat500-3':7,'sat500-4':11,'sat510-offset':16,sat118:39,'sat545-3':23,'sat150-4':29,sat197:51
};
function album(model,scheme){
 switch(model){
  case '500':return scheme==='3'?'sat500-3':scheme==='4'?'sat500-4':'sat500';
  case '510':return scheme==='4 (3+1)'?'sat510-offset':'sat510';
  case '545':return scheme==='3'?'sat545-3':'sat545';
  case '150':return scheme==='4'?'sat150-4':'sat150';
  case '47К':return 'sat47k';
  default:return 'sat'+model;
 }
}

const loadWarning='Сумма снаряжённой массы и груза отличается от полной массы в таблице завода. Уточните значения перед заказом.';
const warnings={
 20:loadWarning,24:loadWarning,38:loadWarning,47:loadWarning,
 48:'В таблице завода указана нагрузка 1 000 кг на ось. Это значение не согласуется с полной массой и нагрузкой на седло. Запросите подтверждение у завода.',
 54:'На листе указан размер 12 650. В таблице стоит единица «м», а на чертеже размер дан в миллиметрах. Значение показано по чертежу.'
};

const labels={
 'Кол-во осей':'Количество осей, шт',
 'Гидроцилиндр, Bar':'Гидроцилиндр, бар',
 'Max давление, Bar':'Максимальное давление, бар',
 'Снаряженная масса, кг (±3%)':'Снаряжённая масса, кг (±3%)',
 'Автономная гидростанция, лебедка':'Автономная гидростанция и лебёдка',
 'Объем кузова, м3':'Объём кузова, м³'
};
const modelNames={500:'Самосвал',510:'Зерновоз',545:'Самосвал',150:'Подвижный пол',118:'Самосвал'};
const tons=n=>String(Number(n)/1000).replace('.',',')+' т';
function adapt(base,sheet,key,n){
 const {model,number,page,diagram,data}=sheet;
 const [loads,unload,rated,axles,material,family]=families[model];
 const count=data['Кол-во осей'][0];
 const offset=data['Кол-во осей'].includes('3+1');
 const wheel=data['Кол-во осей'].match(/скатные/);
 const layout=offset?'3+1':count+' оси';
 const make=data['Оси (производитель)'].split(' ')[0];
 const axleLabel=make==='OSMAN'?'OSMAN KOC':make;
 const vol=data['Объем кузова, м3']?.split(' ')[0];
 const half=data['Объем кузова, м3']?.includes('HalfPipe');
 const capacity=data['Вместимость КРС (МРС)'];
 const kind=base.kind==='trailer'?'Прицеп':'Полуприцеп';
 const specs={'Прицеп/ полуприцеп':kind};
 if(number)specs['Индекс исполнения']=number;
 for(const [name,value] of Object.entries(data)){
  if(name==='Кол-во осей'){
   specs[labels[name]]=count;
   if(offset)specs['Схема осей']='3+1';
   if(wheel)specs['Колёса']=value.slice(3,-1);
  }else if(name==='Длина платформы, м'){
   const length=parseFloat(value);
   specs['Длина грузовой части платформы, мм']=String(model==='700'?length:length*1000);
   if(model==='700')specs['Контейнеры']='20 ft, 2 × 20 ft, 30 ft, 40 ft, в том числе HQ';
  }else if(name==='Объем кузова, м3'){
   specs[labels[name]]=vol;
   if(half)specs['Форма кузова']='HalfPipe';
  }else specs[labels[name]||name]=value;
 }
 specs['Материал кузова / платформы']=material;
 specs['Основные грузы']=loads;
 if(unload)specs['Тип разгрузки']=unload;
 const cargoWeight=tons(data['Груз, кг']);
 const params={};
 if(vol)params['Объём кузова']=vol+' м³';
 if(capacity)params['КРС (МРС)']=capacity+' гол.';
 if(model==='197'||model==='700')params['Длина площадки']=specs['Длина грузовой части платформы, мм']+' мм';
 params['Грузоподъёмность']=cargoWeight;
 params['Количество осей']=offset?'4 (3+1)':count;
 params['Производитель осей']=axleLabel;
 if(Object.keys(params).length<4)params['Полная масса']=tons(data['Полная масса, кг']);
 const details=[vol&&vol+' м³',layout,axleLabel,number&&'инд. '+number].filter(Boolean).join(' · ');
 const code=base.code;
 const name=vol?(half?'HalfPipe':modelNames[model])+' · '+details:
   (page===58?'Полевой скотовоз':family)+' · '+number;
 const label=base.id+' · '+details;
 const about=(page===58?'Скотовоз для работы в поле':family)+(half?' с кузовом HalfPipe':'')+'. '+
  (offset?'Первая ось вынесена вперёд. ':'')+
  (unload?'Разгрузка — '+unload.toLowerCase()+'. ':'')+'Груз по техническому листу — '+cargoWeight+'.';
 const tags=[base.key,code,number,number&&base.id+' '+number,number&&code+' '+number,
   family,loads,unload,details,material,half&&'HalfPipe',data['Тормозная система'],data['Оси (производитель)'],
   data['Тип тормоза'],data['Груз, кг'],vol&&vol+' м3'].filter(Boolean).join(' ');
 return {...base,key,n,name,label,about,params,tags,specs,albumKey:base.key,
   side:unload.toLowerCase().includes('боковая'),rear:unload.includes('Задняя'),
   sheet:{page,number,diagram:'../photos/drawings/'+diagram,warning:warnings[page]||'',rated,axles}};
}

export function applySheets(legacy){
 const known=new Map(legacy.map(m=>[m.key,m]));
 const byPage=new Map(sheets.map(s=>[s.page,s]));
 const products=legacy.map(base=>primary[base.key]?
  adapt(base,byPage.get(primary[base.key]),base.key,base.n):{...base,albumKey:base.key});
 for(const sheet of sheets){
  if(Object.values(primary).includes(sheet.page))continue;
  const source=known.get(album(sheet.model,sheet.data['Кол-во осей']));
  const key=source.code.toLowerCase().replace('к','k')+'-p'+sheet.page;
  products.push(adapt(source,sheet,key,products.length));
 }
 return products;
}
