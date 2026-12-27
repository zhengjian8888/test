// node render.cjs still out.jpg w h t...   |  node render.cjs part a b dir w h
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const S=process.env.WORK||'/tmp/claude-0/s/667182919740/scratchpad';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=u=='/'?null:u.startsWith('/three/')?S+'/js/node_modules/three/build/'+u.slice(7):u.startsWith('/fonts/')?S+'/fonts/'+u.slice(7):path.join(__dirname,path.basename(u));
 if(!f){r.setHeader('content-type','text/html');return r.end('<meta charset=utf8><script type=importmap>{"imports":{"three":"/three/three.module.js"}}</script><body style="margin:0"><script type=module src=/film.js></script>');}
 fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'font/ttf');r.end(d);});});
(async()=>{await new Promise(k=>srv.listen(0,k));const a=process.argv.slice(2),still=a[0]=='still';const[w,h]=still?[a[2],a[3]]:[a[4],a[5]];
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
 p.on('console',m=>{if(!/GPU stall|swiftshader/i.test(m.text()))console.log('>',m.text().slice(0,900));});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,400)));
 await p.goto(`http://localhost:${srv.address().port}/?w=${w}&h=${h}${process.env.QS||""}`);await p.waitForFunction('window.ready',null,{timeout:300000});if(still)console.log('ready',JSON.stringify(await p.evaluate('window.ready')));
 if(still){for(const t of a.slice(4)){const s=Date.now();const[d,i]=await p.evaluate(t=>shot(t),+t);fs.writeFileSync(a[1].replace('%',t),Buffer.from(d,'base64'));console.log(t,Date.now()-s+'ms',JSON.stringify(i));}}
 else{for(let f=+a[1];f<+a[2];f+=+(process.env.STEP||1)){const o=`${a[3]}/f${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(o))continue;const[d]=await p.evaluate(t=>shot(t,.96),f/60);fs.writeFileSync(o+'.tmp',Buffer.from(d,'base64'));fs.renameSync(o+'.tmp',o);}}
 await b.close();srv.close();process.exit(0);})();
