import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const dist=join(root,'dist'),assets=join(dist,'assets');
await mkdir(assets,{recursive:true});
const generated=[];
async function emit(name,extension,content){
 const digest=createHash('sha256').update(content).digest('hex').slice(0,12);
 const filename=`${name}-${digest}.${extension}`;
 await writeFile(join(assets,filename),content);generated.push(filename);
 return filename;
}
const model=await emit('model','js',await readFile(join(dist,'model.js'),'utf8'));
const sorting=await emit('sorting','js',(await readFile(join(dist,'sorting.js'),'utf8')).replace("from './model.js'",`from './${model}'`));
const email=await emit('email','js',(await readFile(join(dist,'email.js'),'utf8')).replace("from './model.js'",`from './${model}'`));
const dashboard=await emit('dashboard','js',(await readFile(join(dist,'dashboard.js'),'utf8')).replace("from './model.js'",`from './${model}'`).replace("from './email.js'",`from './${email}'`).replace("from './sorting.js'",`from './${sorting}'`));
const team=await emit('team','js',(await readFile(join(dist,'team.js'),'utf8')).replace("from './model.js'",`from './${model}'`));
const app=await emit('app','js',(await readFile(join(dist,'app.js'),'utf8')).replace("from './model.js'",`from './${model}'`).replace("from './sorting.js'",`from './${sorting}'`).replace("from './email.js'",`from './${email}'`).replace("from './dashboard.js'",`from './${dashboard}'`).replace("from './team.js'",`from './${team}'`));
const styles=await emit('styles','css',await readFile(join(dist,'styles.css'),'utf8'));
let html=await readFile(join(dist,'index.html'),'utf8');
html=html.replace(/<link rel="stylesheet" href="[^"]+">/,`<link rel="stylesheet" href="./assets/${styles}">`).replace(/<script type="module" src="[^"]+"><\/script>/,`<script type="module" src="./assets/${app}"></script>`);
await writeFile(join(dist,'index.html'),html);
for(const name of await readdir(assets))if(/^(app|model|sorting|email|dashboard|team|styles)-[a-f0-9]{12}\.(js|css)$/.test(name)&&!generated.includes(name))await unlink(join(assets,name));
process.stdout.write('Prepared versioned static assets.\n');
