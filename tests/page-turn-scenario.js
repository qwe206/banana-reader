// Executed inside the browser by page-turn.cjs.
window.checkPageTurn = async function () {
    const settings = document.querySelector('#sf-settings');
    settings.close();
    const text = document.querySelector('#chat .mes_text');
    if (!text.parentElement.classList.contains('mes_block')) {
        const block = document.createElement('div');block.className='mes_block';
        text.before(block);block.append(text);
    }
    text.innerHTML = '<section id="styled-card"><div class="card-heading">带颜色的标题</div><div class="card-meta">日期 / 天气</div><blockquote>带边框的说明</blockquote></section>' + Array.from({length:35}, (_, i) => `<p class="test-paragraph">第${i+1}段：${'这是保持首行缩进的阅读测试。'.repeat(12)}<q>这句对白保持金色。</q></p>`).join('');
    const style = document.createElement('style');
    style.textContent = '#chat .mes_text #styled-card {display:grid;grid-template-columns:1fr;gap:12px;padding:16px;border-bottom:2px solid #866933} #chat #styled-card .card-heading {color:rgb(154,104,36);font-size:23px} #chat #styled-card .card-meta {color:rgb(116,84,45);background:rgb(220,200,166);border-radius:8px} #chat #styled-card blockquote {border-left:3px solid #866933;padding-left:12px} #chat .test-paragraph {text-indent:2em} #chat .test-paragraph q {color:rgb(154,104,36)} #chat #styled-card::before {content:"章节装饰";color:rgb(154,104,36);font-size:12px}';
    document.head.appendChild(style);
    document.querySelector('#sf-ext-btn').click();
    settings.querySelector('[data-act="toggle-mode"]').click();
    await new Promise(r=>setTimeout(r,450));
    const card = text.querySelector('.card-heading');
    const bounds = document.querySelector('#chat').getBoundingClientRect();
    const point = { bubbles:true, clientX:bounds.left+bounds.width*.85, clientY:bounds.top+bounds.height*.5 };
    async function verifyTurnAndReturn(label) {
        if (!document.querySelector('.sf-turn-layer')) throw new Error(label+' did not start a turn');
        await new Promise(r=>setTimeout(r,450));
        if (parseInt(document.querySelector('#sf-footer').lastElementChild.textContent)!==2) throw new Error(label+' did not reach page 2');
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
        await new Promise(r=>setTimeout(r,450));
    }
    card.dispatchEvent(new MouseEvent('click',point));
    await verifyTurnAndReturn('Card tap');
    document.body.classList.add('sf-top-open');
    for (const type of ['pointerdown','pointermove','pointerup']) {
        card.dispatchEvent(new PointerEvent(type,{...point,pointerId:2,pointerType:'touch',isPrimary:true,clientX:type==='pointerdown'?point.clientX:bounds.left+40}));
    }
    await verifyTurnAndReturn('Card swipe');
    if (document.body.matches('.sf-top-open,.sf-bot-open')) throw new Error('Swipe left reader bars open');
    const props = ['color','text-indent','display','font-size','line-height','padding-left','border-left-width','grid-template-columns','gap','background-color'];
    const selectors = ['#styled-card','.card-heading','.card-meta','blockquote','.test-paragraph','q'];
    const read = (el,pseudo) => {
        const cs=getComputedStyle(el,pseudo);
        return Object.fromEntries([...props, ...(pseudo?['content']:[])].map(k=>[k,cs.getPropertyValue(k)]));
    };
    const results=[];
    const timings=[];
    const nativeGetComputedStyle=window.getComputedStyle;
    let styleReads=0;
    window.getComputedStyle=function(...args){styleReads++;return nativeGetComputedStyle.apply(this,args)};
    for (const mode of ['curl','cover','slide','vertical']) {
        document.querySelector('#sf-ext-btn').click();
        settings.querySelector(`[data-flip="${mode}"]`).click();
        settings.close();
        for (const key of ['ArrowRight','ArrowRight','ArrowLeft','ArrowLeft']) {
            const original = document.querySelector('#chat .sf-active');
            const nodes=selectors.map(sel=>original.querySelector(sel));
            const before=nodes.map(el=>read(el));
            const dimensions=nodes.map(el=>[el.getBoundingClientRect().width,el.getBoundingClientRect().height]);
            const decoration=read(nodes[0],'::before');
            styleReads=0;
            const start=performance.now();
            document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
            timings.push({mode,key,ms:performance.now()-start,styleReads});
            const clone = document.querySelector('.sf-chat-clone .mes');
            if (!clone) throw new Error(`No snapshot for ${mode}/${key}`);
            const copies=nodes.map(el=>clone.querySelector(`[data-sf-snapshot$="-message-${[original,...original.querySelectorAll('*')].indexOf(el)}"]`));
            if (JSON.stringify(before)!==JSON.stringify(copies.map(el=>read(el)))) throw new Error(`Style changed ${mode}/${key}`);
            if (JSON.stringify(decoration)!==JSON.stringify(read(copies[0],'::before'))) throw new Error(`Decoration changed ${mode}/${key}`);
            copies.forEach((el,i)=>{const r=el.getBoundingClientRect();if(Math.abs(r.width-dimensions[i][0])>1 || Math.abs(r.height-dimensions[i][1])>1) throw new Error(`Layout changed ${mode}/${key} ${selectors[i]}: ${dimensions[i]} -> ${r.width},${r.height}`)});
            if(clone.querySelector('#styled-card')) throw new Error('Duplicate card ID');
            await new Promise(r=>setTimeout(r,380));
            if(document.querySelector('.sf-turn-layer')) throw new Error('Snapshot not cleaned up');
            if(JSON.stringify(before)!==JSON.stringify(nodes.map(el=>read(el)))) throw new Error('Live styles changed');
            results.push(`${mode}/${key}`);
        }
    }
    // Hold a drag halfway through a curl for visual inspection, then cancel it.
    document.querySelector('#sf-ext-btn').click();settings.querySelector('[data-flip="curl"]').click();settings.close();
    window.turnTestResults=results;
    window.turnTestTimings=timings;
    window.getComputedStyle=nativeGetComputedStyle;
    async function checkInvalidation(mutate, label) {
        mutate();
        const live=document.querySelector('#chat .card-heading');
        const expected=read(live);
        const expectedText=live.textContent;
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
        const copied=document.querySelector('.sf-chat-clone .card-heading');
        if (!copied || JSON.stringify(read(copied))!==JSON.stringify(expected) || copied.textContent!==expectedText) throw new Error(`Stale snapshot after ${label}`);
        await new Promise(r=>setTimeout(r,380));
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
        await new Promise(r=>setTimeout(r,380));
    }
    await checkInvalidation(()=>{document.querySelector('#chat .card-heading').style.color='#287b42'},'inline color edit in same task');
    await checkInvalidation(()=>{document.querySelector('#chat .card-heading').textContent='内容更新后的标题'},'content edit');
    await checkInvalidation(()=>{style.textContent+='#chat .card-heading {font-size:27px !important}'},'stylesheet edit');
    await checkInvalidation(()=>{style.textContent+='#chat .card-heading {color:var(--test-card-color) !important}';document.querySelector('#chat').style.setProperty('--test-card-color','#c16c32')},'host variable setup');
    await checkInvalidation(()=>{document.querySelector('#chat').style.setProperty('--test-card-color','#3185b7')},'host inline variable change with warm cache');
    await checkInvalidation(()=>{document.querySelector('#sf-ext-btn').click();settings.querySelector('[data-step="fontSize"][data-delta="1"]').click();settings.close()},'typography setting');
    const chat=document.querySelector('#chat');const r=chat.getBoundingClientRect();
    chat.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true,clientX:r.width*.8,clientY:r.height*.5}));
    chat.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true,clientX:r.width*.45,clientY:r.height*.5}));
    return results;
};
