// Removes photo backgrounds locally (AI model, runs on your PC) -> public/img/cut/*.png + src/cutouts.json. Powers the pop-out effect.
import fs from 'node:fs';import path from 'node:path';import {removeBackground} from '@imgly/background-removal-node';
const dir='public/img',out='public/img/cut';fs.mkdirSync(out,{recursive:true});
const files=fs.readdirSync(dir).filter(f=>/\.(png|jpe?g)$/i.test(f)&&!/logo|showcase|banner/i.test(f)),done=[];
for(const f of files){const o=path.join(out,f.replace(/\.\w+$/,'.png'));
 if(!fs.existsSync(o)){try{const type=/png$/i.test(f)?'image/png':'image/jpeg';
  const blob=await removeBackground(new Blob([fs.readFileSync(path.join(dir,f))],{type}),{output:{format:'image/png'}});
  fs.writeFileSync(o,Buffer.from(await blob.arrayBuffer()))}catch(e){console.log('FAIL',f,e.message);continue}}
 done.push(f);console.log('cutout',f)}
fs.writeFileSync('src/cutouts.json',JSON.stringify(done));console.log(done.length,'cutouts ready. Restart npm run dev.');
