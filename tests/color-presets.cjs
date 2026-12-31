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

await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-theme="5"]').click();const accent=document.querySelector('[name="accent"]');accent.value='#f3ce64';accent.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#sf-preset-name').value='黑底暖黄';document.querySelector('[data-act="save-colors"]').click()`);
const saved=await run(`JSON.parse(localStorage.st_folio_color_presets_v1)`);
assert.equal(saved.length,1);
assert.deepEqual({name:saved[0].name,paper:saved[0].paper,ink:saved[0].ink,accent:saved[0].accent},{name:'黑底暖黄',paper:'#141517',ink:'#b9bec6',accent:'#f3ce64'});
await run(`document.querySelector('[data-theme="0"]').click()`);
assert.equal(await run('JSON.parse(localStorage.st_folio_reader_v1).accent'),null,'Built-in theme restores automatic accent');
await run(`document.querySelector('[data-color-preset]').click()`);
assert.equal(await run(`getComputedStyle(document.documentElement).getPropertyValue('--sf-accent')`),'#f3ce64');
assert.equal(await run(`document.querySelector('[name="paper"]').value`),'#141517');
assert.equal(await run(`document.querySelector('[data-color-preset]').getAttribute('aria-pressed')`),'true');
await send('Page.reload');await new Promise(r=>setTimeout(r,600));
await run(`document.querySelector('#sf-ext-btn').click()`);
assert.equal(await run(`document.querySelectorAll('[data-color-preset]').length`),1,'Saved palette survives reload');
assert.equal(await run(`document.querySelector('[data-color-preset] span').textContent`),'黑底暖黄');
assert.equal(await run(`getComputedStyle(document.documentElement).getPropertyValue('--sf-accent')`),'#f3ce64');
// Further changes cannot mutate the saved palette; names remain text.
await run(`document.querySelector('[name="accent"]').value='#ff5500';document.querySelector('[name="accent"]').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#sf-preset-name').value='黑底暖黄';document.querySelector('[data-act="save-colors"]').click()`);
assert.equal(await run(`JSON.parse(localStorage.st_folio_color_presets_v1).length`),1,'Duplicate names never overwrite saved colors');
assert.equal(await run(`JSON.parse(localStorage.st_folio_color_presets_v1)[0].accent`),'#f3ce64');
await run(`document.querySelector('#sf-preset-name').value='<b>暖橙</b>';document.querySelector('[data-act="save-colors"]').click()`);
assert.equal(await run(`document.querySelectorAll('[data-color-preset]')[1].querySelector('span').textContent`),'<b>暖橙</b>');
assert.equal(await run(`document.querySelectorAll('[data-color-preset] span b').length`),0);
await run(`document.querySelector('[data-color-preset]').click()`);
for(const [name,width,height] of [['preset-desktop',1440,960],['preset-mobile',390,844]]) {
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 await run(`document.querySelector('#sf-preset-name').scrollIntoView({block:'center'})`);
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(root+'/.impeccable/review/'+name+'.png',Buffer.from(shot.data,'base64'));
 assert.ok(await run(`(()=>{const r=document.querySelector('#sf-preset-name').getBoundingClientRect();const d=document.querySelector('#sf-settings').getBoundingClientRect();return r.width>50&&r.left>=d.left&&r.right<=d.right})()`));
}
// Storage failures must not claim success or discard the in-memory list.
await run(`window.originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='st_folio_color_presets_v1')throw new Error('Quota');return originalStorageSet.call(this,k,v)};document.querySelector('#sf-preset-name').value='失败的预设';document.querySelector('[data-act="save-colors"]').click()`);
assert.equal(await run(`document.querySelectorAll('[data-color-preset]').length`),2);
assert.ok((await run(`document.querySelector('#sf-preset-status').textContent`)).includes('未能保存'));
await run(`Storage.prototype.setItem=originalStorageSet;document.querySelector('[data-delete-color-preset]').click()`);
assert.equal(await run(`JSON.parse(localStorage.st_folio_color_presets_v1).length`),1);
assert.equal(await run(`getComputedStyle(document.documentElement).getPropertyValue('--sf-accent')`),'#f3ce64','Deleting a saved preset does not change current colors');
await send('Page.reload');await new Promise(r=>setTimeout(r,600));
assert.equal(await run(`document.querySelectorAll('[data-color-preset]').length`),1);
// Bad persisted records are ignored while valid records remain usable.
await run(`const entries=JSON.parse(localStorage.st_folio_color_presets_v1);localStorage.st_folio_color_presets_v1=JSON.stringify([...entries,null,{id:'bad',name:'坏数据',paper:'red',ink:'#ffffff',accent:'#000000'}])`);
await send('Page.reload');await new Promise(r=>setTimeout(r,600));
assert.equal(await run(`document.querySelectorAll('[data-color-preset]').length`),1);
assert.deepEqual(errors,[]);
console.log('PASS: named black/yellow palette; exact restore; built-in reset; reload; independent snapshots; duplicate/name escaping; storage errors; delete persistence; invalid records; desktop/mobile layout.');
await send('Browser.close');server.close();ws.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});
