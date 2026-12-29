import {e,link,brandText,brandLabel} from './shared.mjs';
import {animatedTitle} from '../motion/shared.mjs';

// Orthographic illustration based on the 500 / 2174 outline (sheet 13).
// The working coordinates are 60 units per metre. Mounting details are schematic.
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const round=n=>+n.toFixed(2);
const point=(x,y,z)=>[round(118+.834*x+.55*y),round(389+.174*x-.265*y-.947*z)];
const at=(x,y,z)=>point(x,y,z).join(' ');
const group=(transform,body,attrs='')=>`<g transform="${transform}" ${attrs}>${body}</g>`;
const shift=(x,y,body)=>group(`translate(${x} ${y})`,body);
const face=(x,y,z,body)=>group(`matrix(.834 .174 0 .947 ${at(x,y,z)})`,body);
const end=(x,y,z,body)=>group(`matrix(.55 -.265 0 .947 ${at(x,y,z)})`,body);
const top=(x,y,z,body)=>group(`matrix(.834 .174 .55 -.265 ${at(x,y,z)})`,body);
const outline='#abdbf7',line='#669fc6',white='#e1f3ff',amber='#ffbd45',dark='#0a1a2c',steel='#15334d';
const red='#ba192c',redEdge='#ff9393',redShade='#601329';
const path=(d,fill='none',stroke=outline,w=1.45)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,fill=dark,stroke=outline,sw=1.4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle=(x,y,r,fill=dark,stroke=outline,w=1.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const poly=(points,fill,stroke,w)=>path('M'+points.map(p=>at(...p)).join('L')+'Z',fill,stroke,w);
const use=id=>`<use href="#zt-${id}"/>`;
const box=(x,y,z,l,b,h,fill=steel,stroke=outline,sw=1.3)=>
 face(x,y,z,rect(0,0,l,h,fill,stroke,sw))+
 end(x+l,y,z,rect(0,0,b,h,dark,stroke,sw))+
 top(x,y,z,rect(0,0,l,b,'#27506e',stroke,sw));
const def=(name,body)=>`<g id="zt-${name}">${body}</g>`;
const dots=(x,y,n,dx=0,dy=0)=>seq(n,i=>circle(x+dx*i,y+dy*i,1.3,white,dark,.6));

// One moulded tyre and its steel hub. Reuse the same projection for all eight wheels.
function wheel(){
 const tire=path('M-31 0 A31 31 0 0 1 31 0 A31 31 0 0 1 -31 0Z',dark,outline,1.5);
 return shift(12,-6,tire)+path('M-12 -29 Q8 -41 26 -31 Q48 -19 35 9 L23 20',dark,line,1.1)+
 seq(18,i=>{
  const a=(i*8-90)*Math.PI/180,x=round(31*Math.cos(a)),y=round(31*Math.sin(a));
  return path(`M${x} ${y}l12 -6`,'none',line,.9);
 })+tire+circle(0,0,27,'none',line,1)+circle(0,0,18,steel,white,1.6)+
 circle(0,0,15,dark,line)+seq(10,i=>group(`rotate(${i*36})`,circle(12,0,1.25,outline,line,.5)))+
 circle(0,0,9,steel,outline)+circle(0,0,5,dark,white)+circle(0,0,2,amber,'none');
}
const axleX=i=>round(412+78.6*i);
function axles(){
 return seq(4,i=>face(axleX(i),126,31,use('wheel')))+
 seq(4,i=>{
  const x=axleX(i);
  return end(x,13,35,rect(0,0,126,9,steel,outline)+path('M5 6H120','none',line))+
   box(x-11,38,64,22,77,8)+face(x,24,31,path('M-29 -29H-16L7 -4H-4Z',steel)+circle(-23,-24,3))+
   face(x,3,31,use('wheel')+path('M-36 1A36 36 0 0 1 36 1H33A33 33 0 0 0 -33 1Z',steel,white,1.7));
 });
}
function frame(){
 const rail=y=>face(57,y,84,path('M0 0H671V17H211L142 12H0Z',steel,white,1.7)+
   path('M0 3H671M0 10H135L202 14H670','none',line,1.1)+dots(9,6,3,7)+dots(602,9,9,7));
 return rail(110)+seq(12,i=>box(70+i*58,42,83,9,71,9))+
   top(57,42,84,rect(0,0,95,69,steel)+circle(52,35,6))+
   rail(35)+top(57,35,84,rect(0,0,671,9,'#28506c')+rect(0,74,671,9,'#28506c'))+
   box(715,7,85,13,139,17)+box(154,29,79,31,9,10)+
   face(259,16,67,rect(0,0,102,40,steel)+rect(8,5,86,30,dark,line)+rect(48,9,7,5)+
    path('M5 -15V45M95 -15V45M-12 9H107V15H-12ZM-12 35H107V41H-12Z',dark,white))+
   end(728,4,70,rect(0,0,145,17,steel)+rect(4,3,29,11,'#753430',amber)+rect(112,3,29,11,'#753430',amber)+
    path('M20 17L25 32H31L27 17M118 17L114 32H120L125 17',dark)+rect(-2,32,149,7,steel,white));
}
function supports(){
 const foot=y=>box(219,y,72,17,16,38)+box(222,y+2,34,11,11,30)+box(215,y-3,5,25,22,4)+
   face(219,y,72,rect(0,0,17,6)+dots(4,3,2,8)+rect(0,34,17,4)+path('M16 33L59 0H66L16 38Z',steel));
 return foot(110)+end(226,34,63,rect(0,0,78,4)+path('M0 27L78 3M0 3L78 27'))+
   foot(27)+face(224,24,55,circle(0,0,3)+path('M0 0H-16V14H-23','none',white,2));
}
// Keep both decals on the moving bin as the Monolit photo gives way to the drawing.
function markings(decal,showModel){
 if(!decal)return '';
 const size=showModel?'x="143" y="21" width="103" height="73" preserveAspectRatio="none"':'x="289" y="12" width="124" height="103"';
 const logo=`<image href="${e(decal)}" ${size} pointer-events="none"/>`;
 if(!showModel)return logo;
 // Outlines keep the slant, spacing and underline independent of the page font.
 const zero=path('M0 30Q0 0 27 0T54 30V70Q54 100 27 100T0 70ZM21 25V75Q21 83 27 83T33 75V25Q33 17 27 17T21 25Z','#fffafa','none');
 const five=path('M4 2H51V20H21L20 39Q25 32 35 32Q53 32 53 54V73Q53 100 26 100Q0 100 0 74V66H21V76Q21 83 27 83T33 76V56Q33 48 27 48Q21 48 20 56H1Z','#fffafa','none');
 const digits=group('matrix(1 0 -.16 1 67 0)',five+shift(59,0,zero)+shift(118,0,zero));
 return logo+group('translate(575 26) scale(.455 .40)',digits+
  path('M0 128L38 115H220L218 128Z','#ffb309','none'),'data-model-mark="500" pointer-events="none"');
}
function bin(decal='',showModel=false){
 const side=`M49 0H733V126H85Z`;
 return face(0,151,210,path(side,redShade,redEdge,2)+path('M53 7H731M88 118H730','none',redEdge))+
   top(85,0,84,rect(0,0,648,151,'#361421',redEdge))+
   poly([[49,0,210],[49,153,210],[85,153,84],[85,0,84]],redShade,outline,2)+
   face(0,0,210,path(side,'url(#zt-paint)',white,2)+
    path('M49 0H733V7H51ZM83 120H733V126H85ZM49 0H57L93 126H85ZM726 7H733V120H726Z',redShade,redEdge,1.6)+
    path('M64 9L95 117H723M715 10V115','none',redEdge,.95)+
    seq(42,i=>path(`M${98+14.8*i} 9v107`,'none','#e96470',.5))+
    dots(60,4,4,7)+dots(705,4,4,7)+rect(686,98,4,7,dark,amber)+
    path('M96 115H707','none',redEdge,1.25)+
    markings(decal,showModel))+
   top(49,0,210,rect(0,0,684,5,red,redEdge,1.6)+rect(0,148,684,5,red,redEdge,1.6)+rect(0,0,6,153,red,redEdge,1.5))+
   end(733,0,210,rect(0,0,5,126,red,redEdge)+rect(148,0,5,126,red,redEdge)+rect(0,121,153,5,red,redEdge));
}
function bows(){
 return seq(5,i=>end(100+149*i,0,210,
   path('M0 0L76.5 -10L153 0H0M76.5 -10V0','none',white,2.4)+
   rect(-2,-2,7,5,steel,amber)+rect(148,-2,7,5,steel,amber)));
}
function gate(){
 const door=rect(0,0,76,126,red,white,2)+rect(7,10,63,107,redShade,redEdge,1.4)+
  rect(26,54,31,52,red,outline,1.6)+rect(26,55,31,23,'#cf2436',white)+
  path('M41 101V80M12 72L43 86V96','none',amber,2.4)+circle(12,72,4,steel,amber)+
  rect(72,2,3,120,dark,white)+seq(5,i=>rect(-3,6+i*27,8,7,dark,outline))+
  seq(3,i=>rect(69,5+i*53,7,5,dark,white))+dots(12,5,5,12);
 return face(733,0,210,rect(0,0,8,126,red,redEdge))+
  top(733,0,210,rect(0,0,8,153,red,white))+
  end(741,0,210,door+group('translate(153 0) scale(-1 1)',door)+rect(0,121,153,5,red,redEdge));
}
function lift(){
 return face(59,76,81,group('rotate(-12)',
  rect(-4,-119,8,42,steel,white)+rect(-8,-94,16,91,'url(#zt-ram)',white,1.8)+
  rect(-11,-95,22,7,dark,amber)+rect(-10,-9,20,7)+
  path('M-16 -120H16L11 -108H-11Z',steel,white)+circle(0,-115,4,dark,amber)+
  circle(0,0,6,dark,white)+circle(0,0,2,amber,amber)));
}
function platform(){
 return top(1,12,148,rect(0,0,47,129,steel,white)+seq(12,i=>path(`M5 ${7+10*i}h37`,'none',line,1)))+
  end(1,12,148,rect(0,0,129,6,steel)+seq(12,i=>rect(4+10*i,2,5,2,dark,line,.8))+
   path('M0 0V-54H129V0M0 -25H129M55 -54V0','none',white,2.5))+
  face(1,12,148,path('M0 0V-54H44V0M0 -26H44M-1 0H47V6H-1Z','none',outline,2.5)+
   path('M21 7H46L59 62H52Z',steel)+path('M2 6H29L30 15Z',steel))+
  end(1,12,148,path('M0 -53V33Q0 39 5 39H39Q44 39 44 33V-53','none',white,2.5)+
  seq(6,i=>path(`M0 ${i*15-44}H44`,'none',outline,2.4)));
}

const parts=[
 // name, description, draw function, exploded offset, leader vertices and badge centre
 ['Кузов','Алюминиевый кузов вмещает 55 м³ груза.',bin,0,-94,'447,222 500,203 541,203'],
 ['Дуги тента','Пять поперечных дуг поддерживают тент над грузом.',bows,0,-144,'367,66 408,30 449,30'],
 ['Задние ворота','Две створки с люками позволяют разгружать зерно порциями.',gate,120,-78,'911,240 965,187 965,151'],
 ['Гидроцилиндр','Поднимает переднюю часть кузова при разгрузке назад.',lift,-79,-92,'119,138 85,96 48,96'],
 ['Площадка','Лестница и площадка с ограждением дают доступ к переднему краю кузова.',platform,-110,-17,'42,242 23,274 23,328'],
 ['Рама','На продольных балках и поперечинах рамы закреплены кузов и ходовая часть.',frame,0,0,'278,336 226,388 169,388'],
 ['Опорные стойки','Две выдвижные стойки удерживают полуприцеп без тягача.',supports,0,63,'326,456 279,502 228,502'],
 ['Оси','Оси и подвеска передают нагрузку от рамы на колёса.',axles,0,56,'592,517 538,569 489,569']
];
const index=i=>String(i+1).padStart(2,'0');
const guides=[
 [101,0,210,0,-94,0,-144],[696,0,210,0,-94,0,-144],[696,153,210,0,-94,0,-144],
 [733,0,210,0,-94,120,-78],[733,153,210,0,-94,120,-78],[733,0,84,0,-94,120,-78],
 [85,0,84,0,-94,0,0],[733,0,84,0,-94,0,0],[733,150,84,0,-94,0,0],
 [56,76,81,-79,-92,0,0],[47,12,148,-110,-17,0,-94],
 [227,32,72,0,0,0,63],[227,112,72,0,0,0,63],
 ...Array.from({length:4},(_,i)=>[axleX(i),35,65,0,0,0,56])
].map(([x,y,z,dx,dy,tx,ty])=>{
 const [a,b]=point(x,y,z);
 return `M${round(a+dx)} ${round(b+dy)}L${round(a+tx)} ${round(b+ty)}`;
}).join('');
const leader=(i,decal)=>{
 const points=i===0&&decal?'477,228 505,203 541,203':parts[i][5];
 const [[x,y],,[bx,by]]=points.split(' ').map(p=>p.split(',').map(Number));
 return `<g class="bp-leader" data-leader="${i}">${path('M'+points,'none',amber,1.6)}${circle(x,y,3.8,amber,dark,1)}
  <g transform="translate(${bx} ${by})"><g class="bp-pin">
   ${circle(0,0,18,'#0b2137',amber,1.75)}
   <text y="6" fill="#ffcc66" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="17">${index(i)}</text>
  </g></g></g>`;
};
function dimensions(){
 const measure=(x,y,len,deg,value)=>group(`translate(${x} ${y}) rotate(${deg})`,
   path(`M-8 0H${len+8}M-5 5L5 -5M${len-5} 5l10 -10`,'none',amber,1.8)+
   `<text x="${len/2}" y="-11" fill="#ffcc66" text-anchor="middle" font-family="sans-serif" font-size="21">${value} мм</text>`);
 return `<g class="bp-dims">
  ${path('M119 260V443M736 440V572M730 315V169M815 275V128M811 271H923M706 477H923','none',line,1)}
  ${measure(119,430,630.3,11.8,'12 360')}
  ${measure(730,181,94,-25.5,'2 550')}
  ${measure(910,477,206,-90,'3 650')}
 </g>`;
}
export function drawing(decal='',showModel=false){
 return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-svg" viewBox="-12 -10 1020 610" role="img" aria-label="Схема четырёхосного самосвального полуприцепа ZUBRtrail 500" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <linearGradient id="zt-paint" x2="0.15" y2="1"><stop stop-color="#ef2535"/><stop offset=".55" stop-color="#af1427"/><stop offset="1" stop-color="#70162a"/></linearGradient>
  <linearGradient id="zt-ram"><stop stop-color="#946029"/><stop offset=".45" stop-color="#ffce71"/><stop offset="1" stop-color="#755022"/></linearGradient>
  ${def('wheel',wheel())}
 </defs>
 <g class="bp-lines" stroke-dasharray="6 6">${path(guides,'none','#7dbad9',1.2)}</g>
 ${[7,6,5,3,0,2,1,4].map(i=>{
  const [,,draw,x,y]=parts[i];
  return group(`translate(${x} ${y})`,i===0?draw(decal,showModel):draw(),`class="bp-piece" data-piece="${i}"`);
 }).join('')}
 <g class="bp-lines">${seq(parts.length,i=>leader(i,decal))}</g>
 ${dimensions()}
 </svg>`;
}

export function blueprintSlide(s,i){
 const tag=i?'h2':'h1';
 return `<div class="slide bp-slide" ${i?'hidden':''}>
 <div class="wrap bp-layout">
  <div class="bp-copy">
   <div class="bp-head"><div class="slogan eyebrow">${brandLabel(s.tag)}</div>
    <${tag}>${animatedTitle(brandText(s.title).replace(/ 500$/,' <em>500</em>'))}</${tag}></div>
   <div class="bp-list motion-lead" role="group" aria-label="Узлы полуприцепа">
    ${parts.map(([name,detail],n)=>`<button type="button" aria-pressed="false" data-node="${n}" data-detail="${e(detail)}"><b>${index(n)}</b>${e(name)}</button>`).join('')}
   </div>
   <p class="bp-note motion-lead" aria-live="polite" data-default="${e(s.text)}">${e(s.text)}</p>
   <div class="actions">
    <button class="btn red" type="button" data-assemble>
     <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17"/></svg>
     <span>Собрать</span>
    </button>
    ${link(s.link,s.label,'glass')}
   </div>
  </div>
  <div class="bp-stage">
   <div class="bp-camera">
    <div class="bp-photo" aria-hidden="true"><img src="media/${e(s.image)}" width="1706" height="922" alt="" fetchpriority="low" decoding="async"></div>
    <div class="bp-drawing">${drawing()}</div>
   </div>
   <button type="button" class="icon bp-replay" title="Повторить анимацию" aria-label="Повторить анимацию">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>
   </button>
  </div>
 </div></div>`;
}
