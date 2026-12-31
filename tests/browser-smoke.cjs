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
assert.equal(await run('!!document.querySelector("#sf-ext-btn")'),true,JSON.stringify(errors));
await run('document.querySelector("#sf-ext-btn").click()');
await run("document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{transition:none!important;animation:none!important}</style>')");
assert.equal(await run('document.querySelector("#sf-settings h2").textContent'),'大番茄🍅');
fs.mkdirSync('folio-reader/.impeccable/review',{recursive:true});
for (const [name,width,height] of [['desktop',1440,960],['mobile',390,844],['narrow',320,740]]) {
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 await run('document.querySelector("[data-tab=music]").click()');
 assert.equal(await run('document.querySelector("#sf-settings").scrollWidth <= document.querySelector("#sf-settings").clientWidth'),true);
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`folio-reader/.impeccable/review/${name}.png`,Buffer.from(shot.data,'base64'));
}
await run(`document.querySelector('#sf-mu-query').value='http://127.0.0.1:9334/song2026.wav';document.querySelector('#sf-mu-import-link').click()`);
await new Promise(r=>setTimeout(r,350));
assert.equal(await run('document.querySelector("#sf-mu-cnt").textContent'),'1');
assert.equal(await run('document.querySelector("#sf-mu-play").getAttribute("aria-label")'),'暂停');
await run('window.originalMusicRow=document.querySelector(".sf-mu-row");document.querySelector("#sf-mu-play").click()');
await new Promise(r=>setTimeout(r,80));
assert.equal(await run('document.querySelector(".sf-mu-row")===window.originalMusicRow'),true);
await run('document.querySelector("#sf-mu-play").click()');
await run('document.querySelector("#sf-wand-entry").remove()');
await new Promise(r=>setTimeout(r,80));
assert.equal(await run('!!document.querySelector("#sf-wand-entry")'),true);
await run('document.querySelector("#sf-mu-mode").click()');
assert.equal(await run('JSON.parse(localStorage.st_folio_music_v1).mode'),'one');
await run('document.querySelector("#sf-mu-clear-btn").click()');
assert.equal(await run('document.querySelector("#sf-mu-cnt").textContent'),'0');
await run(`(async()=>{const b=await (await fetch('/tone.wav')).blob();const dt=new DataTransfer();dt.items.add(new File([b],'本地测试.wav',{type:'audio/wav'}));const el=document.querySelector('#sf-mu-file');el.files=dt.files;el.dispatchEvent(new Event('change'));})()`);
await new Promise(r=>setTimeout(r,300));
assert.equal(await run('document.querySelector("#sf-mu-cnt").textContent'),'1');
await send('Page.reload'); await new Promise(r=>setTimeout(r,500));
assert.equal(await run('document.querySelector("#sf-mu-cnt").textContent'),'1');
await run('document.querySelector("#sf-ext-btn").click();document.querySelector("[data-tab=music]").click();document.querySelector(".sf-mu-row").click()');
await run("document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{transition:none!important;animation:none!important}</style>')");
await new Promise(r=>setTimeout(r,300));
assert.equal(await run('document.querySelector("#sf-mu-play").getAttribute("aria-label")'),'暂停');
await run('document.querySelector(".sf-mu-row-act").click()');
assert.equal(await run('document.querySelector("#sf-mu-cnt").textContent'),'0');
for(const i of [0,4]){
 await run(`document.querySelector('[data-tab=color]').click();document.querySelector('[data-theme="${i}"]').click();document.querySelector('[data-tab=music]').click()`);
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`folio-reader/.impeccable/review/theme-${i}.png`,Buffer.from(shot.data,'base64'));
}
await run('document.querySelector("[data-act=toggle-mode]").click()');
assert.equal(await run('document.body.classList.contains("sf-reading")'),true);
// Simulate a host theme that hides icons until hover; first tap must reveal all controls.
await run(`document.head.insertAdjacentHTML('beforeend', '<style>#top-bar{position:fixed;top:0;left:0;right:0;height:44px}#top-settings-holder{position:fixed;top:0;left:0;right:0;height:44px;justify-content:center}#top-settings-holder .drawer{display:flex;align-items:center}#top-settings-holder .drawer-toggle{display:none}#top-settings-holder .drawer-icon{opacity:0;visibility:hidden;transform:translateY(-50px)}#top-settings-holder .drawer-icon::before{content:"☰";opacity:0;visibility:hidden}</style>');document.body.insertAdjacentHTML('beforeend','<div id="top-bar"></div><div id="top-settings-holder"><div class="drawer"><button class="drawer-toggle" aria-label="测试顶栏按钮"><i class="drawer-icon closedIcon"></i></button></div></div>')`);
await run(`document.querySelector('#chat').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:120,clientY:20}))`);
assert.equal(await run('document.body.classList.contains("sf-top-open")'),true);
assert.deepEqual(await run(`(()=>{const el=document.querySelector('.drawer-icon');const s=getComputedStyle(el);const p=getComputedStyle(el,'::before');return [s.opacity,s.visibility,p.opacity,p.visibility,getComputedStyle(el.parentElement).display]})()`),['1','visible','1','visible','flex']);
let shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('folio-reader/.impeccable/review/top-first-tap.png',Buffer.from(shot.data,'base64'));
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-tab=color]').click()`);
const bgBefore = await run('getComputedStyle(document.documentElement).getPropertyValue("--sf-ui-bg")');
await run(`const picker=document.querySelector('[name=accent]');picker.value='#278050';picker.dispatchEvent(new Event('input',{bubbles:true}))`);
assert.equal(await run('getComputedStyle(document.documentElement).getPropertyValue("--sf-accent")'),'#278050');
assert.equal(await run('getComputedStyle(document.documentElement).getPropertyValue("--sf-ui-bg")'),bgBefore);
assert.equal(await run('getComputedStyle(document.querySelector(".sf-mode-pill")).color'),'rgb(229, 160, 150)');
for(const [name,width,height] of [['color-desktop',1440,960],['color-mobile',390,844]]){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const image=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`folio-reader/.impeccable/review/${name}.png`,Buffer.from(image.data,'base64'));
}
await send('Page.reload'); await new Promise(r=>setTimeout(r,500));
assert.equal(await run('getComputedStyle(document.documentElement).getPropertyValue("--sf-accent")'),'#278050');
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act=reset-accent]').click()`);
assert.equal(await run('JSON.parse(localStorage.st_folio_reader_v1).accent'),null);
assert.notEqual(await run('getComputedStyle(document.documentElement).getPropertyValue("--sf-accent")'),'#278050');
await run(`document.querySelector('[data-theme="0"]').click();document.querySelector('[data-act=toggle-mode]').click();document.querySelector('#sf-ext-btn').click()`);
assert.equal(await run('getComputedStyle(document.querySelector(".sf-mode-pill")).color'),'rgb(180, 85, 73)');
assert.deepEqual(errors,[]);
await run(`window.appearanceWrites=0;window.originalSetProperty=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(k,...args){if(this===document.documentElement.style&&k==='--sf-paper')window.appearanceWrites++;return window.originalSetProperty.call(this,k,...args)};var slider=document.querySelector('[name=sideSpace]');for(const value of [28,30,32,34]){slider.value=value;slider.dispatchEvent(new Event('input',{bubbles:true}))}`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run('appearanceWrites'),1);
await run(`CSSStyleDeclaration.prototype.setProperty=window.originalSetProperty;var slider=document.querySelector('[name=sideSpace]');slider.value=36;slider.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-act="toggle-mode"]').click()`);
assert.equal(await run('JSON.parse(localStorage.st_folio_reader_v1).sideSpace'),36);
assert.equal(await run('document.body.classList.contains("sf-reading")'),false);
assert.deepEqual(errors,[]);
console.log('PASS: reader/music regression; first-tap toolbar icons; custom accent, unchanged panel background, persistence/reset, light/dark red exit; no runtime exceptions.');
await send('Browser.close');server.close();ws.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});
