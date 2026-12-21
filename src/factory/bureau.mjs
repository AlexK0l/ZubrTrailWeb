import {products, page} from '../data.mjs';
import {picture} from '../equipment.mjs';
import {action,icon} from '../layout.mjs';

const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function wheel(x){
 return `<g transform="translate(${x} 255)">
 <path d="M-55 16V-24L-32-53H32L55-24V18M-52 15V-23L-31-50H31L52-23V18"/>
 <circle r="47" fill="#222529"/><circle r="42" stroke="#707477"/><circle r="29" stroke="#fff"/>
 <circle r="26" fill="#e1e3e5"/><circle r="23"/><circle r="13"/><circle r="7" fill="#939598"/>
 ${repeat(10,i=>`<g transform="rotate(${36*i})"><circle cx="18" r="3" fill="#191a1c"/><circle cx="10" r="1"/></g>`)}
 </g>`;
}
function draw(side){
 return `<svg class="plan" viewBox="0 0 1240 350" aria-hidden="true" fill="none" stroke="#1b1e20" stroke-linejoin="round" stroke-width="1.7">
 <g stroke="#858a8d" stroke-width="1"><path d="M40 11v326M1198 11v326M17 302h1206M16 40h1207M39 21h1159M40 327h1158"/>
 <path stroke-dasharray="6 6" d="M620 6v336M15 255h1210M118 140v195M657 168v165M1053 168v165"/>
 <path stroke-width="2.8" d="M32 29l16-16M1190 29l16-16M32 335l16-16M1190 335l16-16"/></g>
 <path fill="#fff" d="M43 40h1154v139l-36 11H52Z"/>
 <path d="M45 45h1152M46 51h1151M50 168h1143M52 175h1134M52 181h1129M64 40v150m-8-150v150m1118-150v144m10-144v143"/>
 ${repeat(6,i=>`<path stroke="#b5b7ba" stroke-width="1" d="M66 ${62+18*i}h1107"/>`)}
 ${repeat(side?2:10,i=>`<g transform="translate(${side?430+370*i:110+108*i} 51)"><path fill="#f3f5f6" d="M0 0h8v117H0zM3 0v117"/></g>`)}
 <g stroke="#e01721" fill="none" stroke-width="3"><path d="M45 42h1150M65 177h1109"/>${side?'<path d="M430 49v120M800 49v120"/>':'<path d="M1194 42v134l-29 12"/>'}</g>
 <rect x="484" y="74" width="270" height="68" fill="#fff" stroke="none"/>
 <image href="assets/logo.svg" x="508" y="77" width="220" height="62" preserveAspectRatio="xMidYMid meet"/>
 ${repeat(17,i=>`<path d="M${88+65*i} 169v9h13v-9m-8 9v9h4v-9"/>`)}
 <path fill="#36393d" d="M53 190h1111v12H598l-33 20H294l-34-21H53z"/>
 <path d="M112 202v8h11v-8M272 204v59h24v-43M277 264v33h14v-33M265 298h37v4h-37zM295 256l53-34M312 227h218v42H312zM312 238h218m-218 23h218M357 221v48m118-48v48M1114 202v65h70v-11h-59v-54M1154 202v53M566 221v45M594 227v46H551v-46z"/>
 <path stroke-width="5" d="M1176 200v23M1201 42v16M1201 146v15"/>
 ${(side?[672,798,924,1050]:[603,796,922,1048]).map(wheel).join('')}
 </svg>`;
}
const callouts=[
 ['Кузов',29,28,0],['Седло',10,59,3],['Ходовая часть',74,73,1],['Разгрузка',96,36,2]
];
export function bureau(){
 return `<section class="drawing-board">
 <div class="drawing-heading"><div><p class="kicker">Конструкторское бюро</p><h1>Зерновозы</h1></div>
 <div role="group" aria-label="Выбор зерновоза" class="pair">${[0,6].map(n=>`<button data-grain aria-pressed="${!n}">${products[n].id}</button>`).join('')}</div></div>
 <div class="drawing"><div class="blueprint">
 <div data-drawing>${draw(false)}</div><div data-drawing hidden>${draw(true)}</div>
 ${callouts.map(([name,x,y],i)=>`<button class="pin" aria-label="${name}" aria-pressed="${!i}" style="left:${x}%;top:${y}%">${icon('plus')}</button>`).join('')}
 </div><div class="plan-note"><span>Вид сбоку</span><span>Схема условная, без масштаба</span></div></div>
 <aside class="drawing-proof">${[0,6].map(n=>`<a data-proof href="${page(products[n])}" ${n?'hidden':''}><img alt="${products[n].name}" src="${picture(products[n])}"><strong>${products[n].id} ↗</strong><span>${products[n].name}</span></a>`).join('')}</aside>
 <div class="drawing-info" aria-live="polite">
 ${[0,6].map(n=>{
 const m=products[n];
 const specs=m.specs;
 const values=[['Объём кузова',m.params['Объём кузова']],['Нагрузка на ССУ',specs['Нагрузка на ССУ, кг']+' кг'],['Количество осей',m.params['Количество осей']],['Разгрузка',n?'Задняя и боковая':'Задняя']];
 const explanations=['Груз по каталогу — '+m.params['Грузоподъёмность']+'.','Уточните высоту седла тягача при заказе.',m.params['Производитель осей']+' · '+(n?'четырёхосная схема.':'первая ось вынесена вперёд.'),specs['Тип разгрузки']];
 return `<article ${n?'hidden':''} data-grain-info>
 <div>${callouts.map((c,i)=>{const [key,val]=values[i];return `<div data-callout ${i?'hidden':''}><p>${key}</p><h2>${val}</h2><p>${explanations[i]}</p></div>`}).join('')}</div>
 <div class="actions">${action('Сравнить','compare.html?ids=sat500,sat510','outline','compare')}${action('О модели '+m.id,page(m))}</div></article>`;
 }).join('')}</div></section>`;
}
