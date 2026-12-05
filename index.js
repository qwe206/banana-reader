(() => {
    'use strict';

    const boot = () => {
        const chat = document.querySelector('#chat');
        if (!chat || document.getElementById('sf-fab')) return;

        const STORAGE_KEY = 'st_folio_reader_v1';
        const DB_NAME = 'st_folio_reader_assets';
        const DB_STORE = 'assets';
        const MAX_BG = 6;

        const DEFAULTS = {
            paper: '#d4dae0',
            ink: '#2d3540',
            fontSize: 17,
            lineHeight: 1.9,
            paraGap: 0.95,
            sideSpace: 24,
            topSpace: 16,
            bottomSpace: 18,
            flipMode: 'curl',
            hideFloat: false,
            backgroundId: null,
            backgroundEnabled: false,
            floatX: 1,
            floatY: 0.56
        };

        const THEMES = [
            { name: '雾蓝纸', paper: '#d4dae0', ink: '#2d3540' },
            { name: '素宣白', paper: '#f3efe6', ink: '#322d26' },
            { name: '暖杏黄', paper: '#e7dac2', ink: '#3e3326' },
            { name: '竹影绿', paper: '#d6e2d3', ink: '#263529' },
            { name: '深石板', paper: '#1e222a', ink: '#cdd5e0' },
            { name: '夜墨黑', paper: '#141517', ink: '#b9bec6' }
        ];

        const FLIPS = [
            ['curl', '仿真'],
            ['cover', '覆盖'],
            ['slide', '平移'],
            ['vertical', '上下'],
            ['none', '无动画']
        ];

        const settings = Object.assign({}, DEFAULTS);
        try { Object.assign(settings, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch {}
        if (!['curl', 'cover', 'slide', 'vertical', 'none'].includes(settings.flipMode)) settings.flipMode = 'curl';

        let enabled = false;
        let active = null;
        let activeIndex = 0;
        let page = 0;
        let frame = 0;
        let turning = null;
        let seeking = false;
        let wasKbOpen = false;
        let lockedSheldH = 0;
        let unlockTimer = null;
        let lastBarCloseTime = 0;
        let origThemeColor = null;
        let vpRaf = 0;
        let toastTimer = null;
        let infoMessage = null;
        let infoTimer = null;
        let loadingEarlier = false;
        let dirSig = '';
        let dbPromise = null;
        let backgrounds = [];
        let bgBusy = false;

        const saveSettings = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {} };
        const messages = () => [...chat.querySelectorAll('.mes[mesid]')];

        function showToast(msg) {
            let el = document.getElementById('sf-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'sf-toast';
                document.body.appendChild(el);
            }
            el.textContent = msg;
            el.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
        }

        function syncStatusBarColor(onMode) {
            let meta = document.querySelector('meta[name="theme-color"]');
            if (onMode) {
                if (!meta) {
                    meta = document.createElement('meta');
                    meta.name = 'theme-color';
                    document.head.appendChild(meta);
                    origThemeColor = '';
                } else if (origThemeColor === null) {
                    origThemeColor = meta.getAttribute('content') || '';
                }
                meta.setAttribute('content', settings.paper);
                document.documentElement.style.setProperty('background-color', settings.paper, 'important');
                document.body.style.setProperty('background-color', settings.paper, 'important');
            } else {
                if (meta && origThemeColor !== null) {
                    if (origThemeColor) meta.setAttribute('content', origThemeColor);
                    else meta.remove();
                    origThemeColor = null;
                }
                document.documentElement.style.removeProperty('background-color');
                document.body.style.removeProperty('background-color');
            }
        }

        /* ---- IndexedDB 背景图片存储 ---- */
        function openDB() {
            if (dbPromise) return dbPromise;
            dbPromise = new Promise((resolve, reject) => {
                if (!window.indexedDB) return reject(new Error('No IDB'));
                const req = indexedDB.open(DB_NAME, 1);
                req.onupgradeneeded = () => {
                    if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
            return dbPromise;
        }
        const dbGet = key => openDB().then(db => new Promise((res, rej) => {
            const req = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(key);
            req.onsuccess = () => res(req.result || null);
            req.onerror = () => rej(req.error);
        }));
        const dbPut = (key, val) => openDB().then(db => new Promise((res, rej) => {
            const tx = db.transaction(DB_STORE, 'readwrite');
            tx.objectStore(DB_STORE).put(val, key);
            tx.oncomplete = () => res();
            tx.onerror = () => rej(tx.error);
        }));
        async function prepareImage(item) {
            const url = URL.createObjectURL(item.blob);
            const img = new Image();
            img.src = url;
            try { await img.decode(); }
            catch { URL.revokeObjectURL(url); throw new Error('图片无法解析'); }
            return { id: item.id, name: item.name, blob: item.blob, url };
        }

        /* ---- 创建 UI 元素 ---- */
        const header = document.createElement('div');
        header.id = 'sf-header';
        const heading = document.createElement('div');
        heading.id = 'sf-heading';
        const infoBtn = document.createElement('button');
        infoBtn.id = 'sf-info-btn';
        infoBtn.type = 'button';
        infoBtn.setAttribute('aria-label', '消息信息与思维链');
        infoBtn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
        header.append(heading, infoBtn);

        const footer = document.createElement('div');
        footer.id = 'sf-footer';
        const footLeft = document.createElement('span');
        const footRight = document.createElement('span');
        footer.append(footLeft, footRight);

        const dock = document.createElement('div');
        dock.id = 'sf-dock';
        dock.innerHTML = `
            <div class="sf-dock-top">
                <span id="sf-dock-chap">第 0 章</span>
                <div class="sf-dock-btns">
                    <button type="button" class="sf-dock-btn" id="sf-dock-dir">目录</button>
                    <button type="button" class="sf-dock-btn" id="sf-dock-top">顶栏</button>
                    <button type="button" class="sf-dock-btn" id="sf-dock-set">控制面板</button>
                </div>
            </div>
            <input type="range" id="sf-prog" min="0" max="0" step="1" value="0">
        `;
        document.body.appendChild(dock);

        const fab = document.createElement('button');
        fab.id = 'sf-fab';
        fab.type = 'button';
        fab.title = '点按进入阅读 / 打开控制面板，可拖动';
        fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/></svg>';
        document.body.appendChild(fab);

        /* ---- 原创底部抽屉：阅读控制台 ---- */
        const setDlg = document.createElement('dialog');
        setDlg.id = 'sf-settings';
        setDlg.className = 'sf-sheet';
        setDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>阅读控制台</h2>
                <div class="sf-head-actions">
                    <button type="button" class="sf-mode-pill" data-act="toggle-mode">进入阅读</button>
                    <button type="button" class="sf-x-btn" data-act="close" aria-label="关闭">×</button>
                </div>
            </div>
            <div class="sf-tabs">
                <button type="button" class="sf-tab active" data-tab="color">色彩</button>
                <button type="button" class="sf-tab" data-tab="typo">排版</button>
                <button type="button" class="sf-tab" data-tab="bg">背景</button>
                <button type="button" class="sf-tab" data-tab="pref">偏好</button>
            </div>
            <div class="sf-pane active" data-pane="color">
                <div>
                    <div class="sf-sec-title">预设书纸</div>
                    <div class="sf-theme-grid">
                        ${THEMES.map((t, i) => `<button type="button" class="sf-theme-card" data-theme="${i}" style="--card-bg:${t.paper};--card-fg:${t.ink}" aria-pressed="false"><strong>Aa</strong><span>${t.name}</span></button>`).join('')}
                    </div>
                </div>
                <div>
                    <div class="sf-sec-title">自定义调色</div>
                    <div class="sf-color-row">
                        <label class="sf-color-chip"><span>纸张底色</span><input type="color" name="paper"></label>
                        <label class="sf-color-chip"><span>正文墨色</span><input type="color" name="ink"></label>
                    </div>
                </div>
            </div>
            <div class="sf-pane" data-pane="typo">
                <div class="sf-card-box">
                    <div class="sf-ctrl-row">
                        <span>字号</span>
                        <div class="sf-stepper">
                            <button type="button" data-step="fontSize" data-delta="-1">−</button>
                            <output data-out="fontSize"></output>
                            <button type="button" data-step="fontSize" data-delta="1">+</button>
                        </div>
                    </div>
                    <div class="sf-ctrl-row">
                        <span>行高</span>
                        <div class="sf-stepper">
                            <button type="button" data-step="lineHeight" data-delta="-0.1">−</button>
                            <output data-out="lineHeight"></output>
                            <button type="button" data-step="lineHeight" data-delta="0.1">+</button>
                        </div>
                    </div>
                    <div class="sf-slider-item">
                        <div class="sf-slider-head"><span>左右边距</span><output data-out="sideSpace"></output></div>
                        <input type="range" name="sideSpace" min="12" max="64" step="2">
                    </div>
                    <div class="sf-slider-item">
                        <div class="sf-slider-head"><span>顶部留白</span><output data-out="topSpace"></output></div>
                        <input type="range" name="topSpace" min="4" max="80" step="2">
                    </div>
                    <div class="sf-slider-item">
                        <div class="sf-slider-head"><span>底部留白</span><output data-out="bottomSpace"></output></div>
                        <input type="range" name="bottomSpace" min="10" max="72" step="2">
                    </div>
                    <div class="sf-slider-item">
                        <div class="sf-slider-head"><span>段落间距</span><output data-out="paraGap"></output></div>
                        <input type="range" name="paraGap" min="0" max="2" step="0.05">
                    </div>
                </div>
                <div>
                    <div class="sf-sec-title">翻页动效</div>
                    <div class="sf-flip-grid">
                        ${FLIPS.map(([m, l]) => `<button type="button" class="sf-flip-btn" data-flip="${m}" aria-pressed="false">${l}</button>`).join('')}
                    </div>
                </div>
                <button type="button" class="sf-ghost-btn" data-act="reset-typo">恢复默认排版</button>
            </div>
            <div class="sf-pane" data-pane="bg">
                <div class="sf-sec-title">本地高清背景（<span id="sf-bg-cnt">0</span> / ${MAX_BG}）</div>
                <div class="sf-bg-grid" id="sf-bg-grid"></div>
                <input type="file" name="bgFile" accept="image/png,image/jpeg,image/webp,image/avif" hidden>
                <p class="sf-note" id="sf-bg-status">点击已导入图片即可切换，点右上角 × 删除，点“色彩”里的预设纸色可切回纯色。</p>
            </div>
            <div class="sf-pane" data-pane="pref">
                <label class="sf-switch-row">
                    <span>隐藏悬浮球</span>
                    <input type="checkbox" class="sf-switch" name="hideFloat">
                </label>
                <p class="sf-note">隐藏悬浮球后，仍可点顶栏「扩展」面板、底栏魔棒菜单中的「墨卷阅读设置」或阅读页右上角「···」打开控制台。</p>
                <p class="sf-note">操作提示：点页面顶部边缘唤出顶栏，点底部边缘唤出输入框与章节进度条，点右上角「···」查看本楼层思维链与统计信息。</p>
            </div>
        `;
        document.body.appendChild(setDlg);

        /* ---- 右上角 ··· 消息信息与思维链抽屉 ---- */
        const infoDlg = document.createElement('dialog');
        infoDlg.id = 'sf-info';
        infoDlg.className = 'sf-sheet';
        infoDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>消息信息与思维链</h2>
                <button type="button" class="sf-x-btn" data-close aria-label="关闭">×</button>
            </div>
            <dl class="sf-meta-grid">
                <div class="sf-meta-card"><dt>耗时</dt><dd data-timer>暂无</dd></div>
                <div class="sf-meta-card"><dt>Token</dt><dd data-tokens>暂无</dd></div>
                <div class="sf-meta-card"><dt>版本</dt><dd data-swipe>1 / 1</dd></div>
            </dl>
            <div class="sf-reasoning-head"><span>思维链</span><small data-state></small></div>
            <div class="sf-reasoning-box" tabindex="0"></div>
            <div class="sf-info-btns">
                <button type="button" data-sw="left">◀ 上一版本</button>
                <button type="button" data-sw="right">下一版本 / 换一条 ▶</button>
                <button type="button" data-open-dir>📑 章节目录</button>
                <button type="button" data-open-set>⚙ 阅读控制台</button>
            </div>
        `;
        document.body.appendChild(infoDlg);

        /* ---- 章节目录抽屉 ---- */
        const dirDlg = document.createElement('dialog');
        dirDlg.id = 'sf-dir';
        dirDlg.className = 'sf-sheet';
        dirDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>章节目录 <small data-dir-total style="font-size:12.5px;font-weight:400;color:#94a3b8;margin-left:6px;"></small></h2>
                <button type="button" class="sf-x-btn" data-close aria-label="关闭">×</button>
            </div>
            <button type="button" class="sf-ghost-btn" data-load-earlier>加载更早的消息</button>
            <div class="sf-dir-list"></div>
        `;
        document.body.appendChild(dirDlg);

        [setDlg, infoDlg, dirDlg].forEach(d => {
            d.addEventListener('click', e => {
                if (e.target === d) {
                    const r = d.getBoundingClientRect();
                    if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) d.close();
                }
            });
        });

        /* ---- 顶底栏与键盘锁高（零全屏切换，零闪退） ---- */
        const hasOpenDrawer = () => !!document.querySelector('#top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer');
        const isTopOpen = () => document.body.classList.contains('sf-top-open');
        const isBotOpen = () => document.body.classList.contains('sf-bot-open');

        function lockSheldHeight(lock) {
            clearTimeout(unlockTimer);
            const sheld = document.getElementById('sheld');
            if (!sheld) return;
            if (lock) {
                const h = lockedSheldH || sheld.clientHeight || window.innerHeight;
                if (h > 200) {
                    lockedSheldH = h;
                    sheld.style.setProperty('height', h + 'px', 'important');
                    sheld.style.setProperty('bottom', 'auto', 'important');
                }
            } else {
                sheld.style.removeProperty('height');
                sheld.style.removeProperty('bottom');
                lockedSheldH = 0;
            }
        }

        function syncBottomDockPos() {
            const form = document.getElementById('form_sheld');
            if (!isBotOpen() || !form) return;
            const vv = window.visualViewport;
            const ih = window.innerHeight || document.documentElement.clientHeight || 0;
            let gap = 0;
            if (vv && ih - vv.height > 100) {
                gap = Math.max(0, Math.round(ih - (vv.height + (vv.offsetTop || 0))));
            }
            form.style.setProperty('bottom', gap + 'px', 'important');
            const formH = form.getBoundingClientRect().height || 52;
            dock.style.setProperty('bottom', (gap + formH) + 'px', 'important');
        }

        function setTopBar(open) {
            const show = !!open;
            const was = isTopOpen();
            document.body.classList.toggle('sf-top-open', show);
            if (show) setBotBar(false);
            else if (was) lastBarCloseTime = Date.now();
        }

        function setBotBar(open) {
            const show = !!open;
            const was = isBotOpen();
            const form = document.getElementById('form_sheld');
            document.body.classList.toggle('sf-bot-open', show);
            if (show) {
                document.body.classList.remove('sf-top-open');
                lockSheldHeight(true);
                syncBottomDockPos();
                setTimeout(syncBottomDockPos, 60);
            } else {
                if (was) lastBarCloseTime = Date.now();
                if (form) {
                    form.style.removeProperty('bottom');
                    if (form.contains(document.activeElement)) document.activeElement?.blur?.();
                }
                dock.style.removeProperty('bottom');
                clearTimeout(unlockTimer);
                unlockTimer = setTimeout(() => {
                    if (!isBotOpen() && !document.body.classList.contains('sf-kb-open')) {
                        lockSheldHeight(false);
                        if (enabled) layout();
                    }
                }, 220);
            }
        }

        function closeBars() {
            lastBarCloseTime = Date.now();
            if (!hasOpenDrawer()) setTopBar(false);
            setBotBar(false);
        }

        function updateVP() {
            vpRaf = 0;
            if (!enabled) return;
            const vv = window.visualViewport;
            const ih = window.innerHeight || document.documentElement.clientHeight || 0;
            const kbOpen = !!(vv && ih - vv.height > 100);
            document.body.classList.toggle('sf-kb-open', kbOpen);
            document.documentElement.style.setProperty('--sf-vh', kbOpen ? Math.round(vv.height) + 'px' : '100dvh');
            document.documentElement.style.setProperty('--sf-vtop', kbOpen ? Math.max(0, Math.round(vv.offsetTop || 0)) + 'px' : '0px');
            syncBottomDockPos();

            if (wasKbOpen && !kbOpen) {
                lastBarCloseTime = Date.now();
                if (!isBotOpen()) {
                    clearTimeout(unlockTimer);
                    unlockTimer = setTimeout(() => {
                        if (!isBotOpen() && !document.body.classList.contains('sf-kb-open')) {
                            lockSheldHeight(false);
                            if (enabled) layout();
                        }
                    }, 200);
                }
            }
            wasKbOpen = kbOpen;
        }
        const schedVP = () => { if (!vpRaf && enabled) vpRaf = requestAnimationFrame(updateVP); };

        /* ---- 原地分栏与整页翻页引擎（精确整数列宽 + transform 快照，彻底杜绝翻页闪跳第一页） ---- */
        const getViewport = (mes = active) => mes?.querySelector('.sf-viewport') || null;
        const getMesText = (mes = active) => mes?.querySelector('.mes_text') || null;

        function getExactColWidth(mes = active) {
            const block = mes?.querySelector('.mes_block');
            const rawW = block ? block.getBoundingClientRect().width : 0;
            return rawW > 40 ? Math.floor(rawW) : 0;
        }

        function totalPagesOf(mes = active) {
            const v = getViewport(mes);
            const colW = getExactColWidth(mes) || v?.clientWidth || 0;
            if (!v || !colW) return 1;
            return Math.max(1, Math.ceil((v.scrollWidth + 32) / (colW + 40)));
        }

        function totalChaptersCount(list = messages()) {
            const ctxLen = window.SillyTavern?.getContext?.()?.chat?.length || 0;
            const maxFloor = list.reduce((mx, el) => Math.max(mx, (Number(el.getAttribute('mesid')) || 0) + 1), 0);
            return Math.max(list.length, ctxLen, maxFloor);
        }

        function formatChapLabel(mes, list = messages()) {
            return mes ? `第 ${mes.getAttribute('mesid')} 章 / 共 ${totalChaptersCount(list)} 章` : '暂无章节';
        }

        function updateHeaderFooter() {
            const list = messages();
            if (!active) {
                heading.textContent = '墨卷阅读';
                footLeft.textContent = '';
                footRight.textContent = '';
                return;
            }
            const ctx = window.SillyTavern?.getContext?.();
            const ch = ctx?.characters?.[ctx.characterId];
            const cardName = ch?.name || ch?.data?.name || ctx?.name2 || active.getAttribute('ch_name') || '';
            const floor = active.getAttribute('mesid') || '0';
            heading.textContent = `${floor} ${cardName}`.trim();

            const tp = totalPagesOf(active);
            const len = (getMesText(active)?.innerText || '').replace(/\s+/g, '').length;
            footLeft.textContent = len ? `${len.toLocaleString()} 字` : '';
            footRight.textContent = `${page + 1} / ${tp}`;

            const idx = list.indexOf(active);
            const prog = dock.querySelector('#sf-prog');
            const chapTxt = dock.querySelector('#sf-dock-chap');
            prog.max = String(Math.max(0, list.length - 1));
            prog.disabled = list.length < 2;
            if (!seeking && idx >= 0) prog.value = String(idx);
            if (!seeking) chapTxt.textContent = `${formatChapLabel(active, list)} · ${page + 1}/${tp}页`;
        }

        function wrapMessage(mes) {
            const text = getMesText(mes);
            if (!text) return;
            if (!text.parentElement.classList.contains('sf-viewport')) {
                const vp = document.createElement('div');
                vp.className = 'sf-viewport';
                text.before(vp);
                vp.appendChild(text);
            }
            for (const el of text.querySelectorAll('div, section, article, blockquote, pre')) {
                if (el.classList.contains('sf-flow-break')) continue;
                if (el.offsetHeight > 140 || el.querySelector('p')) el.classList.add('sf-flow-break');
            }
        }

        function unwrapAll() {
            chat.querySelectorAll('.sf-active').forEach(el => el.classList.remove('sf-active'));
            chat.querySelectorAll('.sf-flow-break').forEach(el => el.classList.remove('sf-flow-break'));
            chat.querySelectorAll('.sf-viewport').forEach(vp => vp.replaceWith(...vp.childNodes));
        }

        function layout() {
            if (!enabled) return;
            const v = getViewport();
            const text = getMesText();
            const colW = getExactColWidth();
            if (v && text && colW > 0) {
                v.style.setProperty('--sf-vp-w', `${colW}px`);
                text.style.setProperty('--sf-col-w', `${colW}px`);
                const tp = totalPagesOf();
                page = Math.max(0, Math.min(page, tp - 1));
                v.scrollLeft = page * (colW + 40);
            }
            const list = messages();
            const i = list.indexOf(active);
            if (i >= 0) activeIndex = i;
            updateHeaderFooter();
            syncBottomDockPos();
        }

        function selectMessage(el, goLast = false) {
            if (active && active !== el) active.classList.remove('sf-active');
            active = el;
            page = 0;
            if (active) {
                wrapMessage(active);
                active.classList.add('sf-active');
                if (goLast) {
                    layout();
                    page = Math.max(0, totalPagesOf(active) - 1);
                }
            }
            layout();
        }

        function cancelTurn() {
            if (!turning) return;
            const cur = turning;
            turning = null;
            cur.cancel?.();
            cur.layer?.remove();
            cur.rollback?.();
        }

        function stripIdsAndHandlers(el) {
            for (const n of [el, ...el.querySelectorAll('*')]) {
                n.removeAttribute('id');
                for (const a of [...n.attributes]) if (a.name.startsWith('on')) n.removeAttribute(a.name);
            }
        }

        function snapshot() {
            const srcVp = getViewport();
            if (!srcVp || !active) return null;
            const rect = chat.getBoundingClientRect();
            if (!rect.width || !rect.height) return null;

            const colW = getExactColWidth() || srcVp.clientWidth || 0;
            const offsetPx = page * (colW + 40);

            const layer = document.createElement('div');
            layer.className = 'sf-turn-layer';
            Object.assign(layer.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
            const leaf = document.createElement('div');
            leaf.className = 'sf-paper-leaf';
            const cloneChat = document.createElement('div');
            cloneChat.className = 'sf-chat-clone';

            const hClone = header.cloneNode(true);
            hClone.className = 'sf-header-clone';
            hClone.querySelector('#sf-heading')?.classList.add('sf-heading-clone');
            hClone.querySelector('#sf-info-btn')?.classList.add('sf-info-btn-clone');
            stripIdsAndHandlers(hClone);

            const mClone = active.cloneNode(true);
            mClone.querySelectorAll('script, iframe, video, audio, object, embed').forEach(n => n.remove());
            stripIdsAndHandlers(mClone);

            // 用 transform 偏移替代 scrollLeft，节点移动到遮罩层时绝不会重置回第 1 页
            const cVp = mClone.querySelector('.sf-viewport');
            const cText = mClone.querySelector('.sf-viewport .mes_text');
            if (cVp) cVp.scrollLeft = 0;
            if (cText && offsetPx > 0) {
                cText.style.setProperty('transform', `translate3d(${-Math.round(offsetPx)}px, 0, 0)`, 'important');
            }

            const fClone = footer.cloneNode(true);
            fClone.className = 'sf-footer-clone';
            stripIdsAndHandlers(fClone);

            cloneChat.append(hClone, mClone, fClone);
            leaf.append(cloneChat);
            layer.append(leaf);
            document.body.appendChild(layer);
            return { layer, leaf };
        }

        function turn(dir, interactive = false) {
            if (!enabled || turning) return false;
            if (isTopOpen() || isBotOpen()) { closeBars(); return false; }

            const list = messages();
            const tp = totalPagesOf();
            const sameCh = page + dir >= 0 && page + dir < tp;
            const curIdx = list.indexOf(active);
            if (!sameCh && !list[curIdx + dir]) {
                if (!interactive) showToast(dir > 0 ? '已是最新一页' : '已是已加载的第一页');
                return false;
            }

            const original = { active, page };
            const mode = settings.flipMode;
            const noAnim = mode === 'none';
            const before = !noAnim ? snapshot() : null;

            if (sameCh) { page += dir; layout(); }
            else { const t = list[curIdx + dir]; if (t) selectMessage(t, dir < 0); }

            if (noAnim || !before) { before?.layer.remove(); return true; }

            let paint, snap = before;
            if (mode !== 'curl') {
                const after = snapshot();
                if (!after) { before.layer.remove(); return true; }
                const vertical = mode === 'vertical';
                const dist = vertical ? after.layer.clientHeight : after.layer.clientWidth;
                const mv = a => vertical ? `translate3d(0,${a.toFixed(2)}px,0)` : `translate3d(${a.toFixed(2)}px,0,0)`;
                if (mode === 'cover') {
                    if (dir > 0) {
                        after.layer.replaceChildren(after.leaf, before.leaf);
                        before.leaf.classList.add('sf-cover-leaf');
                        paint = e => { before.leaf.style.transform = mv(-Math.max(0, Math.min(1, e)) * dist); };
                    } else {
                        after.layer.replaceChildren(before.leaf, after.leaf);
                        after.leaf.classList.add('sf-cover-leaf');
                        paint = e => { after.leaf.style.transform = mv((Math.max(0, Math.min(1, e)) - 1) * dist); };
                    }
                } else {
                    after.layer.replaceChildren(before.leaf, after.leaf);
                    paint = e => {
                        const c = Math.max(0, Math.min(1, e));
                        before.leaf.style.transform = mv(-dir * c * dist);
                        after.leaf.style.transform = mv(dir * (1 - c) * dist);
                    };
                }
                before.layer.remove();
                snap = after;
            } else {
                if (dir < 0) {
                    const after = snapshot();
                    if (after) { after.layer.prepend(before.leaf); before.layer.remove(); snap = after; }
                }
                const w = snap.layer.getBoundingClientRect().width;
                const mask = document.createElement('div');
                mask.className = 'sf-curl-mask';
                snap.leaf.before(mask);
                mask.append(snap.leaf);

                const fold = document.createElement('div');
                fold.className = 'sf-curl-fold';
                fold.innerHTML = '<div class="sf-curl-back-shadow"></div><div class="sf-curl-flap"></div><div class="sf-curl-shadow"></div>';
                snap.layer.append(fold);
                const [backShadow, flap, castShadow] = fold.children;
                const maxFlap = Math.min(180, w * 0.34);

                paint = eased => {
                    const c = Math.max(0, Math.min(1, eased));
                    const x = w * (dir > 0 ? 1 - c : c);
                    const shift = x - w;
                    mask.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`;
                    snap.leaf.style.transform = `translate3d(${(-shift).toFixed(2)}px,0,0)`;
                    const arch = Math.sin(Math.PI * c);
                    fold.style.opacity = c <= 0.002 || c >= 0.998 ? '0' : '1';
                    fold.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
                    const flapW = Math.max(2, Math.min(w - x, maxFlap * Math.pow(arch, 0.75)));
                    flap.style.transform = `scaleX(${(flapW / 100).toFixed(4)})`;
                    backShadow.style.transform = `translate3d(${(-flapW).toFixed(2)}px,0,0)`;
                    const shade = Math.min(1, arch * 1.35).toFixed(3);
                    backShadow.style.opacity = shade;
                    castShadow.style.opacity = shade;
                };
            }

            let rafId = 0;
            const cur = { layer: snap.layer, cancel: () => cancelAnimationFrame(rafId) };
            turning = cur;
            const started = performance.now();
            const dur = mode === 'curl' ? 300 : 250;

            function render(now) {
                const t = Math.min(1, (now - started) / dur);
                paint(1 - Math.pow(1 - t, 3.2));
                if (t < 1) rafId = requestAnimationFrame(render);
                else { cur.layer.remove(); if (turning === cur) turning = null; }
            }

            if (interactive) {
                cur.rollback = () => {
                    if (original.active?.isConnected) { selectMessage(original.active, false); page = original.page; layout(); }
                };
                cur.dragTo = paint;
                cur.finish = (from, commit) => {
                    const targetVal = commit ? 1 : 0;
                    const fDur = Math.max(110, Math.round(120 + 140 * Math.abs(targetVal - from)));
                    const begin = performance.now();
                    const step = now => {
                        const t = Math.min(1, (now - begin) / fDur);
                        paint(from + (targetVal - from) * (1 - Math.pow(1 - t, 3)));
                        if (t < 1) rafId = requestAnimationFrame(step);
                        else {
                            if (!commit) cur.rollback?.();
                            cur.rollback = null;
                            cur.layer.remove();
                            if (turning === cur) turning = null;
                        }
                    };
                    rafId = requestAnimationFrame(step);
                };
                paint(0);
            } else {
                render(started);
            }
            return true;
        }

        function sync() {
            frame = 0;
            if (!enabled) return;
            if (chat.firstElementChild !== header) chat.prepend(header);
            if (chat.lastElementChild !== footer) chat.append(footer);
            const list = messages();
            if (!list.length) { active = null; updateHeaderFooter(); return; }
            if (!active || !list.includes(active)) {
                cancelTurn();
                selectMessage(list[Math.min(activeIndex, list.length - 1)] || list[list.length - 1]);
            } else {
                wrapMessage(active);
                active.classList.add('sf-active');
                layout();
            }
        }
        const schedule = () => { if (enabled && !frame) frame = requestAnimationFrame(sync); };

        function setEnabled(val) {
            cancelTurn();
            enabled = !!val;
            document.documentElement.classList.toggle('sf-lock', enabled);
            document.body.classList.toggle('sf-reading', enabled);
            if (enabled) {
                lockSheldHeight(false);
                setTopBar(false);
                setBotBar(false);
                syncStatusBarColor(true);
                const list = messages();
                if (!active || !list.includes(active)) activeIndex = Math.max(0, list.length - 1);
                sync();
                requestAnimationFrame(layout);
            } else {
                lockSheldHeight(false);
                if (infoDlg.open) infoDlg.close();
                if (dirDlg.open) dirDlg.close();
                document.body.classList.remove('sf-top-open', 'sf-bot-open', 'sf-kb-open');
                document.getElementById('form_sheld')?.style.removeProperty('bottom');
                header.remove();
                footer.remove();
                unwrapAll();
                syncStatusBarColor(false);
            }
            syncSettingsUI();
            positionFab();
        }

        /* ---- 外观与设置控制 ---- */
        function applyAppearance() {
            const s = document.body.style;
            s.setProperty('--sf-paper', settings.paper);
            s.setProperty('--sf-ink', settings.ink);
            s.setProperty('--sf-font-size', settings.fontSize + 'px');
            s.setProperty('--sf-line-height', String(settings.lineHeight));
            s.setProperty('--sf-para-gap', settings.paraGap + 'em');
            s.setProperty('--sf-side-space', settings.sideSpace + 'px');
            s.setProperty('--sf-top-space', settings.topSpace + 'px');
            s.setProperty('--sf-bottom-space', settings.bottomSpace + 'px');

            const selBg = backgrounds.find(b => b.id === settings.backgroundId);
            if (selBg && settings.backgroundEnabled) s.setProperty('--sf-bg-img', `url("${selBg.url}")`);
            else s.removeProperty('--sf-bg-img');

            fab.hidden = !!settings.hideFloat;
            if (enabled) syncStatusBarColor(true);
            syncSettingsUI();
            if (enabled) layout();
        }

        function syncSettingsUI() {
            const pill = setDlg.querySelector('[data-act="toggle-mode"]');
            pill.textContent = enabled ? '退出阅读' : '进入阅读';
            pill.classList.toggle('is-exit', enabled);

            setDlg.querySelector('[name="paper"]').value = settings.paper;
            setDlg.querySelector('[name="ink"]').value = settings.ink;
            setDlg.querySelector('[name="hideFloat"]').checked = !!settings.hideFloat;
            setDlg.querySelector('[data-out="fontSize"]').textContent = settings.fontSize + 'px';
            setDlg.querySelector('[data-out="lineHeight"]').textContent = settings.lineHeight.toFixed(1);
            setDlg.querySelector('[data-out="sideSpace"]').textContent = settings.sideSpace + 'px';
            setDlg.querySelector('[data-out="topSpace"]').textContent = settings.topSpace + 'px';
            setDlg.querySelector('[data-out="bottomSpace"]').textContent = settings.bottomSpace + 'px';
            setDlg.querySelector('[data-out="paraGap"]').textContent = settings.paraGap.toFixed(2) + 'em';

            ['sideSpace', 'topSpace', 'bottomSpace', 'paraGap'].forEach(k => {
                setDlg.querySelector(`[name="${k}"]`).value = String(settings[k]);
            });
            setDlg.querySelectorAll('[data-theme]').forEach(btn => {
                const t = THEMES[Number(btn.dataset.theme)];
                btn.setAttribute('aria-pressed', String(!settings.backgroundEnabled && t.paper === settings.paper && t.ink === settings.ink));
            });
            setDlg.querySelectorAll('[data-flip]').forEach(btn => {
                btn.setAttribute('aria-pressed', String(btn.dataset.flip === settings.flipMode));
            });
        }

        function renderBgGrid() {
            const grid = setDlg.querySelector('#sf-bg-grid');
            setDlg.querySelector('#sf-bg-cnt').textContent = String(backgrounds.length);
            grid.replaceChildren();

            backgrounds.forEach(item => {
                const tile = document.createElement('div');
                tile.className = 'sf-bg-tile';
                tile.setAttribute('role', 'button');
                tile.style.backgroundImage = `url("${item.url}")`;
                tile.setAttribute('aria-pressed', String(settings.backgroundEnabled && settings.backgroundId === item.id));
                tile.addEventListener('click', () => {
                    settings.backgroundId = item.id;
                    settings.backgroundEnabled = true;
                    saveSettings(); applyAppearance(); renderBgGrid();
                });

                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'sf-bg-del';
                del.textContent = '×';
                del.addEventListener('click', async e => {
                    e.stopPropagation();
                    if (bgBusy) return;
                    bgBusy = true;
                    try {
                        const remain = backgrounds.filter(b => b !== item);
                        await dbPut('backgrounds', remain.map(({ id, name, blob }) => ({ id, name, blob })));
                        URL.revokeObjectURL(item.url);
                        backgrounds = remain;
                        if (settings.backgroundId === item.id) {
                            settings.backgroundId = remain[0]?.id || null;
                            settings.backgroundEnabled = false;
                        }
                        saveSettings(); applyAppearance(); renderBgGrid();
                    } finally { bgBusy = false; }
                });
                tile.append(del);
                grid.append(tile);
            });

            if (backgrounds.length < MAX_BG) {
                const add = document.createElement('button');
                add.type = 'button';
                add.className = 'sf-bg-add';
                add.disabled = bgBusy;
                add.innerHTML = '<span style="font-size:20px;line-height:1;">+</span><span>导入图片</span>';
                add.addEventListener('click', () => setDlg.querySelector('[name="bgFile"]').click());
                grid.append(add);
            }
        }

        function openSettings() {
            if (!setDlg.isConnected) document.body.appendChild(setDlg);
            syncSettingsUI();
            renderBgGrid();
            try {
                if (!setDlg.open) setDlg.showModal();
            } catch {
                try { setDlg.show(); } catch {}
            }
        }

        setDlg.addEventListener('click', e => {
            const tabBtn = e.target.closest('.sf-tab');
            if (tabBtn) {
                const k = tabBtn.dataset.tab;
                setDlg.querySelectorAll('.sf-tab').forEach(b => b.classList.toggle('active', b === tabBtn));
                setDlg.querySelectorAll('.sf-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === k));
                return;
            }
            const themeBtn = e.target.closest('[data-theme]');
            if (themeBtn) {
                const t = THEMES[Number(themeBtn.dataset.theme)];
                settings.paper = t.paper; settings.ink = t.ink; settings.backgroundEnabled = false;
                saveSettings(); applyAppearance(); renderBgGrid();
                return;
            }
            const stepBtn = e.target.closest('[data-step]');
            if (stepBtn) {
                const k = stepBtn.dataset.step, d = Number(stepBtn.dataset.delta);
                if (k === 'fontSize') settings.fontSize = Math.min(32, Math.max(12, settings.fontSize + d));
                else if (k === 'lineHeight') settings.lineHeight = Math.min(2.6, Math.max(1.3, +(settings.lineHeight + d).toFixed(1)));
                saveSettings(); applyAppearance();
                return;
            }
            const flipBtn = e.target.closest('[data-flip]');
            if (flipBtn) { settings.flipMode = flipBtn.dataset.flip; saveSettings(); applyAppearance(); return; }

            const act = e.target.closest('[data-act]')?.dataset.act;
            if (act === 'close') setDlg.close();
            else if (act === 'toggle-mode') { setDlg.close(); setEnabled(!enabled); }
            else if (act === 'reset-typo') {
                ['fontSize', 'lineHeight', 'paraGap', 'sideSpace', 'topSpace', 'bottomSpace'].forEach(k => settings[k] = DEFAULTS[k]);
                saveSettings(); applyAppearance(); showToast('已恢复默认排版');
            }
        });

        ['paper', 'ink'].forEach(k => {
            setDlg.querySelector(`[name="${k}"]`).addEventListener('input', e => {
                settings[k] = e.target.value; saveSettings(); applyAppearance();
            });
        });
        ['sideSpace', 'topSpace', 'bottomSpace', 'paraGap'].forEach(k => {
            setDlg.querySelector(`[name="${k}"]`).addEventListener('input', e => {
                settings[k] = Number(e.target.value); saveSettings(); applyAppearance();
            });
        });
        setDlg.querySelector('[name="hideFloat"]').addEventListener('change', e => {
            settings.hideFloat = e.target.checked; saveSettings(); applyAppearance();
        });
        setDlg.querySelector('[name="bgFile"]').addEventListener('change', async e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file || bgBusy) return;
            if (backgrounds.length >= MAX_BG) return showToast('最多保存 6 张背景图片');
            if (file.size > 15 * 1024 * 1024) return showToast('请选择 15MB 以内的图片');
            bgBusy = true; renderBgGrid();
            try {
                const id = crypto?.randomUUID?.() || String(Date.now());
                const item = await prepareImage({ id, name: file.name, blob: file });
                const next = [...backgrounds, item];
                await dbPut('backgrounds', next.map(({ id: i, name: n, blob: b }) => ({ id: i, name: n, blob: b })));
                backgrounds = next;
                settings.backgroundId = item.id;
                settings.backgroundEnabled = true;
                saveSettings(); applyAppearance();
            } catch (err) {
                showToast(err.message || '图片导入失败');
            } finally {
                bgBusy = false; renderBgGrid();
            }
        });

        /* ---- 右上角 ··· 消息信息与思维链抽屉 ---- */
        function refreshInfo() {
            if (!infoDlg.open || !enabled || !infoMessage?.isConnected) { try { infoDlg.close(); } catch {} return; }
            const mesId = Number(infoMessage.getAttribute('mesid'));
            const msg = window.SillyTavern?.getContext?.()?.chat?.[mesId];

            let tStr = infoMessage.querySelector('.mes_timer')?.textContent?.trim();
            if (!tStr && msg?.gen_started && msg?.gen_finished) {
                const ms = new Date(msg.gen_finished) - new Date(msg.gen_started);
                if (Number.isFinite(ms) && ms >= 0) tStr = `${(ms / 1000).toFixed(1)}s`;
            }
            infoDlg.querySelector('[data-timer]').textContent = tStr || '暂无';

            const tok = infoMessage.querySelector('.tokenCounterDisplay')?.textContent?.trim()
                || (msg?.extra?.token_count != null ? String(msg.extra.token_count) : '');
            infoDlg.querySelector('[data-tokens]').textContent = tok || '暂无';

            const swIdx = msg?.swipe_id ?? 0;
            const swTot = Math.max(1, msg?.swipes?.length || 1);
            infoDlg.querySelector('[data-swipe]').textContent = `${swIdx + 1} / ${swTot}`;

            const thinking = infoMessage.dataset.reasoningState === 'thinking';
            infoDlg.querySelector('[data-state]').textContent = thinking ? '思考中…' : '';

            const reasoning = infoMessage.querySelector('.mes_reasoning')?.textContent?.trim() || msg?.extra?.reasoning || '';
            const box = infoDlg.querySelector('.sf-reasoning-box');
            const follow = box.scrollHeight - box.clientHeight - box.scrollTop < 32;
            const txt = String(reasoning || (thinking ? '等待思维链输出…' : '此楼层暂无思维链内容。'));
            if (box.textContent !== txt) box.textContent = txt;
            if (follow) box.scrollTop = box.scrollHeight;

            infoDlg.querySelector('[data-sw="left"]').disabled = !infoMessage.querySelector('.swipe_left') || swIdx <= 0;
            infoDlg.querySelector('[data-sw="right"]').disabled = !infoMessage.querySelector('.swipe_right');
        }

        infoBtn.addEventListener('click', e => {
            e.stopPropagation();
            if (!active) return;
            cancelTurn();
            infoMessage = active;
            if (!infoDlg.open) infoDlg.showModal();
            infoDlg.querySelector('.sf-reasoning-box').scrollTop = 0;
            refreshInfo();
            clearInterval(infoTimer);
            infoTimer = setInterval(refreshInfo, 250);
        });
        infoDlg.querySelector('[data-close]').addEventListener('click', () => infoDlg.close());
        infoDlg.addEventListener('close', () => { clearInterval(infoTimer); infoTimer = null; infoMessage = null; });
        infoDlg.addEventListener('click', e => {
            const sw = e.target.closest('[data-sw]');
            if (sw && infoMessage) {
                const native = infoMessage.querySelector('.swipe_' + sw.dataset.sw);
                if (native) { infoDlg.close(); cancelTurn(); page = 0; native.click(); schedule(); }
                return;
            }
            if (e.target.closest('[data-open-dir]')) { infoDlg.close(); openDirectory(); return; }
            if (e.target.closest('[data-open-set]')) { infoDlg.close(); openSettings(); }
        });

        /* ---- 目录抽屉 ---- */
        function updateLoadBtn() {
            const native = chat.querySelector('#show_more_messages');
            const btn = dirDlg.querySelector('[data-load-earlier]');
            btn.disabled = loadingEarlier || !native || native.matches(':disabled,[aria-disabled="true"],.disabled');
            btn.textContent = loadingEarlier ? '正在加载…' : native ? '加载更早的消息' : '已全部加载';
        }
        function renderDirectory() {
            const list = messages();
            dirDlg.querySelector('[data-dir-total]').textContent = `共 ${totalChaptersCount(list)} 章`;
            const box = dirDlg.querySelector('.sf-dir-list');
            box.replaceChildren(...list.map(mes => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sf-dir-item';
                const st = document.createElement('strong');
                st.textContent = `${mes.getAttribute('mesid')} · ${mes.getAttribute('ch_name') || mes.querySelector('.name_text')?.textContent || '消息'}`;
                const sp = document.createElement('span');
                sp.textContent = (getMesText(mes)?.textContent || '暂无正文').replace(/\s+/g, ' ').trim().slice(0, 68);
                btn.append(st, sp);
                if (mes === active && enabled) btn.setAttribute('aria-current', 'page');
                btn.addEventListener('click', () => {
                    dirDlg.close();
                    if (!mes.isConnected) return;
                    if (!enabled) setEnabled(true);
                    closeBars();
                    selectMessage(mes, false);
                });
                return btn;
            }));
            dirSig = list.map(m => m.getAttribute('mesid')).join(',');
            updateLoadBtn();
        }
        function openDirectory() {
            cancelTurn();
            renderDirectory();
            if (!dirDlg.open) dirDlg.showModal();
            dirDlg.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
        }
        dirDlg.querySelector('[data-close]').addEventListener('click', () => dirDlg.close());
        dirDlg.querySelector('[data-load-earlier]').addEventListener('click', () => {
            const native = chat.querySelector('#show_more_messages');
            if (loadingEarlier || !native) return;
            loadingEarlier = true; updateLoadBtn();
            native.click();
            setTimeout(() => { loadingEarlier = false; renderDirectory(); schedule(); }, 1000);
        });

        /* ---- 悬浮球拖拽 & 高灵敏点击（不再提前捕获指针，防止手机轻点失灵） ---- */
        function positionFab() {
            const vw = window.innerWidth || 375, vh = window.innerHeight || 720;
            const minX = 8, maxX = Math.max(minX, vw - 56);
            const minY = 56, maxY = Math.max(minY, vh - 80);
            const x = Number.isFinite(settings.floatX) ? Math.max(0, Math.min(1, settings.floatX)) : 1;
            const y = Number.isFinite(settings.floatY) ? Math.max(0, Math.min(1, settings.floatY)) : 0.56;
            fab.style.setProperty('left', Math.round(minX + (maxX - minX) * x) + 'px', 'important');
            fab.style.setProperty('top', Math.round(minY + (maxY - minY) * y) + 'px', 'important');
        }
        (() => {
            let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false, dragEndAt = 0;

            fab.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
            fab.addEventListener('pointerdown', e => {
                if (!e.isPrimary) return;
                e.stopPropagation();
                down = true; moved = false;
                sx = e.clientX; sy = e.clientY;
                const r = fab.getBoundingClientRect();
                ox = r.left; oy = r.top;
            });
            fab.addEventListener('pointermove', e => {
                if (!down || !e.isPrimary) return;
                e.stopPropagation();
                const dx = e.clientX - sx, dy = e.clientY - sy;
                // 提高拖动阈值到 14px，且仅在真正拖动后才捕获指针，彻底解决手机轻点失灵
                if (!moved && Math.hypot(dx, dy) > 14) {
                    moved = true;
                    try { fab.setPointerCapture(e.pointerId); } catch {}
                }
                if (moved) {
                    const vw = window.innerWidth || 375, vh = window.innerHeight || 720;
                    const minX = 8, maxX = Math.max(minX, vw - 56);
                    const minY = 56, maxY = Math.max(minY, vh - 80);
                    const nx = Math.max(minX, Math.min(maxX, ox + dx));
                    const ny = Math.max(minY, Math.min(maxY, oy + dy));
                    settings.floatX = (nx - minX) / Math.max(1, maxX - minX);
                    settings.floatY = (ny - minY) / Math.max(1, maxY - minY);
                    fab.style.setProperty('left', Math.round(nx) + 'px', 'important');
                    fab.style.setProperty('top', Math.round(ny) + 'px', 'important');
                }
            });
            const finishFab = e => {
                if (!down) return;
                down = false;
                if (moved) {
                    dragEndAt = Date.now();
                    try { fab.releasePointerCapture(e.pointerId); } catch {}
                    saveSettings();
                }
            };
            fab.addEventListener('pointerup', finishFab);
            fab.addEventListener('pointercancel', finishFab);
            fab.addEventListener('click', e => {
                e.stopPropagation();
                if (Date.now() - dragEndAt < 280) return;
                if (!enabled) setEnabled(true);
                else {
                    if (isTopOpen() || isBotOpen()) closeBars();
                    openSettings();
                }
            });
        })();

        const extBox = document.createElement('div');
        extBox.id = 'sf-ext-container';
        const extBtn = document.createElement('button');
        extBtn.id = 'sf-ext-btn';
        extBtn.type = 'button';
        extBtn.className = 'menu_button';
        extBtn.innerHTML = '<span class="fa-solid fa-book-open"></span><span>墨卷 · 小说阅读器（打开控制台）</span>';
        extBtn.addEventListener('click', openSettings);
        extBox.appendChild(extBtn);

        const wandEntry = document.createElement('div');
        wandEntry.id = 'sf-wand-entry';
        wandEntry.className = 'list-group-item flex-container flexGap5';
        wandEntry.innerHTML = '<div class="fa-solid fa-book-open extensionsMenuExtensionButton"></div><span>墨卷阅读设置</span>';
        wandEntry.addEventListener('click', openSettings);

        const mountEntries = () => {
            const extSettings = document.querySelector('#extensions_settings');
            if (extSettings && !extBox.isConnected) extSettings.appendChild(extBox);
            const menu = document.querySelector('#extensionsMenu');
            if (menu && !wandEntry.isConnected) menu.appendChild(wandEntry);
        };
        mountEntries();
        new MutationObserver(mountEntries).observe(document.body, { childList: true, subtree: true });

        /* ---- 底部进度坞事件 ---- */
        const prog = dock.querySelector('#sf-prog');
        prog.addEventListener('input', () => {
            seeking = true;
            const list = messages();
            const t = list[Number(prog.value)];
            if (t) dock.querySelector('#sf-dock-chap').textContent = formatChapLabel(t, list);
        });
        prog.addEventListener('change', () => {
            seeking = false; cancelTurn();
            const t = messages()[Number(prog.value)];
            if (t) selectMessage(t, false);
        });
        dock.querySelector('#sf-dock-dir').addEventListener('click', () => { setBotBar(false); openDirectory(); });
        dock.querySelector('#sf-dock-top').addEventListener('click', () => setTopBar(true));
        dock.querySelector('#sf-dock-set').addEventListener('click', () => { setBotBar(false); openSettings(); });

        /* ---- 触摸拖拽与点击分区 ---- */
        const INTERACTIVE = 'a,button,input,textarea,select,summary,label,video,audio,iframe,[role="button"],[onclick],[contenteditable="true"]';
        let drag = null, suppressTapUntil = 0;

        chat.addEventListener('touchstart', e => { if (enabled && !e.target.closest(INTERACTIVE)) e.stopPropagation(); }, { passive: true });
        chat.addEventListener('touchend', e => { if (enabled && !e.target.closest(INTERACTIVE)) e.stopPropagation(); }, { passive: true });
        chat.addEventListener('touchmove', e => {
            if (!enabled) return;
            e.stopPropagation();
            if (drag?.dir && e.cancelable) e.preventDefault();
        }, { passive: false });

        chat.addEventListener('pointerdown', e => {
            if (!enabled || turning || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
            if (isTopOpen() || isBotOpen() || Date.now() - lastBarCloseTime < 420) return;
            if (e.target.closest(INTERACTIVE) || e.target.closest('#sf-header')) return;
            const rect = chat.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            drag = {
                id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX,
                lastTime: performance.now(), velocity: 0,
                width: Math.max(200, rect.width * 0.82), val: 0, dir: 0,
                noAnim: settings.flipMode === 'none'
            };
        });

        chat.addEventListener('pointermove', e => {
            if (!drag || drag.id !== e.pointerId) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.dir) {
                if (Math.abs(dy) > Math.abs(dx) * 1.8 && Math.abs(dy) > 22) { drag = null; return; }
                if (Math.abs(dx) < 10) return;
                drag.dir = dx < 0 ? 1 : -1;
                window.getSelection?.()?.removeAllRanges();
                if (!drag.noAnim) {
                    if (!turn(drag.dir, true) || !turning?.dragTo) { drag = null; return; }
                }
                try { chat.setPointerCapture(e.pointerId); } catch {}
            }
            const now = performance.now(), dt = now - drag.lastTime;
            if (dt > 4) {
                drag.velocity = -(e.clientX - drag.lastX) * drag.dir / dt;
                drag.lastX = e.clientX; drag.lastTime = now;
            }
            drag.val = Math.max(0, Math.min(1, -dx * drag.dir / drag.width));
            turning?.dragTo?.(drag.val);
            if (e.cancelable) e.preventDefault();
        });

        function endDrag(e) {
            if (!drag || drag.id !== e.pointerId) return;
            if (drag.dir) {
                suppressTapUntil = performance.now() + 90;
                const flick = performance.now() - drag.lastTime < 90 && drag.velocity >= 0.3 && drag.val >= 0.04;
                const commit = e.type === 'pointerup' && (drag.val >= 0.18 || flick);
                if (drag.noAnim) { if (commit) turn(drag.dir, false); }
                else turning?.finish?.(drag.val, commit);
            }
            drag = null;
        }
        chat.addEventListener('pointerup', endDrag);
        chat.addEventListener('pointercancel', endDrag);

        chat.addEventListener('click', e => {
            if (!enabled || performance.now() < suppressTapUntil || e.target.closest('#sf-header')) return;
            if (e.target.closest(INTERACTIVE) || window.getSelection?.()?.toString()) {
                if (e.target.closest('summary, details')) setTimeout(() => enabled && layout(), 50);
                return;
            }
            if (isTopOpen() || isBotOpen()) { closeBars(); return; }
            if (Date.now() - lastBarCloseTime < 420) return;

            const rect = chat.getBoundingClientRect();
            const py = e.clientY - rect.top;
            const rx = (e.clientX - rect.left) / rect.width;
            if (py <= 50) setTopBar(true);
            else if (py >= rect.height - 74) setBotBar(true);
            else if (rx < 0.32) turn(-1);
            else if (rx > 0.68) turn(1);
            else openSettings();
        });

        document.addEventListener('click', e => {
            if (!enabled) return;
            if (e.target?.closest?.('#send_but')) {
                const ta = document.getElementById('send_textarea');
                if (ta && ta.value.trim()) {
                    setBotBar(false);
                    setTimeout(() => {
                        const list = messages();
                        if (list.length) selectMessage(list[list.length - 1], false);
                    }, 150);
                }
            }
        }, true);

        document.addEventListener('keydown', e => {
            if (!enabled || document.querySelector('dialog.sf-sheet[open]')) return;
            if (e.target.closest('input,textarea,select,[contenteditable="true"],dialog,.popup') || e.ctrlKey || e.altKey || e.metaKey) return;
            if (e.key === 'Escape') {
                if (isTopOpen() || isBotOpen()) closeBars();
                else setEnabled(false);
                return;
            }
            if (isTopOpen() || isBotOpen() || hasOpenDrawer()) return;
            if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
            else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); turn(1); }
        });

        /* ---- 监听 DOM 与酒馆事件（绝不乱跳页） ---- */
        new MutationObserver(() => {
            if (dirDlg.open) {
                const sig = messages().map(m => m.getAttribute('mesid')).join(',');
                if (sig !== dirSig) renderDirectory();
                else updateLoadBtn();
            }
            if (enabled && !document.body.classList.contains('sf-kb-open')) schedule();
        }).observe(chat, { childList: true, subtree: true, characterData: true });

        window.addEventListener('resize', () => { positionFab(); schedVP(); if (enabled && !isBotOpen() && !lockedSheldH) { cancelTurn(); schedule(); } }, { passive: true });
        window.visualViewport?.addEventListener('resize', () => { positionFab(); schedVP(); }, { passive: true });
        window.visualViewport?.addEventListener('scroll', () => { positionFab(); schedVP(); }, { passive: true });

        const ctx = window.SillyTavern?.getContext?.();
        const es = ctx?.eventSource, et = ctx?.eventTypes;
        if (es && et) {
            if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => {
                if (infoDlg.open) infoDlg.close();
                if (dirDlg.open) dirDlg.close();
                cancelTurn();
                active?.classList.remove('sf-active');
                active = null; page = 0;
                activeIndex = Math.max(0, messages().length - 1);
                if (enabled) schedule();
            });
            if (et.MESSAGE_SWIPED) es.on(et.MESSAGE_SWIPED, id => {
                if (enabled && active && Number(active.getAttribute('mesid')) === Number(id)) {
                    cancelTurn(); page = 0; schedule();
                }
            });
            ['MESSAGE_UPDATED', 'MESSAGE_RECEIVED', 'GENERATION_ENDED'].forEach(ev => {
                if (et[ev]) es.on(et[ev], () => { if (enabled) schedule(); });
            });
        }

        applyAppearance();
        positionFab();
        renderBgGrid();

        dbGet('backgrounds').then(async saved => {
            if (!Array.isArray(saved) || !saved.length) return;
            for (const item of saved.slice(0, MAX_BG)) {
                try { backgrounds.push(await prepareImage(item)); } catch {}
            }
            applyAppearance();
            renderBgGrid();
        }).catch(() => {});
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
})();
