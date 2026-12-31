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

await run(`document.head.insertAdjacentHTML('beforeend','<style>:root{--SmartThemeBorderColor:transparent;--SmartThemeBlurTintColor:rgb(12,34,56)}#top-bar,.native-panel{border:1px solid var(--SmartThemeBorderColor);background:var(--SmartThemeBlurTintColor);color:rgb(70,80,90)}#qr--bar .qr--button{border:1px solid transparent;color:rgb(90,80,70);background:rgb(30,40,50)}</style>');document.body.insertAdjacentHTML('beforeend','<div id="top-bar"></div><div id="top-settings-holder"><div class="native-panel">Native settings</div></div><div id="qr--bar"><button class="qr--button">QR</button></div>');document.querySelector('#send_form').insertAdjacentHTML('beforeend','<button type="button" id="send_but">Send</button>');document.querySelector('.mes').setAttribute('mesid','2');const text=document.querySelector('.mes_text');const block=document.createElement('div');block.className='mes_block';text.before(block);block.append(text);document.querySelector('.mes_text').textContent='用于分页回归测试的长文本。'.repeat(1500)`);
const nativeColors=()=>run(`['#top-bar','.native-panel','.qr--button'].map(sel=>{const s=getComputedStyle(document.querySelector(sel));return [s.borderTopColor,s.backgroundColor,s.color]})`);
const baseline=await nativeColors();
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-flip="none"]').click();document.querySelector('[data-act="toggle-mode"]').click();document.body.classList.add('sf-top-open','sf-bot-open')`);
assert.deepEqual(await nativeColors(),baseline,'Native ST borders and colors stay unchanged in reader mode');
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[name="accent"]').value='#ff0000';document.querySelector('[name="accent"]').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#sf-settings').close()`);
assert.deepEqual(await nativeColors(),baseline,'Reader accent does not recolor native controls');
await run(`document.body.classList.remove('sf-top-open','sf-bot-open');
const frame=document.createElement('iframe');frame.style.cssText='width:100%;height:240px;border:0';
frame.srcdoc='<body style="margin:0;height:800px"><button onclick="this.textContent=123">按钮</button><div style="height:600px">前端内容</div></body>';
document.querySelector('#chat .sf-active .mes_text').prepend(frame)`);
await new Promise(r=>setTimeout(r,450));
const framePage=()=>run(`parseInt(document.querySelector('#sf-footer').lastElementChild.textContent)`);
const tapReader=(x,y)=>run(`(()=>{const chat=document.querySelector('#chat'),r=chat.getBoundingClientRect();
chat.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*${x},clientY:r.top+r.height*${y}}))})()`);
const bars=()=>run(`[document.body.classList.contains('sf-top-open'),document.body.classList.contains('sf-bot-open')]`);
await tapReader(.5,.98);
assert.deepEqual(await bars(),[false,true]);
const coords=await run(`(()=>{const r=frame.getBoundingClientRect();return {x:r.left+r.width*.85,y:r.top+150,w:r.width}})()`);
await run('frame.contentDocument.querySelector("button").click()');
assert.equal(await run('frame.contentDocument.querySelector("button").textContent'),'123');
assert.equal(await framePage(),1);
assert.deepEqual(await bars(),[false,true]);
const {x,y,w}=coords;
await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
for(const f of [.06,.15,.35,.55]) await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-w*f,y}]});
await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await new Promise(r=>setTimeout(r,250));
assert.equal(await framePage(),2,'Horizontal swipe inside iframe turns exactly one page');
assert.deepEqual(await bars(),[false,false]);
await tapReader(.5,.02);
assert.deepEqual(await bars(),[true,false]);
await tapReader(.15,.5);
assert.equal(await framePage(),1);
assert.deepEqual(await bars(),[false,false]);
await new Promise(r=>setTimeout(r,100));
await tapReader(.5,.98);
assert.deepEqual(await bars(),[false,true]);
await run(`document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`);
assert.equal(await framePage(),2);
assert.deepEqual(await bars(),[false,false]);
console.log('PASS: swipe, side tap and keyboard turn immediately and close reader bars.');
const waitLayout=()=>new Promise(r=>setTimeout(r,300));
const swipeBlock=async(sel,vertical)=>{
 const r=await run(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {x:r.left+r.width*.8,y:r.top+r.height*.72,w:r.width}})()`);
 const dispatch=(type,f)=>send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x-(vertical?0:r.w*f),y:r.y-(vertical?300*f:0)}]});
 await dispatch('touchStart',0);
 for(const f of [.06,.15,.35,.55]) await dispatch('touchMove',f);
 await dispatch('touchEnd',0);
 await waitLayout();
};
await run(`document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
const space=document.createElement('div');space.style.height=Math.floor(frame.closest('.mes_block').clientHeight*.55)+'px';frame.before(space);
frame.style.height='60px';frame.contentDocument.body.style.height='3000px'`);
await waitLayout();
await run("frame.style.height='3000px'");
await waitLayout();
assert.equal(await framePage(),2,'Reader follows enlarged frame');
await swipeBlock('#chat iframe',true);
assert.ok(await run('frame.contentWindow.scrollY>0'),'Frame scrolls vertically');
assert.equal(await framePage(),2);
await run(`frame.style.height='60px'`);
await waitLayout();
assert.equal(await framePage(),1);
await run(`const disclosure=document.createElement('details');disclosure.id='test-disclosure';disclosure.innerHTML='<summary>展开</summary><div style="height:3000px">内容</div><span>末尾</span>';frame.before(disclosure)`);
await waitLayout();
await run("disclosure.querySelector('summary').click()");
await waitLayout();
assert.equal(await framePage(),2,'Reader follows expanded disclosure');
assert.ok(await run('disclosure.clientHeight<=disclosure.closest(".mes_block").clientHeight && disclosure.scrollHeight>3000'));
await swipeBlock('#test-disclosure',true);
assert.equal(await framePage(),2);
assert.ok(await run('disclosure.scrollTop>0'),'Vertical swipe scrolls inside disclosure');
const setFlip=mode=>run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-flip="${mode}"]').click();document.querySelector('#sf-settings').close()`);
await setFlip('curl');
await waitLayout();
assert.ok(await run(`(()=>{
 const y=disclosure.scrollTop;
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
 return y>0 && document.querySelector('.sf-chat-clone details')?.scrollTop===y;
})()`),'Turn animation preserves scroll offset');
await new Promise(r=>setTimeout(r,450));
await setFlip('none');
await run("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))");
await waitLayout();
await swipeBlock('#test-disclosure',false);
assert.equal(await framePage(),3,'Horizontal swipe still turns');
await run("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));disclosure.scrollTop=0;disclosure.querySelector('summary').click()");
await waitLayout();
assert.equal(await framePage(),1,'Fold returns to original page');
await run('disclosure.remove();space.remove()');
console.log('PASS: expanded frame and disclosure follow pagination and scroll independently.');
await run('frame.remove()');
console.log('PASS: iframe button works and touch swipe turns a page.');
await run(`document.body.classList.remove('sf-top-open','sf-bot-open');for(let i=0;i<200;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`);
await new Promise(r=>setTimeout(r,500));
const position=()=>run(`({id:document.querySelector('#chat .sf-active').getAttribute('mesid'),page:document.querySelector('#sf-footer').lastElementChild.textContent,scroll:document.querySelector('#chat .sf-active .mes_text').parentElement.scrollLeft})`);
const before=await position();
assert.ok(Number(before.page.split('/')[0].trim())>1,'Fixture reached a later page');
assert.equal(before.page.split('/')[0].trim(),before.page.split('/')[1].trim(),'Fixture reached last page');
await run(`document.querySelector('#send_textarea').value='继续';document.querySelector('#send_but').click()`);
await new Promise(r=>setTimeout(r,500));
assert.deepEqual(await position(),before,'Sending before any reply keeps current last page');
await run(`document.querySelector('#chat').insertAdjacentHTML('beforeend','<div class="mes" mesid="3"><div class="mes_text">用户新消息</div></div><div class="mes" mesid="4"><div class="mes_text">AI 回复</div></div>')`);
await new Promise(r=>setTimeout(r,500));
assert.deepEqual(await position(),before,'New messages do not reset the page');
await run(`const old=document.querySelector('#chat .sf-active');old.replaceWith(old.cloneNode(true))`);
await new Promise(r=>setTimeout(r,500));
assert.deepEqual(await position(),before,'Host replacing the same message preserves its page');
assert.deepEqual(errors,[]);
console.log('PASS: native theme isolation, accent isolation, delayed send, appended replies, replaced message retains last page.');



