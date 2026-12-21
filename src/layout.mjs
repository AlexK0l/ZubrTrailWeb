import {motionHead,motionLayers} from './motion/shared.mjs';
import {plantImage} from './production.mjs';
import {picture} from './equipment.mjs';
import {products, types, variants, page, slug} from './data.mjs';

const vectors = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  compare: 'M4 20V10m8 10V3m8 17V7',
  menu: 'M2 5h20M2 12h20M2 19h20',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  plus: 'M4 12h16M12 4v16', check: 'M4 13l5 5L20 6',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h2',
  mail:'M2 5h20v14H2zM2 5l10 8L22 5',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  call:'M4 3h4l2 5-2 2c1 3 3 5 6 6l2-2 5 2v4c-1 1-3 2-6 1C9 19 5 15 3 9 2 6 3 4 4 3Z',
};
export const icon = key => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${vectors[key]}"/></svg>`;
export const brand = `<a class="brand" href="index.html" aria-label="ZubrTrail, главная"><img src="assets/logo-outline.svg" width="172" height="60" alt="ZubrTrail"></a>`;
export const catalogLink=file=>`<a class="catalog-link" href="catalog.html"${file==='catalog.html'||products.some(m=>page(m)===file)?' aria-current="page"':''}>${icon('grid')}Каталог</a>`;
export const phone = `<a class="phone" href="tel:+375296520045" aria-label="Позвонить в отдел продаж">${icon('call')}<span>+375 (29) 652-00-45</span></a>`;
export const email = '<a href="mailto:info@satpricep.by">info@satpricep.by</a>';
export const heading = (title,action='',url='catalog.html') => `<div class="section-top"><h2>${title}</h2>${action?`<a class="text-link" href="${url}">${action}</a>`:''}</div>`;
export const action = (text,url='request.html',kind='red',symbol='') => `<a class="btn ${kind}" href="${url}">${symbol?icon(symbol):''}${text}</a>`;
export const label = str => `<p class="eyebrow">${str}</p>`;
export const breadcrumbs = (title,parent='') => `<nav class="crumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a>${parent}<span>${title}</span></nav>`;
export const intro = (title,desc='') => `${breadcrumbs(title)}<div class="intro"><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>`;
export const tabs = {
 catalog:['Каталог','catalog.html'],select:['Подбор','select.html'],lease:['Лизинг','lease.html'],service:['Сервис','service.html'],
 about:['О заводе','about.html'],contacts:['Контакты','contacts.html']
};
const paths = {
 drive:['select','lease','service','about','contacts'],
};
function header(file){
 const links = paths.drive.map(k=>`<a href="${tabs[k][1]}" ${file===tabs[k][1]?'aria-current="page"':''}>${tabs[k][0]}</a>`).join('');
 return `<a class="skip" href="#content">Перейти к содержанию</a>
 <header class="top">
 <div class="wrap bar">${brand}${catalogLink(file)}<nav id="nav" aria-label="Основное меню">${links}${action('Запросить КП')}</nav>
 <div class="bar-tools">
 <a href="catalog.html?search=1" class="square" aria-label="Поиск по каталогу">${icon('search')}</a>
 <a href="compare.html" class="square" aria-label="Сравнить модели">${icon('compare')}<b data-count hidden></b></a>
 ${phone}${action('Запросить КП')}
 <button class="square mobile" aria-label="Меню" aria-expanded="false" aria-controls="nav" data-menu>${icon('menu')}</button>
 </div></div></header>`;
}
function footer(){
 return `<footer><div class="wrap">
 <div class="foot-grid">
 <div>${brand}<p>ООО «Спецавтотехника»<br>УНП 700091858</p></div>
 <div><h3>Техника</h3><a href="catalog.html">Все модели</a><a href="select.html">Подбор по грузу</a><a href="compare.html">Сравнение</a><a href="request.html">Запросить КП</a></div>
 <div><h3>Владельцам</h3><a href="lease.html">Лизинг</a><a href="service.html">Сервис и гарантия</a><a href="service.html#parts">Запчасти</a><a href="about.html">О заводе</a></div>
 <div><h3><a href="contacts.html">Контакты</a></h3>${phone}<a href="tel:+79517107100">+7 (951) 710-71-00</a>${email}<p>Бобруйск, ул. К. Либкнехта, 6</p></div></div>
 <div class="legal"><span>© 2026 ZubrTrail</span><span>Фото и характеристики техники предоставлены в каталоге ООО «Спецавтотехника».</span></div>
 </div></footer><div role="status" id="notice"></div>`;
}
export function html(v,file,title,content,shell,description='Прицепы и полуприцепы ZubrTrail из Бобруйска. Подбор техники по грузу, характеристики, покупка и обслуживание.'){
 const home=file==='index.html';
 const frame=shell?shell(file):{top:header(file),bottom:footer()};
 return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — ZubrTrail</title><meta name="description" content="${description}">
<link rel="icon" href="assets/favicon.svg">
${motionHead}<link rel="stylesheet" href="assets/site.css?v=15">
${home&&v==='mosaic'&&variants[v][2]?`<link rel="preload" as="image" href="${plantImage(variants[v][2])}">`:''}
<script src="assets/site.js?v=15" defer></script></head>
<body class="${frame.base||''}${v} ${home?'home':'inner'}" data-version="${v}">${motionLayers}${['pro','bureau','podium'].includes(v)?frame.top.replace('assets/logo-outline.svg','assets/logo.svg'):frame.top}
<main id="content">${content}</main>${frame.bottom}</body></html>`;
}
export function art(m){
 return `<span class="art studio"><img src="${picture(m)}" alt="${m.id} · ${m.name}" loading="lazy" decoding="async"></span>`;
}
export function compareBtn(m){
 return `<button type="button" class="toggle" aria-pressed="false" data-compare="${slug(m)}" data-label="${m.label}" aria-label="Сравнить ${m.id}">${icon('compare')}<span>К сравнению</span></button>`;
}
export function params(m,count=4){
 return `<dl class="specs">${Object.entries(m.params).slice(0,count).map(([key,val])=>`<div><dt>${key}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
}
export function card(m,extended=false){
 return `<article class="card" data-model="${slug(m)}" data-axis="${m.specs['Количество осей, шт']||''}" data-cargo="${m.cargo}" data-side="${m.side}" data-rear="${m.rear}" data-kind="${m.kind}" data-terms="${m.id} ${m.name} ${types[m.cargo]} ${m.category} ${m.tags} ${Object.values(m.params).join(' ')}">
 <a class="card-link" href="${page(m)}">${art(m)}<h3>${m.id}</h3><p>${m.name}</p></a>
 ${extended?'<p class="use">'+m.about+'</p>':''}
 ${params(m,extended?4:2)}
 <div class="card-tools">${compareBtn(m)}${action('Узнать цену',`request.html?model=${slug(m)}`,'outline')}</div></article>`;
}
export const grid = (models,extended=false)=>`<div class="grid">${models.map(m=>card(m,extended)).join('')}</div>`;
export function cargos(button=false){
 return `<div class="cargos">${types.map((s,i)=>{
 const el=button?'button':'a';
 return `<${el} ${button?`type="button" data-choice="${i}" aria-pressed="false"`:`href="catalog.html?cargo=${i}"`}><span><img src="${picture(products.find(m=>m.cargo===i))}" alt="" loading="lazy"></span><b>${s}</b></${el}>`;
 }).join('')}</div>`;
}
export function endcap(title='Нужна другая комплектация?',copy='Опишите груз, тягач и условия разгрузки. Укажите пожелания к кузову и осям.'){
 return `<section class="endcap"><div class="wrap"><div><h2>${title}</h2><p>${copy}</p></div>${action('Обсудить задачу','request.html?topic=1','light')}</div></section>`;
}
export const ownerLinks=`<section class="wrap section">${heading('Покупка и сервис')}<div class="owners">${[
 ['lease.html','Лизинг','Программы в Беларуси и России'],
 ['service.html','Обслуживание','Ремонт, гарантия и руководства'],
 ['service.html#parts','Запчасти','Подбор по модели и VIN']
].map(([href,name,desc])=>`<a href="${href}"><h3>${name}</h3><p>${desc}</p>${icon('plus')}</a>`).join('')}</div></section>`;
