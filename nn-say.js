/* ══════════════════════════════════════════════════════════════════════
   NEWNORMAL — 영어 발음 듣기 (nn-say.js, 2026-12-10 · §0-AU)

   회장님: "렉시콘의 룩업에서 검색한 영어 단어 또는 내가 이미 등록해놓은 영어 단어의 영어 발음을
           바로 음성으로 들어볼 수 있는 시스템을 구축해놓을 수 있나?"

   어디에 🔊 가 생기나
     · LOOK UP 의 영어 결과(영어 사전 · 외래어의 영어 원어) — [🔊 미국] [🔊 영국] + 발음기호
     · 내 단어 카드 — 단어에 영어가 들어 있으면(hedge · 'Liquidity trap' · '레퍼럴 (referral)') 단어 바로 옆에 작은 🔊
     · VOCAB QUIZ — 영어 단어가 나오면 단어 오른쪽 🔊 · 자판 P · (켜 두면) 카드가 나올 때 저절로

   무엇으로 읽나
     ① 사전(Free Dictionary · dictionaryapi.dev)에 원어민 녹음이 있으면 그 녹음 — 미국 · 영국 따로
     ② 없으면 이 기기의 음성(Web Speech API · 미국 en-US / 영국 en-GB 목소리 중 가장 자연스러운 것)
     · 곧바로(1.8초 안) 한 번 더 누르면 천천히(녹음 0.7배 · 음성 0.62배)
     · LOOK UP 에서 찾은 단어의 녹음 주소 · 발음기호는 이 기기에 기억해 둔다(nn_say_cache_v1 · 400개) —
       나중에 카드 · 퀴즈에서 누르면 같은 녹음이 바로 나온다. 기억에 없는 한 낱말은 처음 누를 때(또는 퀴즈에 나올 때) 사전에 물어 둔다.

   설정(이 기기만 · nn_say_pref_v1): acc 'us' | 'uk' — LOOK UP 에서 마지막으로 누른 쪽 · auto — 퀴즈에서 저절로 읽기(기본 꺼짐)
     LOOK UP 아래 ⚙ 사전 연결 · 사용 안내 › '🔊 영어 발음 듣기' 에서 바꾼다.

   API  window.__nnSay = { can, word, say, stop, prefetch, info, ipa, learn, remember, pref, setPref, decorate, ICON }
   로딩 순서: … → nn-srs.js → nn-wordlink.js → nn-say.js → nn-media.js …
   ══════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.__nnSay) return;

  var CK = 'nn_say_cache_v1', PK = 'nn_say_pref_v1', MAXC = 400, NEG_MS = 7 * 864e5;
  var EMPTY_T = '새로운 용어 혹은 단어 기입';
  var synth = null; try { synth = ('speechSynthesis' in window) ? window.speechSynthesis : null; } catch(e) {}
  var hasUtt = typeof window.SpeechSynthesisUtterance === 'function';
  var hasAudio = typeof window.Audio === 'function';

  /* 녹음 주소 기억은 기록이 아니라 임시 값 — 백업에서 되돌릴 때 건너뛰는 '기기에만 두는 칸'에 올린다(nn-glance 와 같은 방식) */
  try { if (window.__nnLocalOnlyKeys) window.__nnLocalOnlyKeys[CK] = 1; } catch(e) {}
  function lsGet(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e) { return null; } }
  function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function toast(m){ try { if (window.__nnToast) window.__nnToast(m); } catch(e) {} }

  /* ── 설정 (이 기기만) ── */
  function pref(){ var p = lsGet(PK) || {}; return { acc: p.acc === 'uk' ? 'uk' : 'us', auto: !!p.auto }; }
  function setPref(o){
    var p = pref();
    Object.keys(o || {}).forEach(function(k){ if (k === 'acc') p.acc = o.acc === 'uk' ? 'uk' : 'us'; else if (k === 'auto') p.auto = !!o.auto; });
    lsSet(PK, p);
    return p;
  }

  /* ── 읽을 말 고르기 ──
     전부 영어면 그대로, 한글과 섞여 있으면 가장 긴 영어 조각(글자 2개 이상) — '유동성 함정(Liquidity trap) — …' → 'Liquidity trap' */
  function tidy(s){ return String(s).replace(/[’‘]/g, "'").replace(/\s*[,\/&.]+\s*$/, '').replace(/\s+/g, ' ').trim().slice(0, 80); }
  function letters(s){ return String(s).replace(/[^A-Za-z]/g, '').length; }
  function word(t){
    var s = String(t == null ? '' : t).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s || s === EMPTY_T) return '';
    if (/^[A-Za-z][A-Za-z\s\-'’.,&\/]*$/.test(s)) return letters(s) >= 2 ? tidy(s) : '';
    var best = '', m, re = /[A-Za-z][A-Za-z'’\-]*(?:[ \-][A-Za-z][A-Za-z'’\-]*)*/g;
    while ((m = re.exec(s))){ if (letters(m[0]) > letters(best)) best = m[0]; }
    return letters(best) >= 2 ? tidy(best) : '';
  }
  function key(w){ return String(w || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim(); }
  function can(){ return !!((synth && hasUtt) || hasAudio); }

  /* ── 기억해 둔 발음 (이 기기만) ── { 낱말: { i 발음기호, iu 미국 · ik 영국 발음기호, u 미국 · k 영국 · a 그 밖의 녹음, t 시각, n 1=사전에 없음 } } */
  var mem = null;
  function cache(){ if (!mem){ mem = lsGet(CK); if (!mem || typeof mem !== 'object') mem = {}; } return mem; }
  function info(w){
    var c = cache()[key(w)];
    if (!c) return null;
    if (c.n && Date.now() - (c.t || 0) > NEG_MS) return null;      /* '사전에 없음'은 7일 뒤 다시 물어본다 */
    return c;
  }
  function remember(w, au){
    var k = key(w); if (!k || !au) return;
    var c = cache(), o = { t: Date.now() };
    ['i', 'iu', 'ik', 'u', 'k', 'a'].forEach(function(f){ if (au[f]) o[f] = String(au[f]).slice(0, 300); });
    if (!o.u && !o.k && !o.a && !o.i) o.n = 1;
    c[k] = o;
    var ks = Object.keys(c);
    if (ks.length > MAXC){
      ks.sort(function(a, b){ return (c[a].t || 0) - (c[b].t || 0); });
      ks.slice(0, ks.length - MAXC).forEach(function(x){ delete c[x]; });
    }
    lsSet(CK, c);
  }
  function safeUrl(u){
    u = String(u || '').trim(); if (u.indexOf('//') === 0) u = 'https:' + u;
    return /^https:\/\/[^\s"'<>]+\.(mp3|ogg|wav|m4a)(\?[^\s"'<>]*)?$/i.test(u) ? u : '';
  }
  /* Free Dictionary 응답에서 녹음 · 발음기호 고르기 */
  function parse(j){
    if (!Array.isArray(j)) return null;
    var au = { i: '', iu: '', ik: '', u: '', k: '', a: '' };
    j.forEach(function(e){
      if (!e || typeof e !== 'object') return;
      if (!au.i && e.phonetic) au.i = String(e.phonetic);
      (e.phonetics || []).forEach(function(p){
        if (!p) return;
        var url = safeUrl(p.audio), tx = p.text ? String(p.text) : '';
        if (!au.i && tx) au.i = tx;
        if (!url) return;
        if (/-us\.[a-z0-9]+(\?|$)/i.test(url)){ if (!au.u){ au.u = url; if (tx) au.iu = tx; } }
        else if (/-uk\.[a-z0-9]+(\?|$)/i.test(url)){ if (!au.k){ au.k = url; if (tx) au.ik = tx; } }
        else if (!au.a) au.a = url;
      });
    });
    return au;
  }
  /* LOOK UP 이 받아 온 사전 응답을 그대로 넘기면 — 골라서 기억하고 돌려준다 */
  function learn(w, raw){ var au = parse(raw); if (au) remember(w, au); return au; }
  function ipa(w, acc){
    var c = info(w); if (!c || c.n) return '';
    acc = acc || pref().acc;
    return (acc === 'uk' ? (c.ik || c.iu) : (c.iu || c.ik)) || c.i || '';
  }

  function getJSON(url, ms){
    return new Promise(function(res){
      var done = false, ctl = (typeof AbortController === 'function') ? new AbortController() : null;
      var t = setTimeout(function(){ if (done) return; done = true; try { if (ctl) ctl.abort(); } catch(e) {} res(undefined); }, ms || 6000);
      fetch(url, ctl ? { signal: ctl.signal } : undefined)
        .then(function(r){ return r.text(); })
        .then(function(tx){ if (done) return; done = true; clearTimeout(t); var j = null; try { j = JSON.parse(tx); } catch(e) {} res(j); })
        .catch(function(){ if (done) return; done = true; clearTimeout(t); res(undefined); });
    });
  }
  /* 사전에 물어 두기 — 한 낱말만 · 같은 말은 한 번만 (닿지 못했으면 기억하지 않는다) */
  var flying = {};
  function prefetch(w){
    var k = key(word(w) || w);
    if (!/^[a-z][a-z'\-]{0,40}$/.test(k)) return Promise.resolve(null);
    var c = info(k); if (c) return Promise.resolve(c.n ? null : c);
    if (flying[k]) return flying[k];
    flying[k] = getJSON('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(k), 6000).then(function(j){
      delete flying[k];
      if (j === undefined) return null;
      var au = parse(j);
      remember(k, au || {});
      return au && (au.u || au.k || au.a || au.i) ? info(k) : null;
    });
    return flying[k];
  }

  /* ── 목소리 고르기 ── 미국 en-US · 영국 en-GB 가운데 자연스러운 것(Natural · Neural · Google · Siri 계열)부터 */
  var VS = [];
  function loadVoices(){ try { VS = (synth && synth.getVoices()) || []; } catch(e) { VS = []; } }
  if (synth){
    loadVoices();
    try { if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices); else synth.onvoiceschanged = loadVoices; } catch(e) {}
  }
  function voice(acc){
    if (!VS.length) loadVoices();
    var re = acc === 'uk' ? /^en[-_](GB|UK)\b/i : /^en[-_]US\b/i;
    var c = VS.filter(function(v){ return re.test(v.lang || ''); });
    if (!c.length) c = VS.filter(function(v){ return /^en\b/i.test(v.lang || ''); });
    if (!c.length) return null;
    var rank = function(v){
      var n = v.name || '';
      return (/Natural|Neural|Premium|Enhanced/i.test(n) ? 0 : 4) + (/Google/i.test(n) ? 0 : 2)
           + (/Samantha|Ava|Allison|Aria|Jenny|Guy|Daniel|Serena|Libby|Sonia|Ryan|Kate|Arthur/i.test(n) ? 0 : 1);
    };
    c = c.slice().sort(function(a, b){ return rank(a) - rank(b); });
    return c[0];
  }

  /* ── 소리 내기 ── */
  var cur = null, last = { k: '', t: 0 };
  function stop(){
    var c = cur; cur = null;
    try { if (synth && (synth.speaking || synth.pending)) synth.cancel(); } catch(e) {}
    if (c){
      if (c.audio){ try { c.audio.pause(); } catch(e) {} }
      if (c.timer) clearTimeout(c.timer);
      if (c.btn) c.btn.classList.remove('say-on');
    }
  }
  function tts(w, acc, slow, mine){
    if (!synth || !hasUtt) return false;
    mine.tts = true;
    try {
      var u = new window.SpeechSynthesisUtterance(w);
      u.lang = acc === 'uk' ? 'en-GB' : 'en-US';
      var v = voice(acc); if (v) u.voice = v;
      u.rate = slow ? 0.62 : 0.92; u.pitch = 1; u.volume = 1;
      u.onend = function(){ end(mine); };
      u.onerror = function(){ end(mine); };
      mine.utt = u;
      try { if (synth.speaking || synth.pending) synth.cancel(); } catch(e) {}
      synth.speak(u);
      return true;
    } catch(e) { return false; }
  }
  function end(mine){
    if (cur !== mine) return;
    if (mine.timer) clearTimeout(mine.timer);
    if (mine.btn) mine.btn.classList.remove('say-on');
    cur = null;
  }
  /* say(글, { acc:'us'|'uk', btn: 누른 단추(소리 나는 동안 .say-on), au: 이미 받아 둔 녹음, slow }) */
  function say(text, o){
    o = o || {};
    var w = word(text) || '';
    if (!w) return false;
    if (!can()){ toast('이 브라우저는 소리 내어 읽기를 지원하지 않아요'); return false; }
    var k = key(w), acc = o.acc === 'uk' || o.acc === 'us' ? o.acc : pref().acc;
    /* 같은 말 · 같은 발음(미국/영국)을 1.8초 안에 다시 누를 때만 천천히 — 미국 → 영국 견주어 듣기는 보통 속도 */
    var slow = !!o.slow || (last.k === k + '|' + acc && Date.now() - last.t < 1800);
    last = { k: k + '|' + acc, t: Date.now() };
    stop();
    var mine = { btn: o.btn || null, k: k };
    cur = mine;
    if (mine.btn) mine.btn.classList.add('say-on');
    mine.timer = setTimeout(function(){ end(mine); }, slow ? 9000 : 6000);
    var one = !/\s/.test(k);
    var au = (o.au && (o.au.u || o.au.k || o.au.a)) ? o.au : info(k);
    var url = (au && !au.n) ? (acc === 'uk' ? (au.k || au.u || au.a) : (au.u || au.k || au.a)) : '';
    if (url && hasAudio){
      try {
        var a = new window.Audio(url); mine.audio = a;
        try { a.playbackRate = slow ? 0.7 : 1; } catch(e) {}
        a.onended = function(){ end(mine); };
        var fall = function(){ if (cur !== mine || mine.tts) return; mine.audio = null; if (!tts(w, acc, slow, mine)) end(mine); };
        a.onerror = fall;
        var pr = a.play();
        if (pr && typeof pr.catch === 'function') pr.catch(fall);
        return true;
      } catch(e) { mine.audio = null; }
    }
    if (!tts(w, acc, slow, mine)){ end(mine); toast('이 기기에서 영어 음성을 찾지 못했어요'); return false; }
    if (one && !au) prefetch(k);                    /* 다음엔 원어민 녹음으로 */
    return true;
  }

  /* ── 내 단어 카드에 🔊 ── */
  var ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.4 6.1h2.3L7.9 3.5v9L4.7 9.9H2.4z" fill="currentColor"/>'
    + '<path class="w1" d="M10.2 5.7a3.1 3.1 0 0 1 0 4.6" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>'
    + '<path class="w2" d="M12.1 3.9a5.6 5.6 0 0 1 0 8.2" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>';
  function deco1(c){
    if (!c || !c.classList) return;
    var term = null, b = null;
    for (var x = c.firstElementChild; x; x = x.nextElementSibling){
      if (x.classList.contains('lex-term')) term = x;
      else if (x.classList.contains('lx-say')) b = x;
    }
    if (!term) return;
    var w = word(term.textContent || '');
    if (!w){ if (b) b.remove(); c.classList.remove('lx-sayc'); return; }
    if (!b){
      b = document.createElement('button'); b.type = 'button'; b.className = 'lx-say'; b.innerHTML = ICON;
      b.setAttribute('contenteditable', 'false'); b.draggable = false;
      c.insertBefore(b, term.nextSibling);
    }
    if (b.getAttribute('data-w') !== w){
      b.setAttribute('data-w', w);
      b.title = '‘' + w + '’ 발음 듣기 — 한 번 더 누르면 천천히';
      b.setAttribute('aria-label', '‘' + w + '’ 발음 듣기');
    }
    c.classList.add('lx-sayc');
  }
  function decorate(root){
    root = root || document.getElementById('lexicon-sidebar-list');
    if (!root) return;
    var cards = root.classList && root.classList.contains('lex-card') ? [root] : root.querySelectorAll('.lex-card');
    Array.prototype.forEach.call(cards, deco1);
  }
  var tmr = 0;
  function onInput(e){
    var t = e.target; if (!t || !t.classList || !t.classList.contains('lex-term')) return;
    clearTimeout(tmr);
    tmr = setTimeout(function(){ deco1(t.closest ? t.closest('.lex-card') : null); }, 350);
  }
  function onClick(e){
    var b = e.target && e.target.closest ? e.target.closest('.lex-card .lx-say') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var c = b.closest('.lex-card'), term = c && c.querySelector('.lex-term');
    say(term ? term.textContent : b.getAttribute('data-w'), { btn: b });
  }
  function onHover(e){
    var b = e.target && e.target.closest ? e.target.closest('.lx-say, .lq-say') : null;
    if (b && b.getAttribute('data-w')) prefetch(b.getAttribute('data-w'));
  }
  /* 누르는 순간 글을 고치던 칸에서 포커스를 빼앗지 않게 (카드의 뜻을 쓰다가 🔊) */
  function onDown(e){ if (e.target && e.target.closest && e.target.closest('.lex-card .lx-say')) e.preventDefault(); }

  function copyProps(from, to){ try { Object.keys(from).forEach(function(p){ if (!(p in to)) to[p] = from[p]; }); } catch(e) {} }
  function hook(){
    var k = window.KnowledgeNotes; if (!k || typeof k.renderSidebar !== 'function') return false;
    if (!k.renderSidebar.__say){
      var o = k.renderSidebar;
      var w = function(type){ var r = o.apply(this, arguments); if (type === 'lexicon'){ try { decorate(); } catch(e) {} } return r; };
      copyProps(o, w); w.__say = true; k.renderSidebar = w;
    }
    return true;
  }

  var CSS = [
  /* 단어 카드(흰 판) — 단어 바로 옆 작은 금빛 🔊 */
  '.lex-card > .lx-say{flex:none;align-self:center;width:22px;height:22px;box-sizing:border-box;display:inline-grid;place-items:center;padding:0;margin:0;cursor:pointer;border-radius:50%;',
  '  border:1px solid rgba(138,106,36,.3);background:#fffdf7;color:#8a6a24;box-shadow:0 1px 2px rgba(20,18,15,.07);-webkit-user-select:none;user-select:none;',
  '  transition:background-color .15s,border-color .15s,color .15s,box-shadow .2s,transform .15s}',
  '.lex-card > .lx-say svg{width:12px;height:12px;display:block}',
  '.lex-card > .lx-say:hover{background:#fff3d6;border-color:#d9a441;color:#6b4e12;box-shadow:0 0 0 3px rgba(217,164,65,.16)}',
  '.lex-card > .lx-say:active{transform:scale(.9)}',
  '.lex-card > .lx-say:focus-visible{outline:2px solid rgba(201,162,95,.85);outline-offset:2px}',
  '.lex-card > .lx-say.say-on{background:#fff0c9;border-color:#d9a441;color:#6b4e12;animation:nnSayRing 1s ease-out infinite}',
  '@keyframes nnSayRing{0%{box-shadow:0 0 0 0 rgba(217,164,65,.5)}100%{box-shadow:0 0 0 9px rgba(217,164,65,0)}}',
  '.say-on svg .w1{animation:nnSayW .9s ease-in-out infinite}.say-on svg .w2{animation:nnSayW .9s ease-in-out .18s infinite}',
  '@keyframes nnSayW{0%,100%{opacity:.25}50%{opacity:1}}',
  /* 카드 보기: 단어 → 🔊 → today → 뜻(다음 줄 전체) — 단어 칸의 순서와 상관없이 order 로 */
  '.lex-card.lx-sayc > *{order:5}',
  '.lex-card.lx-sayc > .lex-term{order:1}.lex-card.lx-sayc > .lx-say{order:2}.lex-card.lx-sayc > .lx-today{order:3}.lex-card.lx-sayc > .lex-def{order:4}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc{flex-direction:row;flex-wrap:wrap;align-items:center;align-content:flex-start;column-gap:6px;row-gap:6px}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc > .lex-term{flex:0 1 auto;min-width:0;max-width:100%}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc > .lex-def{flex:1 0 100%;min-width:0}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc:not(.lx-new) > .lx-say{margin-right:30px}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc > .lx-use{margin-left:auto}',
  '#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-sayc > .lx-dup,#lexicon-sidebar-list:not(.lx-list) .lex-card.lx-new > .lx-dup{flex:1 0 100%;box-sizing:border-box}',
  '#lexicon-sidebar-list.lx-list .lex-card > .lx-say{width:20px;height:20px;margin:0 -2px}',
  '#lexicon-sidebar-list.lx-list .lex-card > .lx-say svg{width:11px;height:11px}',
  '@media (prefers-reduced-motion:reduce){.lex-card > .lx-say.say-on,.say-on svg .w1,.say-on svg .w2{animation:none}}'
  ].join('\n');
  function injectCss(){
    if (document.getElementById('nnSayCss')) return;
    var st = document.createElement('style'); st.id = 'nnSayCss'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function boot(){
    injectCss();
    document.addEventListener('input', onInput, true);
    document.addEventListener('focusout', function(e){ var t = e.target; if (t && t.classList && t.classList.contains('lex-term')){ clearTimeout(tmr); deco1(t.closest('.lex-card')); } }, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('pointerover', onHover, true);
    document.addEventListener('focusin', onHover, true);
    window.addEventListener('nn:vault-reloaded', function(){ setTimeout(function(){ try { decorate(); } catch(e) {} }, 0); });
    (function wait(n){
      if (hook()){ try { decorate(); } catch(e) {} return; }
      if (n < 60) setTimeout(function(){ wait(n + 1); }, 250);
    })(0);
  }

  window.__nnSay = { can: can, word: word, say: say, stop: stop, prefetch: prefetch, info: info, ipa: ipa, learn: learn, remember: remember,
                     parse: parse, pref: pref, setPref: setPref, decorate: decorate, ICON: ICON, esc: esc };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