// Native drawers overlay the reader without toggling its root layout.
await run(`document.body.insertAdjacentHTML('beforeend','<div id="rightNavHolder"><div class="drawer-content" id="character-panel">角色列表</div></div>')`);
await run(`window.modeChanges=0;window.modeObserver=new MutationObserver(records=>{modeChanges+=records.length});modeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});modeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','style']})`);
for(let i=0;i<3;i++) {
 await run(`document.querySelector('#character-panel').classList.add('openDrawer')`);
 await new Promise(r=>setTimeout(r,100));
 assert.equal(await run(`document.body.classList.contains('sf-reading')`),true,'Opening native drawer keeps reader CSS');
 assert.equal(await run(`document.documentElement.style.getPropertyValue('height')`),'100dvh','Opening native drawer keeps root height');
 await run(`window.dispatchEvent(new Event('resize'));document.querySelector('#chat .sf-active .mes_text').append(document.createTextNode(' '))`);
 await new Promise(r=>setTimeout(r,100));
 assert.equal((await position()).page,before.page,'Native layout cannot clamp the saved reader page');
 await run(`document.querySelector('#character-panel').classList.remove('openDrawer')`);
 await new Promise(r=>setTimeout(r,150));
 assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
 assert.deepEqual(await position(),before,'Closing character drawer restores chapter/page/scroll');
}
await run(`for(const root of ['#top-settings-holder','#top-bar']){const panel=document.createElement('div');panel.className='drawer-content';document.querySelector(root).append(panel);panel.classList.add('openDrawer');panel.classList.remove('openDrawer')}`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run('modeChanges'),0,'Opening/closing top and character drawers never writes root mode or layout');
await run('modeObserver.disconnect()');
console.log('PASS: top and character drawers keep reader mode, root layout and page stable without mode mutations.');
// Model a character-card renderer that redraws when its message's class changes.
await run(`window.cardRenders=0;const message=document.querySelector('#chat .sf-active');window.cardObserver=new MutationObserver(()=>{if(++window.cardRenders<30)message.querySelector('.mes_text').append(document.createTextNode(' '))});window.cardObserver.observe(message,{attributes:true,attributeFilter:['class']});message.querySelector('.mes_text').append(document.createTextNode(' '))`);
await new Promise(r=>setTimeout(r,800));
assert.equal(await run('cardRenders'),0,'Content updates must not rewrite unchanged message classes and trigger card render loops');
await run('cardObserver.disconnect()');
console.log('PASS: character-card attribute observer does not enter a render loop after a content update.');

