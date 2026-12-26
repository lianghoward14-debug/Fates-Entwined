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
    if(process.argv.includes('--companion')){
      const launch=async()=>{
        await js("document.querySelector('#title-companion')?.click()");
        assert.ok(await js("!!document.querySelector('#title-companion')"),await js("location.href+' '+document.body?.innerText.slice(0,150)"));
        for(let i=0;i<50 && !await js("!!document.querySelector('#game-companion[open]>div')");i++) await wait(100);
        await wait(300);
        assert.ok(await js("!!document.querySelector('#game-companion[open]>div').shadowRoot.querySelector('link').sheet"));
        await js("window.table=document.querySelector('#game-companion>div').shadowRoot;void 0");
      };
      const click=cmd=>js("Array.from(table.querySelectorAll('button')).find(b=>b.dataset.cmd==="+JSON.stringify(cmd)+").click()");
      const apply=()=>js("table.querySelector('form').requestSubmit()");
      const state=()=>js("JSON.parse(localStorage.getItem('tabletop.v2'))");
      const shot=async name=>fs.writeFileSync('android/build/'+name+'.jpg',Buffer.from((await send('Page.captureScreenshot',{format:'jpeg',quality:77,clip:{x:0,y:0,width:1698,height:784,scale:0.25}})).data,'base64'));
      fs.mkdirSync('android/build',{recursive:true});
      await launch();
      await js("window.cues=[];for(const k of ['playSfx','playCardSetAudio']){const original=window[k];window[k]=(...args)=>{cues.push(k==='playSfx'?args[0]:'set-'+args[0].id);return original(...args)}};void 0");
      await click('random');
      const roll=(await state()).roll;
      assert.ok(roll>=20 && roll<=120);
      await click('reset');assert.equal((await state()).remaining,roll);
      await click('random');assert.equal((await state()).remaining,180);
      await click('morale 0');
      await click('step -1');assert.equal(await js("table.querySelector('[name=morale]').value"),'199');
      await js("table.querySelector('[name=morale]').value=123");await apply();
      await click('cell 1');await wait(400);await shot('picker');
      await js("table.querySelectorAll('[name=side]')[1].click()");
      await click('place 63 1');await click('cell 1');await wait(250);await shot('edit');
      await js("table.querySelector('[name=fate]').value=12;table.querySelector('[name=counters]').value=2;table.querySelector('[name=track]').click();table.querySelector('[name=every]').value=3");await apply();
      await js("table.querySelector('.card').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))");
      assert.equal((await state()).board[1].fate,13);
      await click('undo');
      await js("table.querySelector('.card').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',isPrimary:true,pointerId:52,bubbles:true,composed:true}))");
      await wait(600);
      assert.equal((await state()).board[1].fate,13);
      await click('undo');
      await click('cell 1');await click('delete 1');
      assert.equal((await state()).board[1],null);
      await click('undo');assert.equal((await state()).board[1].fate,12);
      assert.ok(await js("cues.includes('set-63') && cues.includes('fateGain') && cues.includes('menuOpen')"));
      await click('status');await js("table.querySelector('summary').click()");await wait(100);await shot('status');await js("table.querySelector('summary').click()");await js("table.querySelectorAll('[name=side]')[1].click()");await apply();
      assert.equal((await state()).statuses[0].side,1);
      await click('status');
      await js("table.querySelector('[name=side]').click();table.querySelectorAll('summary')[1].click();table.querySelectorAll('.options')[1].children[2].click()");
      await apply();
      assert.equal((await state()).statuses[1].last,2);
      await click('call 0');await shot('categories');await click('category 0 bolster');
      const cards=(await state()).calls[0].ids;assert.equal(cards.length,3);
      await js("const fx=window.FateApprovedActivationSfx;const playCue=fx.play;fx.play=id=>{cues.push(id);return playCue(id)};void 0");
      await shot('offers');await click('recruit 0 '+cards[0]);await wait(300);await shot('recruit');await click('close');
      await click('call 0');await click('close');
      assert.equal(await js("cues.filter(x=>x==='support-call').length"),1);
      for(let turn=1;turn<=4;turn++){
        await click('end '+((turn-1)%2));
        assert.equal((await state()).statuses.length,turn===1?2:1);
        assert.equal(await js("!!table.querySelector('.due')"),turn===3);
      }
      await click('exit');await launch();
      assert.equal((await state()).morale[0],123);
      assert.equal((await state()).turn,5);
      assert.equal((await state()).board[1].tracker.elapsed,4);
      assert.equal(await js("table.querySelectorAll('.tokens b').length"),2);
      assert.equal((await state()).calls[0].chosen,cards[0]);
      for(const [slot,id] of [[9,'01'],[17,'09'],[18,'63'],[32,'11']]){await click('cell '+slot);await click('place '+id+' '+slot)}
      await wait(500);await shot('table');
      await click('exit');
      await js("(()=>{const s=JSON.parse(localStorage.getItem('tabletop.v2'));for(let i=0;i<12;i++)s.board[i]={...s.board[1],fate:i<10?i:i===10?12:100};localStorage.setItem('tabletop.v2',JSON.stringify(s))})()");
      await launch();
      assert.ok(await js("Array.from(table.querySelectorAll('.card strong text')).slice(0,12).every((t,i)=>t.textContent===String(i<10?i:i===10?12:100)&&getComputedStyle(t).fontFamily.includes('Georgia'))"));
      await shot('digits');
      fs.writeFileSync('android/build/badges.png',Buffer.from((await send('Page.captureScreenshot',{format:'png',clip:{x:132,y:270,width:410,height:420,scale:1}})).data,'base64'));
      console.log('Table, Fate, removal, undo, status, call, turn, manual morale and resume passed');
      return;
    }
    await js("startTutorial();void 0");
    for(let i=0;i<50 && !await js("!!document.getElementById('first-match-course')");i++) await wait(100);
    assert.ok(await js("!!document.getElementById('first-match-course') && !document.getElementById('tutorial-video-overlay')"),"First Match opens");
    console.log('Interactive tutorial opened');
    await send('Page.reload');
    await wait(1000);
    for (let i=0;i<150;i++) {
      if(await js("document.readyState==='complete' && window.__fateMenusWarmed && !document.getElementById('fate-loading-screen')").catch(()=>false)) break;
      await wait(250);
    }
    for (const challenger of [false,true]) {
    await js(challenger ? "USER_PROFILE.ownedCards={[CARDS[0].id]:3};showScreen('s-challenger');switchChTab('deckbuilder');void 0" : "showDeckBuilder();void 0");
    await wait(1000); await js("closeModal();void 0"); await wait(450);
    const point=await js(`(()=>{const r=document.querySelector('${challenger?'#s-challenger':'#s-deck'} .deck-gallery').shadowRoot.querySelector('.tile').getBoundingClientRect();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      return {x,y,scale:visualViewport.scale,hit:document.elementFromPoint(x,y)?.className}})()`);
    console.log(point);
    const touch=(type,touchPoints)=>send('Input.dispatchTouchEvent',{type,touchPoints});
    const tap=async(ms=45)=>{
      await touch('touchStart',[{x:point.x,y:point.y}]); await wait(ms); await touch('touchEnd',[]);
    };
    const len=()=>js(challenger?'_cdbCurrentDeckIds.length':'G.p1Deck.length');
    const before=await len();
    await tap(); await wait(500); assert.equal(await len(),before+1,'single tap');
    await tap(); await wait(60); await tap(); await wait(500);
    assert.equal(await len(),before+1,'double added a card');
    const detail=()=>js("document.getElementById('modal-title').textContent");
    const title=await detail(); assert.ok(title);
    await js("closeModal(); document.getElementById('modal-title').textContent=''");
    await wait(350); await tap(650); await wait(450);
    assert.equal(await detail(),title); assert.equal(await len(),before+1,'hold added a card');
    await js('closeModal()'); await wait(300);
    console.log('Tap, double tap and hold passed',challenger?'Challenger':'Title',title);
    if (!challenger) continue;
    const fingers=d=>[{x:point.x+160-d,y:point.y,id:1},{x:point.x+160+d,y:point.y,id:2}];
    await touch('touchStart',fingers(60));
    for(let d=70;d<=210;d+=10){
      const ratio=point.scale/await js('visualViewport.scale');
      await touch('touchMove',fingers(d).map(p=>({...p,x:p.x*ratio,y:p.y*ratio})));
      await wait(70);
    }
    await touch('touchEnd',[]); await wait(500);
    const scale=await js('visualViewport.scale');
    assert.ok(scale>point.scale*1.2,'pinch zoom');
    assert.equal(await len(),before+1);
    console.log('Touch smoke passed',title,scale);
    }
  } finally {
    child.kill(); server.close(); server.closeAllConnections();
    child.once('exit',()=>fs.rm(profile,{recursive:true,force:true,maxRetries:5},()=>{}));
  }
});
