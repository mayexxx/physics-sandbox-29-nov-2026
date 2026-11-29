import {cpSync,existsSync,mkdirSync,writeFileSync,lstatSync,readdirSync,openSync,readSync,closeSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier,DossierError,GAME_PATH_MAX_BYTES,INDEX_HTML_MAX_BYTES,DOSSIER_MAX_BYTES,DOSSIER_MAX_IMAGES,type DossierCaps} from './vendor/makefun-game.ts';

const base=fileURLToPath(new URL('.',import.meta.url));
const destination=resolve(base,process.env.MAKEFUN_OUTPUT_DIR??'/output');
const caps:DossierCaps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
mkdirSync(destination,{recursive:true});
cpSync(join(base,'game'),join(destination,'game'),{recursive:true});
if(existsSync(join(base,'screenshots')))cpSync(join(base,'screenshots'),join(destination,'screenshots'),{recursive:true});
try{writeFileSync(join(destination,'dossier.json'),buildDossier(destination,caps));}
catch(error){if(!(error instanceof DossierError))throw error;console.error(report(destination,error));process.exitCode=1;}

function report(dir:string,error:Error):string{
 const issues:string[]=[];
 const game=join(dir,'game');let count=0,total=0;
 try{
  if(!lstatSync(game).isDirectory())issues.push('game/ is not a directory');
  else{
   const visit=(folder:string,rel:string)=>{for(const entry of readdirSync(folder,{withFileTypes:true})){
    const path=rel?`${rel}/${entry.name}`:entry.name,full=join(folder,entry.name),stat=lstatSync(full);count++;
    if(Buffer.byteLength(path)>(caps.game_path_max_bytes??GAME_PATH_MAX_BYTES))issues.push(`game/${path} exceeds the path limit`);
    if(stat.isDirectory())visit(full,path);else if(stat.isFile())total+=stat.size;else issues.push(`game/${path} is not a plain file or directory`);
   }};visit(game,'');
   if(count>(caps.game_max_files??Infinity))issues.push(`game/ contains ${count} entries`);
   if(total>(caps.game_max_bytes??Infinity))issues.push(`game/ contains ${total} bytes`);
   try{const index=lstatSync(join(game,'index.html'));if(!index.isFile()||index.size>INDEX_HTML_MAX_BYTES)issues.push('game/index.html is invalid or too large');}catch{issues.push('game/index.html is missing');}
  }
 }catch{issues.push('game/ is missing or unreadable');}
 try{
  const folder=join(dir,'screenshots'),names=readdirSync(folder,{withFileTypes:true}).filter(e=>e.isFile()&&!e.name.startsWith('.')).map(e=>e.name).sort();
  if(!names.length)issues.push('screenshots/ contains no images');
  if(names.length>Math.min(caps.screenshots?.max??DOSSIER_MAX_IMAGES,DOSSIER_MAX_IMAGES))issues.push(`screenshots/ contains ${names.length} images`);
  for(const name of names){const path=join(folder,name),size=lstatSync(path).size,head=Buffer.alloc(8),fd=openSync(path,'r');try{readSync(fd,head,0,8,0)}finally{closeSync(fd)}
   if(!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name))issues.push(`screenshots/${name} has an invalid name`);
   if(size>Math.min(caps.screenshots?.max_bytes??DOSSIER_MAX_BYTES,DOSSIER_MAX_BYTES))issues.push(`screenshots/${name} is too large (${size} bytes)`);
   if(!head.equals(Buffer.from([137,80,78,71,13,10,26,10]))&&!(head[0]===255&&head[1]===216&&head[2]===255))issues.push(`screenshots/${name} is not PNG or JPEG`);
  }
 }catch{issues.push('screenshots/ is missing or unreadable');}
 return [`main.ts: dossier refused: ${error.message}`,...issues.map(issue=>`  ${issue}`)].join('\n');
}
