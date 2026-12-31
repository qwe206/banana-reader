const fs = require('fs');
const http = require('http');
const assert = require('assert/strict');
// Run against a separate headless Edge instance on port 9333.
// Use a disposable browser profile: this test clears that origin's localStorage.
const root = require('path').resolve(__dirname, '..');
process.chdir(require('path').dirname(root));
const wav = Buffer.alloc(44 + 44100 * 2 * 3);
wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8,4); wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(44100,24); wav.writeUInt32LE(88200,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(wav.length - 44,40);
const server = http.createServer((req,res) => {
  if(req.url === '/tone.wav' || req.url === '/song2026.wav') { res.setHeader('Content-Type','audio/wav'); return res.end(wav); }
  if(req.url === '/index.js' || req.url === '/style.css') { res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'text/css'); return res.end(fs.readFileSync(root+req.url)); }
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><style>body{font-family:Arial,sans-serif;background:#edf0f3}#sheld{max-width:700px;margin:auto}button,input{font:inherit}#chat{height:70vh}.mes_text{line-height:1.9}</style></head><body><div id="extensions_settings"></div><div id="extensionsMenu"></div><div id="sheld"><div id="chat"><div class="mes" mesid="0"><div class="name_text">测试章节</div><div class="mes_text">'+('这是用于验证阅读器的示例文字。'.repeat(90))+'</div></div></div><form id="send_form"><textarea id="send_textarea"></textarea></form></div><script src="/index.js"></script></body></html>');
});
(async()=>{
await new Promise(r=>server.listen(9334,'127.0.0.1',r));
const tabs=await (await fetch('http://127.0.0.1:9333/json')).json();
const ws=new WebSocket(tabs[0].webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let n=0;const pending=new Map();const errors=[];
ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)} else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails); };
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++n; pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate',{url:'http://127.0.0.1:9334'});
await new Promise(r=>setTimeout(r,700));
await run('localStorage.clear()');
await send('Page.reload'); await new Promise(r=>setTimeout(r,500));
for(let attempt=0;attempt<30 && !await run('!!document.querySelector("#sf-ext-btn")');attempt++) await new Promise(r=>setTimeout(r,100));
assert.equal(await run('!!document.querySelector("#sf-ext-btn")'),true,JSON.stringify(errors));
await run('document.querySelector("#sf-ext-btn").click()');
await run("document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{transition:none!important;animation:none!important}</style>')");
assert.equal(await run('document.querySelector("#sf-settings h2").textContent'),'大番茄🍅');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
await run(fs.readFileSync(root+'/tests/page-turn-scenario.js','utf8'));
console.log(await run('checkPageTurn()'));
console.log('TIMINGS',await run('turnTestTimings'));
const timings = await run('turnTestTimings');
for(let i=0;i<timings.length;i+=4) for(let j=1;j<4;j++) assert.ok(timings[i+j].styleReads < timings[i].styleReads/2,'Consecutive turns reuse frozen styles');
fs.writeFileSync(root+'/.impeccable/review/page-turn-performance.json',JSON.stringify(timings,null,2));
const capture=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(root+'/.impeccable/review/page-turn.png',Buffer.from(capture.data,'base64'));
await run(`document.querySelector('#chat').dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true}))`);
await new Promise(r=>setTimeout(r,400));
assert.equal(await run('!!document.querySelector(".sf-turn-layer")'),false);
assert.equal(await run('document.querySelector("#sf-footer").lastElementChild.textContent.split("/")[0].trim()'),'1');

