// 自包含：spawn Edge -> CDP 截图多屏 -> kill Edge
const http=require('http'),net=require('net'),crypto=require('crypto'),fs=require('fs'),path=require('path'),cp=require('child_process');
const PORT=9361, W=Number(process.argv[3]||390), H=Number(process.argv[4]||844), MOBILE=(process.argv[5]!=='desktop'), OUT=path.join(__dirname,'_v61_screens');
fs.mkdirSync(OUT,{recursive:true});
const EDGE="C://Program Files (x86)//Microsoft//Edge//Application//msedge.exe";
const URLAPP="file:///C:/Users/SCKFBLZ/WorkBuddy/2026-07-15-15-54-13/docs/index.html";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function httpGet(p){return new Promise((res,rej)=>{http.get({host:'127.0.0.1',port:PORT,path:p},r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res(d));}).on('error',rej);});}
function wsConnect(url){return new Promise((resolve,reject)=>{
  const u=new URL(url),key=crypto.randomBytes(16).toString('base64');
  const sock=net.connect(Number(u.port),u.hostname,()=>sock.write(`GET ${u.pathname} HTTP/1.1\r\nHost: ${u.host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`));
  let buf=Buffer.alloc(0),hs=false,id=0;const pending=new Map(),listeners=[];
  sock.on('data',chunk=>{buf=Buffer.concat([buf,chunk]);
    if(!hs){const i=buf.indexOf('\r\n\r\n');if(i<0)return;const h=buf.slice(0,i).toString();if(!/101/.test(h)){reject(new Error('WS '+h+' BODY:'+buf.slice(i+4).toString()));return;}buf=buf.slice(i+4);hs=true;resolve(api);}
    while(buf.length>=2){const b0=buf[0],b1=buf[1],op=b0&0x0f;let len=b1&0x7f,off=2;
      if(len===126){if(buf.length<4)return;len=buf.readUInt16BE(2);off=4;}else if(len===127){if(buf.length<10)return;len=Number(buf.readBigUInt64BE(2));off=10;}
      if(buf.length<off+len)return;const pl=buf.slice(off,off+len);buf=buf.slice(off+len);
      if(op===1){let m;try{m=JSON.parse(pl.toString());}catch(e){continue;}if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method)listeners.forEach(f=>f(m));}}
  });
  sock.on('error',reject);
  function send(method,params,sessionId){return new Promise(res=>{const myid=++id;pending.set(myid,res);const msg={id:myid,method,params:params||{}};if(sessionId)msg.sessionId=sessionId;
    const data=Buffer.from(JSON.stringify(msg)),mask=crypto.randomBytes(4);let head;
    if(data.length<126){head=Buffer.alloc(2);head[0]=0x81;head[1]=0x80|data.length;}else if(data.length<65536){head=Buffer.alloc(4);head[0]=0x81;head[1]=0x80|126;head.writeUInt16BE(data.length,2);}else{head=Buffer.alloc(10);head[0]=0x81;head[1]=0x80|127;head.writeBigUInt64BE(BigInt(data.length),2);}
    const m=Buffer.alloc(data.length);for(let i=0;i<data.length;i++)m[i]=data[i]^mask[i%4];sock.write(Buffer.concat([head,mask,m]));});}
  const api={send,on:f=>listeners.push(f),close:()=>sock.end()};
});}
(async()=>{
  const prof=path.join(require('os').tmpdir(),'edge_shot_'+Date.now());
  const edge=cp.spawn(EDGE,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port='+PORT,'--remote-allow-origins=*','--user-data-dir='+prof,'--window-size='+W+','+H,'about:blank'],{stdio:'ignore'});
  let ver=null;
  for(let i=0;i<40;i++){try{ver=JSON.parse(await httpGet('/json/version'));break;}catch(e){}await sleep(250);}
  if(!ver){edge.kill('SIGKILL');console.error('CDP timeout');process.exit(2);}
  console.log('WSURL',ver.webSocketDebuggerUrl);  const ws=await wsConnect(ver.webSocketDebuggerUrl);const S=(m,p,s)=>ws.send(m,p,s);
  ws.on(m=>{if(m.method==='Runtime.exceptionThrown'){const d=m.params&&m.params.exceptionDetails;console.log('EXC '+(d&&d.exception&&d.exception.description||d&&d.text||'unknown'));}});
  const {result:ct}=await S('Target.createTarget',{url:'about:blank'});const tid=ct.targetId;
  const {result:at}=await S('Target.attachToTarget',{targetId:tid,flatten:true});const sid=at.sessionId;
  await S('Page.enable',{},sid);await S('Runtime.enable',{},sid);
  await S('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:MOBILE},sid);
  await S('Page.navigate',{url:URLAPP},sid);await sleep(3500);
  const acts=JSON.parse(fs.readFileSync(process.argv[2]||'_acts.json','utf8'));
  for(const a of acts){
    if(a.js){await S('Runtime.evaluate',{expression:a.js,awaitPromise:true},sid);await sleep(a.wait||500);}
    if(a.eval){const r=await S('Runtime.evaluate',{expression:a.eval,returnByValue:true},sid);const v=r.result&&r.result.result&&r.result.result.value;console.log('EVAL '+(a.name||'')+': '+JSON.stringify(v));}
    if(a.shot){const sh=await S('Page.captureScreenshot',{format:'png',captureBeyondViewport:false},sid);if(sh.result&&sh.result.data){const f=path.join(OUT,a.shot);fs.writeFileSync(f,Buffer.from(sh.result.data,'base64'));console.log('SHOT '+a.shot+' '+fs.statSync(f).size);}else console.log('SHOTFAIL '+JSON.stringify(sh).slice(0,200));}
  }
  ws.close();edge.kill('SIGKILL');await sleep(300);
})().catch(e=>{console.error('ERR',e.stack||e.message);process.exit(1);});
