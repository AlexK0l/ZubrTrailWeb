// The diagram is embedded in the factory catalog. Images in the photo gallery
// may represent another configuration in the same family.
export function albumNote(m){
 return m.sheet?`<div class="album-note">Фото серии ${m.id} · <a href="${m.sheet.diagram}" target="_blank" rel="noopener">Чертёж этого исполнения ↗</a></div>`:'';
}
export function sheetView(m){
 const s=m.sheet;
 if(!s)return '<p class="catalog-origin">Данные из карточки завода. Отдельного листа для этого исполнения в каталоге за ноябрь 2026 года нет.</p>';
 const alloy=m.specs['Материал кузова / платформы'].includes('алюминиевый');
 const note=alloy?`<p>Для алюминиевых кузовов завод описывает двухшарнирный задний борт, стационарный балкон, откидную верхнюю балку, продольный двутавр в узле опрокидывания и пол толщиной 8 мм на более чем 36 литых поперечных балках с резиновыми вставками.</p>
 <p>В обзоре также указаны экструдированный профиль основания, места для хранения перекладин, алюминиевый бампер, подъём оси из кабины, боковое и заднее LED-освещение и корзина запасного колеса с роликовым упором. Завод отмечает возможность заезда на 12-метровые весы и выигрыш в массе до 3,5 т. Применимость к конкретной комплектации уточняйте на заводе.</p>`:
 m.code==='SAT118'?'<p>На стр. 36 завод описывает свариваемость, пластичность и ремонт стальных кузовов. Сталь 09Г2С приведена как пример материала, марка для этого исполнения не указана.</p>':'';
 return `<section class="factory-sheet" aria-label="Габариты и источник данных">
 <div class="sheet-meta"><strong>Габаритный каталог ZubrTrail</strong><span>Ноябрь 2026 · стр. ${s.page}</span></div>
 ${s.warning?`<p class="sheet-warning"><b>Требует уточнения.</b> ${s.warning}</p>`:''}
 <a class="sheet-image" href="${s.diagram}" target="_blank" rel="noopener" aria-label="Открыть чертёж ${m.label} в полном размере">
 <img loading="lazy" decoding="async" src="${s.diagram}" alt="Габаритный чертёж ${m.label}, лист ${s.page}">
 <span>Открыть чертёж в полном размере ↗</span></a>
 <p>Фотографии показывают модельный ряд. Размеры и конструкцию выбранного исполнения смотрите на чертеже.</p>
 <details><summary>Общие сведения о серии ${m.id}</summary>
 <p>В сводной таблице на стр. 3 указаны груз ${s.rated} т и варианты осей ${s.axles}. Для выбранного исполнения указаны данные с листа ${s.page}.</p>${note}</details>
 </section>`;
}
