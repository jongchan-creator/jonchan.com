/* ══════════════════════════════════════════════════════════════════
   NEWNORMAL — 최근 기록과 홈의 빠른 실행 줄 (nn-quick.js)   2026-11 신설

   ① 최근 기록 (window.__nnRecent)
      어떤 글을 마지막으로 열었는지 이 브라우저에 적어 둔다 (nn_recent_notes_v1 · 최대 12개).
      저장본(vault)에 손대지 않으므로 동기화·백업에 부담을 주지 않는다 — 기기마다 따로다.
      검색창(Ctrl+K)의 빈 화면과 아래 ②의 "이어 쓰기"가 이것을 쓴다.
      기록되는 때: 편집기가 그려질 때 · 카드 내용을 고칠 때 · THESIS 글을 열 때.

   ② 홈 히어로의 빠른 실행 줄 (개선제안 S-2 · 회장님이 고른 안 A)
      히어로의 높이·배치는 그대로 두고, 시계 아래에 작은 버튼 한 줄만 놓는다.
        오늘 일기 쓰기 · 단어 찾기 · 이어 쓰기(마지막으로 연 글) · 돌아볼 것 N
      주인에게만 보인다 — 로그인했거나, 이 브라우저에 예시가 아닌 글이 하나라도 있을 때.
      처음 온 방문자에게는 히어로가 예전 그대로 보인다.

   2026-12-01 v4 — 버튼을 '바로 가기 카드'로 (회장님: "심플해서 좋지만 너무 기본적 — 고급스럽고 모던하게")
      예전: 높이 32px 유리 알약 · 글자 한 줄. 지금: 높이 50px 카드 — 왼쪽 아이콘 타일 · 두 줄(이름 + 지금 상태 한 줄) · 오른쪽 키캡.
        오늘 일기 쓰기  — '12월 1일 화요일 · 아직 비어 있어요' / '오늘 340자 썼어요 · 이어서'   (금빛 타일 · 지날 때 은은한 빛 한 번)
        한 줄 담기      — '생각을 오늘 일기 끝에'
        단어 찾기        — '내 사전 n단어'
        이어 쓰기        — '<마지막으로 연 글 제목> · 1시간 전'
        돌아볼 것 n      — '논거 1 · 일지 2 · 단어 12' (0인 것은 빼고)
      나타날 때 카드가 70ms 간격으로 차례로 떠오른다 · 마우스를 올리면 2px 떠오르며 금빛 테두리.
      휴대폰(≤768px): 두 칸 격자 — 오늘 일기 쓰기는 한 줄 전체, 나머지는 두 개씩(홀수로 남으면 마지막이 한 줄 전체) · 키캡 숨김.
      '움직임 줄이기' 설정이면 떠오르기 · 빛 없음.

   2026-12-02 v6 — '완전 심플하게 · 시계처럼 금빛 각인 + 네온 · 작게 · 올리면 살짝 설명'(회장님)
      카드를 걷고 글자 단추만: 오늘 일기 · 한 줄 담기 · 단어 찾기 · 이어 쓰기 · 돌아볼 것 n (높이 28px · 12px)
      금빛 글자 + 새긴 듯한 검은 그림자 · 올리면 시계 숫자 같은 네온 · 사이사이 금빛 세로 선 · 오늘 일기 앞 숨 쉬는 점.
      지금 상태와 단축키는 마우스를 올리면(0.12초 뒤) 아래로 살짝 뜨는 설명에 — 휴대폰은 설명 없이 바로 실행.

   로딩 순서: … → nn-polish.js → nn-quick.js → nn-route.js → nn-notes.js
   ══════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.__nnQuick) return;
  window.__nnQuick = true;

  var KEY = 'nn_recent_notes_v1', MAX = 12;
  var META = {
    books:    { lb:'BOOKS',   c:'#e8c47e' },
    lexicon:  { lb:'LEXICON', c:'#aeb1b4' },
    media:    { lb:'MEDIA',   c:'#7fbef5' },
    economics:{ lb:'ECON',    c:'#7fd58c' },
    daily:    { lb:'일기',    c:'#c2a0e8' },
    stock:    { lb:'종목',    c:'#ff8a7a' },     /* 종목 공부 노트 (2026-11-30 · nn-stocks.js) */
    thesis:   { lb:'THESIS',  c:'#e0709c' }
  };
  var LONGFORM = { books:1, economics:1, daily:1, stock:1, thesis:1 };   /* "이어 쓰기"에 올릴 종류 */

  function KN(){ return window.KnowledgeNotes; }
  function load(){
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch(e) { return []; }
  }
  function store(a){ try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, MAX))); } catch(e) {} }

  /* ── ① 최근 기록 ── */
  var lastTouch = { t:'', i:'', at:0 };
  function touch(type, id){
    if (!type || !id) return;
    var now = Date.now();
    /* 같은 글을 계속 고치는 동안에는 1분에 한 번만 적는다 (글자마다 저장하지 않게) */
    if (lastTouch.t === type && lastTouch.i === id && now - lastTouch.at < 60000) return;
    lastTouch = { t:type, i:id, at:now };
    var a = load().filter(function(e){ return !(e && e.t === type && e.i === id); });
    a.unshift({ t:type, i:id, at:now });
    store(a);
  }

  function parseWhen(s){
    /* '2026.11.11 14:49' · '2026-11-11' 두 모양을 모두 받는다 */
    var m = /^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?/.exec(String(s || '').trim());
    if (!m) return 0;
    return new Date(+m[1], +m[2]-1, +m[3], +(m[4]||12), +(m[5]||0)).getTime() || 0;
  }
  /* 처음 한 번 — 적어 둔 것이 없으면, 글에 남은 날짜로 최근 다섯 개를 채워 둔다 */
  function bootstrap(){
    if (load().length) return;
    var k = KN(); if (!k || !k.data || k._ready === false) return;
    var all = [];
    Object.keys(LONGFORM).forEach(function(t){
      (k.data[t] || []).forEach(function(n){
        if (!n || !n.id || /^(p_seed_|rlx_)/.test(n.id)) return;
        var at = Math.max(+n.mtime || 0, parseWhen(n.date), t === 'daily' ? parseWhen(n.day) : 0);
        if (at) all.push({ t:t, i:n.id, at:at });
      });
    });
    all.sort(function(a,b){ return b.at - a.at; });
    if (all.length) store(all.slice(0, 5));
  }

  function ago(at){
    var d = Math.max(0, Date.now() - at), m = Math.floor(d / 60000);
    if (m < 1) return '방금';
    if (m < 60) return m + '분 전';
    var h = Math.floor(m / 60); if (h < 24) return h + '시간 전';
    var dd = Math.floor(h / 24); if (dd < 30) return dd + '일 전';
    return Math.floor(dd / 30) + '달 전';
  }

  function openNote(type, note){
    var sw = window.switchPage, k = KN();
    if (typeof sw !== 'function' || !k) return;
    if (type === 'thesis'){
      sw('thesis');
      setTimeout(function(){ try { if (window.ThesisApp && window.ThesisApp.open) window.ThesisApp.open(note.id); } catch(e) {} }, 160);
      return;
    }
    /* 종목 노트는 그 종목을 고른 채로 — 차트 · 재무도 같은 종목으로 바뀐다 */
    if (type === 'stock' && window.__nnStocks && window.__nnStocks.openNote){ window.__nnStocks.openNote(note.id); return; }
    if (type === 'daily' && note.day && window.__nnDaily && window.__nnDaily.open){
      sw('daily');
      setTimeout(function(){ try { window.__nnDaily.open(note.day); } catch(e) {} }, 200);
      return;
    }
    sw(type);
    setTimeout(function(){
      try {
        k.activeIds[type] = note.id;
        k.renderSidebar(type);
        if (type !== 'lexicon' && type !== 'media') k.renderEditor(type);
      } catch(e) {}
    }, 140);
  }

  function list(n, onlyLong){
    var k = KN(), out = [];
    if (!k || !k.data) return out;
    var a = load();
    for (var x = 0; x < a.length && out.length < (n || 5); x++){
      var e = a[x]; if (!e || !e.t || !e.i) continue;
      if (onlyLong && !LONGFORM[e.t]) continue;
      var arr = k.data[e.t]; if (!Array.isArray(arr)) continue;
      var note = null;
      for (var j = 0; j < arr.length; j++){ if (arr[j] && arr[j].id === e.i){ note = arr[j]; break; } }
      if (!note) continue;
      var m = META[e.t] || { lb:'NOTE', c:'#e0c389' };
      (function(type, nt){
        out.push({
          type: type, id: nt.id, at: e.at,
          title: (String(nt.title || '').trim() || (type === 'stock' ? String(nt.tk || '') + ' 공부 노트' : '제목 없음')),
          lb: m.lb, c: m.c,
          sub: (type === 'daily' && nt.day ? nt.day + ' · ' : '') + (type === 'stock' && nt.tk ? String(nt.tk) + ' · ' : '') + ago(e.at),
          open: function(){ openNote(type, nt); }
        });
      })(e.t, note);
    }
    return out;
  }
  window.__nnRecent = { list: list, touch: touch };

  function copyProps(from, to){
    try { Object.keys(from).forEach(function(p){ if (!(p in to)) to[p] = from[p]; }); } catch(e) {}
  }
  function hookNotes(){
    var k = KN(); if (!k) return false;
    if (typeof k.renderEditor === 'function' && !k.renderEditor.__quickWrapped){
      var oe = k.renderEditor;
      var we = function(type){
        var r = oe.apply(this, arguments);
        try { var id = this.activeIds && this.activeIds[type]; if (id) touch(type, id); } catch(e) {}
        return r;
      };
      copyProps(oe, we); we.__quickWrapped = true; k.renderEditor = we;
    }
    if (typeof k.update === 'function' && !k.update.__quickWrapped){
      var ou = k.update;
      var wu = function(type, id){
        try { touch(type, id); } catch(e) {}
        return ou.apply(this, arguments);
      };
      copyProps(ou, wu); wu.__quickWrapped = true; k.update = wu;
    }
    var T = window.ThesisApp;
    if (T && typeof T.open === 'function' && !T.open.__quickWrapped){
      var ot = T.open;
      var wt = function(id){ try { if (id) touch('thesis', id); } catch(e) {} return ot.apply(this, arguments); };
      wt.__quickWrapped = true; T.open = wt;
    }
    return true;
  }

  /* ── ② 홈의 빠른 실행 줄 ── */
  var SV = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICON = {
    pen:   SV + '<path d="M10.6 2.9l2.5 2.5-7.6 7.6-3.2.7.7-3.2z"/><path d="M9.1 4.4l2.5 2.5"/><path d="M8.5 13.3h4.6"/></svg>',
    find:  SV + '<circle cx="7" cy="7" r="4.3"/><path d="M10.3 10.3l3.3 3.3"/><path d="M5.3 7h3.4"/></svg>',
    back:  SV + '<path d="M6 4.2L2.7 7.4 6 10.6"/><path d="M2.9 7.4h6.3a3.7 3.7 0 0 1 3.7 3.7v.9"/></svg>',
    plus:  SV + '<path d="M8 3v10M3 8h10"/></svg>',
    clock: SV + '<circle cx="8" cy="8.4" r="5.2"/><path d="M8 5.6v2.8l1.9 1.2"/><path d="M6.4 1.9h3.2"/></svg>'
  };
  var G = '232,196,126';   /* 사이트 금빛 */
  /* 2026-12-02 v6 — '완전 심플하게 · 위의 시계처럼 금빛 각인 + 네온 · 작게 · 올리면 살짝 설명'(회장님)
     상자 · 아이콘 타일 · 둘째 줄 · 키캡을 모두 걷고, 시계 줄의 ARCHIVE 글자와 같은 말씨로 글자만 남긴다.
       · 금빛 글자(12px) + 아래로 겹친 검은 그림자(새긴 듯한 깊이) + 은은한 금빛 번짐 — 올리면 시계 숫자처럼 네온이 켜진다
       · 사이사이 시계 줄과 같은 금빛 세로 선 · 오늘 일기 앞에는 시계의 숨 쉬는 점
       · 지금 상태(오늘 몇 자 · 내 사전 몇 단어 · 마지막 글 · 밀린 것)와 단축키는 올렸을 때 아래로 살짝 뜨는 설명에 */
  var GOLD_TS = '0 1px 0 #000,0 2px 0 #000,0 3px 0 rgba(0,0,0,.92),0 4px 1px rgba(0,0,0,.85),0 6px 12px rgba(0,0,0,.95),0 10px 24px rgba(0,0,0,.8),0 0 16px rgba(201,169,110,.5)';
  var NEON_TS = '0 0 1px rgba(255,250,230,.95),0 0 5px rgba(255,226,160,.9),0 0 12px rgba(255,196,96,.7),0 0 26px rgba(240,155,45,.45),0 1px 0 #000,0 2px 0 #000,0 3px 0 rgba(0,0,0,.92),0 6px 13px rgba(0,0,0,.95)';
  var CSS = [
  '#nnQuick{display:flex;flex-wrap:wrap;align-items:center;row-gap:4px;margin-top:14px;max-width:min(94vw,760px);pointer-events:auto;',
  '  opacity:0;transform:translateY(3px);transition:opacity .7s ease,transform .8s cubic-bezier(.2,.7,.2,1)}',
  '#nnQuick.show{opacity:1;transform:none}',
  '#nnQuick .nq-b{position:relative;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 14px;margin:0;border:0;border-radius:0;background:none;box-shadow:none;cursor:pointer;',
  '  -webkit-appearance:none;appearance:none;white-space:nowrap;font:600 12px/1 \'Pretendard\',\'Noto Sans KR\',-apple-system,sans-serif;letter-spacing:.05em;',
  '  color:rgba(236,214,160,.96);text-shadow:' + GOLD_TS + ';transition:color .28s ease,text-shadow .28s ease}',
  '#nnQuick .nq-b:first-child{padding-left:0}',
  /* 사이 선 — 시계 줄의 .clk-div 와 같은 금빛 세로 선 */
  '#nnQuick .nq-b + .nq-b::before{content:"";position:absolute;left:0;top:50%;width:1px;height:13px;margin-top:-6.5px;background:linear-gradient(180deg,transparent,rgba(201,169,110,.5),transparent)}',
  '#nnQuick .nq-ic{display:inline-flex;flex:none;color:#e8cb92;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 2px 1px rgba(0,0,0,.9)) drop-shadow(0 0 4px rgba(232,203,146,.5));transition:color .28s ease,filter .28s ease}',
  '#nnQuick .nq-ic svg{width:13px;height:13px}',
  '#nnQuick .nq-dot{flex:none;width:5px;height:5px;border-radius:50%;background:#e8cb92;box-shadow:0 0 7px rgba(232,203,146,.9),0 0 16px rgba(201,169,110,.5);animation:nqDot 5.4s ease-in-out infinite}',
  '@keyframes nqDot{0%,100%{opacity:.95;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}',
  '#nnQuick .nq-n{font:400 13px/1 \'Share Tech Mono\',\'Chakra Petch\',monospace;letter-spacing:.06em;color:#ffdf9c;-webkit-text-fill-color:#ffdf9c;text-shadow:' + NEON_TS + '}',
  /* 올리면 — 시계 숫자처럼 네온이 켜진다 */
  '#nnQuick .nq-b:hover,#nnQuick .nq-b:focus-visible{color:#ffe6ae;text-shadow:' + NEON_TS + '}',
  '#nnQuick .nq-b:hover .nq-ic,#nnQuick .nq-b:focus-visible .nq-ic{color:#ffe3a6;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 0 4px rgba(255,226,160,.95)) drop-shadow(0 0 10px rgba(255,190,90,.7))}',
  '#nnQuick .nq-b:focus-visible{outline:none}',
  '#nnQuick .nq-b:active{color:#fff0c8}',
  /* 살짝 뜨는 설명 — 올린 지 0.12초 뒤 · 아래로 · 시계 달력과 같은 어두운 판 + 금빛 테두리 */
  '#nnQuick .nq-pop{position:absolute;left:14px;top:calc(100% + 9px);z-index:40;width:max-content;min-width:150px;max-width:280px;box-sizing:border-box;padding:9px 12px 10px;border-radius:10px;',
  '  background:rgba(16,13,9,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(201,169,110,.38);',
  '  box-shadow:0 16px 36px -14px rgba(0,0,0,.95),0 0 22px -8px rgba(232,196,126,.45);',
  '  font:400 11.5px/1.55 \'Pretendard\',sans-serif;letter-spacing:0;color:rgba(255,246,228,.86);text-shadow:none;white-space:normal;text-align:left;',
  '  opacity:0;visibility:hidden;transform:translateY(-4px);pointer-events:none;',
  '  transition:opacity .18s ease,transform .24s cubic-bezier(.2,.8,.2,1),visibility 0s linear .24s}',
  '#nnQuick .nq-b:first-child .nq-pop{left:0}',
  '#nnQuick .nq-pop::before{content:"";position:absolute;left:16px;top:-5px;width:8px;height:8px;background:rgba(16,13,9,.96);border-left:1px solid rgba(201,169,110,.38);border-top:1px solid rgba(201,169,110,.38);transform:rotate(45deg)}',
  '#nnQuick .nq-pop b{display:block;margin-bottom:2px;font-weight:700;font-size:12px;letter-spacing:.02em;color:#f3dca6}',
  '#nnQuick .nq-pop em{display:block;font-style:normal;color:rgba(255,246,228,.6);margin-top:3px;font-size:10.5px}',
  '#nnQuick .nq-pop kbd{display:inline-block;margin-left:4px;padding:1px 5px 2px;border-radius:4px;border:1px solid rgba(201,169,110,.45);background:rgba(232,196,126,.1);',
  '  font:600 10px/1.2 \'JetBrains Mono\',ui-monospace,Consolas,monospace;color:#f3dca6;vertical-align:1px}',
  '@media (hover:hover){#nnQuick .nq-b:hover .nq-pop{opacity:1;visibility:visible;transform:none;transition-delay:.12s,.12s,0s}}',
  '#nnQuick .nq-b:focus-visible .nq-pop{opacity:1;visibility:visible;transform:none;transition-delay:0s}',
  /* 나타날 때 — 하나씩 은은하게(처음 한 번만) */
  '#nnQuick.show:not(.nq-done) .nq-b{animation:nqIn .8s ease backwards;animation-delay:calc(var(--i,0) * 80ms + 80ms)}',
  '@keyframes nqIn{from{opacity:0}to{opacity:1}}',
  /* 휴대폰 — 줄바꿈되면 사이 선 대신 간격으로 · 누르기 쉬운 높이 */
  '@media (max-width:768px){',
  '  #nnQuick{max-width:100%;margin-top:12px;column-gap:16px;row-gap:2px}',
  '  #nnQuick .nq-b{height:32px;padding:0}',
  '  #nnQuick .nq-b + .nq-b::before{display:none}',
  '}',
  '@media (hover:none){#nnQuick .nq-pop{display:none}}',
  '@media (prefers-reduced-motion: reduce){#nnQuick,#nnQuick .nq-b,#nnQuick .nq-pop{transition:none}#nnQuick.show .nq-b,#nnQuick .nq-dot{animation:none}}'
  ].join('\n');

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  function isOwner(){
    try { if (window.__nnCloud && window.__nnCloud.user && window.__nnCloud.user()) return true; } catch(e) {}
    if (load().length) return true;
    var k = KN(); if (!k || !k.data) return false;
    var types = Object.keys(k.data);
    for (var i = 0; i < types.length; i++){
      var arr = k.data[types[i]];
      if (!Array.isArray(arr)) continue;
      for (var j = 0; j < arr.length; j++){
        var n = arr[j];
        if (n && typeof n === 'object' && n.id && !/^(p_seed_|rlx_)/.test(String(n.id))) return true;
      }
    }
    return false;
  }

  function dueCount(){
    try { return (window.__nnReview && window.__nnReview.count) ? (window.__nnReview.count() || 0) : 0; }
    catch(e) { return 0; }
  }

  /* 카드 둘째 줄 — 지금 상태를 한 줄로 */
  var WD = ['일','월','화','수','목','금','토'];
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function todayYmd(){ var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function plain(h){ return String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function dailySub(){
    var d = new Date(), k = KN(), t = todayYmd(), n = null;
    try { var a = (k && k.data && k.data.daily) || []; for (var j = 0; j < a.length; j++) if (a[j] && a[j].day === t){ n = a[j]; break; } } catch(e) {}
    var len = n ? plain(n.content).replace(/\s/g, '').length : 0;
    if (len) return '오늘 ' + len.toLocaleString() + '자 썼어요 · 이어서';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일 · 아직 비어 있어요';
  }
  function findSub(){
    var k = KN(), n = 0;
    try { n = ((k && k.data && k.data.lexicon) || []).length; } catch(e) {}
    return n ? '내 사전 ' + n.toLocaleString() + '단어' : '국어사전 · 내 사전';
  }
  function dueSub(){
    var parts = [];
    try { var c = window.__nnConv ? window.__nnConv.dueList().length : 0; if (c) parts.push('논거 ' + c); } catch(e) {}
    try { var j = window.__nnJournal ? window.__nnJournal.dueList().length : 0; if (j) parts.push('일지 ' + j); } catch(e) {}
    try { var v = (window.__nnSrs && window.__nnSrs.dueCount) ? window.__nnSrs.dueCount() : 0; if (v) parts.push('단어 ' + v); } catch(e) {}
    return parts.join(' · ');
  }

  var shownOnce = false;
  function render(){
    var deco = document.getElementById('nnDeco');
    var host = deco && deco.parentNode;
    var row = document.getElementById('nnQuick');
    if (!host || !isOwner()){ if (row) row.remove(); return; }
    if (!document.getElementById('nnQuickCss')){
      var st = document.createElement('style'); st.id = 'nnQuickCss'; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    if (!row){
      row = document.createElement('div'); row.id = 'nnQuick';
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', '빠른 실행');
      if (deco.nextSibling) host.insertBefore(row, deco.nextSibling); else host.appendChild(row);
      row.addEventListener('click', function(e){
        var b = e.target.closest ? e.target.closest('.nq-b') : null; if (!b) return;
        var act = b.getAttribute('data-act'), go = window.__nnGo || {};
        if (act === 'daily' && go.dailyToday) go.dailyToday();
        else if (act === 'find' && go.lookup) go.lookup('');
        else if (act === 'cap' && window.__nnCapture) window.__nnCapture.open();
        else if (act === 'cont'){ var r = list(1, true)[0]; if (r) r.open(); }
        else if (act === 'due'){
          var box = document.getElementById('ddReview');
          /* DAILY DESK 에서 REVIEW DUE 칸을 접어 두었으면 펼친 뒤 간다 — 접힌 머리만 보고 '없네' 하지 않게 (nn-desk.js) */
          try { var dk = window.__nnDesk; if (dk && dk.folded().review) dk.fold('review'); } catch(x) {}
          if (box) { try { box.scrollIntoView({ behavior:'smooth', block:'center' }); } catch(x) { box.scrollIntoView(); } }
        }
      });
    }
    var i = 0;
    function card(act, cls, icon, name, pop){
      return '<button type="button" class="nq-b' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" style="--i:' + (i++) + '">'
        + (icon ? '<span class="nq-ic">' + icon + '</span>' : '')
        + '<span class="nq-lb">' + name + '</span>'
        + '<span class="nq-pop" role="tooltip">' + pop + '</span></button>';
    }
    var lexN = 0; try { var kk = KN(); lexN = ((kk && kk.data && kk.data.lexicon) || []).length; } catch(e) {}
    var html = card('daily', 'pri', '<i class="nq-dot" aria-hidden="true"></i>', '오늘 일기',
                    '<b>오늘 일기 쓰기</b>' + esc(dailySub()) + '<em>단축키<kbd>D</kbd></em>')
      + card('cap', '', ICON.plus, '한 줄 담기', '<b>한 줄 담기</b>떠오른 생각을 한 줄로 — 오늘 일기 끝에 붙어요<em>단축키<kbd>N</kbd></em>')
      + card('find', '', ICON.find, '단어 찾기', '<b>단어 찾기</b>국어사전 · 위키백과 · 영어 사전' + (lexN ? ' — 내 사전 ' + lexN.toLocaleString() + '단어' : '') + '<em>단축키<kbd>L</kbd></em>');
    var rec = list(1, true)[0];
    if (rec) html += card('cont', '', ICON.back, '이어 쓰기', '<b>이어 쓰기</b>' + esc(rec.title) + '<em>마지막으로 연 글 · ' + esc(ago(rec.at)) + '</em>');
    var due = dueCount();
    if (due > 0) html += card('due', '', ICON.clock, '돌아볼 것 <span class="nq-n">' + due + '</span>', '<b>돌아볼 것 ' + due + '</b>' + esc(dueSub() || '밀린 기록') + '<em>아래 REVIEW DUE 로</em>');
    if (row.__html !== html){ row.innerHTML = html; row.__html = html; }

    /* 히어로 문구가 나타난 뒤에 따라 나타난다 (인트로가 끝나기 전에는 숨어 있다) */
    var ready = shownOnce || deco.classList.contains('show');
    if (ready){
      shownOnce = true;
      requestAnimationFrame(function(){
        if (!row.classList.contains('show')){
          row.classList.add('show');
          /* 차례로 떠오르기는 처음 한 번만 — 창으로 돌아오거나 '2시간 전' 같은 글이 바뀌어 다시 그려도 그대로 */
          setTimeout(function(){ row.classList.add('nq-done'); }, 1300);
        }
      });
    }
  }

  function boot(){
    hookNotes();
    bootstrap();
    render();
    /* 인트로가 끝나 문구가 보일 때를 기다린다 */
    var tries = 0;
    (function wait(){
      var deco = document.getElementById('nnDeco');
      if (deco && deco.classList.contains('show')){ render(); return; }
      if (++tries < 80) setTimeout(wait, 250); else { shownOnce = true; render(); }
    })();
    /* 늦게 뜨는 것들(THESIS · 복습 목록 · 로그인) 뒤에 한 번씩 더 */
    setTimeout(function(){ hookNotes(); render(); }, 1500);
    setTimeout(function(){ hookNotes(); bootstrap(); render(); }, 4500);
    window.addEventListener('nn:sync', function(){ render(); });
    window.addEventListener('nn:thesis', function(){ render(); });   /* 30초 점검 뒤 '돌아볼 것' 수를 바로 (2026-12-01) */
    window.addEventListener('nn:vault-reloaded', function(){ bootstrap(); render(); });
    window.addEventListener('focus', function(){ render(); });
    /* 홈으로 돌아올 때 새로 그린다 */
    var orig = window.switchPage;
    if (typeof orig === 'function' && !orig.__quickWrapped){
      var w = function(name){
        var r = orig.apply(this, arguments);
        if (name === 'home') setTimeout(render, 60);
        return r;
      };
      copyProps(orig, w); w.__quickWrapped = true; window.switchPage = w;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  window.__nnQuickRender = render;
})();
