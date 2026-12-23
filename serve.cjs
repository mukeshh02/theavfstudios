const http=require('http'),fs=require('fs'),path=require('path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4','.woff2':'font/woff2','.ico':'image/x-icon','.jpg':'image/jpeg'};
http.createServer((req,res)=>{
 let url;try{url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
 if(url==='/enviar.php'){res.writeHead(503,{'Content-Type':'application/json'}).end('{"ok":false}');return}
 const file=path.resolve(__dirname,'.'+(url==='/'?'/index.html':url));
 if(!file.startsWith(__dirname+path.sep)){res.writeHead(403).end();return}
 fs.stat(file,(err,stat)=>{if(err||!stat.isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':stat.size});fs.createReadStream(file).pipe(res)});
}).listen(8080,'127.0.0.1',()=>console.log('http://localhost:8080'));
