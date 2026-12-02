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
  var CSS = [
  '#nnQuick{display:flex;flex-wrap:wrap;gap:9px;margin-top:18px;max-width:min(94vw,1180px);pointer-events:auto;',
  '  opacity:0;transform:translateY(4px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.7,.2,1)}',
  '#nnQuick.show{opacity:1;transform:none}',
  /* 카드 — 어두운 유리(밝은 사진 위에서도 글자가 읽히게) + 위쪽 빛 한 줄 + 아래 깊은 그림자 */
  '#nnQuick .nq-b{position:relative;overflow:hidden;height:50px;max-width:300px;display:inline-flex;align-items:center;gap:10px;padding:0 13px 0 9px;margin:0;',
  '  border-radius:14px;cursor:pointer;text-align:left;white-space:nowrap;-webkit-appearance:none;appearance:none;',
  '  font-family:\'Pretendard\',\'Noto Sans KR\',-apple-system,sans-serif;color:#f4f0e8;text-shadow:none;',
  '  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.015)),linear-gradient(180deg,rgba(20,20,26,.6),rgba(10,10,14,.5));',
  '  border:1px solid rgba(255,255,255,.14);',
  '  -webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);',
  '  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 14px 32px -20px rgba(0,0,0,.95);',
  '  transition:transform .28s cubic-bezier(.2,.8,.2,1),border-color .22s ease,background .22s ease,box-shadow .28s ease}',
  '#nnQuick .nq-b:hover{transform:translateY(-2px);border-color:rgba(' + G + ',.45);background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.03)),linear-gradient(180deg,rgba(26,26,32,.66),rgba(12,12,16,.56));',
  '  box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 18px 36px -20px rgba(0,0,0,.95),0 10px 28px -16px rgba(' + G + ',.42)}',
  '#nnQuick .nq-b:active{transform:translateY(0) scale(.985);transition-duration:.08s}',
  '#nnQuick .nq-b:focus-visible{outline:none;border-color:rgba(' + G + ',.85);box-shadow:0 0 0 3px rgba(' + G + ',.25)}',
  /* 왼쪽 아이콘 타일 */
  '#nnQuick .nq-ic{flex:none;width:32px;height:32px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;color:rgba(255,255,255,.92);',
  '  background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.14);',
  '  box-shadow:inset 0 1px 0 rgba(255,255,255,.14);transition:background .22s ease,color .22s ease,border-color .22s ease}',
  '#nnQuick .nq-ic svg{width:16px;height:16px}',
  '#nnQuick .nq-b:hover .nq-ic{color:#fff3d6;border-color:rgba(' + G + ',.4);background:linear-gradient(145deg,rgba(' + G + ',.3),rgba(' + G + ',.06))}',
  /* 두 줄 글 */
  '#nnQuick .nq-tx{display:flex;flex-direction:column;justify-content:center;gap:3px;min-width:0}',
  '#nnQuick .nq-tx b{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;line-height:1.15;letter-spacing:-.01em;color:#f7f3eb;white-space:nowrap}',
  '#nnQuick .nq-tx i{display:block;font-style:normal;font-size:10.5px;font-weight:400;line-height:1.2;color:rgba(255,255,255,.52);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}',
  '#nnQuick .nq-n{min-width:18px;height:17px;padding:0 5px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;',
  '  font-size:10.5px;font-weight:700;font-variant-numeric:tabular-nums;color:#1d1608;background:linear-gradient(145deg,#f4dfa9,#d4ae6a)}',
  /* 키캡 */
  '#nnQuick kbd{flex:none;align-self:center;margin-left:4px;font-family:\'JetBrains Mono\',ui-monospace,Consolas,monospace;font-size:9.5px;font-weight:600;line-height:1;',
  '  color:rgba(255,255,255,.6);padding:3px 5px 3.5px;border-radius:5px;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));',
  '  border:1px solid rgba(255,255,255,.17);box-shadow:0 1px 0 rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.1)}',
  /* 오늘 일기 쓰기 — 금빛 카드 · 금빛 타일 · 지날 때 빛 한 번 */
  '#nnQuick .nq-b.pri{background:linear-gradient(135deg,rgba(' + G + ',.32),rgba(' + G + ',.1) 58%,rgba(' + G + ',.03)),linear-gradient(180deg,rgba(26,22,14,.66),rgba(12,10,7,.56));border-color:rgba(' + G + ',.55);',
  '  box-shadow:inset 0 1px 0 rgba(255,240,205,.24),0 14px 34px -20px rgba(0,0,0,.95),0 10px 30px -18px rgba(' + G + ',.55)}',
  '#nnQuick .nq-b.pri:hover{border-color:rgba(' + G + ',.85);background:linear-gradient(135deg,rgba(' + G + ',.42),rgba(' + G + ',.14) 58%,rgba(' + G + ',.04)),linear-gradient(180deg,rgba(30,25,15,.7),rgba(14,12,8,.6))}',
  '#nnQuick .nq-b.pri .nq-ic{color:#2a1d07;border-color:rgba(255,240,205,.6);background:linear-gradient(145deg,#f8e6b8,#c9a25f);',
  '  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 5px 14px -6px rgba(' + G + ',.9)}',
  '#nnQuick .nq-b.pri .nq-tx b{color:#fff4d9}',
  '#nnQuick .nq-b.pri .nq-tx i{color:rgba(255,236,200,.68)}',
  '#nnQuick .nq-b.pri kbd{color:rgba(255,240,210,.78);border-color:rgba(' + G + ',.42);background:linear-gradient(180deg,rgba(' + G + ',.22),rgba(' + G + ',.06))}',
  '#nnQuick .nq-b.pri::after{content:"";position:absolute;top:0;bottom:0;left:-45%;width:38%;pointer-events:none;opacity:0;transform:skewX(-18deg);',
  '  background:linear-gradient(100deg,transparent,rgba(255,244,214,.26),transparent)}',
  '#nnQuick .nq-b.pri:hover::after{animation:nqSheen .95s cubic-bezier(.3,.6,.3,1) forwards}',
  '@keyframes nqSheen{0%{left:-45%;opacity:1}100%{left:125%;opacity:1}}',
  /* 이어 쓰기 — 글 제목이 길면 줄임 */
  '#nnQuick .nq-b[data-act="cont"] .nq-tx i{max-width:220px;color:rgba(255,255,255,.62)}',
  /* 나타날 때 — 카드가 차례로 (뒤 상태를 잡지 않아 마우스 떠오르기와 겹치지 않는다) · 처음 한 번만(nq-done 뒤에는 글이 바뀌어도 다시 떠오르지 않음) */
  '#nnQuick.show:not(.nq-done) .nq-b{animation:nqIn .7s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i,0) * 70ms + 60ms)}',
  '@keyframes nqIn{from{opacity:0;transform:translateY(9px) scale(.985)}to{opacity:1;transform:none}}',
  /* 휴대폰 — 두 칸 격자 */
  '@media (hover:none),(max-width:768px){#nnQuick kbd{display:none}}',
  '@media (max-width:768px){',
  '  #nnQuick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:16px;max-width:none;width:100%}',
  '  #nnQuick .nq-b{max-width:none;min-width:0;height:48px;padding:0 10px 0 8px;gap:9px;border-radius:13px}',
  '  #nnQuick .nq-b.pri{grid-column:1/-1}',
  '  #nnQuick .nq-b:last-child:nth-child(even){grid-column:1/-1}',
  '  #nnQuick .nq-ic{width:30px;height:30px;border-radius:9px}',
  '  #nnQuick .nq-tx i,#nnQuick .nq-b[data-act="cont"] .nq-tx i{max-width:100%}',
  '}',
  '@media (prefers-reduced-motion: reduce){#nnQuick,#nnQuick .nq-b,#nnQuick .nq-ic{transition:none}#nnQuick.show .nq-b{animation:none}#nnQuick .nq-b.pri:hover::after{animation:none}}'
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
          if (box) { try { box.scrollIntoView({ behavior:'smooth', block:'center' }); } catch(x) { box.scrollIntoView(); } }
        }
      });
    }
    var i = 0;
    function card(act, cls, icon, name, sub, key, extra){
      return '<button type="button" class="nq-b' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" style="--i:' + (i++) + '"' + (extra || '') + '>'
        + '<span class="nq-ic">' + icon + '</span>'
        + '<span class="nq-tx"><b>' + name + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + '</span>'
        + (key ? '<kbd>' + key + '</kbd>' : '') + '</button>';
    }
    var html = card('daily', 'pri', ICON.pen, '오늘 일기 쓰기', esc(dailySub()), 'D')
      + card('cap', '', ICON.plus, '한 줄 담기', '생각을 오늘 일기 끝에', 'N')
      + card('find', '', ICON.find, '단어 찾기', esc(findSub()), 'L');
    var rec = list(1, true)[0];
    if (rec) html += card('cont', '', ICON.back, '이어 쓰기', esc(rec.title) + ' · ' + esc(ago(rec.at)), '', ' title="' + esc(rec.title) + '"');
    var due = dueCount();
    if (due > 0) html += card('due', '', ICON.clock, '돌아볼 것 <span class="nq-n">' + due + '</span>', esc(dueSub() || '밀린 기록을 한곳에'), '');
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
