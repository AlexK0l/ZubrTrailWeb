import {cp,mkdir} from 'node:fs/promises';
// Keys are original filenames, independent of gallery order.
export const closeups={
 "tzumfr5h2rma041uo88xnd8o743jghnp.webp": "500.webp",
 "ri3neqg5x1xfkea191m6rjcwe0j7qz59.webp": "510.webp",
 "gnw5g6kh29k7e7sy317uj80ax9h03xo0.webp": "515.webp",
 "vsytapy7bx2l7mke1xcii4ebyx8z02o5.webp": "545.webp",
 "7qqegrby3a53js0ndo7clly8bpf7cble.webp": "545-detail.webp",
};

// Whitelist only the reviewed close-ups. The default is always the factory photo.
export const mockName=file=>closeups[file]||null;
export async function makeLivery(folder){
 const dir=folder+'/zubr';
 await mkdir(dir,{recursive:true});
 for(const name of Object.values(closeups))await cp('src/brand/livery/'+name,dir+'/'+name);
}
