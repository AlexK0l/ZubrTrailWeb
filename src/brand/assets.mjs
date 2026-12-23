import {readFile, writeFile} from 'node:fs/promises';

// Preserve the supplied print master. Only the artwork belongs in the web view.
const master=await readFile(new URL('./logo.svg',import.meta.url),'utf8');
const paths=master.match(/<path\b[^>]+\/>/g) || [];
const artwork=paths.filter(p=>!p.includes('id="path88"')).join('\n');
const symbol=paths.filter(p=>/id="path(?:[5-9]|1[0-4])"/.test(p)).join('');
if(paths.length!==22 || !symbol || !artwork.includes('id="path25"'))throw Error('Check artwork layers in the logo master');
// Paint a white stroke behind the supplied ink, leaving the rest transparent.
function svg(box,body,outlined=false){
 const mark=outlined
  ? `<defs><g id="ink">${body}</g></defs><use href="#ink" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><use href="#ink"/>`
  : body;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${mark}</svg>`;
}
export async function brandAssets(dir,{inlineName=false}={}){
 // Inter Black, 14pt optical size, from the site's four-letter font subset.
 // Outlines keep ZUBR identical in standalone SVGs without relying on installed fonts.
 const logo=inlineName?symbol+
  `<g transform="translate(234 66) skewX(-10)" fill="#060606" aria-label="ZUBRtrail">
   <path fill="#ed1018" d="M2.66 0V-5.58L17.06 -23.96Q18.75 -26.13 20.85 -28.31Q22.95 -30.49 25.12 -32.66L25.77 -29.42Q22.98 -29.12 20.19 -29.07Q17.4 -29.02 14.61 -29.02H2.71V-37.15H34.43V-31.57L20.34 -13.56Q18.57 -11.29 16.39 -9.03Q14.21 -6.76 11.97 -4.49L11.32 -7.73Q14.35 -8.03 17.36 -8.08Q20.37 -8.13 23.37 -8.13H34.38V0Z"/>
   <path d="M56.34 0.45Q51.33 0.45 47.56 -1.23Q43.79 -2.92 41.69 -6.02Q39.59 -9.13 39.59 -13.36V-37.15H50.13V-14.21Q50.13 -12.47 50.94 -11.13Q51.75 -9.8 53.14 -9.04Q54.54 -8.28 56.34 -8.28Q58.16 -8.28 59.57 -9.04Q60.98 -9.8 61.79 -11.13Q62.6 -12.47 62.6 -14.21V-37.15H73.13V-13.36Q73.13 -9.13 71.02 -6.02Q68.91 -2.92 65.13 -1.23Q61.35 0.45 56.34 0.45Z"/>
   <path d="M78.14 0V-37.15H94.99Q99.43 -37.15 102.45 -36Q105.48 -34.86 107.02 -32.77Q108.55 -30.69 108.55 -27.87Q108.55 -25.83 107.62 -24.14Q106.68 -22.44 104.99 -21.31Q103.31 -20.17 101.04 -19.75V-19.35Q103.55 -19.27 105.59 -18.16Q107.64 -17.05 108.85 -15.1Q110.07 -13.14 110.07 -10.52Q110.07 -7.48 108.42 -5.1Q106.78 -2.72 103.73 -1.36Q100.68 0 96.45 0ZM88.68 -8.03H93.64Q96.27 -8.03 97.61 -9Q98.96 -9.97 98.96 -11.82Q98.96 -13.14 98.33 -14.05Q97.7 -14.96 96.54 -15.43Q95.38 -15.91 93.79 -15.91H88.68ZM88.68 -22.14H93.01Q94.39 -22.14 95.45 -22.55Q96.5 -22.96 97.1 -23.75Q97.7 -24.53 97.7 -25.68Q97.7 -27.38 96.41 -28.3Q95.12 -29.22 93.17 -29.22H88.68Z"/>
   <path d="M113.82 0V-37.15H130.57Q134.9 -37.15 138.15 -35.64Q141.39 -34.13 143.21 -31.3Q145.02 -28.47 145.02 -24.53Q145.02 -20.54 143.17 -17.8Q141.31 -15.06 137.98 -13.66Q134.64 -12.27 130.2 -12.27H120.19V-20.1H128.06Q129.94 -20.1 131.27 -20.54Q132.6 -20.99 133.31 -21.97Q134.01 -22.94 134.01 -24.53Q134.01 -26.13 133.31 -27.13Q132.6 -28.12 131.27 -28.6Q129.94 -29.07 128.06 -29.07H124.36V0ZM134.85 0 125.35 -17.05H136.57L146.32 0Z"/>
   <text x="147" font-family="Arial, sans-serif" font-size="54" letter-spacing="-2" textLength="80" lengthAdjust="spacingAndGlyphs">trail</text>
  </g>`:artwork;
 for(const [name,box,body,outlined] of [
   ['logo',inlineName?'106 1 366 90':'110 4 242 84',logo,false],
   ['logo-outline',inlineName?'106 1 366 90':'106 1 250 90',logo,true],
   ['favicon','106 -15 131 131',symbol,false],
 ]){
   await writeFile(dir+'/'+name+'.svg',svg(box,body,outlined));
 }
}