// Fold follows touch height and reverses tilt within a single curved gesture.
for (const heightFraction of [0.25,0.5,0.75]) {
 const shape=await run(`(()=>{const c=document.querySelector('#chat'),r=c.getBoundingClientRect(),x=r.left+r.width*.8,y=r.top+r.height*${heightFraction};const event=(type,dx,dy)=>c.dispatchEvent(new PointerEvent(type,{pointerId:9,pointerType:'touch',isPrimary:true,bubbles:true,clientX:x+dx,clientY:y+dy}));event('pointerdown',0,0);event('pointermove',-90,0);const flat=new DOMMatrix(document.querySelector('.sf-paper-back').style.transform);const anchor=parseFloat(document.querySelector('.sf-paper-cast').style.top);event('pointermove',-90,-60);const up=new DOMMatrix(document.querySelector('.sf-paper-back').style.transform);event('pointermove',-90,60);const down=new DOMMatrix(document.querySelector('.sf-paper-back').style.transform);event('pointermove',-90,0);const straight=new DOMMatrix(document.querySelector('.sf-paper-back').style.transform);event('pointercancel',-90,0);return {flat:flat.b,up:up.b,down:down.b,straight:straight.b,anchor,expected:r.height*${heightFraction}}})()`);
 assert.ok(Math.abs(shape.anchor-shape.expected)<1,'Fold starts at actual touch height');
 assert.ok(Math.abs(shape.flat)<0.001&&Math.abs(shape.straight)<0.001,'Horizontal drag folds evenly without corner bias');
 assert.ok(shape.up*shape.down<0,'Up/down finger arcs reverse the fold tilt');
 await new Promise(r=>setTimeout(r,400));
 assert.equal(await run('!!document.querySelector(".sf-turn-layer")'),false);
 assert.equal(await run('document.querySelector("#sf-footer").lastElementChild.textContent.split("/")[0].trim()'),'1');
}
console.log('PASS: three touch heights, upward/downward arcs, flattening and cancellation preserve page.');
await send('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false});
await new Promise(r=>setTimeout(r,400));
const sourceColumnLeft=await run('document.querySelector("#chat .sf-active").getBoundingClientRect().left');
await run(`(()=>{const c=document.querySelector('#chat'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:2,pointerType:'touch',isPrimary:true,bubbles:true,clientX:r.width*.8,clientY:r.height*.5}));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:2,pointerType:'touch',isPrimary:true,bubbles:true,clientX:r.width*.45,clientY:r.height*.5}));})()`);
assert.ok(Math.abs(await run('document.querySelector(".sf-chat-clone .sf-active").getBoundingClientRect().left')-sourceColumnLeft)<1,'Desktop snapshot column remains centered');
const desktop=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(root+'/.impeccable/review/page-turn-desktop.png',Buffer.from(desktop.data,'base64'));
assert.deepEqual(errors,[]);console.log('PASS: 16 forward/backward turns preserve colors, indent, card layout and pseudo-elements; live page unchanged.');
await run(`document.querySelector('#chat').dispatchEvent(new PointerEvent('pointercancel',{pointerId:2,pointerType:'touch',isPrimary:true,bubbles:true}))`);
await new Promise(r=>setTimeout(r,400));
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click();const c=document.querySelector('#chat');c.querySelectorAll('.mes').forEach(n=>n.remove());for(let i=0;i<5;i++){const m=document.createElement('div');m.className='mes';m.setAttribute('mesid',String(i));m.innerHTML='<div class="mes_block"><div class="mes_text"><p>第'+i+'层：颜色与缩进保留。</p></div></div>';c.append(m)}document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click()`);
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
await new Promise(r=>setTimeout(r,1600));
for(let i=0;i<3;i++){
 const check=await run(`(()=>{const messages=[...document.querySelectorAll('#chat .mes')],a=messages.indexOf(document.querySelector('#chat .sf-active'));return {a,neighbors:messages.filter(m=>m.classList.contains('sf-preload')).map(m=>messages.indexOf(m))}})()`);
 assert.deepEqual(check.neighbors,[check.a-1,check.a+1].filter(n=>n>=0&&n<5));
 const reads=await run(`(()=>{const native=window.getComputedStyle;let count=0;window.getComputedStyle=function(...args){count++;return native.apply(this,args)};document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));window.getComputedStyle=native;return count})()`);
 // Two additional visibility reads count prose on the newly selected chapter.
 assert.ok(reads<=32,'Idle preparation avoids message style reads on first turn: '+reads);
 await new Promise(r=>setTimeout(r,1600));
}
console.log('PASS: idle warmup reused; moving previous/next layer window verified across three chapters.');
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-tab="pref"]').click();const el=document.querySelector('[name="fastTurn"]');el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#sf-settings').close()`);
assert.equal(await run('document.querySelectorAll("#chat .sf-preload").length'),0);
const fast=await run(`(()=>{const native=window.getComputedStyle;let count=0;window.getComputedStyle=function(...args){count++;return native.apply(this,args)};document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));window.getComputedStyle=native;return {count,clone:!!document.querySelector('.sf-chat-clone'),frozen:document.querySelectorAll('.sf-chat-clone [data-sf-snapshot]').length}})()`);
assert.equal(fast.clone,true);assert.equal(fast.frozen,0);assert.ok(fast.count<10);
await new Promise(r=>setTimeout(r,450));
assert.equal(await run('!!document.querySelector(".sf-turn-layer")'),false);
await send('Page.reload');await new Promise(r=>setTimeout(r,600));
assert.equal(await run('document.querySelector("[name=fastTurn]").checked'),true);
await run(`document.querySelector('#sf-ext-btn').click();const el=document.querySelector('[name="fastTurn"]');el.checked=false;el.dispatchEvent(new Event('change',{bubbles:true}))`);
assert.equal(await run('JSON.parse(localStorage.st_folio_reader_v1).fastTurn'),false);
assert.deepEqual(errors,[]);
console.log('PASS: fast mode skips frozen styles/preload, animation cleans up, preference persists and can be disabled.');
await send('Browser.close');server.close();ws.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});

