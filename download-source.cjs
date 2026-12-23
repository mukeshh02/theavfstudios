const fs=require('fs'), path=require('path');
const base='https://angelluiscreator.com/';
const root=path.resolve('angel-luis-clone');
const seen=new Set(), failures=[];
const queue=['','trabajos.html','aviso-legal.html','privacidad.html','cookies.html','favicon.ico','apple-touch-icon.png'];
function enqueue(raw,parent){
 raw=raw.replace(/&amp;/g,'&').trim();
 if(!raw||raw.startsWith('#')||raw.startsWith('data:'))return;
 let u;try{u=new URL(raw,new URL(parent,base))}catch{return}
 if(u.origin!==new URL(base).origin)return;
 let p=u.pathname.slice(1); if(!p||p.includes('..'))return;
 if(/\.(html|css|js|woff2?|png|webp|jpe?g|svg|ico|mp4|webm|avif|json|gif)$/i.test(p))queue.push(p);
}
async function get(p){
 const r=await fetch(new URL(p||'/',base));if(!r.ok)throw Error(r.status);
 const data=Buffer.from(await r.arrayBuffer());
 const dest=path.join(root,p||'index.html');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data);
 if(/(^$|\.(html|css|js)$)/i.test(p)){
 const s=data.toString();
 for(const m of s.matchAll(/(?:src|href|poster|data-src|data-video|data-poster)\s*=\s*["']([^"']+)["']/gi))enqueue(m[1],p);
 for(const m of s.matchAll(/(?:url\(\s*["']?|["'`])((?:\.?\.?\/)?(?:assets\/|fonts\/|js\/|css\/|[\w.-]+\.(?:webp|jpg|png|mp4|woff2|svg|html))[^\s"'\x60)<>]*)/gi))enqueue(m[1],p);
 }
}
(async()=>{while(queue.length){const batch=[];while(queue.length&&batch.length<12){let p=queue.shift();if(!seen.has(p)){seen.add(p);batch.push(p)}}await Promise.all(batch.map(async p=>{try{await get(p)}catch(e){failures.push([p,String(e)])}}));}console.log(JSON.stringify({count:seen.size,failures}));})();
