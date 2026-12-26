// Run against staged assets using a separate disposable Chromium profile.
const fs=require('node:fs'), http=require('node:http'), cp=require('node:child_process');
const assert=require('node:assert/strict');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const base='android/app/src/main/assets/', media='android/gameassets/src/main/assets/';
const files=new Map(fs.readFileSync(base+'game-paths.txt','utf8').split('\n').map(p=>[p.toLowerCase(),fs.existsSync(base+p)?base+p:media+p]));
const server=http.createServer((req,res)=>{
  const file=files.get(decodeURIComponent(req.url.split('?')[0].slice(1)).toLowerCase());
  if(!file) return res.writeHead(404).end();
  const type={js:'text/javascript',mjs:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',mp3:'audio/mpeg'};
  res.setHeader('Content-Type',type[file.split('.').pop()]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
  const profile=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'fate-touch-'));
  const child=cp.spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    ['--user-data-dir='+profile,'--headless','--no-first-run','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--remote-debugging-pipe','about:blank'],
    {windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  let seq=0,buffer='',sessionId;
  const pending=new Map();
  child.stdio[4].setEncoding('utf8').on('data',s=>{
    const parts=(buffer+s).split('\0'); buffer=parts.pop();
    for(const part of parts){
      const msg=JSON.parse(part);
      pending.get(msg.id)?.(msg); pending.delete(msg.id);
    }
  });
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      const id=++seq;
      const t=setTimeout(()=>reject(Error('Timeout '+method)),15000);
      pending.set(id,m=>{clearTimeout(t);if(m.error)reject(Error(method+" "+params.expression+" "+m.error.message));else resolve(m.result)});
      child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
    });
  }
  async function js(expression){
    const r=await send('Runtime.evaluate',{expression,returnByValue:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception.description);
    return r.result.value;
  }
  try {
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    ({sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}));
    await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:2,mobile:true});
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('fate_reset_v9_playerdata_done','1')"});
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/index.html?soloNoSw=1'});
    await wait(4500);
    for(let i=0;i<60 && !await js('document.readyState==="complete" && typeof showDeckBuilder==="function"').catch(()=>false);i++) await wait(200);
    await js('showDeckBuilder();void 0');
    await wait(1000); await js("closeModal();void 0"); await wait(450);
    const point=await js(`(()=>{const r=document.querySelector('#s-deck .deck-gallery').shadowRoot.querySelector('.tile').getBoundingClientRect();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      return {x,y,scale:visualViewport.scale,hit:document.elementFromPoint(x,y)?.className}})()`);
    console.log(point);
    await js("window.events=[];for(const k of ['pointerdown','click','contextmenu','pointercancel'])window.addEventListener(k,e=>events.push([k,e.pointerType,e.clientX,e.clientY,e.composedPath()[0].className]),true);void 0");
    const touch=(type,touchPoints)=>send('Input.dispatchTouchEvent',{type,touchPoints});
    const tap=async(ms=45)=>{
      await touch('touchStart',[{x:point.x,y:point.y}]); await wait(ms); await touch('touchEnd',[]);
    };
    const len=()=>js('G.p1Deck.length');
    const before=await len();
    await tap(); await wait(500); console.log(await js("events")); assert.equal(await len(),before+1,'single tap');
    await tap(); await wait(60); await tap(); await wait(500);
    assert.equal(await len(),before+1,'double added a card');
    const detail=()=>js("document.getElementById('modal-title').textContent");
    const title=await detail(); assert.ok(title);
    await js("closeModal(); document.getElementById('modal-title').textContent=''");
    await wait(350); await tap(650); await wait(450);
    assert.equal(await detail(),title); assert.equal(await len(),before+1,'hold added a card');
    await js('closeModal()'); await wait(300);
    const fingers=d=>[{x:point.x+160-d,y:point.y,id:1},{x:point.x+160+d,y:point.y,id:2}];
    await touch('touchStart',fingers(60));
    for(let d=70;d<=160;d+=10){await touch('touchMove',fingers(d));await wait(25)}
    await touch('touchEnd',[]); await wait(500);
    const scale=await js('visualViewport.scale');
    assert.ok(scale>point.scale*1.2,'pinch zoom');
    assert.equal(await len(),before+1);
    console.log('Touch smoke passed',title,scale);
  } finally {
    child.kill(); server.close(); server.closeAllConnections();
    child.once('exit',()=>fs.rm(profile,{recursive:true,force:true,maxRetries:5},()=>{}));
  }
});
