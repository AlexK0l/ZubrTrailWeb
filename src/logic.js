// Also bundled into each version as a classic script, including for file://.
function normalize(value){
  return value.toLowerCase().replace(/ё/g,'е').replace(/[саткп]/g,c=>({'с':'s','а':'a','т':'t','к':'k','п':'p'})[c]).replace(/[\s-]+/g,'');
}
function matches(item,cargo,text,kind=''){
  if((kind&&item.kind!==kind)||(cargo&&item.cargo!==cargo))return false;
  const query=normalize(text);
  // A three-digit model query must not match the tail of a payload in kg.
  if(/^\d{3}$/.test(query))return item.model.startsWith('sat'+query);
  return normalize(item.terms).includes(query);
}
function selectedModels(list,known){
  return [...new Set(list.filter(v=>known.includes(v)))].slice(0,3);
}
function pick(item,cargo,unload){
  if(item.cargo!==cargo) return false;
  return cargo!=='0'|| !unload || item[unload]==='true';
}
function goodContact(value){
  const v=value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(v) || (/^\+?[\d ()-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g,'')));
}
function makeLetter(subject,model,f){
  const title=subject+' · '+model;
  const body=['Добрый день!',title,'',f.note.trim(),'','Имя — '+f.person.trim(),'Контакт — '+f.contact.trim()];
  const details=[['Груз',f.load],['Тягач',f.truck],['Разгрузка',f.unload]]
    .filter(([,v])=>v?.trim()).map(([k,v])=>k+' — '+v.trim());
  if(details.length)body.splice(3,0,...details);
  if(f.company.trim())body.push('Компания — '+f.company.trim());
  if(f.city.trim())body.push('Город и страна — '+f.city.trim());
  const text=body.join('\n');
  return {text,href:'mailto:info@satpricep.by?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(text)};
}
if(typeof module!=='undefined') module.exports={normalize,matches,selectedModels,pick,goodContact,makeLetter};