await run(`window.testMessage={swipe_id:0,mes:'版本一：去海边',swipes:['版本一：去海边','<style>hidden</style><b>版本二：登山</b>','版本三：回家']};window.testChat=[null,null,window.testMessage];window.testContext={chat:window.testChat};window.SillyTavern={getContext:()=>window.testContext};const mes=document.querySelector('#chat .sf-active');mes.insertAdjacentHTML('beforeend','<button class="swipe_left"></button><button class="swipe_right"></button><div class="mes_buttons"><button class="extraMesButtonsHint">菜单</button><button class="mes_edit">编辑</button></div>');window.swipeClicks=[];for(const direction of ['left','right'])mes.querySelector('.swipe_'+direction).onclick=()=>{window.swipeClicks.push(direction);window.testMessage.swipe_id+=direction==='right'?1:-1;window.testMessage.mes=window.testMessage.swipes[window.testMessage.swipe_id]};document.querySelector('#sf-info-btn').click()`);
assert.deepEqual(await run(`Array.from(document.querySelectorAll('#sf-info .sf-info-btns button'),b=>b.textContent.trim())`),['上一条','下一条','消息菜单','编辑消息']);
await run(`document.querySelector('[data-swipe]').click()`);
assert.equal(await run('testMessage.swipe_id'),0,'Opening previews never switches');
assert.equal(await run(`document.querySelector('#sf-versions').open`),true);
assert.equal(await run(`document.querySelector('#sf-versions [data-version="1"] span').textContent`),'版本二：登山');
assert.equal(await run(`document.querySelectorAll('#sf-versions .sf-dir-item').length`),3);
assert.equal(await run(`document.querySelector('#sf-versions [aria-current]').dataset.version`),'0');
// Capture both viewport sizes for layout review.
for (const [label,width,height] of [['desktop',1440,960],['mobile',390,844]]) {
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const image=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync(root+'/.impeccable/review/version-'+label+'.png',Buffer.from(image.data,'base64'));
 assert.ok(await run(`(()=>{const d=document.querySelector('#sf-versions').getBoundingClientRect();return d.left>=0&&d.right<=innerWidth&&d.top>=0&&d.bottom<=innerHeight})()`));
}
await run(`document.querySelector('#sf-versions [data-version="2"]').click()`);
for(let attempt=0;attempt<40 && await run("document.querySelector('#sf-versions').open");attempt++) await new Promise(r=>setTimeout(r,100));
assert.equal(await run('testMessage.swipe_id'),2,'Legacy fallback reaches selected third version');
assert.deepEqual(await run('swipeClicks'),['right','right']);
assert.equal(await run(`document.querySelector('#sf-versions').open`),false);
// Modern direct API must receive the selected message and a bounded existing ID.
await run(`window.apiCalls=[];testContext.swipe={isAllowed:()=>true,to:async (event,direction,opts)=>{apiCalls.push({direction,id:opts.forceMesId,target:opts.forceSwipeId});await new Promise(r=>setTimeout(r,100));testMessage.swipe_id=opts.forceSwipeId;testMessage.mes=testMessage.swipes[opts.forceSwipeId]}};document.querySelector('#sf-info-btn').click();document.querySelector('[data-swipe]').click();document.querySelector('#sf-versions [data-version="0"]').click();document.querySelector('#sf-versions [data-version="1"]').click()`);
await new Promise(r=>setTimeout(r,300));
assert.deepEqual(await run('apiCalls'),[{direction:'left',id:2,target:0}],'Double click cannot start a second switch');
assert.equal(await run('testMessage.swipe_id'),0);
await run(`document.querySelector('#sf-info-btn').click();document.querySelector('[data-swipe]').click();document.querySelector('#sf-versions [data-version="0"]').click()`);
await new Promise(r=>setTimeout(r,60));
assert.equal(await run('apiCalls.length'),1,'Choosing current version does not switch');
// Failure must leave a usable picker and preserve host state.
await run(`testContext.swipe.isAllowed=()=>false;document.querySelector('#sf-info-btn').click();document.querySelector('[data-swipe]').click();document.querySelector('#sf-versions [data-version="1"]').click()`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run('testMessage.swipe_id'),0);
assert.equal(await run(`document.querySelector('#sf-versions').open`),true);
assert.ok((await run(`document.querySelector('#sf-versions [data-version-status]').textContent`)).includes('结束'));
assert.equal(await run(`document.querySelector('#sf-versions [data-version="1"]').disabled`),false);
await run(`document.querySelector('#sf-versions [data-close]').click();testContext.swipe.isAllowed=()=>true;testMessage.swipes=['唯一版本'];testMessage.mes='唯一版本'`);
await new Promise(r=>setTimeout(r,60));
await run(`document.querySelector('#sf-info-btn').click();document.querySelector('[data-swipe]').click()`);
assert.equal(await run(`document.querySelectorAll('#sf-versions [data-version]').length`),1);
await run(`document.querySelector('#sf-versions [data-version="0"]').click()`);
await new Promise(r=>setTimeout(r,60));
assert.equal(await run('apiCalls.length'),1);
console.log('PASS: version previews, safe text, current/single selection, legacy multi-step selection, direct API, duplicate clicks and busy refusal.');

