// Rebuild the isolated word reader from jd1378/persian-to-pinglish v0.6.0
// (fb7b52ada6bfcf292490445f3426a6c681e8e0f9). Node 24, no packages/network.
// This small build step handles the pinned tag's static imports only.
import {readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {join,dirname} from 'node:path/posix';
import {createHash} from 'node:crypto';
const source=process.argv[2];
if(!source)throw Error('Usage: node scripts/vendor_pinglish.mjs /path/to/persian-to-pinglish');
const hash=createHash('sha256');
function read(name) {
 const text=readFileSync(join(source,name),'utf8').replace(/\r\n/g,'\n');
 hash.update(name+'\0'+text+'\0');
 return text;
}
const license=read('LICENSE');
const chunks=new Map();
function bundle(path){
 if(chunks.has(path))return chunks.get(path).id;
 const js=stripTypeScriptTypes(read('src/'+path),{mode:'transform'})
  .replace(/^import (.+) from '(.+)';$/gm,(_,what,rel)=>{
   const id=bundle(join(dirname(path),rel));
   return 'const '+what.replace(/ as /g,': ')+'='+id+';';
  })
  .replace(/^export default (\w+);$/gm,'return $1;')
  .replace(/^export (\{.*\});$/gm,'return $1;')
  .replace(/[ \t]+$/gm,'').trim();
 if(/^(import|export) /m.test(js))throw Error('Unsupported syntax in '+path);
 const id='module'+chunks.size;
 chunks.set(path,{id,js});
 return id;
}
const words=bundle('word.ts');
const signature=hash.digest('hex');
if(signature!=='0c6a9323d650b046425a79047dfe0a9b5598dbd3987dbb694480bdab68175ad2')throw Error('Unexpected upstream files: '+signature);
const marker='// BEGIN GENERATED persian-to-pinglish';
const target=new URL('../app/src/main/assets/finglish.js',import.meta.url);
const original=readFileSync(target,'utf8').split(marker)[0].trimEnd();
const code=Array.from(chunks,([name,{id,js}])=>'// '+name+'\nconst '+id+'=(()=>{\n'+js+'\n})();').join('\n');
writeFileSync(target,original+'\n\n'+marker+' 0.6.0 (scripts/vendor_pinglish.mjs)\n/*\n'+license.trim()+
 '\n*/\nfunction makePinglishReader(){\n'+code+'\nreturn '+words+';\n}\n');
