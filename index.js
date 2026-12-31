(() => {
    'use strict';

    const boot = () => {
        const chat = document.querySelector('#chat');
        const sheld = document.getElementById('sheld');
        if (!chat || !sheld || document.getElementById('sf-fab')) return;

        const STORAGE_KEY = 'st_folio_reader_v1';
        const COLOR_PRESETS_KEY = 'st_folio_color_presets_v1';
        const MUSIC_KEY = 'st_folio_music_v1';
        const PROGRESS_KEY = 'st_folio_progress_v1';
        const MAX_PROGRESS_CHATS = 60;
        const DB_NAME = 'st_folio_reader_assets';
        const DB_STORE = 'assets';
        const MAX_BG = 6;

        /* ---- 精致线性矢量图标集（彻底移除廉价 Emoji 与粗糙字符符号） ---- */
        const ICONS = {            play: '<svg class="sf-svg" viewBox="0 0 24 24" style="fill:currentColor;stroke:none;margin-left:2px;"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
            pause: '<svg class="sf-svg" viewBox="0 0 24 24" style="fill:currentColor;stroke:none;"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
            musicPrev: '<svg class="sf-svg" viewBox="0 0 24 24"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>',
            musicNext: '<svg class="sf-svg" viewBox="0 0 24 24"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>',
            loop: '<svg class="sf-svg" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
            one: '<svg class="sf-svg" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M12 9v6"/></svg>',
            shuffle: '<svg class="sf-svg" viewBox="0 0 24 24"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
            vol: '<svg class="sf-svg" viewBox="0 0 24 24" style="width:14px;height:14px;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
            note: '<svg class="sf-svg" viewBox="0 0 24 24" style="width:20px;height:20px;"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',

            fabBook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.2C10.2 4.9 7.6 4.4 4.8 4.6A1.8 1.8 0 0 0 3 6.4v11.1c0 .95.78 1.7 1.73 1.66 2.75-.12 5.27.42 7.27 1.84 2-1.42 4.52-1.96 7.27-1.84A1.7 1.7 0 0 0 21 17.5V6.4a1.8 1.8 0 0 0-1.8-1.8c-2.8-.2-5.4.3-7.2 1.6Z"/><path d="M12 6.2V21"/><path d="M17.8 4.65v5.15l-1.3-.95-1.3.95V4.9"/></svg>',
            more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1.25" fill="currentColor"/><circle cx="12" cy="12" r="1.25" fill="currentColor"/><circle cx="19" cy="12" r="1.25" fill="currentColor"/></svg>',
            toc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></svg>',
            sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
            prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
            next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
            close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
            minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
            plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
            imagePlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/></svg>'
        };

        const METING_APIS = [
            'https://api.injahow.cn/meting/',
            'https://api.i-meto.com/meting/api',
            'https://api.qijieya.cn/meting/',
            'https://meting.imlam.com/api',
            'https://api.amarea.cn/meting/',
            'https://api.moeyao.cn/meting/'
        ];

        const DEFAULTS = {
            paper: '#d4dae0',
            ink: '#2d3540',
            accent: null,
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
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            if (saved && typeof saved === 'object' && !Array.isArray(saved)) Object.assign(settings, saved);
        } catch {}
        const clampNum = (v, min, max, fallback) => {
            const n = Number(v);
            return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
        };
        if (!/^#[0-9a-f]{6}$/i.test(settings.paper || '')) settings.paper = DEFAULTS.paper;
        if (!/^#[0-9a-f]{6}$/i.test(settings.ink || '')) settings.ink = DEFAULTS.ink;
        if (!/^#[0-9a-f]{6}$/i.test(settings.accent || '')) settings.accent = null;
        settings.fontSize = clampNum(settings.fontSize, 12, 32, DEFAULTS.fontSize);
        settings.lineHeight = +clampNum(settings.lineHeight, 1.3, 2.6, DEFAULTS.lineHeight).toFixed(1);
        settings.paraGap = +clampNum(settings.paraGap, 0, 2, DEFAULTS.paraGap).toFixed(2);
        settings.sideSpace = clampNum(settings.sideSpace, 12, 64, DEFAULTS.sideSpace);
        settings.topSpace = clampNum(settings.topSpace, 4, 80, DEFAULTS.topSpace);
        settings.bottomSpace = clampNum(settings.bottomSpace, 10, 72, DEFAULTS.bottomSpace);
        settings.floatX = clampNum(settings.floatX, 0, 1, DEFAULTS.floatX);
        settings.floatY = clampNum(settings.floatY, 0, 1, DEFAULTS.floatY);
        settings.hideFloat = Boolean(settings.hideFloat);
        settings.backgroundEnabled = Boolean(settings.backgroundEnabled);
        if (settings.backgroundId !== null && typeof settings.backgroundId !== 'string') settings.backgroundId = null;
        if (!['curl', 'cover', 'slide', 'vertical', 'none'].includes(settings.flipMode)) settings.flipMode = 'curl';

        let colorPresets = [];
        try {
            const saved = JSON.parse(localStorage.getItem(COLOR_PRESETS_KEY) || '[]');
            if (Array.isArray(saved)) {
                const seen = new Set();
                colorPresets = saved.filter(p => {
                    if (!p || typeof p.id !== 'string' || seen.has(p.id) || typeof p.name !== 'string' || !p.name.trim()) return false;
                    if (![p.paper, p.ink, p.accent].every(c => /^#[0-9a-f]{6}$/i.test(c || ''))) return false;
                    seen.add(p.id);
                    return true;
                }).map(p => ({ id: p.id, name: p.name.trim().slice(0, 32), paper: p.paper.toLowerCase(), ink: p.ink.toLowerCase(), accent: p.accent.toLowerCase() }));
            }
        } catch {}

        let enabled = false;
        let nativePanelSuspended = false;
        let nativeMessageSession = null;
        let silentRead = null;
        let cachedSwipeHtml = null;
        let nativeToolsObserver = null;
        let nativeToolsTimer = 0;
        let active = null;
        let activeIndex = 0;
        let page = 0;
        let frame = 0;
        let exitScrollFrame = 0;
        let turning = null;
        let dirtyDuringTurn = false;
        let seeking = false;
        let wasKbOpen = false;
        let lockedSheldH = 0;
        let unlockTimer = null;
        let lastBarCloseTime = 0;
        let origThemeColor = null;
        let vpRaf = 0;
        let toastTimer = null;
        let toastHideTimer = null;
        let infoMessage = null;
        let infoTimer = null;
        let loadingEarlier = false;
        let dirSig = '';
        let dbPromise = null;
        let backgrounds = [];
        let bgBusy = false;
        let currentBaseBg = settings.paper;

        const saveSettings = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {} };
        const messages = () => [...chat.querySelectorAll('.mes[mesid]')];
        const styledMessages = new Set();

        let progressTimer = 0;
        let progressMap = {};
        try {
            const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
            if (raw && typeof raw === 'object' && !Array.isArray(raw)) progressMap = raw;
        } catch {}

        function getCurrentChatKey() {
            const ctx = window.SillyTavern?.getContext?.();
            if (!ctx) return '';
            if (ctx.chatId) return `chat:${ctx.chatId}`;
            if (ctx.groupId != null) return `group:${ctx.groupId}:${ctx.chat_metadata?.chat_id || ''}`;
            if (ctx.characterId != null) {
                const ch = ctx.characters?.[ctx.characterId];
                const name = ch?.avatar || ch?.name || ctx.name2 || ctx.characterId;
                return `char:${name}:${ctx.chat_metadata?.chat_id || ''}`;
            }
            return '';
        }

        function writeProgressMap() {
            const keys = Object.keys(progressMap);
            if (keys.length > MAX_PROGRESS_CHATS) {
                keys.sort((a, b) => (progressMap[a]?.ts || 0) - (progressMap[b]?.ts || 0));
                for (const k of keys.slice(0, keys.length - MAX_PROGRESS_CHATS)) delete progressMap[k];
            }
            try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap)); } catch {}
        }

        function flushProgress() {
            clearTimeout(progressTimer);
            progressTimer = 0;
            if (!active || !active.isConnected) return;
            const chatKey = getCurrentChatKey();
            if (!chatKey) return;
            const mesid = active.getAttribute('mesid');
            if (mesid == null) return;
            progressMap[chatKey] = { mesid: String(mesid), page: Math.max(0, Number(page) || 0), ts: Date.now() };
            writeProgressMap();
        }

        function scheduleSaveProgress() {
            if (!active || !active.isConnected) return;
            const chatKey = getCurrentChatKey();
            if (!chatKey) return;
            const mesid = active.getAttribute('mesid');
            if (mesid == null) return;
            progressMap[chatKey] = { mesid: String(mesid), page: Math.max(0, Number(page) || 0), ts: Date.now() };
            clearTimeout(progressTimer);
            progressTimer = setTimeout(() => { progressTimer = 0; writeProgressMap(); }, 300);
        }

        function readSavedProgress(list) {
            const chatKey = getCurrentChatKey();
            if (!chatKey) return null;
            const entry = progressMap[chatKey];
            if (!entry || typeof entry.mesid !== 'string') return null;
            const mes = list.find(m => m.getAttribute('mesid') === entry.mesid);
            if (!mes) return null;
            const p = Number(entry.page);
            return { mes, page: Number.isFinite(p) && p >= 0 ? Math.floor(p) : 0 };
        }

        /* ---- 动态色彩推导公式（高纯度 + 低明度衍生强调色，并支持背景图取色） ---- */
        function hexToRgb(hex) {
            const s = String(hex || '').trim().replace(/^#/, '');
            if (s.length === 3) {
                return [
                    parseInt(s[0] + s[0], 16) || 0,
                    parseInt(s[1] + s[1], 16) || 0,
                    parseInt(s[2] + s[2], 16) || 0
                ];
            }
            if (s.length >= 6) {
                return [
                    parseInt(s.slice(0, 2), 16) || 0,
                    parseInt(s.slice(2, 4), 16) || 0,
                    parseInt(s.slice(4, 6), 16) || 0
                ];
            }
            return [212, 218, 224];
        }

        function rgbToHex(r, g, b) {
            const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
            return `#${c(r)}${c(g)}${c(b)}`;
        }

        function rgbToHsb(r, g, b) {
            const nr = r / 255, ng = g / 255, nb = b / 255;
            const max = Math.max(nr, ng, nb), min = Math.min(nr, ng, nb);
            const d = max - min;
            let h = 0;
            if (d > 0) {
                if (max === nr) h = ((ng - nb) / d + (ng < nb ? 6 : 0)) * 60;
                else if (max === ng) h = ((nb - nr) / d + 2) * 60;
                else h = ((nr - ng) / d + 4) * 60;
            }
            const s = max === 0 ? 0 : (d / max) * 100;
            const v = max * 100;
            return [h, s, v];
        }

        function hsbToRgb(h, s, v) {
            const nh = ((h % 360) + 360) % 360;
            const ns = Math.max(0, Math.min(100, s)) / 100;
            const nv = Math.max(0, Math.min(100, v)) / 100;
            const c = nv * ns;
            const x = c * (1 - Math.abs(((nh / 60) % 2) - 1));
            const m = nv - c;
            let r1 = 0, g1 = 0, b1 = 0;
            if (nh < 60) [r1, g1, b1] = [c, x, 0];
            else if (nh < 120) [r1, g1, b1] = [x, c, 0];
            else if (nh < 180) [r1, g1, b1] = [0, c, x];
            else if (nh < 240) [r1, g1, b1] = [0, x, c];
            else if (nh < 300) [r1, g1, b1] = [x, 0, c];
            else [r1, g1, b1] = [c, 0, x];
            return [(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255];
        }

        function hsbToHex(h, s, v) {
            const [r, g, b] = hsbToRgb(h, s, v);
            return rgbToHex(r, g, b);
        }

        function relLuminance(r, g, b) {
            const f = v => {
                const n = v / 255;
                return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
            };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        }

        function contrastRatio(l1, l2) {
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        }

        function extractImageColor(img) {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = 24;
                canvas.height = 24;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (!ctx) return null;
                ctx.drawImage(img, 0, 0, 24, 24);
                const { data } = ctx.getImageData(0, 0, 24, 24);
                let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
                for (let i = 0; i < data.length; i += 4) {
                    const a = data[i + 3] / 255;
                    if (a < 0.35) continue;
                    const px = (i / 4) % 24, py = Math.floor((i / 4) / 24);
                    const centerBias = 1.25 - 0.5 * (Math.hypot(px - 11.5, py - 11.5) / 16.5);
                    const w = a * centerBias;
                    rSum += data[i] * w;
                    gSum += data[i + 1] * w;
                    bSum += data[i + 2] * w;
                    wSum += w;
                }
                if (wSum > 0) return rgbToHex(rSum / wSum, gSum / wSum, bSum / wSum);
            } catch {}
            return null;
        }

        function derivePalette(baseHex, inkHex) {
            const [br, bg, bb] = hexToRgb(baseHex);
            const [ir, ig, ib] = hexToRgb(inkHex);
            const [hRaw, s, v] = rgbToHsb(br, bg, bb);
            const h = s < 1.5 ? 212 : hRaw;
            const baseLum = relLuminance(br, bg, bb);
            const inkLum = relLuminance(ir, ig, ib);
            const isDark = baseLum < 0.24;

            // 核心公式：将阅读背景色提升纯度 (S↑)、压低明度 (B↓) 得到图标、边框与滑块主色；深色背景下自动保证清晰可读度
            let accentHex;
            if (!isDark) {
                const sAcc = s < 2 ? 12 : Math.min(72, Math.round(s * 2.15 + 22));
                const vAcc = Math.max(28, Math.min(52, Math.round(v * 0.48)));
                accentHex = hsbToHex(h, sAcc, vAcc);
            } else {
                const sAcc = s < 2 ? 14 : Math.min(64, Math.round(s * 1.85 + 24));
                const vAcc = Math.min(82, Math.max(64, Math.round(84 - v * 0.55)));
                accentHex = hsbToHex(h, sAcc, vAcc);
            }

            let uiFg = inkHex;
            if (contrastRatio(baseLum, inkLum) < 3.2) {
                uiFg = isDark
                    ? hsbToHex(h, Math.min(16, Math.round(s * 0.45)), 92)
                    : hsbToHex(h, Math.min(28, Math.round(s * 0.85 + 8)), 20);
            }

            const [cardR, cardG, cardB] = hexToRgb(accentHex);
            if (settings.accent) accentHex = settings.accent;
            const [ar, ag, ab] = hexToRgb(accentHex);
            const [fr, fg, fb] = hexToRgb(uiFg);
            const accLum = relLuminance(ar, ag, ab);
            const accentFg = contrastRatio(accLum, relLuminance(24, 28, 34)) > contrastRatio(accLum, 1) ? '#181c22' : '#ffffff';

            return {
                uiBg: rgbToHex(br, bg, bb),
                uiFg,
                uiMuted: `rgba(${fr}, ${fg}, ${fb}, 0.62)`,
                uiCard: isDark ? `rgba(255, 255, 255, 0.06)` : `rgba(${cardR}, ${cardG}, ${cardB}, 0.06)`,
                accent: accentHex,
                accentFg,
                exitBg: isDark ? 'rgba(214, 122, 110, 0.16)' : 'rgba(196, 108, 96, 0.12)',
                exitFg: isDark ? '#e5a096' : '#b45549',
                accentSoft: `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.20 : 0.13})`,
                border: `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.28 : 0.22})`,
                borderStrong: `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.44 : 0.36})`
            };
        }

        function showToast(msg) {
            let el = document.getElementById('sf-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'sf-toast';
                el.setAttribute('role', 'status');
                el.setAttribute('aria-live', 'polite');
                if (typeof el.showPopover === 'function') el.setAttribute('popover', 'manual');
                document.body.appendChild(el);
            }
            clearTimeout(toastTimer);
            clearTimeout(toastHideTimer);
            if (typeof el.showPopover === 'function') {
                try {
                    if (el.matches(':popover-open')) el.hidePopover();
                    el.showPopover();
                } catch {}
            }
            el.textContent = msg;
            el.classList.add('show');
            toastTimer = setTimeout(() => {
                el.classList.remove('show');
                if (typeof el.hidePopover === 'function') {
                    toastHideTimer = setTimeout(() => {
                        if (!el.classList.contains('show')) {
                            try { if (el.matches(':popover-open')) el.hidePopover(); } catch {}
                        }
                    }, 200);
                }
            }, 1800);
        }

        const ROOT_LOCK_PROPS = [
            ['width', '100vw'],
            ['height', '100dvh'],
            ['min-height', '100dvh'],
            ['margin', '0px'],
            ['padding', '0px'],
            ['transform', 'none'],
            ['filter', 'none'],
            ['backdrop-filter', 'none'],
            ['-webkit-backdrop-filter', 'none'],
            ['perspective', 'none'],
            ['contain', 'none']
        ];
        let savedRootInline = null;

        function saveInlineProps(el, keys) {
            return keys.map(k => [k, el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]);
        }
        function restoreInlineProps(el, saved) {
            if (!el || !saved) return;
            for (const [k, val, pri] of saved) {
                if (val) el.style.setProperty(k, val, pri);
                else el.style.removeProperty(k);
            }
        }

        function syncStatusBarColor(onMode) {
            let meta = document.querySelector('meta[name="theme-color"]');
            const keys = ['background-color', ...ROOT_LOCK_PROPS.map(([k]) => k)];
            if (onMode) {
                if (!meta) {
                    meta = document.createElement('meta');
                    meta.name = 'theme-color';
                    document.head.appendChild(meta);
                    origThemeColor = '';
                } else if (origThemeColor === null) {
                    origThemeColor = meta.getAttribute('content') || '';
                }
                if (!savedRootInline) {
                    savedRootInline = {
                        html: saveInlineProps(document.documentElement, keys),
                        body: saveInlineProps(document.body, keys)
                    };
                }
                meta.setAttribute('content', currentBaseBg);
                document.documentElement.style.setProperty('background-color', currentBaseBg, 'important');
                document.body.style.setProperty('background-color', currentBaseBg, 'important');
                for (const [k, v] of ROOT_LOCK_PROPS) {
                    document.documentElement.style.setProperty(k, v, 'important');
                    document.body.style.setProperty(k, v, 'important');
                }
            } else {
                if (meta && origThemeColor !== null) {
                    if (origThemeColor) meta.setAttribute('content', origThemeColor);
                    else meta.remove();
                    origThemeColor = null;
                }
                if (savedRootInline) {
                    restoreInlineProps(document.documentElement, savedRootInline.html);
                    restoreInlineProps(document.body, savedRootInline.body);
                    savedRootInline = null;
                }
            }
        }

        /* ---- IndexedDB 背景图片存储 ---- */
        function openDB() {
            if (dbPromise) return dbPromise;
            dbPromise = new Promise((resolve, reject) => {
                if (!window.indexedDB) {
                    dbPromise = null;
                    return reject(new Error('No IDB'));
                }
                const req = indexedDB.open(DB_NAME, 1);
                req.onupgradeneeded = () => {
                    if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
                };
                req.onsuccess = () => {
                    const db = req.result;
                    db.onclose = () => { dbPromise = null; };
                    db.onversionchange = () => { db.close(); dbPromise = null; };
                    resolve(db);
                };
                req.onerror = () => {
                    dbPromise = null;
                    reject(req.error);
                };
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
        const dbDel = key => openDB().then(db => new Promise((resolve, reject) => {
            const tx = db.transaction(DB_STORE, 'readwrite');
            tx.objectStore(DB_STORE).delete(key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        })).catch(() => showToast('本地音频清理失败，请重试'));

        async function prepareImage(item) {
            const url = URL.createObjectURL(item.blob);
            const img = new Image();
            img.src = url;
            try { await img.decode(); }
            catch { URL.revokeObjectURL(url); throw new Error('图片无法解析'); }
            const avgColor = item.avgColor || extractImageColor(img) || settings.paper;
            return { id: item.id, name: item.name, blob: item.blob, avgColor, url };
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
        infoBtn.innerHTML = ICONS.more;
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
                <span id="sf-dock-chap">第1/1章，第1/1页</span>
                <button type="button" class="sf-dock-btn" id="sf-dock-dir">${ICONS.toc}<span>目录</span></button>
            </div>
            <input type="range" id="sf-prog" min="0" max="0" step="1" value="0" aria-label="章节进度">
        `;
        sheld.appendChild(dock);

        const fab = document.createElement('button');
        fab.id = 'sf-fab';
        fab.type = 'button';
        fab.title = '点按进入阅读 / 打开控制面板，可拖动';
        fab.setAttribute('aria-label', '大番茄阅读模式控制');
        fab.innerHTML = ICONS.fabBook;
        document.body.appendChild(fab);

        /* ---- 底部抽屉：阅读控制台 ---- */
        const setDlg = document.createElement('dialog');
        setDlg.id = 'sf-settings';
        setDlg.className = 'sf-sheet';
        setDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>大番茄🍅</h2>
                <div class="sf-head-actions">
                    <button type="button" class="sf-mode-pill" data-act="toggle-mode">进入阅读</button>
                    <button type="button" class="sf-x-btn" data-act="close" aria-label="关闭">${ICONS.close}</button>
                </div>
            </div>
            <div class="sf-tabs" role="tablist">
                <button type="button" class="sf-tab active" role="tab" aria-selected="true" data-tab="color">色彩</button>
                <button type="button" class="sf-tab" role="tab" aria-selected="false" data-tab="typo">排版</button>
                <button type="button" class="sf-tab" role="tab" aria-selected="false" data-tab="bg">背景</button>
                <button type="button" class="sf-tab" role="tab" aria-selected="false" data-tab="music">音乐</button>
                <button type="button" class="sf-tab" role="tab" aria-selected="false" data-tab="pref">偏好</button>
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
                    <div class="sf-accent-row">
                        <label class="sf-color-chip"><span>按钮与图标</span><input type="color" name="accent" aria-describedby="sf-accent-help"></label>
                        <button type="button" class="sf-accent-reset" data-act="reset-accent">恢复自动取色</button>
                    </div>
                    <p class="sf-note" id="sf-accent-help">统一调整按钮、边框和矢量图标；面板底色保持不变。</p>
                </div>
                <div class="sf-saved-colors">
                    <div class="sf-sec-title">我的配色</div>
                    <label class="sf-note" for="sf-preset-name">配色名称</label>
                    <div class="sf-preset-save-row">
                        <input id="sf-preset-name" type="text" maxlength="32" placeholder="例如：黑底暖黄" autocomplete="off">
                        <button type="button" class="sf-accent-reset" data-act="save-colors">保存当前配色</button>
                    </div>
                    <p class="sf-note" id="sf-preset-status" role="status">保存纸张、正文和图标颜色；保留在当前浏览器。</p>
                    <div class="sf-theme-grid" id="sf-color-presets"></div>
                </div>
            </div>
            <div class="sf-pane" data-pane="typo">
                <div class="sf-card-box">
                    <div class="sf-ctrl-row">
                        <span>字号</span>
                        <div class="sf-stepper">
                            <button type="button" data-step="fontSize" data-delta="-1" aria-label="减小字号">${ICONS.minus}</button>
                            <output data-out="fontSize"></output>
                            <button type="button" data-step="fontSize" data-delta="1" aria-label="增大字号">${ICONS.plus}</button>
                        </div>
                    </div>
                    <div class="sf-ctrl-row">
                        <span>行高</span>
                        <div class="sf-stepper">
                            <button type="button" data-step="lineHeight" data-delta="-0.1" aria-label="减小行高">${ICONS.minus}</button>
                            <output data-out="lineHeight"></output>
                            <button type="button" data-step="lineHeight" data-delta="0.1" aria-label="增大行高">${ICONS.plus}</button>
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
                <p class="sf-note">点击已导入图片即可切换并同步界面配色，点右上角图标删除，点“色彩”里的预设纸色可切回纯色。</p>
            </div>
            <div class="sf-pane" data-pane="music">
                <div class="sf-mu-card">
                    <div class="sf-mu-now">
                        <div class="sf-mu-cover" id="sf-mu-cover">${ICONS.note}</div>
                        <div class="sf-mu-info">
                            <div class="sf-mu-title" id="sf-mu-title">还没有选择歌曲</div>
                            <div class="sf-mu-artist" id="sf-mu-artist">搜索歌曲、粘贴网易云链接或导入本地音频</div>
                        </div>
                    </div>
                    <div class="sf-mu-lrc" id="sf-mu-lrc">
                        <div class="sf-mu-lrc-cur" id="sf-mu-lrc-cur">暂无歌词</div>
                        <div class="sf-mu-lrc-nxt" id="sf-mu-lrc-nxt"></div>
                    </div>
                    <div class="sf-mu-prog-row">
                        <span id="sf-mu-cur-t">00:00</span>
                        <input type="range" id="sf-mu-seek" min="0" max="100" step="0.5" value="0">
                        <span id="sf-mu-dur-t">00:00</span>
                    </div>
                    <div class="sf-mu-controls">
                        <button type="button" class="sf-mu-icon-btn" id="sf-mu-mode" title="循环模式">${ICONS.loop}</button>
                        <div class="sf-mu-transport">
                            <button type="button" class="sf-mu-icon-btn" id="sf-mu-prev" title="上一首">${ICONS.musicPrev}</button>
                            <button type="button" class="sf-mu-play-btn" id="sf-mu-play" title="播放/暂停">${ICONS.play}</button>
                            <button type="button" class="sf-mu-icon-btn" id="sf-mu-next" title="下一首">${ICONS.musicNext}</button>
                        </div>
                        <div class="sf-mu-vol">
                            ${ICONS.vol}
                            <input type="range" id="sf-mu-vol" min="0" max="1" step="0.05" value="0.8">
                        </div>
                    </div>
                </div>
                <div class="sf-mu-search-wrap">
                    <input type="search" class="sf-mu-input" id="sf-mu-query" placeholder="搜歌名 / 歌手，或贴网易云链接…">
                    <button type="button" class="sf-mu-pill-btn" id="sf-mu-search-btn">搜索</button>
                </div>
                <div class="sf-mu-tools">
                    <button type="button" id="sf-mu-import-link">导入链接/歌单</button>
                    <button type="button" id="sf-mu-upload-btn">本地音频</button>
                    <button type="button" id="sf-mu-clear-btn">清空歌单</button>
                </div>
                <input type="file" id="sf-mu-file" accept="audio/*,.mp3,.m4a,.flac,.wav,.ogg" multiple hidden>
                <div id="sf-mu-search-box" style="display:none;">
                    <div class="sf-sec-title" style="display:flex;justify-content:space-between;align-items:center;">
                        <span id="sf-mu-search-title">搜索结果</span>
                        <button type="button" id="sf-mu-close-search" style="border:0;background:transparent;color:var(--sf-ui-muted);font-size:11.5px;cursor:pointer;">收起</button>
                    </div>
                    <div class="sf-mu-list" id="sf-mu-results"></div>
                </div>
                <div>
                    <div class="sf-sec-title">播放列表 · <span id="sf-mu-cnt">0</span></div>
                    <div class="sf-mu-list" id="sf-mu-playlist"></div>
                </div>
            </div>
            <div class="sf-pane" data-pane="pref">
                <label class="sf-switch-row">
                    <span>隐藏悬浮球</span>
                    <input type="checkbox" name="hideFloat">
                </label>
                <p class="sf-note">隐藏悬浮球后，仍可点顶栏「扩展」面板、底栏魔棒菜单中的「大番茄🍅设置」或阅读页右上角图标打开控制台。</p>
                <p class="sf-note">操作提示：点页面顶部边缘唤出顶栏，点底部边缘唤出输入框与章节进度条，点右上角图标查看本楼层思维链与统计信息。</p>
            </div>
        `;
        document.body.appendChild(setDlg);

        const musicState = {
            list: [],
            idx: 0,
            mode: 'loop',
            volume: 0.8
        };
        try {
            const saved = JSON.parse(localStorage.getItem(MUSIC_KEY) || '{}');
            if (Array.isArray(saved.list)) musicState.list = saved.list.filter(t => t && typeof t.id === 'string' && typeof t.title === 'string');
            if (Number.isInteger(saved.idx)) musicState.idx = saved.idx;
            if (['loop', 'one', 'shuffle'].includes(saved.mode)) musicState.mode = saved.mode;
            if (Number.isFinite(Number(saved.volume))) musicState.volume = Math.max(0, Math.min(1, Number(saved.volume)));
        } catch {}

        musicState.idx = Math.max(0, Math.min(musicState.idx, musicState.list.length - 1));
        let playRequest = 0;
        const coverRequests = new WeakSet();
        const saveMusic = () => { try { localStorage.setItem(MUSIC_KEY, JSON.stringify(musicState)); } catch {} };

        const audio = new Audio();
        audio.preload = 'metadata';
        audio.volume = musicState.volume;
        let currentAudioBlobUrl = null;
        let parsedLyrics = [];
        let activeMetingIdx = 0;
        let isSeekingMusic = false;
        let retryStep = 0;

        const fmtTime = sec => {
            if (!Number.isFinite(sec) || sec < 0) return '00:00';
            const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
            return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        };

        async function fetchWithTimeout(url, ms = 7500) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), ms);
            try {
                const res = await fetch(url, { signal: ctrl.signal });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res;
            } finally {
                clearTimeout(timer);
            }
        }

        function parseLrc(text) {
            if (!text || typeof text !== 'string') return [];
            const lines = [];
            for (const raw of text.split(/\r?\n/)) {
                const tags = [...raw.matchAll(/\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/g)];
                if (!tags.length) continue;
                const content = raw.replace(/\[\d{1,3}:\d{2}(?:\.(\d{1,3}))?\]/g, '').trim();
                if (!content) continue;
                for (const m of tags) {
                    const ms = m[3] ? Number(m[3].padEnd(3, '0')) / 1000 : 0;
                    lines.push({ time: Number(m[1]) * 60 + Number(m[2]) + ms, text: content });
                }
            }
            lines.sort((a, b) => a.time - b.time);
            return lines;
        }

        async function metingFetch(type, id) {
            let lastErr = null;
            for (let offset = 0; offset < METING_APIS.length; offset++) {
                const idx = (activeMetingIdx + offset) % METING_APIS.length;
                const base = METING_APIS[idx];
                const sep = base.includes('?') ? '&' : '?';
                const url = `${base}${sep}server=netease&type=${type}&id=${encodeURIComponent(id)}`;
                try {
                    const res = await fetchWithTimeout(url, 7000);
                    const text = await res.text();
                    if (type === 'lrc') { activeMetingIdx = idx; return text; }
                    const json = JSON.parse(text);
                    if (json) { activeMetingIdx = idx; return json; }
                } catch (err) {
                    lastErr = err;
                }
            }
            throw lastErr || new Error('接口暂不可用');
        }

        function makeTrackObj({ title, artist, url = '', pic = '', lrc = '', neteaseId = '', picId = '', source = 'netease', localKey = '' }) {
            return {
                id: globalThis.crypto?.randomUUID?.() || `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title: String(title || '未知歌曲').trim(),
                artist: String(artist || '未知歌手').trim(),
                url: String(url || '').trim(),
                pic: String(pic || '').trim(),
                lrc: String(lrc || '').trim(),
                neteaseId: String(neteaseId || '').trim(),
                picId: String(picId || '').trim(),
                source: String(source || 'netease'),
                localKey: String(localKey || '')
            };
        }

        // 多源聚合搜歌：GDStudio -> NetStart CloudSearch -> Qijieya CloudSearch -> Meting
        async function searchSongsMultiSource(keyword) {
            const q = encodeURIComponent(keyword);

            // 源 1：GDStudio 音乐聚合接口（CORS 友好，自动批量补全专辑封面）
            try {
                const res = await fetchWithTimeout(`https://music-api.gdstudio.xyz/api.php?types=search&source=netease&name=${q}&count=15&pages=1`, 7000);
                const arr = await res.json();
                if (Array.isArray(arr) && arr.length) {
                    const list = arr.map(it => makeTrackObj({
                        title: it.name,
                        artist: Array.isArray(it.artist) ? it.artist.join(' / ') : it.artist,
                        neteaseId: it.id,
                        picId: it.pic_id || '',
                        source: it.source || 'netease'
                    }));
                    // 并发批量补全专辑封面
                    await enrichCoversBatch(list);
                    return list;
                }
            } catch {}

            // 源 2：NetStart 网易云 CloudSearch 接口
            try {
                const res = await fetchWithTimeout(`https://apis.netstart.cn/music/cloudsearch?keywords=${q}&limit=15`, 7000);
                const data = await res.json();
                const songs = data?.result?.songs;
                if (Array.isArray(songs) && songs.length) {
                    return songs.map(s => makeTrackObj({
                        title: s.name,
                        artist: Array.isArray(s.ar) ? s.ar.map(a => a.name).join(' / ') : '',
                        pic: s.al?.picUrl ? s.al.picUrl.replace(/^http:/, 'https:') + '?param=160y160' : '',
                        neteaseId: s.id,
                        source: 'netease'
                    }));
                }
            } catch {}

            // 源 3：Qijieya 网易云 CloudSearch 接口
            try {
                const res = await fetchWithTimeout(`https://163api.qijieya.cn/cloudsearch?keywords=${q}&limit=15`, 7000);
                const data = await res.json();
                const songs = data?.result?.songs;
                if (Array.isArray(songs) && songs.length) {
                    return songs.map(s => makeTrackObj({
                        title: s.name,
                        artist: Array.isArray(s.ar) ? s.ar.map(a => a.name).join(' / ') : '',
                        pic: s.al?.picUrl ? s.al.picUrl.replace(/^http:/, 'https:') + '?param=160y160' : '',
                        neteaseId: s.id,
                        source: 'netease'
                    }));
                }
            } catch {}

            // 源 4：Meting 兜底
            try {
                const raw = await metingFetch('search', keyword);
                if (Array.isArray(raw) && raw.length) {
                    return raw.slice(0, 15).map(it => {
                        const url = String(it?.url || '');
                        const m = url.match(/[?&]id=(\d+)/);
                        return makeTrackObj({
                            title: it.name || it.title,
                            artist: it.artist || it.author,
                            url, pic: it.pic || '', lrc: it.lrc || '',
                            neteaseId: it.id || (m ? m[1] : '')
                        });
                    });
                }
            } catch {}

            throw new Error('所有搜歌节点均无响应，请检查网络或改用链接/本地音频');
        }

        // 解析可播放音源（依次尝试 GDStudio -> Meting -> 网易云外链）
        async function resolvePlayableUrl(track, attempt = 0) {
            if (!track.neteaseId) return track.url || '';

            if (attempt === 0) {
                try {
                    const res = await fetchWithTimeout(`https://music-api.gdstudio.xyz/api.php?types=url&source=${encodeURIComponent(track.source || 'netease')}&id=${encodeURIComponent(track.neteaseId)}&br=320`, 7000);
                    const data = await res.json();
                    if (data?.url && /^https?:\/\//i.test(data.url)) return data.url.replace(/^http:/, 'https:');
                } catch {}
            }

            if (attempt <= 1) {
                try {
                    const res = await metingFetch('song', track.neteaseId);
                    const first = Array.isArray(res) ? res[0] : res;
                    if (first?.url) {
                        if (first.pic && !track.pic) track.pic = first.pic;
                        if (first.lrc && !track.lrc) track.lrc = first.lrc;
                        return first.url;
                    }
                } catch {}
            }

            return `https://music.163.com/song/media/outer/url?id=${track.neteaseId}.mp3`;
        }

        function normalizePicUrl(u) {
            if (!u || typeof u !== 'string') return '';
            let s = u.trim().replace(/^http:\/\//i, 'https://');
            if (/music\.126\.net/i.test(s) && !s.includes('param=')) {
                s += (s.includes('?') ? '&' : '?') + 'param=240y240';
            }
            return s;
        }

        async function enrichCoversBatch(tracks) {
            const ids = tracks.filter(t => !t.pic && t.neteaseId).map(t => t.neteaseId);
            if (!ids.length) return;
            const endpoints = [
                `https://apis.netstart.cn/music/song/detail?ids=${ids.join(',')}`,
                `https://163api.qijieya.cn/song/detail?ids=${ids.join(',')}`
            ];
            for (const ep of endpoints) {
                try {
                    const res = await fetchWithTimeout(ep, 4500);
                    const data = await res.json();
                    if (Array.isArray(data?.songs) && data.songs.length) {
                        const map = new Map();
                        data.songs.forEach(s => {
                            if (s?.id && s?.al?.picUrl) map.set(String(s.id), normalizePicUrl(s.al.picUrl));
                        });
                        tracks.forEach(t => {
                            if (!t.pic && map.has(String(t.neteaseId))) t.pic = map.get(String(t.neteaseId));
                        });
                        return;
                    }
                } catch {}
            }
        }

        async function resolveTrackCover(track) {
            if (!track || coverRequests.has(track)) return;
            coverRequests.add(track);
            if (track.pic) {
                track.pic = normalizePicUrl(track.pic);
                return;
            }
            let found = '';
            // 1. 优先用网易云详情接口拿高清专辑封面
            if (track.neteaseId) {
                for (const ep of [
                    `https://apis.netstart.cn/music/song/detail?ids=${encodeURIComponent(track.neteaseId)}`,
                    `https://163api.qijieya.cn/song/detail?ids=${encodeURIComponent(track.neteaseId)}`
                ]) {
                    try {
                        const res = await fetchWithTimeout(ep, 5000);
                        const data = await res.json();
                        const picUrl = data?.songs?.[0]?.al?.picUrl;
                        if (picUrl) { found = normalizePicUrl(picUrl); break; }
                    } catch {}
                }
            }
            // 2. 备用 GDStudio pic 接口
            if (!found && track.picId) {
                try {
                    const res = await fetchWithTimeout(`https://music-api.gdstudio.xyz/api.php?types=pic&source=${encodeURIComponent(track.source || 'netease')}&id=${encodeURIComponent(track.picId)}&size=300`, 5000);
                    const data = await res.json();
                    if (data?.url) found = normalizePicUrl(data.url);
                } catch {}
            }
            // 3. 备用 Meting song 接口
            if (!found && track.neteaseId) {
                try {
                    const res = await metingFetch('song', track.neteaseId);
                    const first = Array.isArray(res) ? res[0] : res;
                    if (first?.pic) found = normalizePicUrl(first.pic);
                } catch {}
            }
            if (found) {
                track.pic = found;
                saveMusic();
                updateMusicUI();
            }
        }

        function setCoverBox(box, picUrl, fallbackHtml) {
            box.replaceChildren();
            if (picUrl) {
                const img = document.createElement('img');
                img.src = normalizePicUrl(picUrl);
                img.referrerPolicy = 'no-referrer';
                img.alt = '';
                img.onerror = () => { box.innerHTML = fallbackHtml; };
                box.appendChild(img);
            } else {
                box.innerHTML = fallbackHtml;
            }
        }

        function renderLyricsAt(sec) {
            const curEl = setDlg.querySelector('#sf-mu-lrc-cur');
            const nxtEl = setDlg.querySelector('#sf-mu-lrc-nxt');
            if (!parsedLyrics.length) {
                curEl.textContent = audio.src ? '暂无歌词 · 静心阅读' : '暂无歌词';
                nxtEl.textContent = '';
                return;
            }
            let lo = 0, hi = parsedLyrics.length - 1, ans = -1;
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                if (parsedLyrics[mid].time <= sec + 0.15) { ans = mid; lo = mid + 1; }
                else hi = mid - 1;
            }
            curEl.textContent = parsedLyrics[ans]?.text || '';
            nxtEl.textContent = parsedLyrics[ans + 1]?.text || '';
        }

        const lyricRequests = new WeakMap();
        async function fetchTrackLyrics(track) {
            let raw = '';
            if (track.lrc && /^https?:\/\//i.test(track.lrc)) {
                raw = await (await fetchWithTimeout(track.lrc, 6000)).text();
            } else if (track.lrc && track.lrc.includes('[')) raw = track.lrc;
            else if (track.neteaseId) {
                try {
                    const r = await fetchWithTimeout(`https://music-api.gdstudio.xyz/api.php?types=lyric&source=${encodeURIComponent(track.source || 'netease')}&id=${encodeURIComponent(track.neteaseId)}`, 6000);
                    raw = (await r.json())?.lyric || '';
                } catch {}
                if (!raw) { try { raw = await metingFetch('lrc', track.neteaseId); } catch {} }
            }
            return parseLrc(raw);
        }
        async function loadTrackLyrics(track, request) {
            parsedLyrics = [];
            renderLyricsAt(0);
            if (!track) return;
            try {
                let pending = lyricRequests.get(track);
                if (!pending) {
                    pending = fetchTrackLyrics(track);
                    lyricRequests.set(track, pending);
                    pending.then(lines => { if (!lines.length) lyricRequests.delete(track); }, () => lyricRequests.delete(track));
                }
                const lyrics = await pending;
                if (request === playRequest && musicState.list[musicState.idx]?.id === track.id) {
                    parsedLyrics = lyrics;
                    renderLyricsAt(audio.currentTime || 0);
                }
            } catch {}
        }

        let renderedPlaylist = '';
        let renderedCover = null;
        function updateMusicUI() {
            const track = musicState.list[musicState.idx] || null;
            setDlg.querySelector('#sf-mu-title').textContent = track ? track.title : '还没有选择歌曲';
            setDlg.querySelector('#sf-mu-artist').textContent = track ? track.artist : '搜索歌曲、粘贴网易云链接或导入本地音频';
            const cov = setDlg.querySelector('#sf-mu-cover');
            const cover = track?.pic || '';
            if (cover !== renderedCover) {
                renderedCover = cover;
                setCoverBox(cov, cover, ICONS.note);
            }
            if (track && !track.pic && (track.neteaseId || track.picId)) {
                resolveTrackCover(track);
            }
            const playing = !audio.paused && !!audio.src;
            setDlg.querySelector('#sf-mu-play').innerHTML = playing ? ICONS.pause : ICONS.play;
            fab.classList.toggle('is-playing', playing);
            setDlg.querySelector('#sf-mu-play').setAttribute('aria-label', playing ? '暂停' : '播放');

            setDlg.querySelector('#sf-mu-mode').setAttribute('aria-label', {loop:'列表循环', one:'单曲循环', shuffle:'随机播放'}[musicState.mode]);
            setDlg.querySelector('#sf-mu-mode').innerHTML = ICONS[musicState.mode] || ICONS.loop;
            setDlg.querySelector('#sf-mu-vol').value = String(musicState.volume);
            setDlg.querySelector('#sf-mu-cnt').textContent = String(musicState.list.length);

            const listEl = setDlg.querySelector('#sf-mu-playlist');
            const signature = JSON.stringify(musicState.list.map(t => [t.id, t.title, t.artist, t.pic, t.localKey]));
            if (signature === renderedPlaylist) {
                [...listEl.children].forEach((row, i) => row.classList.toggle('is-active', i === musicState.idx && !!musicState.list.length));
                return;
            }
            renderedPlaylist = signature;
            listEl.replaceChildren();
            if (!musicState.list.length) {
                const empty = document.createElement('p');
                empty.className = 'sf-note';
                empty.textContent = '播放列表为空，搜索歌名或导入本地音频开始听歌。';
                listEl.appendChild(empty);
                return;
            }
            musicState.list.forEach((item, i) => {
                const row = document.createElement('div');
                row.tabIndex = 0;
                row.setAttribute('role', 'button');
                row.addEventListener('keydown', e => { if (e.target === row && ['Enter', ' '].includes(e.key)) { e.preventDefault(); row.click(); } });
                row.className = 'sf-mu-row' + (i === musicState.idx ? ' is-active' : '');
                const thumb = document.createElement('div');
                thumb.className = 'sf-mu-thumb';
                setCoverBox(thumb, item.pic || '', '<span style="font-size:13px;">♪</span>');
                row.appendChild(thumb);
                const meta = document.createElement('div');
                meta.className = 'sf-mu-row-meta';
                const nm = document.createElement('div');
                nm.className = 'sf-mu-row-name';
                nm.textContent = `${i + 1}. ${item.title}`;
                const sub = document.createElement('div');
                sub.className = 'sf-mu-row-sub';
                sub.textContent = item.localKey ? `${item.artist} · 本地` : item.artist;
                meta.append(nm, sub);
                row.addEventListener('click', () => playTrackAt(i, true));

                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'sf-mu-row-act';
                del.innerHTML = ICONS.close;
                del.setAttribute('aria-label', `移除 ${item.title}`);
                del.addEventListener('click', async e => {
                    e.stopPropagation();
                    const removed = musicState.list.splice(i, 1)[0];
                    if (removed?.localKey) void dbDel(removed.localKey);
                    if (i === musicState.idx) {
                        resetMusicSource();
                        parsedLyrics = [];
                        if (musicState.idx >= musicState.list.length) musicState.idx = Math.max(0, musicState.list.length - 1);
                    } else if (i < musicState.idx) {
                        musicState.idx--;
                    }
                    saveMusic(); updateMusicUI(); renderLyricsAt(0);
                });
                row.append(meta, del);
                listEl.appendChild(row);
            });
        }

        function resetMusicSource() {
            playRequest++;
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            if (currentAudioBlobUrl) URL.revokeObjectURL(currentAudioBlobUrl);
            currentAudioBlobUrl = null;
            parsedLyrics = [];
            setDlg.querySelector('#sf-mu-seek').value = '0';
            setDlg.querySelector('#sf-mu-cur-t').textContent = '00:00';
            setDlg.querySelector('#sf-mu-dur-t').textContent = '00:00';
            renderLyricsAt(0);
        }

        async function playTrackAt(index, autoplay = true) {
            if (!musicState.list.length) return;
            resetMusicSource();
            const request = playRequest;
            musicState.idx = ((index % musicState.list.length) + musicState.list.length) % musicState.list.length;
            const track = musicState.list[musicState.idx];
            saveMusic();
            retryStep = 0;
            updateMusicUI();
            try {
                let src = track.url || '';
                if (track.localKey) {
                    const blob = await dbGet(track.localKey);
                    if (request !== playRequest) return;
                    if (!blob) throw new Error('本地音频文件已失效，请重新导入');
                    src = currentAudioBlobUrl = URL.createObjectURL(blob);
                } else if (track.neteaseId) {
                    setDlg.querySelector('#sf-mu-lrc-cur').textContent = '正在获取音源…';
                    src = await resolvePlayableUrl(track, 0);
                }
                if (request !== playRequest) return;
                if (!src || (!track.localKey && !/^https?:\/\//i.test(src))) throw new Error('未获取到可用音源');
                audio.src = src;
                loadTrackLyrics(track, request);
                if (autoplay) await audio.play();
            } catch (err) {
                if (request !== playRequest) return;
                showToast(err.name === 'NotAllowedError' ? '请点击播放按钮开始播放' : (err.message || '播放失败，请重试'));
                setDlg.querySelector('#sf-mu-lrc-cur').textContent = '播放未成功，请重试或选择其他歌曲';
            }
            if (request === playRequest) updateMusicUI();
        }

        function playNextTrack(step = 1) {
            if (!musicState.list.length) return;
            if (musicState.mode === 'shuffle' && musicState.list.length > 1) {
                let nxt = musicState.idx;
                while (nxt === musicState.idx) nxt = Math.floor(Math.random() * musicState.list.length);
                playTrackAt(nxt, true);
            } else {
                playTrackAt(musicState.idx + step, true);
            }
        }

        function syncMusicProgress() {
            const cur = audio.currentTime || 0;
            const dur = audio.duration || 0;
            setDlg.querySelector('#sf-mu-cur-t').textContent = fmtTime(cur);
            setDlg.querySelector('#sf-mu-dur-t').textContent = fmtTime(dur);
            if (!isSeekingMusic && dur > 0) {
                const seek = setDlg.querySelector('#sf-mu-seek');
                seek.max = String(dur);
                seek.value = String(cur);
            }
            renderLyricsAt(cur);
        }
        audio.addEventListener('timeupdate', () => {
            if (!setDlg.open) return;
            syncMusicProgress();
        });
        audio.addEventListener('play', updateMusicUI);
        audio.addEventListener('pause', updateMusicUI);
        audio.addEventListener('ended', () => {
            if (musicState.mode === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); }
            else playNextTrack(1);
        });
        audio.addEventListener('error', async () => {
            const track = musicState.list[musicState.idx];
            const request = playRequest;
            if (!audio.getAttribute('src')) return;
            if (track?.neteaseId && retryStep < 2) {
                retryStep++;
                activeMetingIdx = (activeMetingIdx + 1) % METING_APIS.length;
                try {
                    const nextUrl = await resolvePlayableUrl(track, retryStep);
                    if (request !== playRequest) return;
                    if (/^https?:\/\//i.test(nextUrl) && nextUrl !== audio.src) {
                        track.url = nextUrl;
                        saveMusic();
                        audio.src = nextUrl;
                        audio.play().catch(() => {});
                        return;
                    }
                } catch {}
            }
            showToast('该曲目无法播放（可能是VIP或版权限制）');
            updateMusicUI();
        });

        setDlg.querySelector('#sf-mu-play').addEventListener('click', () => {
            if (!musicState.list.length) { showToast('请先搜索或导入歌曲'); return; }
            if (!audio.src) { playTrackAt(musicState.idx, true); return; }
            if (audio.paused) audio.play().catch(() => showToast('播放失败'));
            else audio.pause();
        });
        setDlg.querySelector('#sf-mu-prev').addEventListener('click', () => playNextTrack(-1));
        setDlg.querySelector('#sf-mu-next').addEventListener('click', () => playNextTrack(1));
        setDlg.querySelector('#sf-mu-mode').addEventListener('click', () => {
            const order = ['loop', 'one', 'shuffle'];
            musicState.mode = order[(order.indexOf(musicState.mode) + 1) % order.length];
            saveMusic(); updateMusicUI();
            showToast(musicState.mode === 'loop' ? '列表循环' : musicState.mode === 'one' ? '单曲循环' : '随机播放');
        });
        setDlg.querySelector('#sf-mu-vol').addEventListener('input', e => {
            musicState.volume = Number(e.target.value);
            audio.volume = musicState.volume;
            saveMusic();
        });
        const muSeek = setDlg.querySelector('#sf-mu-seek');
        muSeek.addEventListener('pointerdown', () => { isSeekingMusic = true; });
        muSeek.addEventListener('pointercancel', () => { isSeekingMusic = false; });
        muSeek.addEventListener('blur', () => { isSeekingMusic = false; });
        muSeek.addEventListener('input', () => { setDlg.querySelector('#sf-mu-cur-t').textContent = fmtTime(Number(muSeek.value)); });
        muSeek.addEventListener('change', () => {
            isSeekingMusic = false;
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime = Math.min(audio.duration, Math.max(0, Number(muSeek.value)));
            }
        });

        async function runMusicSearch() {
            const q = setDlg.querySelector('#sf-mu-query').value.trim();
            if (!q) return showToast('请输入歌名或歌手');
            if (/^https?:\/\//i.test(q)) { return importMusicLink(); }
            const btn = setDlg.querySelector('#sf-mu-search-btn');
            btn.disabled = true; btn.textContent = '搜索中…';
            try {
                const items = await searchSongsMultiSource(q);
                const box = setDlg.querySelector('#sf-mu-search-box');
                const resEl = setDlg.querySelector('#sf-mu-results');
                setDlg.querySelector('#sf-mu-search-title').textContent = `搜索结果 · ${items.length} 首`;
                resEl.replaceChildren();
                items.forEach(item => {
                    const row = document.createElement('div');
                    row.tabIndex = 0;
                row.setAttribute('role', 'button');
                row.addEventListener('keydown', e => { if (e.target === row && ['Enter', ' '].includes(e.key)) { e.preventDefault(); row.click(); } });
                row.className = 'sf-mu-row';
                    const thumb = document.createElement('div');
                    thumb.className = 'sf-mu-thumb';
                    setCoverBox(thumb, item.pic || '', '<span style="font-size:13px;">♪</span>');
                    row.appendChild(thumb);
                    const meta = document.createElement('div');
                    meta.className = 'sf-mu-row-meta';
                    const nm = document.createElement('div');
                    nm.className = 'sf-mu-row-name'; nm.textContent = item.title;
                    const sub = document.createElement('div');
                    sub.className = 'sf-mu-row-sub'; sub.textContent = item.artist;
                    meta.append(nm, sub);

                    const addBtn = document.createElement('button');
                    addBtn.type = 'button'; addBtn.className = 'sf-mu-row-act'; addBtn.textContent = '+';
                    addBtn.title = '加入列表';
                    addBtn.addEventListener('click', e => {
                        e.stopPropagation();
                        musicState.list.push(item);
                        saveMusic(); updateMusicUI();
                        showToast(`已加入：${item.title}`);
                    });

                    row.addEventListener('click', () => {
                        musicState.list.push(item);
                        saveMusic();
                        playTrackAt(musicState.list.length - 1, true);
                    });
                    row.append(meta, addBtn);
                    resEl.appendChild(row);
                });
                box.style.display = 'block';
            } catch (err) {
                showToast(err?.message || '搜歌失败');
            } finally {
                btn.disabled = false; btn.textContent = '搜索';
            }
        }

        async function importMusicLink() {
            const raw = setDlg.querySelector('#sf-mu-query').value.trim();
            if (!raw) return showToast('请先在输入框粘贴网易云链接/ID 或音频直链');
            const btn = setDlg.querySelector('#sf-mu-import-link');
            btn.disabled = true; btn.textContent = '解析中…';
            try {
                const link = /^https?:\/\//i.test(raw) ? new URL(raw) : null;
                const isNetease = link && /(^|\.)music\.163\.com$/i.test(link.hostname);
                const plMatch = isNetease ? raw.match(/playlist[^\d]*(\d+)/i) : null;
                const songMatch = (isNetease ? raw.match(/song[^\d]*(\d+)/i) : null) || (/^\d{5,12}$/.test(raw) ? [raw, raw] : null);
                if (plMatch) {
                    const data = await metingFetch('playlist', plMatch[1]);
                    const items = (Array.isArray(data) ? data : []).map(it => {
                        const url = String(it?.url || '');
                        const m = url.match(/[?&]id=(\d+)/);
                        return makeTrackObj({
                            title: it.name || it.title,
                            artist: it.artist || it.author,
                            url, pic: it.pic || '', lrc: it.lrc || '',
                            neteaseId: it.id || (m ? m[1] : '')
                        });
                    });
                    if (!items.length) throw new Error('歌单为空或无法解析');
                    musicState.list.push(...items);
                    saveMusic(); updateMusicUI();
                    showToast(`已导入歌单 ${items.length} 首歌曲`);
                } else if (songMatch) {
                    const item = makeTrackObj({ title: `单曲 ${songMatch[1]}`, artist: '网易云', neteaseId: songMatch[1] });
                    try {
                        const data = await metingFetch('song', songMatch[1]);
                        const first = Array.isArray(data) ? data[0] : data;
                        if (first) {
                            item.title = first.name || first.title || item.title;
                            item.artist = first.artist || first.author || item.artist;
                            item.url = first.url || '';
                            item.pic = first.pic || '';
                            item.lrc = first.lrc || '';
                        }
                    } catch {}
                    musicState.list.push(item);
                    saveMusic();
                    playTrackAt(musicState.list.length - 1, true);
                    showToast(`已导入：${item.title}`);
                } else if (/^https?:\/\//i.test(raw)) {
                    const cleanName = decodeURIComponent(raw.split('/').pop()?.split('?')[0] || '网络音频').replace(/\.[^.]+$/, '');
                    musicState.list.push(makeTrackObj({ title: cleanName || '网络音频', artist: '音频直链', url: raw }));
                    saveMusic();
                    playTrackAt(musicState.list.length - 1, true);
                    showToast('已添加音频直链');
                } else {
                    throw new Error('请粘贴网易云链接或直接点「搜索」');
                }
                setDlg.querySelector('#sf-mu-query').value = '';
            } catch (err) {
                showToast(err?.message || '解析失败');
            } finally {
                btn.disabled = false; btn.textContent = '导入链接/歌单';
            }
        }

        setDlg.querySelector('#sf-mu-search-btn').addEventListener('click', runMusicSearch);
        setDlg.querySelector('#sf-mu-query').addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key === 'Enter') { e.preventDefault(); runMusicSearch(); }
        });
        setDlg.querySelector('#sf-mu-close-search').addEventListener('click', () => {
            setDlg.querySelector('#sf-mu-search-box').style.display = 'none';
        });
        setDlg.querySelector('#sf-mu-import-link').addEventListener('click', importMusicLink);
        setDlg.querySelector('#sf-mu-upload-btn').addEventListener('click', () => setDlg.querySelector('#sf-mu-file').click());
        setDlg.querySelector('#sf-mu-file').addEventListener('change', async e => {
            const files = [...(e.target.files || [])];
            e.target.value = '';
            if (!files.length) return;
            let added = 0;
            for (const f of files) {
                try {
                    const key = `audio:${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
                    await dbPut(key, f);
                    const name = (f.name || '本地音频').replace(/\.[^.]+$/, '');
                    musicState.list.push(makeTrackObj({ title: name, artist: '本地音乐', localKey: key }));
                    added++;
                } catch {}
            }
            if (added < files.length) showToast('部分音频未能保存，请检查存储空间');
            if (added) {
                saveMusic(); updateMusicUI();
                showToast(`已导入 ${added} 首本地音频`);
                if (!audio.src) playTrackAt(musicState.list.length - added, true);
            }
        });
        setDlg.querySelector('#sf-mu-clear-btn').addEventListener('click', async () => {
            if (!musicState.list.length) return;
            resetMusicSource();
            const removedTracks = musicState.list;
            musicState.list = []; musicState.idx = 0; parsedLyrics = [];
            for (const t of removedTracks) if (t.localKey) void dbDel(t.localKey);
            saveMusic(); updateMusicUI(); renderLyricsAt(0);
            showToast('播放列表已清空');
        });

        for (const [id, label] of Object.entries({'sf-mu-seek':'播放进度', 'sf-mu-vol':'音量', 'sf-mu-query':'搜索歌曲或输入音频链接'})) {
            setDlg.querySelector('#' + id).setAttribute('aria-label', label);
        }
        updateMusicUI();

        /* ---- 右上角消息信息与思维链抽屉 ---- */
        const infoDlg = document.createElement('dialog');
        infoDlg.id = 'sf-info';
        infoDlg.className = 'sf-sheet';
        infoDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>消息信息与思维链</h2>
                <button type="button" class="sf-x-btn" data-close aria-label="关闭">${ICONS.close}</button>
            </div>
            <dl class="sf-meta-grid">
                <div class="sf-meta-card"><dt>耗时</dt><dd data-timer>暂无</dd></div>
                <div class="sf-meta-card"><dt>Token</dt><dd data-tokens>暂无</dd></div>
                <div class="sf-meta-card"><dt>版本</dt><dd><button type="button" class="sf-swipe-quick" data-swipe disabled aria-label="只有一个版本">1 / 1</button></dd></div>
            </dl>
            <div class="sf-reasoning-head">
                <span class="sf-reasoning-title">思维链<small data-state></small></span>
                <div class="sf-reasoning-actions">
                    <button type="button" class="sf-reasoning-act" data-edit-reasoning>编辑</button>
                </div>
            </div>
            <div class="sf-reasoning-box" tabindex="0"></div>
            <div class="sf-info-btns">
                <button type="button" data-sw="left">${ICONS.prev}<span>上一条</span></button>
                <button type="button" data-sw="right"><span>下一条</span>${ICONS.next}</button>
                <button type="button" data-native-action="menu">${ICONS.more}<span>消息菜单</span></button>
                <button type="button" data-native-action="edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m16 3 5 5L8 21H3v-5Z M13 6l5 5"/></svg><span>编辑消息</span></button>
            </div>
        `;
        document.body.appendChild(infoDlg);

        const messageMenuDlg = document.createElement('dialog');
        messageMenuDlg.id = 'sf-message-menu';
        messageMenuDlg.className = 'sf-sheet';
        messageMenuDlg.setAttribute('aria-labelledby', 'sf-message-menu-title');
        messageMenuDlg.innerHTML = `<div class="sf-handle"></div><div class="sf-sheet-head"><h2 id="sf-message-menu-title">消息操作</h2><button type="button" class="sf-x-btn" data-close aria-label="关闭">${ICONS.close}</button></div><div class="sf-message-actions"></div>`;
        document.body.appendChild(messageMenuDlg);
        messageMenuDlg.querySelector('[data-close]').addEventListener('click', () => messageMenuDlg.close());

        const versionsDlg = document.createElement('dialog');
        versionsDlg.id = 'sf-versions';
        versionsDlg.className = 'sf-sheet';
        versionsDlg.setAttribute('aria-labelledby', 'sf-versions-title');
        versionsDlg.innerHTML = `<div class="sf-handle"></div><div class="sf-sheet-head"><h2 id="sf-versions-title">版本预览</h2><button type="button" class="sf-x-btn" data-close aria-label="关闭">${ICONS.close}</button></div><p class="sf-note" data-version-status role="status"></p><div class="sf-dir-list"></div>`;
        document.body.appendChild(versionsDlg);
        let versionSession = null;
        let versionBusy = false;
        const nativeReturn = document.createElement('button');
        nativeReturn.id = 'sf-native-return';
        nativeReturn.type = 'button';
        nativeReturn.textContent = '关闭消息工具';
        nativeReturn.hidden = true;
        document.body.appendChild(nativeReturn);

        const silentPill = document.createElement('button');
        silentPill.id = 'sf-silent-pill';
        silentPill.type = 'button';
        silentPill.hidden = true;
        silentPill.innerHTML = '<span class="sf-silent-dot" aria-hidden="true"></span><span class="sf-silent-text"></span>';
        silentPill.addEventListener('click', e => {
            e.stopPropagation();
            if (silentRead) exitSilentRead(true);
        });
        document.body.appendChild(silentPill);

        /* ---- 章节目录抽屉 ---- */
        const dirDlg = document.createElement('dialog');
        dirDlg.id = 'sf-dir';
        dirDlg.className = 'sf-sheet';
        dirDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2>章节目录<small data-dir-total></small></h2>
                <button type="button" class="sf-x-btn" data-close aria-label="关闭">${ICONS.close}</button>
            </div>
            <button type="button" class="sf-ghost-btn" data-load-earlier>加载更早的消息</button>
            <div class="sf-dir-list"></div>
        `;
        document.body.appendChild(dirDlg);

        /* ---- 统一消息与思维链编辑抽屉 ---- */
        const editorDlg = document.createElement('dialog');
        editorDlg.id = 'sf-editor';
        editorDlg.className = 'sf-sheet';
        editorDlg.innerHTML = `
            <div class="sf-handle"></div>
            <div class="sf-sheet-head">
                <h2 data-editor-title>编辑消息</h2>
                <button type="button" class="sf-x-btn" data-editor-cancel aria-label="关闭">${ICONS.close}</button>
            </div>
            <div class="sf-tabs sf-editor-tabs" role="tablist">
                <button type="button" class="sf-tab active" role="tab" aria-selected="true" data-editor-tab="body">正文</button>
                <button type="button" class="sf-tab" role="tab" aria-selected="false" data-editor-tab="reasoning">思维链</button>
            </div>
            <textarea class="sf-editor-area" data-editor-body placeholder="输入或编辑消息正文…"></textarea>
            <textarea class="sf-editor-area" data-editor-reasoning hidden placeholder="输入或编辑思维链内容（留空保存可清空）…"></textarea>
            <div class="sf-editor-meta">
                <span data-editor-count>0 字</span>
                <span data-editor-dirty></span>
            </div>
            <div class="sf-editor-foot">
                <button type="button" class="sf-editor-btn" data-editor-cancel>取消</button>
                <button type="button" class="sf-editor-btn is-primary" data-editor-save>保存修改</button>
            </div>
        `;
        document.body.appendChild(editorDlg);
        let editorSession = null;
        let editorBusy = false;

        function isEditorDirty() {
            if (!editorSession) return false;
            const bodyVal = editorDlg.querySelector('[data-editor-body]').value;
            const reasonVal = editorDlg.querySelector('[data-editor-reasoning]').value;
            return bodyVal !== editorSession.origBody || reasonVal !== editorSession.origReasoning;
        }

        function requestCloseEditor() {
            if (!editorDlg.open) return;
            if (editorBusy) return;
            if (isEditorDirty() && editorSession && !editorSession.dirtyWarned) {
                editorSession.dirtyWarned = true;
                setText(editorDlg.querySelector('[data-editor-dirty]'), '再点一次取消将放弃修改');
                showToast('有未保存的修改，再点一次取消可放弃');
                return;
            }
            editorDlg.close();
        }

        function openSheet(d) {
            if (!d.isConnected) document.body.appendChild(d);
            d.style.removeProperty('transform');
            d.style.removeProperty('transition');
            try {
                if (!d.open) d.showModal();
            } catch {
                try { if (!d.open) d.show(); } catch {}
            }
            try { d.focus({ preventScroll: true }); } catch {}
        }

        [setDlg, infoDlg, dirDlg, versionsDlg, messageMenuDlg, editorDlg].forEach(d => {
            d.tabIndex = -1;
            let pullTimer = 0;
            const clearPullStyles = () => {
                clearTimeout(pullTimer);
                pullTimer = 0;
                d.style.removeProperty('transform');
                d.style.removeProperty('transition');
            };
            d.addEventListener('close', clearPullStyles);
            d.addEventListener('click', e => {
                if (e.target === d) {
                    const r = d.getBoundingClientRect();
                    if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) {
                        if (d === editorDlg) requestCloseEditor();
                        else d.close();
                    }
                }
            });
            let pid = null, startX = 0, startY = 0, startTime = 0, dragging = false;
            d.addEventListener('pointerdown', e => {
                if (!d.open || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
                if (!e.target.closest('.sf-handle, .sf-sheet-head')) return;
                if (e.target.closest('button, input, select, textarea, a, label')) return;
                clearTimeout(pullTimer);
                pid = e.pointerId;
                startX = e.clientX;
                startY = e.clientY;
                startTime = performance.now();
                dragging = false;
            });
            d.addEventListener('pointermove', e => {
                if (pid === null || e.pointerId !== pid) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                if (!dragging) {
                    if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
                    if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) { pid = null; return; }
                    dragging = true;
                    try { d.setPointerCapture(pid); } catch {}
                    d.style.transition = 'none';
                }
                d.style.transform = `translate3d(0, ${Math.max(0, dy).toFixed(1)}px, 0)`;
            });
            const endPull = e => {
                if (pid === null || e.pointerId !== pid) return;
                const dy = Math.max(0, e.clientY - startY);
                const dt = Math.max(1, performance.now() - startTime);
                pid = null;
                if (!dragging) return;
                dragging = false;
                try { if (d.hasPointerCapture(e.pointerId)) d.releasePointerCapture(e.pointerId); } catch {}
                const shouldClose = e.type === 'pointerup' && (dy >= 72 || (dy >= 34 && dy / dt > 0.45));
                const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
                if (shouldClose && !(d === editorDlg && isEditorDirty() && editorSession && !editorSession.dirtyWarned)) {
                    if (reduced) { clearPullStyles(); if (d.open) d.close(); }
                    else {
                        d.style.transition = 'transform 0.16s ease-out';
                        d.style.transform = 'translate3d(0, 100%, 0)';
                        pullTimer = setTimeout(() => { clearPullStyles(); if (d.open) d.close(); }, 160);
                    }
                } else if (shouldClose && d === editorDlg) {
                    clearPullStyles();
                    requestCloseEditor();
                } else {
                    if (reduced) clearPullStyles();
                    else {
                        d.style.transition = 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)';
                        d.style.transform = 'translate3d(0, 0, 0)';
                        pullTimer = setTimeout(clearPullStyles, 190);
                    }
                }
            };
            d.addEventListener('pointerup', endPull);
            d.addEventListener('pointercancel', endPull);
        });

        /* ---- 顶底栏与软键盘锁高 ---- */
        const openDrawerList = () => [...document.querySelectorAll('#top-bar .drawer-content.openDrawer, #top-settings-holder .drawer-content.openDrawer, #rightNavHolder .drawer-content.openDrawer')];
        const hasOpenDrawer = () => openDrawerList().length > 0;
        const isTopOpen = () => document.body.classList.contains('sf-top-open');
        const isBotOpen = () => document.body.classList.contains('sf-bot-open');

        // Suspend pagination only; native controls stay on the original message
        // in an overlay, without removing the reader's root layout or theme.
        function syncNativePanels() {
            if (!nativeMessageSession || !enabled) {
                nativeToolsObserver?.disconnect();
                nativeToolsObserver = null;
                clearTimeout(nativeToolsTimer);
            }
            for (const mes of chat.querySelectorAll('.sf-native-tools')) {
                if (!enabled || mes !== nativeMessageSession) mes.classList.remove('sf-native-tools');
            }
            const suspend = enabled && !!nativeMessageSession;
            if (suspend && !nativeMessageSession.classList.contains('sf-native-tools')) nativeMessageSession.classList.add('sf-native-tools');
            if (suspend === nativePanelSuspended) return;
            nativePanelSuspended = suspend;
            if (suspend) {
                cancelTurn();
                syncFrameGestures(null);
                cancelAnimationFrame(frame);
                frame = 0;
                activeResizeObs?.disconnect();
                const viewport = getViewport(nativeMessageSession);
                if (viewport) viewport.scrollLeft = 0;
            } else if (enabled) {
                document.documentElement.classList.add('sf-lock');
                document.body.classList.add('sf-reading');
                watchActiveSize();
                schedule();
            }
        }


        function lockSheldHeight(lock) {
            clearTimeout(unlockTimer);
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

        const FORM_STATIC_PROPS = [
            ['display', 'block'],
            ['visibility', 'visible'],
            ['opacity', '1'],
            ['position', 'fixed'],
            ['top', 'auto'],
            ['left', '0px'],
            ['right', '0px'],
            ['height', 'auto'],
            ['transform', 'none'],
            ['z-index', '95']
        ];
        const FORM_LOCK_KEYS = [...FORM_STATIC_PROPS.map(([k]) => k), 'bottom'];
        let savedFormInline = null;
        let lastFormBot = '';
        let lastDockBot = '';

        function lockFormInline(form) {
            if (!form) return;
            if (!savedFormInline) savedFormInline = saveInlineProps(form, FORM_LOCK_KEYS);
            for (const [k, v] of FORM_STATIC_PROPS) form.style.setProperty(k, v, 'important');
        }
        function clearFormInline() {
            const form = document.getElementById('form_sheld');
            if (form && savedFormInline) restoreInlineProps(form, savedFormInline);
            savedFormInline = null;
            lastFormBot = '';
            lastDockBot = '';
        }

        function syncBottomDockPos() {
            const form = document.getElementById('form_sheld');
            if (nativePanelSuspended || !isBotOpen() || !form) return;
            const vv = window.visualViewport;
            const ih = window.innerHeight || document.documentElement.clientHeight || 720;
            let gap = 0;
            if (vv && ih - vv.height > 100) {
                gap = Math.max(0, Math.round(ih - (vv.height + (vv.offsetTop || 0))));
            }
            const formBot = gap + 'px';
            if (lastFormBot !== formBot) {
                lastFormBot = formBot;
                form.style.setProperty('bottom', formBot, 'important');
            }
            const sendForm = document.getElementById('send_form');
            const qrBar = document.getElementById('qr--bar');
            let rawH = sendForm ? sendForm.getBoundingClientRect().height : (form.getBoundingClientRect().height || 52);
            if (qrBar && sendForm && !sendForm.contains(qrBar)) {
                rawH += qrBar.getBoundingClientRect().height;
            }
            const formH = Math.min(Math.max(44, Math.round(rawH || 52)), Math.round(ih * 0.48));
            const dockBot = (gap + formH) + 'px';
            if (lastDockBot !== dockBot) {
                lastDockBot = dockBot;
                dock.style.setProperty('top', 'auto', 'important');
                dock.style.setProperty('bottom', dockBot, 'important');
            }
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
                lockFormInline(form);
                if (enabled) updateHeaderFooter();
                syncBottomDockPos();
                requestAnimationFrame(syncBottomDockPos);
                setTimeout(syncBottomDockPos, 60);
            } else {
                if (was) lastBarCloseTime = Date.now();
                clearFormInline();
                if (form && form.contains(document.activeElement)) document.activeElement?.blur?.();
                dock.style.removeProperty('top');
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
            const openDrawers = openDrawerList();
            if (openDrawers.length) {
                openDrawers.forEach(dc => dc.closest('.drawer')?.querySelector('.drawer-toggle')?.click());
            }
            setTopBar(false);
            setBotBar(false);
        }

        const formSheld = document.getElementById('form_sheld');
        if (formSheld && typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(() => {
                if (enabled && isBotOpen()) syncBottomDockPos();
            }).observe(formSheld);
        }

        function updateVP() {
            vpRaf = 0;
            if (!enabled || nativePanelSuspended) return;
            const vv = window.visualViewport;
            const ih = window.innerHeight || document.documentElement.clientHeight || 0;
            const kbOpen = !!(vv && ih - vv.height > 100);
            document.body.classList.toggle('sf-kb-open', kbOpen);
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

        /* ---- 零节点搬移原地分栏 + 闲时邻章预渲染 + 实况目标层翻页引擎（彻底消除观察器死循环与卡顿） ---- */
        const getViewport = (mes = active) => mes?.querySelector('.mes_block') || null;
        const getMesText = (mes = active) => mes?.querySelector('.mes_text') || null;
        const setText = (el, val) => { if (el && el.textContent !== val) el.textContent = val; };


        let flowChecked = new WeakSet();
        let charCountCache = new WeakMap();
        const observedSizes = new WeakMap();
        const localScrollers = 'details, pre, .sf-expand-panel';
        const scrollBlocks = localScrollers + ', iframe';
        const scrollTimers = new WeakMap();
        chat.addEventListener('scroll', e => {
            const el = e.target;
            if (!enabled || !el.matches?.(scrollBlocks) || !active?.contains(el)) return;
            if (!el.hasAttribute('data-sf-scrolling')) el.setAttribute('data-sf-scrolling', '');
            clearTimeout(scrollTimers.get(el));
            scrollTimers.set(el, setTimeout(() => el.removeAttribute('data-sf-scrolling'), 750));
        }, true);
        // Follow a disclosure across columns only if it was visible before resizing.
        const visibleBlocks = new Map();
        function followResizedBlock(text, viewport, stride) {
            const left = viewport.getBoundingClientRect().left;
            const positions = [];
            let followed = false;
            for (const block of text.querySelectorAll(scrollBlocks)) {
                const rect = block.getBoundingClientRect();
                if (!rect.height || !rect.width) continue;
                const column = Math.floor((rect.left - left + viewport.scrollLeft + 20) / stride);
                const previous = visibleBlocks.get(block);
                if (!followed && previous && Math.abs(previous - rect.height) > 1) {
                    page = column;
                    followed = true;
                }
                positions.push({ block, column, height: rect.height });
            }
            visibleBlocks.clear();
            for (const { block, column, height } of positions) {
                if (column === page) visibleBlocks.set(block, height);
            }
        }
        const activeResizeObs = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(entries => {
                if (!enabled) return;
                if (turning) { dirtyDuringTurn = true; return; }
                let changed = false;
                for (const entry of entries) {
                    const nw = Math.round(entry.contentRect.width);
                    const nh = Math.round(entry.contentRect.height);
                    const prev = observedSizes.get(entry.target);
                    observedSizes.set(entry.target, [nw, nh]);
                    if (prev && (Math.abs(prev[0] - nw) > 1 || Math.abs(prev[1] - nh) > 1)) changed = true;
                }
                if (changed) schedule();
            })
            : null;

        function watchActiveSize() {
            if (!activeResizeObs) return;
            activeResizeObs.disconnect();
            if (!enabled || !active) return;
            const text = getMesText(active);
            if (!text) return;
            for (const el of [text, ...text.querySelectorAll(scrollBlocks)]) {
                const r = el.getBoundingClientRect();
                observedSizes.set(el, [Math.round(r.width), Math.round(r.height)]);
                activeResizeObs.observe(el);
            }
        }

        function countReadableChars(mes) {
            if (!mes) return 0;
            if (charCountCache.has(mes)) return charCountCache.get(mes);
            const text = getMesText(mes);
            if (!text) return 0;
            // Count rendered prose, not source code, hidden payloads or widgets.
            const excluded = 'script,style,template,noscript,pre,iframe,details,button,input,textarea,select,svg,canvas,nav,[hidden],[aria-hidden="true"],.mes_reasoning,.mes_reasoning_details,.mes_reasoning_content,.mes_buttons,.extraMesButtons';
            let cnt = 0;
            const visit = node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    const s = (node.nodeValue || '').replace(/\s+/g, '');
                    if (s) cnt += /[\uD800-\uDFFF]/.test(s) ? Array.from(s).length : s.length;
                    return;
                }
                if (node.nodeType !== Node.ELEMENT_NODE || node.matches(excluded)) return;
                const style = getComputedStyle(node);
                if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse' || Number(style.opacity) === 0) return;
                for (const child of node.childNodes) visit(child);
            };
            visit(text);
            charCountCache.set(mes, cnt);
            return cnt;
        }

        function getExactColWidth(mes = active) {
            const rawW = mes ? mes.getBoundingClientRect().width : 0;
            return rawW > 40 ? Math.floor(rawW) : 0;
        }

        function applyColumnsTo(mes) {
            const v = getViewport(mes);
            const text = getMesText(mes);
            const colW = getExactColWidth(mes);
            if (v && text && colW > 0) {
                styledMessages.add(mes);
                const vpH = v.clientHeight || 0;
                const colStr = `${colW}px`;
                if (v.style.getPropertyValue('--sf-vp-w') !== colStr) v.style.setProperty('--sf-vp-w', colStr);
                if (text.style.getPropertyValue('--sf-col-w') !== colStr) text.style.setProperty('--sf-col-w', colStr);
                const limit = Math.max(1, Math.floor(vpH * 0.96)) + 'px';
                if (text.style.getPropertyValue('--sf-block-limit') !== limit) text.style.setProperty('--sf-block-limit', limit);
                if (!flowChecked.has(mes) && vpH > 120) {
                    flowChecked.add(mes);
                    for (const toggle of text.querySelectorAll('[aria-expanded][aria-controls]')) {
                        const panel = document.getElementById(toggle.getAttribute('aria-controls'));
                        if (panel && panel !== text && text.contains(panel) && !panel.classList.contains('sf-expand-panel')) {
                            panel.classList.remove('sf-flow-wrap');
                            panel.classList.add('sf-expand-panel');
                        }
                    }
                    const threshold = vpH * 0.96;
                    const toWrap = [];
                    for (const el of text.querySelectorAll('div, section, article, blockquote')) {
                        if (el.classList.contains('sf-flow-wrap') || el.closest(scrollBlocks)) continue;
                        if (el.scrollHeight > threshold && window.getComputedStyle(el).display === 'block') {
                            toWrap.push(el);
                        }
                    }
                    for (const el of toWrap) el.classList.add('sf-flow-wrap');
                }
            }
            return colW;
        }

        function totalPagesOf(mes = active, cachedColW = 0) {
            const v = getViewport(mes);
            const colW = cachedColW || getExactColWidth(mes) || v?.clientWidth || 0;
            if (!v || !colW) return 1;
            return Math.max(1, Math.ceil((v.scrollWidth + 32) / (colW + 40)));
        }

        function totalChaptersCount(list = messages()) {
            const ctxLen = window.SillyTavern?.getContext?.()?.chat?.length || 0;
            const maxFloor = list.reduce((mx, el) => Math.max(mx, (Number(el.getAttribute('mesid')) || 0) + 1), 0);
            return Math.max(1, list.length, ctxLen, maxFloor);
        }

        function formatDockProgress(mes, curPage = 0, list = messages(), cachedTp = null) {
            if (!mes) return '第0/0章，第0/0页';
            const totalChap = totalChaptersCount(list);
            const chapNum = Math.min(totalChap, (Number(mes.getAttribute('mesid')) || 0) + 1);
            const tp = cachedTp ?? totalPagesOf(mes);
            const p = Math.max(1, Math.min(tp, curPage + 1));
            return `第${chapNum}/${totalChap}章，第${p}/${tp}页`;
        }

        function markSilentReady() {
            if (!silentRead || silentRead.status === 'ready') return;
            silentRead.status = 'ready';
            clearInterval(silentRead.pollTimer);
            silentRead.pollTimer = 0;
            silentPill.classList.add('is-ready');
            setText(silentPill.querySelector('.sf-silent-text'), '新版本已就绪 · 点击查看');
            if (enabled) showToast('新版本已生成');
        }

        function exitSilentRead(switchToLive = false) {
            if (!silentRead) return;
            const { liveMes, proxyMes, pollTimer } = silentRead;
            clearInterval(pollTimer);
            silentRead = null;
            silentPill.hidden = true;
            silentPill.classList.remove('is-ready');
            liveMes?.classList.remove('sf-silent-live');
            styledMessages.delete(proxyMes);
            if (fastCloneCache?.source === proxyMes) fastCloneCache = null;
            if (active === proxyMes) active = null;
            proxyMes.remove();
            if (switchToLive && enabled && liveMes?.isConnected) {
                cancelTurn();
                selectMessage(liveMes, false, 0);
            }
        }

        function isHostGenerating() {
            const c = window.SillyTavern?.getContext?.();
            if (typeof c?.isGenerating === 'function' && c.isGenerating()) return true;
            if (c?.streamingProcessor && !c.streamingProcessor.isFinished) return true;
            const stopBtn = document.getElementById('mes_stop');
            if (stopBtn && stopBtn.style.display !== 'none' && getComputedStyle(stopBtn).display !== 'none') return true;
            return false;
        }

        function attachSilentMonitor(liveMes, proxyMes, mesid, prevSwipesLen, prevSwipeId, previewSwipeId, alreadyGenerating) {
            const startedAt = Date.now();
            let lastLiveLen = (getMesText(liveMes)?.textContent || '').length;
            let idleTicks = 0;
            silentRead = {
                liveMes, proxyMes, mesid, prevSwipesLen, prevSwipeId, previewSwipeId,
                sawGenerating: alreadyGenerating || isHostGenerating(),
                status: 'generating',
                pollTimer: 0
            };
            silentPill.classList.remove('is-ready');
            setText(silentPill.querySelector('.sf-silent-text'), '正在静默生成下一条…');
            silentPill.hidden = false;
            silentRead.pollTimer = setInterval(() => {
                if (!silentRead) return;
                if (!silentRead.liveMes.isConnected) { exitSilentRead(false); return; }
                const ctx = window.SillyTavern?.getContext?.();
                const msg = ctx?.chat?.[silentRead.mesid];
                const curLen = msg?.swipes?.length || 1;
                const curId = msg?.swipe_id ?? 0;
                const generating = isHostGenerating();
                const liveTextLen = (getMesText(silentRead.liveMes)?.textContent || '').length;
                if (liveTextLen !== lastLiveLen) {
                    lastLiveLen = liveTextLen;
                    idleTicks = 0;
                    silentRead.sawGenerating = true;
                } else if (!generating) {
                    idleTicks++;
                } else {
                    idleTicks = 0;
                }
                if (generating || curLen > silentRead.prevSwipesLen || curId !== silentRead.prevSwipeId) {
                    silentRead.sawGenerating = true;
                }
                const elapsed = Date.now() - startedAt;
                // Only use polling as a late fallback if GENERATION_ENDED wasn't emitted:
                // require not generating AND text unchanged for >= 3s (5 ticks * 600ms).
                if (silentRead.sawGenerating && !generating && idleTicks >= 5) {
                    markSilentReady();
                } else if (!silentRead.sawGenerating && !generating && elapsed >= 6000) {
                    exitSilentRead(true);
                    showToast('未检测到新版本生成，已切回当前楼层');
                }
            }, 600);
        }

        function openSilentPreview(liveMes, targetSwipeId) {
            if (!liveMes?.isConnected) return;
            const mesid = Number(liveMes.getAttribute('mesid'));
            const ctx = window.SillyTavern?.getContext?.();
            const msg = ctx?.chat?.[mesid];
            const rawText = msg?.swipes?.[targetSwipeId];
            if (rawText == null) return;

            const proxyMes = cloneMessageTextShell(liveMes);
            proxyMes.removeAttribute('mesid');
            proxyMes.setAttribute('data-sf-proxy', '1');
            proxyMes.classList.add('sf-active', 'sf-silent-proxy');
            proxyMes.classList.remove('sf-preload', 'sf-native-tools', 'sf-silent-live');
            const pText = getMesText(proxyMes);
            if (pText) {
                if (cachedSwipeHtml && cachedSwipeHtml.mesid === mesid && cachedSwipeHtml.swipeId === targetSwipeId && cachedSwipeHtml.html) {
                    pText.innerHTML = cachedSwipeHtml.html;
                } else if (typeof ctx?.messageFormatting === 'function') {
                    const chName = msg.name || liveMes.getAttribute('ch_name') || '';
                    pText.innerHTML = ctx.messageFormatting(String(rawText), chName, !!msg.is_system, !!msg.is_user, mesid);
                } else {
                    pText.replaceChildren(...String(rawText).split(/\n+/).map(line => {
                        const p = document.createElement('p');
                        p.textContent = line;
                        return p;
                    }));
                }
            }
            sanitizeCloneTree(proxyMes, true);

            if (silentRead) exitSilentRead(false);
            cancelTurn();
            liveMes.classList.remove('sf-active', 'sf-preload');
            liveMes.classList.add('sf-silent-live');
            liveMes.before(proxyMes);
            active = proxyMes;
            page = 0;
            attachSilentMonitor(liveMes, proxyMes, mesid, msg.swipes.length, msg.swipe_id ?? 0, targetSwipeId, true);
            if (!isHostGenerating()) markSilentReady();
            layout();
            showToast(`已切回版本 ${targetSwipeId + 1} 阅读，后台继续生成`);
        }

        function startSilentSwipe(liveMes, nativeBtn) {
            if (!liveMes?.isConnected || !nativeBtn) return;
            if (silentRead) exitSilentRead(false);
            const savedPage = page;
            const mesid = Number(liveMes.getAttribute('mesid'));
            const ctx0 = window.SillyTavern?.getContext?.();
            const prevSwipesLen = ctx0?.chat?.[mesid]?.swipes?.length || 1;
            const prevSwipeId = ctx0?.chat?.[mesid]?.swipe_id ?? 0;

            // 1. Capture the current version BEFORE triggering ST's swipe.
            const liveHtml = getMesText(liveMes)?.innerHTML || '';
            cachedSwipeHtml = { mesid, swipeId: prevSwipeId, html: liveHtml };
            const proxyMes = cloneMessageTextShell(liveMes);
            proxyMes.removeAttribute('mesid');
            proxyMes.setAttribute('data-sf-proxy', '1');
            proxyMes.classList.add('sf-active', 'sf-silent-proxy');
            proxyMes.classList.remove('sf-preload', 'sf-native-tools', 'sf-silent-live');
            sanitizeCloneTree(proxyMes, true);

            // 2. Trigger ST's swipe while liveMes is STILL active, visible, and last in #chat.
            cancelTurn();
            nativeBtn.click();

            // 3. Synchronously swap liveMes off-screen and place proxyMes BEFORE liveMes
            //    so liveMes stays the last .mes in #chat and streams undisturbed.
            liveMes.classList.remove('sf-active', 'sf-preload');
            liveMes.classList.add('sf-silent-live');
            liveMes.before(proxyMes);
            active = proxyMes;
            page = savedPage;
            attachSilentMonitor(liveMes, proxyMes, mesid, prevSwipesLen, prevSwipeId, prevSwipeId, false);
            layout();
            showToast('正在后台静默生成下一条，可继续阅读当前版本');
        }

        function updateHeaderFooter(list = messages(), cachedTp = null) {
            if (!active) {
                setText(heading, '大番茄🍅');
                setText(footLeft, '');
                setText(footRight, '');
                return;
            }
            const refMes = silentRead && active === silentRead.proxyMes ? silentRead.liveMes : active;
            const ctx = window.SillyTavern?.getContext?.();
            const ch = ctx?.characters?.[ctx.characterId];
            const cardName = ch?.name || ch?.data?.name || ctx?.name2 || refMes.getAttribute('ch_name') || '';
            const chapNum = (Number(refMes.getAttribute('mesid')) || 0) + 1;
            setText(heading, cardName ? `第 ${chapNum} 章 · ${cardName}` : `第 ${chapNum} 章`);

            const tp = cachedTp ?? totalPagesOf(active);
            const len = countReadableChars(active);
            setText(footLeft, len ? `${len.toLocaleString()} 字` : '');
            setText(footRight, `${page + 1} / ${tp}`);

            const idx = list.indexOf(refMes);
            const prog = dock.querySelector('#sf-prog');
            const chapTxt = dock.querySelector('#sf-dock-chap');
            const maxStr = String(Math.max(0, list.length - 1));
            if (prog.max !== maxStr) prog.max = maxStr;
            const progressDisabled = list.length < 2;
            if (prog.disabled !== progressDisabled) prog.disabled = progressDisabled;
            if (!seeking && idx >= 0) prog.value = String(idx);
            if (!seeking) {
                const progressText = formatDockProgress(refMes, page, list, tp);
                setText(chapTxt, progressText);
                prog.setAttribute('aria-valuetext', progressText);
            }
        }

        function clearReadingMarks() {
            exitSilentRead(false);
            visibleBlocks.clear();
            syncFrameGestures(null);
            invalidateSnapshot();
            activeResizeObs?.disconnect();
            flowChecked = new WeakSet();
            chat.querySelectorAll('.sf-flow-wrap').forEach(el => el.classList.remove('sf-flow-wrap'));
            chat.querySelectorAll('.sf-expand-panel').forEach(el => el.classList.remove('sf-expand-panel'));
            const toClean = new Set(styledMessages);
            chat.querySelectorAll('.mes.sf-active, .mes.sf-preload').forEach(el => toClean.add(el));
            styledMessages.clear();
            for (const el of toClean) {
                el.classList.remove('sf-active', 'sf-preload');
                const v = getViewport(el);
                const t = getMesText(el);
                if (v) {
                    v.style.removeProperty('--sf-vp-w');
                    v.scrollLeft = 0;
                }
                if (t) t.style.removeProperty('--sf-col-w');
                if (t) t.style.removeProperty('--sf-block-limit');
            }
        }

        function layout(goLast = false) {
            if (!enabled || nativePanelSuspended) return;
            syncFrameGestures(active);
            const list = messages();
            let tp = null;
            if (active) {
                const colW = applyColumnsTo(active);
                const v = getViewport(active);
                if (v && colW > 0) {
                    const text = getMesText(active);
                    if (text && !goLast) followResizedBlock(text, v, colW + 40);
                    tp = totalPagesOf(active, colW);
                    page = goLast ? Math.max(0, tp - 1) : Math.max(0, Math.min(page, tp - 1));
                    const targetScroll = page * (colW + 40);
                    if (Math.abs(v.scrollLeft - targetScroll) > 0.5) v.scrollLeft = targetScroll;
                    if (text && goLast) followResizedBlock(text, v, colW + 40);
                }
            }
            const i = list.indexOf(active);
            if (i >= 0) activeIndex = i;
            updateHeaderFooter(list, tp);
            syncBottomDockPos();
            if (active) scheduleSaveProgress();
        }

        function selectMessage(el, goLast = false, initialPage = 0) {
            if (silentRead && el !== silentRead.proxyMes) exitSilentRead(false);
            if (active && active !== el) {
                active.classList.remove('sf-active');
                const oldV = getViewport(active);
                if (oldV) oldV.scrollLeft = 0;
            }
            active = el;
            page = Math.max(0, Number(initialPage) || 0);
            if (active) {
                if (active.classList.contains('sf-preload')) active.classList.remove('sf-preload');
                if (!active.classList.contains('sf-active')) active.classList.add('sf-active');
                layout(goLast);
                watchActiveSize();
            } else {
                layout();
            }
        }

        function resetChatTransform() {
            chat.style.removeProperty('transform');
            chat.style.removeProperty('box-shadow');
            chat.style.removeProperty('z-index');
        }

        function cancelTurn() {
            if (!turning) return;
            const cur = turning;
            turning = null;
            cur.cancel?.();
            cur.layer?.remove();
            resetChatTransform();
            cur.rollback?.();
        }

        function sanitizeCloneTree(root, stripAllIds = false) {
            root.querySelectorAll('script').forEach(s => s.remove());
            for (const n of [root, ...root.querySelectorAll('*')]) {
                if (stripAllIds) {
                    n.removeAttribute('id');
                } else {
                    const id = n.getAttribute('id');
                    if (id && (id.startsWith('sf-') || id === 'show_more_messages')) n.removeAttribute('id');
                }
                for (const a of [...n.attributes]) {
                    if (a.name.startsWith('on')) n.removeAttribute(a.name);
                }
            }
        }

        function buildMediaSnapshot(origEl) {
            const r = origEl.getBoundingClientRect();
            const cs = window.getComputedStyle(origEl);
            const holder = document.createElement('div');
            holder.className = 'sf-media-snap';
            holder.style.display = cs.display === 'inline' ? 'inline-block' : cs.display;
            holder.style.width = `${Math.max(0, r.width)}px`;
            holder.style.height = `${Math.max(0, r.height)}px`;
            holder.style.margin = cs.margin;
            holder.style.borderRadius = cs.borderRadius;
            holder.style.border = cs.border;
            holder.style.verticalAlign = cs.verticalAlign;
            holder.style.overflow = 'hidden';
            holder.style.boxSizing = 'border-box';

            if (origEl.tagName === 'IFRAME') {
                try {
                    const doc = origEl.contentDocument;
                    if (doc && doc.body) {
                        const sr = holder.attachShadow({ mode: 'open' });
                        const docCs = doc.defaultView?.getComputedStyle(doc.documentElement);
                        const bodyCs = doc.defaultView?.getComputedStyle(doc.body);
                        const baseStyle = document.createElement('style');
                        baseStyle.textContent = `:host{contain:content;background:${bodyCs?.backgroundColor || docCs?.backgroundColor || 'transparent'};color:${bodyCs?.color || 'inherit'};font:${bodyCs?.font || 'inherit'};}`;
                        sr.appendChild(baseStyle);

                        doc.querySelectorAll('style, link[rel="stylesheet"]').forEach(st => {
                            sr.appendChild(st.cloneNode(true));
                        });

                        const wrap = document.createElement('div');
                        const sx = doc.documentElement.scrollLeft || doc.body.scrollLeft || 0;
                        const sy = doc.documentElement.scrollTop || doc.body.scrollTop || 0;
                        wrap.style.cssText = `width:100%;min-height:100%;margin:${bodyCs?.margin || '0'};padding:${bodyCs?.padding || '0'};box-sizing:border-box;transform:translate3d(${-sx}px,${-sy}px,0);`;
                        for (const ch of doc.body.childNodes) {
                            if (ch.nodeName === 'SCRIPT' || ch.nodeName === 'STYLE') continue;
                            wrap.appendChild(ch.cloneNode(true));
                        }
                        wrap.querySelectorAll('script, iframe').forEach(el => el.remove());
                        for (const n of wrap.querySelectorAll('*')) {
                            for (const a of [...n.attributes]) if (a.name.startsWith('on')) n.removeAttribute(a.name);
                        }
                        sr.appendChild(wrap);
                    }
                } catch {}
            } else if (origEl.tagName === 'CANVAS') {
                try {
                    const cv = document.createElement('canvas');
                    cv.width = origEl.width || Math.max(1, Math.round(r.width));
                    cv.height = origEl.height || Math.max(1, Math.round(r.height));
                    cv.style.cssText = 'width:100%;height:100%;display:block;';
                    cv.getContext('2d')?.drawImage(origEl, 0, 0);
                    holder.appendChild(cv);
                } catch {}
            }
            return holder;
        }

        // Keep a single lightweight detached clone of the active message text
        // for consecutive turns in the same chapter; media is always live-sampled.
        let fastCloneCache = null;
        const invalidateSnapshot = () => { fastCloneCache = null; };
        window.addEventListener('resize', invalidateSnapshot, { passive: true });
        chat.addEventListener('load', invalidateSnapshot, true);
        chat.addEventListener('error', invalidateSnapshot, true);
        chat.addEventListener('input', invalidateSnapshot, true);
        chat.addEventListener('change', invalidateSnapshot, true);

        function copyScrollPositions(source, copy) {
            const srcRoot = getMesText(source) || source;
            const copyRoot = getMesText(copy) || copy;
            const blocks = srcRoot.querySelectorAll(localScrollers);
            if (!blocks.length) return;
            const clones = copyRoot.querySelectorAll(localScrollers);
            blocks.forEach((block, i) => {
                if (block.scrollTop && clones[i]) clones[i].scrollTop = block.scrollTop;
            });
        }

        function cloneMessageTextShell(source) {
            const srcBlock = getViewport(source);
            const srcText = getMesText(source);
            if (!srcBlock || !srcText) return source.cloneNode(true);
            const mClone = source.cloneNode(false);
            const bClone = srcBlock.cloneNode(false);
            const tClone = srcText.cloneNode(true);
            bClone.appendChild(tClone);
            mClone.appendChild(bClone);
            return mClone;
        }

        function snapshot(cachedColW = 0) {
            const srcVp = getViewport();
            if (!srcVp || !active) return null;
            const rect = chat.getBoundingClientRect();
            if (!rect.width || !rect.height) return null;

            const colW = cachedColW || getExactColWidth() || srcVp.clientWidth || 0;
            const offsetPx = page * (colW + 40);

            const layer = document.createElement('div');
            layer.className = 'sf-turn-layer';
            const leaf = document.createElement('div');
            leaf.className = 'sf-paper-leaf';
            const cloneChat = document.createElement('div');
            cloneChat.className = 'sf-chat-clone';

            const hClone = header.cloneNode(true);
            hClone.className = 'sf-header-clone';
            hClone.querySelector('#sf-heading')?.classList.add('sf-heading-clone');
            hClone.querySelector('#sf-info-btn')?.classList.add('sf-info-btn-clone');
            hClone.style.setProperty('margin', '0 auto', 'important');
            sanitizeCloneTree(hClone, true);

            const srcText = getMesText(active);
            const liveMedia = [...(srcText || active).querySelectorAll('iframe, canvas, video, object, embed')];
            let mClone;
            let reusedFastClone = false;
            if (fastCloneCache && fastCloneCache.source === active && !liveMedia.length && !fastCloneCache.node.isConnected) {
                mClone = fastCloneCache.node;
                reusedFastClone = true;
            } else {
                mClone = cloneMessageTextShell(active);
            }
            const cVp = mClone.querySelector('.mes_block');
            const cText = mClone.querySelector('.mes_block > .mes_text');
            if (!reusedFastClone) {
                if (liveMedia.length) {
                    const cloneMedia = [...mClone.querySelectorAll('iframe, canvas, video, object, embed')];
                    cloneMedia.forEach((cNode, idx) => {
                        const orig = liveMedia[idx];
                        if (orig) cNode.replaceWith(buildMediaSnapshot(orig));
                        else cNode.remove();
                    });
                }
                mClone.querySelectorAll('style, link[rel="stylesheet"]').forEach(node => node.remove());
                sanitizeCloneTree(mClone, true);
                if (cText && srcText) {
                    const cs = getComputedStyle(srcText);
                    cText.style.setProperty('font-family', cs.fontFamily, 'important');
                    cText.style.setProperty('color', cs.color, 'important');
                    const firstP = srcText.querySelector('p');
                    const indent = firstP ? getComputedStyle(firstP).textIndent : '';
                    if (indent && indent !== '0px') cText.style.setProperty('--sf-clone-indent', indent);
                    else cText.style.removeProperty('--sf-clone-indent');
                    const inlineSel = 'q, em, strong, u, mark, font, a, span';
                    const srcInlines = srcText.querySelectorAll(inlineSel);
                    if (srcInlines.length) {
                        const cloneInlines = cText.querySelectorAll(inlineSel);
                        const styleByKey = new Map();
                        for (let i = 0, len = Math.min(srcInlines.length, cloneInlines.length); i < len; i++) {
                            const orig = srcInlines[i];
                            const key = `${orig.tagName}|${orig.className}`;
                            let diff = styleByKey.get(key);
                            if (diff === undefined) {
                                const s = getComputedStyle(orig);
                                const parts = [];
                                if (s.color && s.color !== cs.color) parts.push(`color:${s.color}!important`);
                                if (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') parts.push(`background-color:${s.backgroundColor}!important`);
                                if (s.textDecorationLine && s.textDecorationLine !== 'none') parts.push(`text-decoration:${s.textDecoration}!important`);
                                if (s.borderBottomStyle && s.borderBottomStyle !== 'none' && s.borderBottomWidth !== '0px') parts.push(`border-bottom:${s.borderBottom}!important`);
                                diff = parts.join(';');
                                styleByKey.set(key, diff);
                            }
                            if (diff) {
                                const copy = cloneInlines[i];
                                const cur = copy.getAttribute('style');
                                copy.style.cssText = cur ? `${cur};${diff}` : diff;
                            }
                        }
                    }
                }
                if (!liveMedia.length) fastCloneCache = { source: active, node: mClone };
            }

            if (cVp) {
                cVp.scrollLeft = 0;
                cVp.style.setProperty('--sf-vp-w', `${colW}px`);
            }
            if (cText) {
                cText.style.setProperty('--sf-col-w', `${colW}px`);
                if (offsetPx > 0) cText.style.setProperty('transform', `translate3d(${-Math.round(offsetPx)}px, 0, 0)`, 'important');
                else cText.style.removeProperty('transform');
            }

            const fClone = footer.cloneNode(true);
            fClone.className = 'sf-footer-clone';
            fClone.style.setProperty('margin', '0 auto', 'important');
            sanitizeCloneTree(fClone, true);

            cloneChat.append(hClone, mClone, fClone);
            leaf.append(cloneChat);
            layer.append(leaf);
            sheld.appendChild(layer);
            copyScrollPositions(active, mClone);
            return { layer, leaf, w: rect.width, h: rect.height, top: rect.top };
        }

        function turn(dir, interactive = false) {
            if (!enabled || turning) return false;
            if (isTopOpen() || isBotOpen()) closeBars();

            const colW = getExactColWidth(active);
            const tp = totalPagesOf(active, colW);
            const sameCh = page + dir >= 0 && page + dir < tp;
            let nextChapter = null;
            if (!sameCh) {
                if (silentRead && active === silentRead.proxyMes) {
                    if (dir > 0) {
                        if (silentRead.status === 'ready' && silentRead.liveMes.isConnected) {
                            exitSilentRead(true);
                            return true;
                        }
                        if (!interactive) showToast('新版本仍在静默生成中，点击下方提示可切回实时查看');
                        return false;
                    }
                    const list = messages();
                    const liveIdx = list.indexOf(silentRead.liveMes);
                    nextChapter = liveIdx > 0 ? list[liveIdx - 1] : null;
                    if (!nextChapter) {
                        if (!interactive) showToast('已是已加载的第一页');
                        return false;
                    }
                } else {
                    const list = messages();
                    const curIdx = list.indexOf(active);
                    nextChapter = list[curIdx + dir] || null;
                    if (!nextChapter) {
                        if (!interactive) showToast(dir > 0 ? '已是最新一页' : '已是已加载的第一页');
                        return false;
                    }
                }
            }

            const original = { active, page };
            const mode = settings.flipMode;
            const noAnim = mode === 'none';
            const before = !noAnim ? snapshot(colW) : null;

            // 真实 #chat 直接切换到目标页作为底层/入场实况层，动画结束零节点切换、零重绘闪烁
            visibleBlocks.clear();
            if (sameCh) {
                page += dir;
                const v = getViewport(active);
                const stride = (colW || v?.clientWidth || 0) + 40;
                if (v && stride > 40) v.scrollLeft = page * stride;
                setText(footRight, `${page + 1} / ${tp}`);
                scheduleSaveProgress();
            } else if (nextChapter) {
                selectMessage(nextChapter, dir < 0);
            }

            if (noAnim || !before) { before?.layer.remove(); return true; }

            let paint;
            const w = before.w || window.innerWidth;
            const h = before.h || window.innerHeight;

            if (mode === 'curl') {
                // Fold geometry inspired by miko0523/paper-book-reader (MIT).
                // See THIRD_PARTY_NOTICES.txt. Only detached snapshots are folded.
                const back = document.createElement('div');
                back.className = 'sf-paper-back';
                const sheen = document.createElement('div');
                sheen.className = 'sf-paper-sheen';
                back.append(sheen);
                const shadow = document.createElement('div');
                shadow.className = 'sf-paper-cast';
                shadow.style.left = '0';
                shadow.style.top = '0';
                shadow.style.height = `${Math.hypot(w, h) * 2}px`;
                before.layer.prepend(shadow);
                before.layer.append(back);
                let lift = 0;
                // Anchor the fold at the actual touch height, not a book corner.
                const cy = interactive && drag
                    ? Math.max(0, Math.min(h, drag.y - before.top))
                    : h / 2;
                const cx = dir > 0 ? w : 0;
                const clip = (mx, my, nx, ny, sign) => {
                    const corners = [[0, 0], [w, 0], [w, h], [0, h]], points = [];
                    for (let i = 0; i < 4; i++) {
                        const a = corners[i], b = corners[(i + 1) % 4];
                        const da = sign * ((a[0] - mx) * nx + (a[1] - my) * ny);
                        const db = sign * ((b[0] - mx) * nx + (b[1] - my) * ny);
                        if (da >= 0) points.push(a);
                        if ((da < 0) !== (db < 0)) {
                            const t = da / (da - db);
                            points.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
                        }
                    }
                    return points.length ? `polygon(${points.map(p => `${p[0].toFixed(2)}px ${p[1].toFixed(2)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
                };
                paint = (progress, dy) => {
                    if (Number.isFinite(dy)) lift = Math.max(-h * 0.65, Math.min(h * 0.65, dy));
                    const c = Math.max(0, Math.min(1, progress));
                    const arch = Math.sin(Math.PI * c);
                    if (c < 0.0001 || c > 0.9999) {
                        before.leaf.style.clipPath = c < 0.5 ? 'none' : 'polygon(0 0,0 0,0 0)';
                        back.hidden = shadow.hidden = true;
                        return;
                    }
                    back.hidden = shadow.hidden = false;
                    const px = cx - dir * 2 * w * c;
                    // Signed vertical motion lets the same drag bend upward, flatten,
                    // then bend downward. The endpoint envelope settles the sheet.
                    const py = cy + lift * arch;
                    const length = Math.hypot(px - cx, py - cy);
                    const nx = (px - cx) / length, ny = (py - cy) / length;
                    const mx = (cx + px) / 2, my = (cy + py) / 2;
                    const dot = mx * nx + my * ny;
                    before.leaf.style.clipPath = clip(mx, my, nx, ny, 1);
                    back.style.clipPath = clip(mx, my, nx, ny, -1);
                    back.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * dot * nx},${2 * dot * ny})`;
                    const angle = Math.atan2(ny, nx) * 180 / Math.PI;
                    shadow.style.transform = `translate3d(${mx.toFixed(2)}px,${my.toFixed(2)}px,0) translateY(-50%) rotate(${angle.toFixed(2)}deg)`;
                    shadow.style.opacity = String(arch * 0.45);
                    sheen.style.background = `linear-gradient(${angle + 90}deg,rgba(0,0,0,.19),rgba(255,255,255,.23) 40%,transparent 76%)`;
                };
            } else {
                const vertical = mode === 'vertical';
                const dist = vertical ? h : w;
                const mv = a => vertical ? `translate3d(0,${a.toFixed(2)}px,0)` : `translate3d(${a.toFixed(2)}px,0,0)`;

                if (mode === 'cover') {
                    if (dir > 0) {
                        before.leaf.classList.add('sf-cover-leaf');
                        paint = e => {
                            const c = Math.max(0, Math.min(1, e));
                            before.leaf.style.transform = mv(-c * dist);
                        };
                    } else {
                        before.layer.classList.add('is-under');
                        chat.style.setProperty('z-index', '5', 'important');
                        chat.style.setProperty('box-shadow', '6px 0 24px rgba(0, 0, 0, 0.16)', 'important');
                        paint = e => {
                            const c = Math.max(0, Math.min(1, e));
                            chat.style.setProperty('transform', mv((c - 1) * dist), 'important');
                        };
                    }
                } else {
                    before.layer.classList.add('is-under');
                    chat.style.setProperty('z-index', '5', 'important');
                    paint = e => {
                        const c = Math.max(0, Math.min(1, e));
                        before.leaf.style.transform = mv(-dir * c * dist);
                        chat.style.setProperty('transform', mv(dir * (1 - c) * dist), 'important');
                    };
                }
            }

            let rafId = 0;
            const cleanup = () => {
                resetChatTransform();
                before.layer.remove();
                if (turning === cur) {
                    turning = null;
                    if (dirtyDuringTurn) {
                        dirtyDuringTurn = false;
                        if (enabled && !document.body.classList.contains('sf-kb-open')) schedule();
                    }
                }
            };
            const cur = { layer: before.layer, cancel: () => cancelAnimationFrame(rafId) };
            turning = cur;
            const started = performance.now();
            const dur = mode === 'curl' ? 300 : 250;

            function render(now) {
                const t = Math.min(1, (now - started) / dur);
                paint(1 - Math.pow(1 - t, 3.2));
                if (t < 1) rafId = requestAnimationFrame(render);
                else cleanup();
            }

            if (interactive) {
                cur.rollback = () => {
                    if (original.active?.isConnected) {
                        selectMessage(original.active, false);
                        page = original.page;
                        layout();
                    }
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
                            cleanup();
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
            if (!enabled || nativePanelSuspended) return;
            if (chat.firstElementChild !== header) chat.prepend(header);
            if (chat.lastElementChild !== footer) chat.append(footer);
            const list = messages();
            if (!list.length) { active = null; updateHeaderFooter(); return; }
            if (silentRead && active === silentRead.proxyMes && silentRead.liveMes.isConnected && silentRead.proxyMes.isConnected) {
                layout();
                return;
            }
            if (!active || !list.includes(active)) {
                cancelTurn();
                // The host may replace a message node while rendering a reply.
                // Restore its page by message ID instead of treating it as navigation.
                const replacement = active && list.find(m => m.getAttribute('mesid') === active.getAttribute('mesid'));
                if (replacement) {
                    selectMessage(replacement, false, page);
                } else {
                    const saved = readSavedProgress(list);
                    if (saved) selectMessage(saved.mes, false, saved.page);
                    else selectMessage(list[Math.min(activeIndex, list.length - 1)] || list[list.length - 1]);
                }
            } else {
                if (active.classList.contains('sf-preload')) active.classList.remove('sf-preload');
                if (!active.classList.contains('sf-active')) active.classList.add('sf-active');
                layout();
            }
        }
        const schedule = () => { if (enabled && !frame) frame = requestAnimationFrame(sync); };

        function setEnabled(val) {
            cancelAnimationFrame(exitScrollFrame);
            exitScrollFrame = 0;
            if (appearanceFrame) { saveSettings(); applyAppearance(); }
            cancelTurn();
            enabled = !!val;
            if (!enabled) {
                flushProgress();
                exitSilentRead(false);
                cachedSwipeHtml = null;
                nativeMessageSession = null;
                nativeReturn.hidden = true;
                messageMenuDlg.close();
                versionsDlg.close();
                editorDlg.close();
                versionSession = null;
            }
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
                cancelAnimationFrame(frame);
                cancelAnimationFrame(vpRaf);
                frame = 0;
                vpRaf = 0;
                cancelAnimationFrame(appearanceFrame);
                appearanceFrame = 0;
                clearInterval(infoTimer);
                lockSheldHeight(false);
                if (infoDlg.open) infoDlg.close();
                if (dirDlg.open) dirDlg.close();
                document.body.classList.remove('sf-top-open', 'sf-bot-open', 'sf-kb-open');
                clearFormInline();
                dock.style.removeProperty('top');
                dock.style.removeProperty('bottom');
                header.remove();
                footer.remove();
                resetChatTransform();
                clearReadingMarks();
                syncStatusBarColor(false);
                // Reading mode has no vertical chat scroll. Restore the latest
                // message after normal layout returns, not the old zero offset.
                const scrollToLatest = () => {
                    if (!enabled && chat.isConnected) chat.scrollTo({ top: chat.scrollHeight, behavior: 'instant' });
                };
                scrollToLatest();
                exitScrollFrame = requestAnimationFrame(() => {
                    scrollToLatest();
                    exitScrollFrame = requestAnimationFrame(() => {
                        exitScrollFrame = 0;
                        scrollToLatest();
                    });
                });
            }
            syncNativePanels();
            syncSettingsUI();
            positionFab();
        }

        /* ---- 外观与设置控制 ---- */
        let appearanceFrame = 0;
        function queueAppearance() {
            if (appearanceFrame) return;
            appearanceFrame = requestAnimationFrame(() => {
                appearanceFrame = 0;
                saveSettings();
                applyAppearance();
            });
        }
        function applyAppearance() {
            if (appearanceFrame) { cancelAnimationFrame(appearanceFrame); appearanceFrame = 0; }
            invalidateSnapshot();
            const rootStyle = document.documentElement.style;
            const selBg = backgrounds.find(b => b.id === settings.backgroundId);
            const useImg = !!(selBg && settings.backgroundEnabled);
            currentBaseBg = useImg ? (selBg.avgColor || settings.paper) : settings.paper;

            const pal = derivePalette(currentBaseBg, settings.ink);
            rootStyle.setProperty('--sf-paper', settings.paper);
            rootStyle.setProperty('--sf-ink', settings.ink);
            rootStyle.setProperty('--sf-ui-bg', pal.uiBg);
            rootStyle.setProperty('--sf-ui-fg', pal.uiFg);
            rootStyle.setProperty('--sf-ui-muted', pal.uiMuted);
            rootStyle.setProperty('--sf-ui-card', pal.uiCard);
            rootStyle.setProperty('--sf-accent', pal.accent);
            rootStyle.setProperty('--sf-accent-fg', pal.accentFg);
            rootStyle.setProperty('--sf-accent-soft', pal.accentSoft);
            rootStyle.setProperty('--sf-exit-bg', pal.exitBg);
            rootStyle.setProperty('--sf-exit-fg', pal.exitFg);
            rootStyle.setProperty('--sf-border', pal.border);
            rootStyle.setProperty('--sf-border-strong', pal.borderStrong);
            rootStyle.setProperty('--sf-font-size', settings.fontSize + 'px');
            rootStyle.setProperty('--sf-line-height', String(settings.lineHeight));
            rootStyle.setProperty('--sf-para-gap', settings.paraGap + 'em');
            rootStyle.setProperty('--sf-side-space', settings.sideSpace + 'px');
            rootStyle.setProperty('--sf-top-space', settings.topSpace + 'px');
            rootStyle.setProperty('--sf-bottom-space', settings.bottomSpace + 'px');

            if (useImg) rootStyle.setProperty('--sf-bg-img', `url("${selBg.url}")`);
            else rootStyle.removeProperty('--sf-bg-img');

            fab.hidden = !!settings.hideFloat;
            if (enabled && !nativePanelSuspended) syncStatusBarColor(true);
            syncSettingsUI();
            if (enabled) layout();
        }

        function syncSettingsUI() {
            const pill = setDlg.querySelector('[data-act="toggle-mode"]');
            setText(pill, enabled ? '退出阅读' : '进入阅读');
            pill.classList.toggle('is-exit', enabled);

            setDlg.querySelector('[name="paper"]').value = rgbToHex(...hexToRgb(settings.paper));
            setDlg.querySelector('[name="ink"]').value = rgbToHex(...hexToRgb(settings.ink));
            setDlg.querySelector('[name="accent"]').value = settings.accent || derivePalette(currentBaseBg, settings.ink).accent;
            setDlg.querySelector('[data-act="reset-accent"]').disabled = !settings.accent;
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
                btn.setAttribute('aria-pressed', String(!settings.backgroundEnabled && !settings.accent && t.paper === settings.paper && t.ink === settings.ink));
            });
            setDlg.querySelectorAll('[data-color-preset]').forEach(btn => {
                const p = colorPresets.find(p => p.id === btn.dataset.colorPreset);
                const selected = p && !settings.backgroundEnabled && p.paper === settings.paper && p.ink === settings.ink && p.accent === settings.accent;
                btn.setAttribute('aria-pressed', String(!!selected));
            });
            setDlg.querySelectorAll('[data-flip]').forEach(btn => {
                btn.setAttribute('aria-pressed', String(btn.dataset.flip === settings.flipMode));
            });
        }

        function storeColorPresets(next) {
            try { localStorage.setItem(COLOR_PRESETS_KEY, JSON.stringify(next)); }
            catch {
                setText(setDlg.querySelector('#sf-preset-status'), '未能保存：浏览器存储不可用或空间不足，请稍后重试。');
                return false;
            }
            colorPresets = next;
            renderColorPresets();
            syncSettingsUI();
            return true;
        }
        function renderColorPresets() {
            const grid = setDlg.querySelector('#sf-color-presets');
            grid.replaceChildren(...colorPresets.map(p => {
                const item = document.createElement('div');
                item.className = 'sf-saved-color';
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'sf-theme-card';
                button.dataset.colorPreset = p.id;
                button.style.setProperty('--card-bg', p.paper);
                button.style.setProperty('--card-fg', p.ink);
                button.style.setProperty('--card-accent', p.accent);
                const sample = document.createElement('strong');
                sample.innerHTML = `Aa ${ICONS.fabBook}`;
                const name = document.createElement('span');
                name.textContent = p.name;
                button.append(sample, name);
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'sf-preset-delete';
                remove.dataset.deleteColorPreset = p.id;
                remove.setAttribute('aria-label', `删除配色“${p.name}”`);
                remove.title = `删除配色“${p.name}”`;
                remove.innerHTML = ICONS.close;
                item.append(button, remove);
                return item;
            }));
        }
        function saveColorPreset() {
            const input = setDlg.querySelector('#sf-preset-name');
            const status = setDlg.querySelector('#sf-preset-status');
            const name = input.value.trim();
            if (!name) { setText(status, '请给这套配色起个名字。'); input.focus(); return; }
            if (colorPresets.some(p => p.name === name)) { setText(status, '这个名称已使用，请换个名字保存。'); input.focus(); return; }
            const preset = {
                id: globalThis.crypto?.randomUUID?.() || `color-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: name.slice(0, 32),
                paper: rgbToHex(...hexToRgb(settings.paper)), ink: rgbToHex(...hexToRgb(settings.ink)),
                accent: settings.accent || derivePalette(currentBaseBg, settings.ink).accent
            };
            if (storeColorPresets([...colorPresets, preset])) {
                input.value = '';
                setText(status, `已保存“${preset.name}”，点击下方卡片即可使用。`);
            }
        }
        setDlg.querySelector('#sf-preset-name').addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); saveColorPreset(); }
        });

        function renderBgGrid() {
            const grid = setDlg.querySelector('#sf-bg-grid');
            setDlg.querySelector('#sf-bg-cnt').textContent = String(backgrounds.length);
            grid.replaceChildren();

            backgrounds.forEach(item => {
                const tile = document.createElement('div');
                tile.className = 'sf-bg-tile';
                tile.setAttribute('role', 'button');
                tile.tabIndex = 0;
                tile.setAttribute('aria-label', `选择背景图片 ${item.name || ''}`.trim());
                tile.style.backgroundImage = `url("${item.url}")`;
                tile.setAttribute('aria-pressed', String(settings.backgroundEnabled && settings.backgroundId === item.id));
                const activateTile = () => {
                    settings.backgroundId = item.id;
                    settings.backgroundEnabled = true;
                    saveSettings(); applyAppearance(); renderBgGrid();
                };
                tile.addEventListener('click', activateTile);
                tile.addEventListener('keydown', e => {
                    if (e.target !== tile) return;
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateTile(); }
                });

                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'sf-bg-del';
                del.setAttribute('aria-label', '删除背景');
                del.innerHTML = ICONS.close;
                del.addEventListener('click', async e => {
                    e.stopPropagation();
                    if (bgBusy) return;
                    bgBusy = true;
                    try {
                        const remain = backgrounds.filter(b => b !== item);
                        await dbPut('backgrounds', remain.map(({ id, name, blob, avgColor }) => ({ id, name, blob, avgColor })));
                        URL.revokeObjectURL(item.url);
                        backgrounds = remain;
                        if (settings.backgroundId === item.id) {
                            settings.backgroundId = remain[0]?.id || null;
                            settings.backgroundEnabled = false;
                        }
                        saveSettings(); applyAppearance();
                    } catch (err) {
                        showToast(err.message || '背景删除失败，请重试');
                    } finally {
                        bgBusy = false;
                        renderBgGrid();
                    }
                });
                tile.append(del);
                grid.append(tile);
            });

            if (backgrounds.length < MAX_BG) {
                const add = document.createElement('button');
                add.type = 'button';
                add.className = 'sf-bg-add';
                add.disabled = bgBusy;
                add.innerHTML = `${ICONS.imagePlus}<span>导入图片</span>`;
                add.addEventListener('click', () => setDlg.querySelector('[name="bgFile"]').click());
                grid.append(add);
            }
        }

        function openSettings() {
            syncSettingsUI();
            renderBgGrid();
            syncMusicProgress();
            openSheet(setDlg);
        }

        setDlg.addEventListener('click', e => {
            const tabBtn = e.target.closest('.sf-tab');
            if (tabBtn) {
                const k = tabBtn.dataset.tab;
                setDlg.querySelectorAll('.sf-tab').forEach(b => {
                    const on = b === tabBtn;
                    b.classList.toggle('active', on);
                    b.setAttribute('aria-selected', String(on));
                });
                setDlg.querySelectorAll('.sf-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === k));
                return;
            }
            const presetBtn = e.target.closest('[data-color-preset]');
            if (presetBtn) {
                const p = colorPresets.find(p => p.id === presetBtn.dataset.colorPreset);
                if (!p) return;
                settings.paper = p.paper; settings.ink = p.ink; settings.accent = p.accent;
                settings.backgroundEnabled = false;
                saveSettings(); applyAppearance(); renderBgGrid();
                setText(setDlg.querySelector('#sf-preset-status'), `已使用“${p.name}”。`);
                return;
            }
            const deletePreset = e.target.closest('[data-delete-color-preset]');
            if (deletePreset) {
                const p = colorPresets.find(p => p.id === deletePreset.dataset.deleteColorPreset);
                if (p && storeColorPresets(colorPresets.filter(item => item !== p))) {
                    setText(setDlg.querySelector('#sf-preset-status'), `已删除“${p.name}”，当前配色保持不变。`);
                }
                return;
            }
            const themeBtn = e.target.closest('[data-theme]');
            if (themeBtn) {
                const t = THEMES[Number(themeBtn.dataset.theme)];
                settings.paper = t.paper; settings.ink = t.ink; settings.accent = null; settings.backgroundEnabled = false;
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
            else if (act === 'save-colors') { saveColorPreset(); }
            else if (act === 'reset-accent') { settings.accent = null; saveSettings(); applyAppearance(); }
            else if (act === 'toggle-mode') { setDlg.close(); setEnabled(!enabled); }
            else if (act === 'reset-typo') {
                ['fontSize', 'lineHeight', 'paraGap', 'sideSpace', 'topSpace', 'bottomSpace'].forEach(k => settings[k] = DEFAULTS[k]);
                saveSettings(); applyAppearance(); showToast('已恢复默认排版');
            }
        });

        ['paper', 'ink', 'accent'].forEach(k => {
            setDlg.querySelector(`[name="${k}"]`).addEventListener('input', e => {
                settings[k] = e.target.value;
                if (k === 'paper') settings.backgroundEnabled = false;
                saveSettings(); applyAppearance();
                if (k === 'paper') renderBgGrid();
            });
        });
        ['sideSpace', 'topSpace', 'bottomSpace', 'paraGap'].forEach(k => {
            setDlg.querySelector(`[name="${k}"]`).addEventListener('input', e => {
                settings[k] = Number(e.target.value); queueAppearance();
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
            let item = null;
            try {
                const id = crypto?.randomUUID?.() || String(Date.now());
                item = await prepareImage({ id, name: file.name, blob: file });
                const next = [...backgrounds, item];
                await dbPut('backgrounds', next.map(({ id: i, name: n, blob: b, avgColor: ac }) => ({ id: i, name: n, blob: b, avgColor: ac })));
                backgrounds = next;
                settings.backgroundId = item.id;
                settings.backgroundEnabled = true;
                saveSettings(); applyAppearance();
            } catch (err) {
                if (item && !backgrounds.includes(item)) URL.revokeObjectURL(item.url);
                showToast(err.message || '图片导入失败');
            } finally {
                bgBusy = false; renderBgGrid();
            }
        });

        /* ---- 右上角消息信息与思维链抽屉 ---- */
        function refreshInfo() {
            if (!infoDlg.open || !enabled || !infoMessage?.isConnected) { try { infoDlg.close(); } catch {} return; }
            const mesId = Number(infoMessage.getAttribute('mesid'));
            const msg = window.SillyTavern?.getContext?.()?.chat?.[mesId];

            let tStr = infoMessage.querySelector('.mes_timer')?.textContent?.trim();
            if (!tStr && msg?.gen_started && msg?.gen_finished) {
                const ms = new Date(msg.gen_finished) - new Date(msg.gen_started);
                if (Number.isFinite(ms) && ms >= 0) tStr = `${(ms / 1000).toFixed(1)}s`;
            }
            setText(infoDlg.querySelector('[data-timer]'), tStr || '暂无');

            const tok = infoMessage.querySelector('.tokenCounterDisplay')?.textContent?.trim()
                || (msg?.extra?.token_count != null ? String(msg.extra.token_count) : '');
            setText(infoDlg.querySelector('[data-tokens]'), tok || '暂无');

            const swIdx = msg?.swipe_id ?? 0;
            const swTot = Math.max(1, msg?.swipes?.length || 1);
            const quickSwipe = infoDlg.querySelector('[data-swipe]');
            setText(quickSwipe, `${swIdx + 1} / ${swTot}`);
            quickSwipe.disabled = !msg;
            quickSwipe.title = '查看各版本摘要并选择';
            quickSwipe.setAttribute('aria-label', `版本 ${swIdx + 1} / ${swTot}，查看版本预览`);
            for (const [action, selector] of [['menu', '.extraMesButtons'], ['edit', '.mes_edit']]) {
                infoDlg.querySelector(`[data-native-action="${action}"]`).disabled = !infoMessage.querySelector(selector);
            }

            const thinking = infoMessage.dataset.reasoningState === 'thinking';
            setText(infoDlg.querySelector('[data-state]'), thinking ? '思考中…' : '');

            const editReasoningBtn = infoDlg.querySelector('[data-edit-reasoning]');
            if (editReasoningBtn) editReasoningBtn.disabled = !msg || thinking || isHostGenerating();

            const reasoning = msg?.extra?.reasoning ?? infoMessage.querySelector('.mes_reasoning')?.textContent?.trim() ?? '';
            const box = infoDlg.querySelector('.sf-reasoning-box');
            const follow = box.scrollHeight - box.clientHeight - box.scrollTop < 32;
            const txt = String(reasoning || (thinking ? '等待思维链输出…' : '此楼层暂无思维链内容。'));
            if (box.textContent !== txt) box.textContent = txt;
            if (follow) box.scrollTop = box.scrollHeight;

            infoDlg.querySelector('[data-sw="left"]').disabled = !infoMessage.querySelector('.swipe_left') || swIdx <= 0;
            infoDlg.querySelector('[data-sw="right"]').disabled = !infoMessage.querySelector('.swipe_right');
        }

        function syncEditorMeta() {
            const bodyArea = editorDlg.querySelector('[data-editor-body]');
            const reasonArea = editorDlg.querySelector('[data-editor-reasoning]');
            const activeArea = reasonArea.hidden ? bodyArea : reasonArea;
            const len = activeArea.value.replace(/\s+/g, '').length;
            setText(editorDlg.querySelector('[data-editor-count]'), `${len.toLocaleString()} 字`);
            const reasonTab = editorDlg.querySelector('[data-editor-tab="reasoning"]');
            if (reasonTab) setText(reasonTab, reasonArea.value.trim() ? '思维链 · 有' : '思维链');
            if (editorSession) {
                editorSession.dirtyWarned = false;
                setText(editorDlg.querySelector('[data-editor-dirty]'), isEditorDirty() ? '有未保存修改' : '');
            }
        }

        function setEditorTab(tab, focusInput = false) {
            const isReasoning = tab === 'reasoning';
            const bodyArea = editorDlg.querySelector('[data-editor-body]');
            const reasonArea = editorDlg.querySelector('[data-editor-reasoning]');
            bodyArea.hidden = isReasoning;
            reasonArea.hidden = !isReasoning;
            editorDlg.querySelectorAll('[data-editor-tab]').forEach(btn => {
                const on = btn.dataset.editorTab === tab;
                btn.classList.toggle('active', on);
                btn.setAttribute('aria-selected', String(on));
            });
            syncEditorMeta();
            if (focusInput) (isReasoning ? reasonArea : bodyArea).focus();
        }

        function openUnifiedEditor(mes, initialTab = 'body') {
            if (!mes?.isConnected) return false;
            const ctx = window.SillyTavern?.getContext?.();
            const mesId = Number(mes.getAttribute('mesid'));
            const msg = ctx?.chat?.[mesId];
            if (!ctx || !msg || typeof ctx.saveChat !== 'function' || typeof ctx.updateMessageBlock !== 'function') return false;
            if (isHostGenerating()) {
                showToast('请先等待当前生成结束后再编辑');
                return true;
            }
            infoDlg.close();
            dirDlg.close();
            messageMenuDlg.close();
            cancelTurn();
            if (silentRead) exitSilentRead(false);
            if (!enabled) setEnabled(true);
            closeBars();
            if (active !== mes) selectMessage(mes, false);

            const origBody = String(msg.mes ?? '');
            const origReasoning = String(msg.extra?.reasoning ?? mes.querySelector('.mes_reasoning')?.textContent ?? '');
            editorSession = { mes, mesId, msg, chat: ctx.chat, origBody, origReasoning, dirtyWarned: false };
            editorBusy = false;
            setText(editorDlg.querySelector('[data-editor-title]'), `编辑第 ${mesId + 1} 章`);
            editorDlg.querySelector('[data-editor-body]').value = origBody;
            editorDlg.querySelector('[data-editor-reasoning]').value = origReasoning;
            setEditorTab(initialTab, false);
            openSheet(editorDlg);
            return true;
        }

        async function saveUnifiedEditor() {
            const session = editorSession;
            if (!session || editorBusy) return;
            const ctx = window.SillyTavern?.getContext?.();
            if (!ctx || ctx.chat !== session.chat || session.chat[session.mesId] !== session.msg) {
                showToast('消息已变化，无法保存');
                editorDlg.close();
                return;
            }
            const nextBody = editorDlg.querySelector('[data-editor-body]').value;
            const nextReasoning = editorDlg.querySelector('[data-editor-reasoning]').value;
            const bodyChanged = nextBody !== session.origBody;
            const reasonChanged = nextReasoning !== session.origReasoning;
            if (!bodyChanged && !reasonChanged) {
                editorDlg.close();
                return;
            }
            editorBusy = true;
            const saveBtn = editorDlg.querySelector('[data-editor-save]');
            saveBtn.disabled = true;
            setText(saveBtn, '保存中…');
            try {
                const msg = session.msg;
                if (bodyChanged) {
                    msg.mes = nextBody;
                    if (Array.isArray(msg.swipes) && msg.swipe_id != null && msg.swipe_id < msg.swipes.length) {
                        msg.swipes[msg.swipe_id] = nextBody;
                    }
                }
                if (reasonChanged) {
                    msg.extra = msg.extra || {};
                    msg.extra.reasoning = nextReasoning;
                    if (Array.isArray(msg.swipe_info) && msg.swipe_id != null) {
                        const swId = msg.swipe_id;
                        msg.swipe_info[swId] = msg.swipe_info[swId] || {};
                        msg.swipe_info[swId].extra = msg.swipe_info[swId].extra || {};
                        msg.swipe_info[swId].extra.reasoning = nextReasoning;
                    }
                }
                ctx.updateMessageBlock(session.mesId, msg);
                try { ctx.eventSource?.emit?.(ctx.eventTypes?.MESSAGE_EDITED, session.mesId); } catch {}
                await ctx.saveChat();
                charCountCache.delete(session.mes);
                flowChecked.delete(session.mes);
                fastCloneCache = null;
                editorSession = null;
                editorDlg.close();
                schedule();
                showToast(bodyChanged && reasonChanged ? '正文与思维链已保存' : reasonChanged ? '思维链已保存' : '正文已保存');
            } catch (err) {
                showToast(err?.message || '保存失败，请重试');
            } finally {
                editorBusy = false;
                saveBtn.disabled = false;
                setText(saveBtn, '保存修改');
            }
        }

        editorDlg.addEventListener('close', () => { editorSession = null; editorBusy = false; });
        editorDlg.addEventListener('cancel', e => {
            if (isEditorDirty() && editorSession && !editorSession.dirtyWarned) {
                e.preventDefault();
                requestCloseEditor();
            }
        });
        editorDlg.addEventListener('input', syncEditorMeta);
        editorDlg.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                saveUnifiedEditor();
            }
        });
        editorDlg.addEventListener('click', e => {
            const tabBtn = e.target.closest('[data-editor-tab]');
            if (tabBtn) { setEditorTab(tabBtn.dataset.editorTab, true); return; }
            if (e.target.closest('[data-editor-cancel]')) { requestCloseEditor(); return; }
            if (e.target.closest('[data-editor-save]')) { saveUnifiedEditor(); return; }
        });

        infoBtn.addEventListener('click', e => {
            e.stopPropagation();
            if (!active) return;
            cancelTurn();
            infoMessage = silentRead && active === silentRead.proxyMes ? silentRead.liveMes : active;
            openSheet(infoDlg);
            infoDlg.querySelector('.sf-reasoning-box').scrollTop = 0;
            refreshInfo();
            clearInterval(infoTimer);
            infoTimer = setInterval(refreshInfo, 250);
        });
        infoDlg.querySelector('[data-close]').addEventListener('click', () => infoDlg.close());
        infoDlg.addEventListener('close', () => { clearInterval(infoTimer); infoTimer = null; infoMessage = null; });
        infoDlg.addEventListener('click', e => {
            if (e.target.closest('[data-edit-reasoning]') && infoMessage) {
                if (!openUnifiedEditor(infoMessage, 'reasoning')) showToast('当前消息暂不支持编辑思维链');
                return;
            }
            const quick = e.target.closest('[data-swipe]');
            if (quick && infoMessage && !quick.disabled) {
                openVersions(infoMessage);
                return;
            }
            const nativeAction = e.target.closest('[data-native-action]');
            if (nativeAction && infoMessage && !nativeAction.disabled) {
                const mes = infoMessage;
                if (nativeAction.dataset.nativeAction === 'menu') {
                    infoDlg.close();
                    openMessageMenu(mes);
                    return;
                }
                openNativeEditor(mes);
                return;
            }
            const sw = e.target.closest('[data-sw]');
            if (sw && infoMessage) {
                const native = infoMessage.querySelector('.swipe_' + sw.dataset.sw);
                if (native) {
                    const ctx = window.SillyTavern?.getContext?.();
                    const mesId = Number(infoMessage.getAttribute('mesid'));
                    const msg = ctx?.chat?.[mesId];
                    const swIdx = msg?.swipe_id ?? 0;
                    const swTot = Math.max(1, msg?.swipes?.length || 1);
                    const willGenerate = sw.dataset.sw === 'right' && swIdx + 1 >= swTot;
                    infoDlg.close();
                    if (willGenerate && !silentRead && !ctx?.isGenerating?.() && infoMessage === active) {
                        startSilentSwipe(infoMessage, native);
                    } else {
                        if (silentRead) exitSilentRead(false);
                        cancelTurn();
                        page = 0;
                        native.click();
                        schedule();
                    }
                }
                return;
            }

        });

        function openNativeEditor(mes) {
            if (openUnifiedEditor(mes, 'body')) return;
            const native = mes?.querySelector('.mes_edit');
            if (!mes?.isConnected || !native || native.matches(':disabled,[aria-disabled="true"],.disabled')) return;
            if (chat.querySelector('#curEditTextarea, .edit_textarea')) {
                showToast('请先保存或取消当前消息编辑');
                return;
            }
            infoDlg.close();
            dirDlg.close();
            messageMenuDlg.close();
            cancelTurn();
            if (nativeMessageSession) finishNativeTools();
            if (!enabled) setEnabled(true);
            closeBars();
            // Select only when moving to a different floor; preserve current page otherwise.
            if (active !== mes) selectMessage(mes, false);
            nativeMessageSession = mes;
            nativeReturn.hidden = false;
            syncNativePanels();
            setTimeout(() => {
                if (enabled && nativeMessageSession === mes && native.isConnected) {
                    const rDetails = mes.querySelector('.mes_reasoning_details');
                    if (rDetails && rDetails.tagName === 'DETAILS') rDetails.open = true;
                    watchNativeTools(mes, 'edit');
                    native.click();
                } else if (nativeMessageSession === mes) finishNativeTools();
            }, 0);
        }

        function copyMessageIcon(native) {
            const wrapper = document.createElement('span');
            wrapper.className = 'sf-message-action-icon';
            wrapper.setAttribute('aria-hidden', 'true');
            // Copy only visual icon classes, never message action classes/IDs:
            // delegated ST handlers must run on the original button exactly once.
            const fontIcon = [native, ...native.querySelectorAll('[class]')].find(el =>
                [...el.classList].some(cls => /^fa-/.test(cls)));
            if (fontIcon) {
                const icon = document.createElement('i');
                icon.className = [...fontIcon.classList].filter(cls => /^(?:fa|fas|far|fab|fal|fad|fat)$|^fa-/.test(cls)).join(' ');
                wrapper.append(icon);
            } else {
                const svg = native.matches('svg') ? native : native.querySelector('svg');
                if (svg) {
                    const icon = svg.cloneNode(true);
                    icon.querySelectorAll('script,foreignObject,a,animate,set').forEach(el => el.remove());
                    for (const el of [icon, ...icon.querySelectorAll('*')]) {
                        for (const attr of [...el.attributes]) {
                            if (/^on/i.test(attr.name) || ['id', 'class', 'style', 'tabindex', 'href', 'xlink:href'].includes(attr.name)) el.removeAttribute(attr.name);
                        }
                    }
                    icon.setAttribute('focusable', 'false');
                    wrapper.append(icon);
                } else {
                    // Theme-defined glyphs can live directly on the native control.
                    const pseudo = getComputedStyle(native, '::before');
                    const content = pseudo.content;
                    if (content && content !== 'none' && content !== 'normal' && /^['"]/.test(content)) {
                        const glyph = document.createElement('span');
                        glyph.textContent = content.slice(1, -1);
                        glyph.style.fontFamily = pseudo.fontFamily;
                        glyph.style.fontWeight = pseudo.fontWeight;
                        wrapper.append(glyph);
                    }
                }
            }
            return wrapper.childNodes.length ? wrapper : null;
        }

        const htmlParser = new DOMParser();
        function openMessageMenu(mes) {
            const group = mes.querySelector('.extraMesButtons');
            const candidates = group ? [...group.querySelectorAll('button,[role="button"],.mes_button,.interactable,[title]')] : [];
            const actions = candidates.filter(el => !el.hidden && !candidates.some(other => other !== el && other.contains(el)));
            const list = messageMenuDlg.querySelector('.sf-message-actions');
            list.replaceChildren();
            const names = { mes_copy: '复制消息', mes_edit: '编辑消息', mes_delete: '删除消息', mes_translate: '翻译消息', mes_narrate: '朗读消息', mes_prompt: '查看提示词' };
            actions.forEach((native, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                const raw = native.getAttribute('aria-label') || native.getAttribute('title') || native.textContent?.trim();
                const label = raw ? htmlParser.parseFromString(raw, 'text/html').body.textContent.trim() : '';
                const text = document.createElement('span');
                text.className = 'sf-message-action-label';
                text.textContent = label || Object.entries(names).find(([cls]) => native.classList.contains(cls))?.[1] || `操作 ${index + 1}`;
                const icon = copyMessageIcon(native);
                if (icon) button.append(icon);
                button.append(text);
                button.disabled = native.matches(':disabled,[aria-disabled="true"],.disabled');
                button.addEventListener('click', () => {
                    if (!enabled || !mes.isConnected || !native.isConnected || !mes.contains(native)) { messageMenuDlg.close(); return; }
                    if (native.matches(':disabled,[aria-disabled="true"],.disabled')) return;
                    messageMenuDlg.close();
                    setTimeout(() => {
                        if (!enabled || !native.isConnected || !mes.isConnected) return;
                        if (native.matches('.mes_edit')) {
                            nativeMessageSession = mes;
                            nativeReturn.hidden = false;
                            syncNativePanels();
                            watchNativeTools(mes, 'edit');
                        }
                        native.click();
                    }, 0);
                });
                list.append(button);
            });
            if (!actions.length) {
                const empty = document.createElement('p');
                empty.className = 'sf-note';
                empty.textContent = '当前消息暂无可用操作';
                list.append(empty);
            }
            openSheet(messageMenuDlg);
        }

        function finishNativeTools() {
            nativeMessageSession = null;
            nativeReturn.hidden = true;
            syncNativePanels();
        }
        function watchNativeTools(mes, action) {
            nativeToolsObserver?.disconnect();
            clearTimeout(nativeToolsTimer);
            let sawEditor = false, sawMenu = false;
            const visible = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
            const check = (deadline = false) => {
                if (nativeMessageSession !== mes) return;
                if (!enabled || !mes.isConnected) { finishNativeTools(); return; }
                const editor = mes.querySelector('#curEditTextarea, .edit_textarea, .mes_reasoning_details textarea');
                const hasEditor = !!editor;
                const hasMenu = visible(mes.querySelector('.extraMesButtons'));
                if (hasEditor) sawEditor = true;
                if (hasMenu) sawMenu = true;
                if (sawEditor && !hasEditor) { finishNativeTools(); return; }
                if (!hasEditor && action === 'menu' && sawMenu && !hasMenu) { finishNativeTools(); return; }
                if (deadline && !hasEditor && !hasMenu) finishNativeTools();
            };
            nativeToolsObserver = new MutationObserver(() => check());
            nativeToolsObserver.observe(mes, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
            // A disabled/refused host action must not leave pagination suspended.
            nativeToolsTimer = setTimeout(() => check(true), 1500);
        }
        nativeReturn.addEventListener('click', () => {
            if (nativeMessageSession?.querySelector('#curEditTextarea, .edit_textarea, .mes_reasoning_details textarea')) {
                showToast('请先保存或取消消息编辑');
                return;
            }
            finishNativeTools();
        });

        function versionPreview(raw) {
            const doc = htmlParser.parseFromString(String(raw || ''), 'text/html');
            doc.querySelectorAll('script,style,iframe,template').forEach(el => el.remove());
            return (doc.body.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 180) || '此版本暂无正文';
        }
        function openVersions(mes) {
            const ctx = window.SillyTavern?.getContext?.();
            const id = Number(mes.getAttribute('mesid'));
            const msg = ctx?.chat?.[id];
            if (!msg) return;
            infoDlg.close();
            versionSession = { chat: ctx.chat, id, msg };
            versionBusy = false;
            const swipes = msg.swipes?.length ? msg.swipes : [msg.mes || getMesText(mes)?.textContent || ''];
            const generating = isHostGenerating();
            const liveSwipeId = msg.swipe_id ?? 0;
            const viewingSwipeId = silentRead && silentRead.mesid === id && silentRead.previewSwipeId != null ? silentRead.previewSwipeId : liveSwipeId;
            setText(
                versionsDlg.querySelector('[data-version-status]'),
                generating ? `共 ${swipes.length} 个版本 · 生成中，点旧版本可静默阅读` : `共 ${swipes.length} 个版本，点击摘要切换`
            );
            versionsDlg.querySelector('.sf-dir-list').replaceChildren(...swipes.map((text, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'sf-dir-item';
                button.dataset.version = String(index);
                const isViewing = index === viewingSwipeId;
                const isLive = index === liveSwipeId;
                if (isViewing) button.setAttribute('aria-current', 'page');
                const title = document.createElement('strong');
                let badge = '';
                if (generating && isLive) badge = isViewing ? ' · 生成中（当前）' : ' · 生成中';
                else if (isViewing) badge = ' · 当前';
                title.textContent = `版本 ${index + 1}${badge}`;
                const preview = document.createElement('span');
                preview.textContent = versionPreview(isLive ? msg.mes || text : text);
                button.append(title, preview);
                return button;
            }));
            openSheet(versionsDlg);
            versionsDlg.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
        }
        versionsDlg.querySelector('[data-close]').addEventListener('click', () => versionsDlg.close());
        versionsDlg.addEventListener('close', () => { versionSession = null; });
        versionsDlg.addEventListener('click', async e => {
            const button = e.target.closest('[data-version]');
            const session = versionSession;
            if (!button || !session || versionBusy) return;
            const target = Number(button.dataset.version);
            const valid = () => enabled && versionSession === session && window.SillyTavern?.getContext?.()?.chat === session.chat && session.chat[session.id] === session.msg;
            if (!valid()) { versionsDlg.close(); return; }
            if (!Number.isInteger(target) || target < 0 || target >= (session.msg.swipes?.length || 0)) return;
            const liveSwipeId = session.msg.swipe_id ?? 0;
            if (isHostGenerating()) {
                versionsDlg.close();
                messageMenuDlg.close();
                if (target === liveSwipeId) {
                    if (silentRead) exitSilentRead(true);
                } else {
                    const liveMes = silentRead?.mesid === session.id ? silentRead.liveMes : messages().find(m => Number(m.getAttribute('mesid')) === session.id);
                    if (liveMes) openSilentPreview(liveMes, target);
                }
                return;
            }
            if (target === liveSwipeId) {
                versionsDlg.close();
                if (silentRead && silentRead.mesid === session.id) exitSilentRead(true);
                return;
            }
            if (silentRead) exitSilentRead(false);
            versionBusy = true;
            versionsDlg.querySelectorAll('[data-version]').forEach(b => b.disabled = true);
            const status = versionsDlg.querySelector('[data-version-status]');
            setText(status, '正在切换…');
            try {
                const ctx = window.SillyTavern?.getContext?.();
                if (!ctx) throw new Error('ST 上下文不可用');
                if (ctx.isGenerating?.() || ctx.swipe?.isAllowed?.() === false) throw new Error('请等当前生成或编辑结束后再切换');
                if (typeof ctx.swipe?.to === 'function') {
                    await ctx.swipe.to(null, target > (session.msg.swipe_id ?? 0) ? 'right' : 'left', {
                        message: session.msg, forceMesId: session.id, forceSwipeId: target,
                        forceDuration: 0, source: 'swipe_picker'
                    });
                } else {
                    // Older ST: use its own buttons and wait for each confirmed
                    // change. Never write chat data or step beyond saved versions.
                    for (let steps = 0; valid() && session.msg.swipe_id !== target && steps < session.msg.swipes.length; steps++) {
                        const previous = session.msg.swipe_id ?? 0;
                        const mes = messages().find(m => Number(m.getAttribute('mesid')) === session.id);
                        const native = mes?.querySelector(previous < target ? '.swipe_right' : '.swipe_left');
                        if (!native || native.matches(':disabled,[aria-disabled="true"],.disabled')) throw new Error('当前消息暂不支持切换版本');
                        native.click();
                        const deadline = Date.now() + 2500;
                        while (valid() && (session.msg.swipe_id ?? 0) === previous && Date.now() < deadline) await new Promise(r => setTimeout(r, 50));
                        if (!valid()) return;
                        if ((session.msg.swipe_id ?? 0) === previous) throw new Error('ST 未完成切换，请稍后再试');
                        await new Promise(r => setTimeout(r, 350));
                    }
                }
                if (!valid()) return;
                if (session.msg.swipe_id !== target) throw new Error('ST 未完成切换，请稍后再试');
                const mes = messages().find(m => Number(m.getAttribute('mesid')) === session.id);
                if (mes) { cancelTurn(); selectMessage(mes); }
                messageMenuDlg.close();
                versionsDlg.close();
            } catch (error) {
                if (valid()) setText(status, error.message || '切换失败，请重试');
            } finally {
                if (versionSession === session) {
                    versionBusy = false;
                    versionsDlg.querySelectorAll('[data-version]').forEach(b => b.disabled = false);
                }
            }
        });

        /* ---- 目录抽屉 ---- */
        function updateLoadBtn() {
            const native = chat.querySelector('#show_more_messages');
            const btn = dirDlg.querySelector('[data-load-earlier]');
            btn.hidden = !loadingEarlier && !native;
            btn.disabled = loadingEarlier || !native || native.matches(':disabled,[aria-disabled="true"],.disabled');
            btn.textContent = loadingEarlier ? '正在加载…' : '加载更早的消息';
        }
        let deletingChapter = false;
        function revealDirectoryActions(row) {
            dirDlg.querySelector('.sf-dir-row.is-open')?.classList.remove('is-open');
            row?.classList.add('is-open');
        }
        function bindDirectorySwipe(row, btn) {
            let start, dragged = false;
            btn.addEventListener('pointerdown', e => {
                if (!e.isPrimary || e.button !== 0) return;
                dragged = false;
                start = e;
                btn.setPointerCapture(e.pointerId);
            });
            btn.addEventListener('pointermove', e => {
                if (start?.pointerId !== e.pointerId) return;
                const dx = e.clientX - start.clientX;
                const dy = e.clientY - start.clientY;
                if (!dragged && Math.abs(dy) > Math.max(8, Math.abs(dx))) {
                    start = null;
                    return;
                }
                if (Math.abs(dx) > 8) dragged = true;
                if (dragged) {
                    const initial = row.classList.contains('is-open') ? -104 : 0;
                    row.style.setProperty('--drag', Math.max(-104, Math.min(0, initial + dx)) + 'px');
                }
            });
            function endDrag() {
                start = null;
                row.style.removeProperty('--drag');
            }
            btn.addEventListener('pointerup', e => {
                if (start?.pointerId !== e.pointerId) return;
                const dx = e.clientX - start.clientX;
                endDrag();
                if (Math.abs(dx) >= 32) {
                    dragged = true;
                    revealDirectoryActions(dx < 0 ? row : null);
                }
            });
            btn.addEventListener('pointercancel', endDrag);
            btn.addEventListener('lostpointercapture', endDrag);
            btn.addEventListener('click', e => {
                if (dragged && e.detail) e.stopImmediatePropagation();
                else if (row.classList.contains('is-open')) {
                    revealDirectoryActions(null);
                    e.stopImmediatePropagation();
                }
            }, true);
            row.addEventListener('keydown', e => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                e.preventDefault();
                btn.focus();
                revealDirectoryActions(e.key === 'ArrowLeft' ? row : null);
            });
        }
        function renderDirectory() {
            const list = messages();
            const context = window.SillyTavern?.getContext?.();
            dirDlg.querySelector('[data-dir-total]').textContent = `共 ${totalChaptersCount(list)} 章 · 左滑编辑/删除`;
            const box = dirDlg.querySelector('.sf-dir-list');
            box.replaceChildren(...list.map(mes => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sf-dir-item';
                const chapNum = (Number(mes.getAttribute('mesid')) || 0) + 1;
                const st = document.createElement('strong');
                st.textContent = `第 ${chapNum} 章 · ${mes.getAttribute('ch_name') || mes.querySelector('.name_text')?.textContent || '消息'}`;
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
                const row = document.createElement('div');
                row.className = 'sf-dir-row';
                const edit = document.createElement('button');
                edit.type = 'button';
                edit.className = 'sf-dir-edit';
                edit.dataset.editMessage = mes.getAttribute('mesid');
                edit.title = `编辑第 ${chapNum} 章消息`;
                edit.setAttribute('aria-label', edit.title);
                const nativeEdit = mes.querySelector('.mes_edit');
                edit.disabled = !nativeEdit || nativeEdit.matches(':disabled,[aria-disabled="true"],.disabled');
                edit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 5 5L8 21H3v-5Z M13 6l5 5"/></svg>';
                edit.addEventListener('click', () => openNativeEditor(mes));
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'sf-dir-delete';
                remove.dataset.deleteMessage = mes.getAttribute('mesid');
                const id = chapNum - 1;
                const totalNow = context?.chat?.length || totalChaptersCount(list);
                remove.title = chapNum < totalNow ? `删除第 ${chapNum} 章及之后消息` : `删除第 ${chapNum} 章消息`;
                remove.setAttribute('aria-label', remove.title);
                remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';
                const message = context?.chat?.[id];
                remove.disabled = typeof context?.deleteMessage !== 'function' || deletingChapter;
                remove.addEventListener('click', async () => {
                    if (deletingChapter) return;
                    const ctx = window.SillyTavern?.getContext?.();
                    if (!ctx || !chat.contains(mes) || mes.getAttribute('mesid') !== String(id) || !message || ctx.chat?.[id] !== message) {
                        renderDirectory();
                        return;
                    }
                    if (ctx.isGenerating?.() || chat.querySelector('#curEditTextarea, .edit_textarea') || editorDlg.open) {
                        window.alert('请先结束生成或编辑，再删除消息。');
                        return;
                    }
                    const total = ctx.chat.length;
                    const count = Math.max(1, total - id);
                    const confirmText = count > 1
                        ? `确定删除第 ${chapNum} 章及之后的全部消息（第 ${chapNum} ~ ${total} 章，共 ${count} 条）吗？此操作无法撤销。`
                        : `确定删除第 ${chapNum} 章的整条消息及其所有版本吗？此操作无法撤销。`;
                    if (!window.confirm(confirmText)) return;
                    deletingChapter = true;
                    dirDlg.querySelectorAll('.sf-dir-delete').forEach(b => b.disabled = true);
                    try {
                        // Delete from the tail down to id so indices stay stable across every ST version.
                        for (let targetId = total - 1; targetId >= id; targetId--) {
                            await ctx.deleteMessage(targetId, undefined, false, false);
                        }
                        if (active && !chat.contains(active)) {
                            active = null;
                            page = 0;
                            activeIndex = Math.max(0, messages().length - 1);
                        }
                        showToast(count > 1 ? `已删除第 ${chapNum} ~ ${total} 章（共 ${count} 条）` : `已删除第 ${chapNum} 章`);
                    } catch (error) {
                        window.alert(error.message || '删除失败，请重试');
                    } finally {
                        deletingChapter = false;
                        if (dirDlg.open) renderDirectory();
                        schedule();
                    }
                });
                btn.setAttribute('aria-description', '左滑或按左方向键显示编辑和删除');
                bindDirectorySwipe(row, btn);
                row.append(btn, edit, remove);
                return row;
            }));
            dirSig = list.map(m => m.getAttribute('mesid')).join(',');
            updateLoadBtn();
        }
        function openDirectory() {
            cancelTurn();
            renderDirectory();
            openSheet(dirDlg);
            const cur = dirDlg.querySelector('[aria-current]');
            if (cur) {
                try { cur.scrollIntoView({ block: 'center', behavior: 'instant' }); }
                catch { cur.scrollIntoView({ block: 'center' }); }
            }
        }
        dirDlg.querySelector('[data-close]').addEventListener('click', () => dirDlg.close());
        dirDlg.querySelector('[data-load-earlier]').addEventListener('click', () => {
            const native = chat.querySelector('#show_more_messages');
            if (loadingEarlier || !native) return;
            loadingEarlier = true; updateLoadBtn();
            native.click();
            setTimeout(() => { loadingEarlier = false; renderDirectory(); schedule(); }, 1000);
        });

        /* ---- 悬浮球拖拽与点击 ---- */
        function fabBounds() {
            const vw = window.innerWidth || 375, vh = window.innerHeight || 720;
            // Keep half the button reachable at either edge, including after resize.
            const halfWidth = (fab.offsetWidth || 44) / 2;
            return { minX: -halfWidth, maxX: vw - halfWidth, minY: 56, maxY: Math.max(56, vh - 80) };
        }
        function positionFab() {
            const { minX, maxX, minY, maxY } = fabBounds();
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
                // Use layout coordinates so hover scaling cannot shift the drag origin.
                ox = fab.offsetLeft; oy = fab.offsetTop;
            });
            fab.addEventListener('pointermove', e => {
                if (!down || !e.isPrimary) return;
                e.stopPropagation();
                const dx = e.clientX - sx, dy = e.clientY - sy;
                if (!moved && Math.hypot(dx, dy) > 14) {
                    moved = true;
                    try { fab.setPointerCapture(e.pointerId); } catch {}
                }
                if (moved) {
                    const { minX, maxX, minY, maxY } = fabBounds();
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
        extBtn.innerHTML = `${ICONS.fabBook}<span>大番茄🍅（打开控制台）</span>`;
        extBtn.addEventListener('click', openSettings);
        extBox.appendChild(extBtn);

        const wandEntry = document.createElement('div');
        wandEntry.id = 'sf-wand-entry';
        wandEntry.className = 'list-group-item flex-container flexGap5';
        wandEntry.setAttribute('role', 'button');
        wandEntry.tabIndex = 0;
        wandEntry.innerHTML = `<div class="extensionsMenuExtensionButton" style="display:inline-flex;align-items:center;justify-content:center;">${ICONS.fabBook}</div><span>大番茄🍅设置</span>`;
        wandEntry.addEventListener('click', openSettings);
        wandEntry.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSettings(); }
        });

        const mountEntries = () => {
            if (extBox.isConnected && wandEntry.isConnected) return;
            if (!extBox.isConnected) document.querySelector('#extensions_settings')?.appendChild(extBox);
            if (!wandEntry.isConnected) document.querySelector('#extensionsMenu')?.appendChild(wandEntry);
        };
        mountEntries();
        // Watch only the mount points and their ancestor chain. Changes inside
        // chat text, lyrics or playlists cannot remove our menu entries.
        const entryObserver = new MutationObserver(() => {
            if (extBox.isConnected && wandEntry.isConnected) return;
            mountEntries();
            observeEntryParents();
        });
        function observeEntryParents() {
            entryObserver.disconnect();
            const parents = new Set([document.body]);
            for (const target of [extBox, wandEntry, document.getElementById('extensions_settings'), document.getElementById('extensionsMenu')]) {
                for (let el = target?.parentElement; el; el = el.parentElement) parents.add(el);
            }
            for (const el of parents) entryObserver.observe(el, { childList: true });
            // Before host menus exist, discover them even when inserted deeply.
            if (!extBox.isConnected || !wandEntry.isConnected) entryObserver.observe(document.body, { childList: true, subtree: true });
        }
        observeEntryParents();

        /* ---- 底部进度坞事件（仅保留目录按钮与精简章节进度文本） ---- */
        const prog = dock.querySelector('#sf-prog');
        prog.addEventListener('input', () => {
            seeking = true;
            const list = messages();
            const t = list[Number(prog.value)];
            if (t) setText(dock.querySelector('#sf-dock-chap'), formatDockProgress(t, t === active ? page : 0, list));
        });
        prog.addEventListener('change', () => {
            seeking = false; cancelTurn();
            const t = messages()[Number(prog.value)];
            if (t) selectMessage(t, false);
        });
        dock.querySelector('#sf-dock-dir').addEventListener('click', () => { setBotBar(false); openDirectory(); });

        /* ---- 触摸拖拽与点击分区 ---- */
        const INTERACTIVE = 'a,button,input,textarea,select,summary,label,video,audio,iframe,[role="button"],[onclick],[contenteditable="true"]';
        function ownsGesture(e) {
            return e.defaultPrevented || e.target.closest(INTERACTIVE + ',[role="slider"],[data-sf-no-turn]') || e.target.isContentEditable;
        }
        let drag = null, suppressTapUntil = 0;

        // Events in a frame don't bubble to #chat. Keep the live frame in place
        // until release so it can deliver the whole gesture, even across chapters.
        const frameBindings = new Map();
        function syncFrameGestures(mes) {
            for (const [frame, binding] of frameBindings) {
                if (mes?.contains(frame) && frame.contentDocument === binding.doc) continue;
                binding.controller.abort();
                binding.style.remove();
                if (drag?.source === binding.doc) drag = null;
                frameBindings.delete(frame);
            }
            for (const frame of mes?.querySelectorAll('.mes_text iframe') || []) {
                const doc = frame.contentDocument;
                if (!doc?.head || frameBindings.has(frame)) continue;
                const controller = new AbortController();
                const style = doc.createElement('style');
                style.textContent = 'html, body { touch-action: pan-y pinch-zoom; } html { overflow-y: auto !important; overscroll-behavior-y: contain; scrollbar-width: thin; }';
                doc.head.append(style);
                frameBindings.set(frame, { doc, controller, style });
                const options = { signal: controller.signal, capture: true };
                doc.addEventListener('pointerdown', beginPageDrag, options);
                doc.addEventListener('pointermove', movePageDrag, options);
                doc.addEventListener('pointerup', endDrag, options);
                doc.addEventListener('pointercancel', endDrag, options);
                doc.addEventListener('click', e => {
                    if (ownsGesture(e) || doc.getSelection()?.toString()) return;
                    const rect = frame.getBoundingClientRect();
                    pageTap(e, rect.left + frame.clientLeft + e.clientX, rect.top + frame.clientTop + e.clientY);
                }, { signal: controller.signal });
            }
        }
        chat.addEventListener('load', e => {
            if (enabled && !nativePanelSuspended && e.target.tagName === 'IFRAME' && active?.contains(e.target)) syncFrameGestures(active);
        }, true);

        chat.addEventListener('touchstart', e => { if (enabled && !ownsGesture(e)) e.stopPropagation(); }, { passive: true });
        chat.addEventListener('touchend', e => { if (enabled && !ownsGesture(e)) e.stopPropagation(); }, { passive: true });
        chat.addEventListener('touchmove', e => {
            if (!enabled || (!drag && ownsGesture(e))) return;
            e.stopPropagation();
            if (drag?.dir && e.cancelable) e.preventDefault();
        }, { passive: false });

        function beginPageDrag(e) {
            if (!enabled || nativePanelSuspended || turning || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
            if (ownsGesture(e) || e.target.closest('#sf-info-btn')) return;
            const rect = chat.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            drag = {
                source: e.currentTarget,
                id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX,
                lastTime: performance.now(), velocity: 0,
                width: Math.max(200, rect.width * 0.82), val: 0, dir: 0,
                deferTurn: settings.flipMode === 'none' || e.currentTarget !== chat
            };
        }
        chat.addEventListener('pointerdown', beginPageDrag);

        function movePageDrag(e) {
            if (!drag || drag.source !== e.currentTarget || drag.id !== e.pointerId) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.dir) {
                if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { drag = null; return; }
                if (Math.abs(dx) < 10) return;
                drag.dir = dx < 0 ? 1 : -1;
                e.target.ownerDocument?.getSelection()?.removeAllRanges();
                if (!drag.deferTurn) {
                    if (!turn(drag.dir, true) || !turning?.dragTo) { drag = null; return; }
                }
                try { (drag.source === chat ? chat : drag.source.documentElement).setPointerCapture(e.pointerId); } catch {}
            }
            const now = performance.now(), dt = now - drag.lastTime;
            if (dt > 4) {
                drag.velocity = -(e.clientX - drag.lastX) * drag.dir / dt;
                drag.lastX = e.clientX; drag.lastTime = now;
            }
            drag.val = Math.max(0, Math.min(1, -dx * drag.dir / drag.width));
            turning?.dragTo?.(drag.val, dy);
            if (e.cancelable) e.preventDefault();
        }
        chat.addEventListener('pointermove', movePageDrag);

        function endDrag(e) {
            if (!drag || drag.source !== e.currentTarget || drag.id !== e.pointerId) return;
            if (drag.dir) {
                suppressTapUntil = performance.now() + 90;
                const flick = performance.now() - drag.lastTime < 90 && drag.velocity >= 0.3 && drag.val >= 0.04;
                const commit = e.type === 'pointerup' && (drag.val >= 0.18 || flick);
                if (drag.deferTurn) { if (commit) turn(drag.dir, false); }
                else turning?.finish?.(drag.val, commit);
            }
            drag = null;
        }
        chat.addEventListener('pointerup', endDrag);
        chat.addEventListener('pointercancel', endDrag);

        chat.addEventListener('click', e => pageTap(e, e.clientX, e.clientY));
        function pageTap(e, x, y) {
            if (!enabled || nativePanelSuspended || performance.now() < suppressTapUntil || e.target.closest('#sf-info-btn')) return;
            if (ownsGesture(e) || window.getSelection?.()?.toString()) {
                if (e.target.closest('summary, details')) setTimeout(() => enabled && layout(), 50);
                return;
            }
            const rect = chat.getBoundingClientRect();
            const py = y - rect.top;
            const rx = (x - rect.left) / rect.width;
            const topZone = Math.max(76, rect.height * 0.10);
            const botZone = Math.max(82, rect.height * 0.10);
            const sideTap = py > topZone && py < rect.height - botZone && (rx < 0.32 || rx > 0.68);
            if (sideTap) turn(rx < 0.32 ? -1 : 1);
            else if (isTopOpen() || isBotOpen()) closeBars();
            else if (Date.now() - lastBarCloseTime < 60) return;
            else if (py <= topZone) setTopBar(true);
            else if (py >= rect.height - botZone) setBotBar(true);
            else openSettings();
        }

        document.addEventListener('click', e => {
            if (!enabled) return;
            if (e.target?.closest?.('#send_but')) {
                const ta = document.getElementById('send_textarea');
                if (ta && ta.value.trim()) {
                    setBotBar(false);
                    // Sending is not navigation: keep the current chapter and page,
                    // including while the host is still waiting for a reply.
                    schedule();
                }
            }
        }, true);

        document.addEventListener('keydown', e => {
            if (!enabled || document.querySelector('dialog.sf-sheet[open]')) return;
            if (nativeMessageSession) {
                if (e.key === 'Escape') { e.preventDefault(); nativeReturn.click(); }
                return;
            }
            if (e.target.closest('input,textarea,select,[contenteditable="true"],dialog,.popup') || e.ctrlKey || e.altKey || e.metaKey) return;
            if (e.key === 'Escape') {
                if (isTopOpen() || isBotOpen()) closeBars();
                else setEnabled(false);
                return;
            }
            if (hasOpenDrawer()) return;
            if (e.defaultPrevented || (chat.contains(e.target) && ownsGesture(e))) return;
            if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); turn(-1); }
            else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); turn(1); }
            else if (e.key === 'Home' && active) { e.preventDefault(); cancelTurn(); page = 0; layout(); }
            else if (e.key === 'End' && active) { e.preventDefault(); cancelTurn(); page = Math.max(0, totalPagesOf(active) - 1); layout(); }
        });

        /* ---- 监听 DOM 与酒馆事件（忽略页眉页脚自身更新，杜绝观察器死循环） ---- */
        new MutationObserver(mutations => {
            let hasContentChange = false;
            let needsLayout = false;
            for (const m of mutations) {
                const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                if (!t || header.contains(t) || footer.contains(t)) continue;
                const mes = t.closest?.('.mes[mesid]');
                if (m.type === 'attributes') {
                    const body = getMesText(mes);
                    // Reader layout writes its own root styles/classes. Ignore
                    // those so counting never creates a layout/observer loop.
                    if (!body || t === body || !body.contains(t)) continue;
                }
                hasContentChange = true;
                if (mes) {
                    charCountCache.delete(mes);
                    flowChecked.delete(mes);
                    if (fastCloneCache?.source === mes) fastCloneCache = null;
                    if (!active || mes === active) needsLayout = true;
                } else {
                    needsLayout = true;
                }
            }
            if (!hasContentChange) return;
            if (dirDlg.open) {
                const sig = messages().map(m => m.getAttribute('mesid')).join(',');
                if (sig !== dirSig) renderDirectory();
                else updateLoadBtn();
            }
            if (enabled && needsLayout && !document.body.classList.contains('sf-kb-open')) {
                if (turning) dirtyDuringTurn = true;
                else schedule();
            }
        }).observe(chat, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'aria-hidden', 'aria-expanded', 'height', 'open', 'style', 'class'] });

        window.addEventListener('pagehide', flushProgress);
        window.addEventListener('resize', () => { positionFab(); schedVP(); if (enabled && !isBotOpen() && !lockedSheldH) { cancelTurn(); schedule(); } }, { passive: true });
        window.visualViewport?.addEventListener('resize', () => { positionFab(); schedVP(); }, { passive: true });
        window.visualViewport?.addEventListener('scroll', () => { positionFab(); schedVP(); }, { passive: true });

        const ctx = window.SillyTavern?.getContext?.();
        const es = ctx?.eventSource, et = ctx?.eventTypes;
        if (es && et) {
            if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, () => {
                flushProgress();
                if (infoDlg.open) infoDlg.close();
                if (dirDlg.open) dirDlg.close();
                messageMenuDlg.close();
                versionsDlg.close();
                editorDlg.close();
                versionSession = null;
                nativeMessageSession = null;
                nativeReturn.hidden = true;
                syncNativePanels();
                cancelTurn();
                clearReadingMarks();
                active = null; page = 0;
                activeIndex = Math.max(0, messages().length - 1);
                if (enabled) schedule();
            });
            if (et.MESSAGE_SWIPED) es.on(et.MESSAGE_SWIPED, id => {
                if (silentRead && Number(id) === silentRead.mesid) return;
                if (enabled && active && Number(active.getAttribute('mesid')) === Number(id)) {
                    cancelTurn(); page = 0; schedule();
                }
            });
            if (et.GENERATION_STARTED) es.on(et.GENERATION_STARTED, () => {
                if (silentRead) silentRead.sawGenerating = true;
            });
            ['GENERATION_ENDED', 'GENERATION_STOPPED'].forEach(ev => {
                if (et[ev]) es.on(et[ev], () => {
                    if (silentRead && silentRead.sawGenerating) markSilentReady();
                    if (enabled) schedule();
                });
            });
            ['MESSAGE_UPDATED', 'MESSAGE_RECEIVED'].forEach(ev => {
                if (et[ev]) es.on(et[ev], () => { if (enabled) schedule(); });
            });
        }

        renderColorPresets();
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