// Own menu dialog forwards actions without reformatting the live message.
await run(`document.head.insertAdjacentHTML('beforeend','<style>#chat .mes::before{content:"A STORY KEPT BETWEEN THE PAGES"}#chat .extraMesButtons{position:absolute;top:-100px;overflow:hidden;height:1px}</style>');const current=document.querySelector('#chat .sf-active');current.querySelector('.mes_buttons').insertAdjacentHTML('beforeend','<div class="extraMesButtons"><button title="复制消息" class="mes_copy fa-solid fa-copy"><span>图标</span></button><button title="查看提示词"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h10"/></svg></button><button title="不可用操作" disabled>图标</button></div>');window.forwarded=[];current.querySelectorAll('.extraMesButtons button').forEach(b=>b.onclick=()=>forwarded.push({label:b.title,id:current.getAttribute('mesid')}));document.querySelector('#sf-info-btn').click();document.querySelector('[data-native-action="menu"]').click()`);
assert.equal(await run(`document.querySelector('#sf-message-menu').open`),true);
assert.equal(await run(`document.querySelectorAll('#sf-message-menu .sf-message-action-icon').length`),2);
assert.ok(await run(`!!document.querySelector('#sf-message-menu .fa-solid.fa-copy')`));
assert.ok(await run(`!!document.querySelector('#sf-message-menu .sf-message-action-icon svg path')`));
assert.equal(await run(`document.querySelectorAll('#sf-message-menu .mes_copy').length`),0,'Icon must not copy delegated action class');

