import {cp,mkdir,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

// Run after the gallery build. The VPS package contains only the two finalists.
const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=join(root,'dist-vote');
const assets=join(dir,'public');
await rm(assets,{recursive:true,force:true});
await mkdir(assets,{recursive:true});
for(const f of ['cargo','motion','photos'])await cp(join(root,'dist',f),join(assets,f),{recursive:true});
for(const f of ['index.html','vote.js','vote.css'])await cp(join(root,'src/vote',f),join(assets,f));
await cp(join(root,'src/vote/server.mjs'),join(dir,'server.mjs'));