assert.equal(await run(`document.querySelectorAll('.sf-native-tools').length`),0);
assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
assert.deepEqual(await run(`Array.from(document.querySelectorAll('#sf-message-menu .sf-message-actions button'),b=>b.textContent)`),['复制消息','查看提示词','不可用操作']);
assert.equal(await run(`document.querySelectorAll('#sf-message-menu .sf-message-actions button')[2].disabled`),true);
for(const [label,width,height] of [['mobile',390,844],['desktop',1280,800]]) {
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(root+'/.impeccable/review/message-menu-'+label+'.png',Buffer.from(shot.data,'base64'));
 assert.ok(await run(`(()=>{const r=document.querySelector('#sf-message-menu').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()`));
}
await run(`document.querySelector('#sf-message-menu .sf-message-actions button').click()`);
await new Promise(r=>setTimeout(r,100));
assert.deepEqual(await run('forwarded'),[{label:'复制消息',id:'2'}]);
assert.equal(await run(`document.querySelectorAll('.sf-native-tools').length`),0);
await run(`document.querySelector('#sf-info-btn').click();document.querySelector('[data-native-action="menu"]').click();document.querySelector('#sf-message-menu [data-close]').click()`);
await new Promise(r=>setTimeout(r,80));
assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
assert.deepEqual(await run('forwarded'),[{label:'复制消息',id:'2'}],'Closing menu does not invoke host actions');
// Real native edit inside mes_text still opens and automatically restores reading.
await run(`document.querySelector('#chat .sf-active .mes_edit').onclick=()=>{document.querySelector('#chat .sf-active .mes_text').innerHTML='<textarea id="curEditTextarea">正文</textarea>'};document.querySelector('#sf-info-btn').click();document.querySelector('[data-native-action="edit"]').click()`);
await new Promise(r=>setTimeout(r,100));
assert.ok(await run(`document.querySelector('#curEditTextarea').getClientRects().length>0`));
assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
await run(`document.querySelector('#curEditTextarea').parentElement.textContent='保存后的正文'`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.querySelectorAll('.sf-native-tools').length`),0);
assert.equal(await run(`document.querySelector('#sf-native-return').hidden`),true);
await run(`document.querySelector('#chat .sf-active .mes_text').innerHTML='<p>甲乙<strong>丙丁</strong>！</p><p>😀</p><pre>'+ '代码'.repeat(6000)+'</pre><div hidden>隐藏内容</div><details open><summary>状态栏</summary>附加信息</details><button>复制</button><div class="mes_reasoning">思维链</div><p id="count-toggle" style="visibility:hidden">新增正文</p>'`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.querySelector('#sf-footer').firstElementChild.textContent`),'6 字');
await run(`document.querySelector('#count-toggle').style.visibility='visible'`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.querySelector('#sf-footer').firstElementChild.textContent`),'10 字');
console.log('PASS: independent message menu unaffected by host decorations, native forwarding, disabled actions, dismissal, inline editing and prose count.');

await run(`window.directoryDeletes=[];testChat[3]={mes:'目录编辑目标正文'};testChat[4]={mes:'末章'};
testContext.deleteMessage=async(id,swipe,ask,tools)=>{
 directoryDeletes.push([id,swipe,ask,tools]);testChat.splice(id,1);
 document.querySelector('#chat [mesid="'+id+'"]').remove();
 document.querySelector('#chat [mesid="4"]').setAttribute('mesid','3');
};
window.directoryEdits=[];const m=document.querySelector('#chat .mes[mesid="3"]');m.innerHTML='<div class="mes_block"><div class="mes_text">目录编辑目标正文</div><button class="mes_edit">编辑</button></div>';m.querySelector('.mes_edit').onclick=()=>{directoryEdits.push(m.getAttribute('mesid'));m.querySelector('.mes_text').innerHTML='<textarea id="curEditTextarea">目录编辑目标正文</textarea>'};document.querySelector('#sf-dock-dir').click()`);
assert.equal(await run(`document.querySelectorAll('#sf-dir .sf-dir-row').length`),3);
assert.equal(await run(`document.querySelector('#sf-dir [data-edit-message="4"]').disabled`),true);
assert.ok(await run(`!!document.querySelector('#sf-dir [data-edit-message="3"] svg')`));
const swipeDirectory=async(touch=false)=>{
 const {x,y}=await run(`(()=>{const el=document.querySelector('[data-edit-message="3"]').previousElementSibling;el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width*.65,y:r.y+r.height/2}})()`);
 if(touch){
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-70,y}]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x-85,y,buttons:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:x-85,y,button:'left',clickCount:1});
 }
 await new Promise(r=>setTimeout(r,230));
 assert.equal(await run(`document.querySelectorAll('#sf-dir[open] .is-open').length`),1);
 assert.ok(await run(`(()=>{const row=document.querySelector('#sf-dir .is-open');return Math.abs(row.lastElementChild.getBoundingClientRect().right-row.getBoundingClientRect().right)<1})()`),'Delete button is fully visible');
};
assert.equal(await run(`getComputedStyle(document.querySelector('[data-edit-message="3"]')).visibility`),'hidden');
await swipeDirectory();
const directoryShot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(root+'/.impeccable/review/directory-edit.png',Buffer.from(directoryShot.data,'base64'));
await run(`document.querySelector('#sf-dir [data-edit-message="3"]').click()`);
await new Promise(r=>setTimeout(r,150));
assert.deepEqual(await run('directoryEdits'),['3'],'Pencil edits selected directory floor exactly once');
assert.equal(await run(`document.querySelector('#sf-dir').open`),false);
assert.equal(await run(`document.querySelector('#chat .sf-active').getAttribute('mesid')`),'3');
assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
assert.ok(await run(`document.querySelector('#curEditTextarea').getClientRects().length>0`));
await run(`document.querySelector('#curEditTextarea').parentElement.textContent='目录修改后正文'`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.querySelectorAll('.sf-native-tools').length`),0);
await run(`document.querySelector('#sf-dock-dir').click()`);
assert.ok((await run(`document.querySelector('#sf-dir [data-edit-message="3"]').previousElementSibling.textContent`)).includes('目录修改后正文'));
await swipeDirectory(true);
await run(`window.confirm=()=>false;document.querySelector('[data-delete-message="3"]').click()`);
assert.deepEqual(await run('directoryDeletes'),[]);
await run(`window.confirm=()=>true;const b=document.querySelector('[data-delete-message="3"]'),r=b.getBoundingClientRect();document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).click()`);
await new Promise(r=>setTimeout(r,150));
assert.deepEqual(await run('directoryDeletes'),[[3,null,false,false]]);
assert.equal(await run(`document.querySelectorAll('#sf-dir .sf-dir-row').length`),2);
assert.equal(await run('testChat[3].mes'),'末章');
await run(`document.querySelector('#sf-dir [data-close]').click()`);
console.log('PASS: directory pencil edits correct floor, unavailable action disabled, save restores reading and updated preview.');
// Normal chat must open at the newest message, even when reading an older one.
await run(`document.head.insertAdjacentHTML('beforeend','<style>body:not(.sf-reading) #chat{height:320px;overflow-y:auto;scroll-behavior:smooth}body:not(.sf-reading) #chat .mes{min-height:500px}</style>');document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click()`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.body.classList.contains('sf-reading')`),false);
assert.ok(await run(`(()=>{const c=document.querySelector('#chat');return c.scrollTop>0&&Math.abs(c.scrollHeight-c.clientHeight-c.scrollTop)<2})()`),'Exit scrolls immediately to latest message despite host smooth scrolling');
// A pending exit callback must not scroll the reader after a quick re-entry.
await run(`document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click();document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click();document.querySelector('#sf-ext-btn').click();document.querySelector('[data-act="toggle-mode"]').click();window.readingScroll=document.querySelector('#chat').scrollTop`);
await new Promise(r=>setTimeout(r,100));
assert.equal(await run(`document.body.classList.contains('sf-reading')`),true);
assert.equal(await run(`document.querySelector('#chat').scrollTop`),await run('readingScroll'));
assert.deepEqual(errors,[]);
console.log('PASS: exit lands at newest message; rapid re-entry cancels pending exit scrolling.');
await send('Browser.close');server.close();ws.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});
