/* ══════════════════════════════════════════════════════════════════════
   NEWNORMAL — 홈 LOOK BACK · 몇 달 전 오늘의 일기 (nn-lookback.js · 2026-12-01)

   왜
     일기마다 그날 시세가 이미 박제돼 있는데(note.market — 일기 MARKET SNAPSHOT), 다시 꺼내 볼 길이 없었다.
     투자 일기는 '그때 내가 무슨 생각을 했나'를 다시 볼 때 가장 쓸모 있다. (회장님이 고른 제안 · PROJECT §11-D)

   무엇을
     홈 DAILY DESK 의 QUICK GLANCE 바로 아래 — 1 · 3 · 6 · 12개월 전 오늘(앞뒤 3일 안에서 가장 가까운 날) 쓴 일기를 한 줄씩.
       [1개월 전]  11월 1일 토  금리와 반도체 · 엔비디아 실적 확인.   나스닥 21,834 → 23,365 +7.0% · 코스피 +3.3% · 원/달러 −0.8%  ›
     누르면 그 일기가 열린다.

   어디서 — 새로 받는 것은 없다
     · 일기: KnowledgeNotes.data.daily — 글이 있는 날만(시세만 박제되고 글이 빈 날은 건너뛴다)
     · 그때 시세: 그 일기의 note.market.items (그날 박제한 값)
     · 지금 시세: QUICK GLANCE 가 받아 둔 값(__nnGlance.state().data → 없으면 이 기기의 nn_qg_cache_v1)
       둘 중 하나라도 없는 지표는 그 칸만 뺀다. 그날 시세 기록이 아예 없으면 '그날 시세 기록 없음'.
     · 퍼센트는 그때 값 → 지금 값의 단순 변화(배당 · 환율 효과 없음). 점수 · 해석은 붙이지 않는다.

   보이는 때
     · 일기가 하나도 없으면 숨긴다(방문자 · 아직 일기를 안 쓰는 사람).
     · 일기는 있는데 맞는 날이 없으면 한 줄 안내(첫 일기로부터 한 달이 되는 무렵부터 나온다는 것까지).

   window.__nnLookback = { render, rows() } · 로딩 순서: … → nn-glance.js → nn-lookback.js → …
   ══════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.__nnLookback) return;

  var MONTHS = [1, 3, 6, 12], WIN = 3;
  /* 첫 칸은 '그때 → 지금'까지, 나머지는 변화만 */
  var MAIN = ['ixic', 'spx', 'kospi'];
  var SIDE = ['kospi', 'krw', 'btc'];
  var META = {
    ixic:{lb:'나스닥', dec:0}, spx:{lb:'S&P 500', dec:0}, kospi:{lb:'코스피', dec:0},
    krw:{lb:'원/달러', dec:1}, btc:{lb:'비트코인', dec:0, pre:'$'}
  };
  var MINUS = '−';

  function KN(){ return window.KnowledgeNotes; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function today(){ var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function diffDays(a, b){ return Math.round((a - b) / 86400000); }
  /* 달력으로 m달 전 같은 날(그달에 그날이 없으면 그달 마지막 날 — 3월 31일의 한 달 전 = 2월 28일) */
  function monthsAgo(base, m){
    var t = new Date(base.getFullYear(), base.getMonth() - m, 1);
    var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(base.getDate(), last));
    return t;
  }
  function num(v){ v = (typeof v === 'string') ? parseFloat(v) : v; return (v == null || isNaN(v)) ? null : Number(v); }
  function fmt(k, v){
    var m = META[k] || {dec:0};
    return (m.pre || '') + v.toLocaleString('en-US', {minimumFractionDigits: m.dec, maximumFractionDigits: m.dec});
  }

  /* ── 일기 한 편의 한 줄 — 제목에 날짜 말고 적은 말이 있으면 그것, 본문은 첫 문장 ── */
  function textOf(n){
    var t = String(n.title || '').trim();
    var m = t.match(/^\d{4}년\s*\d{1,2}월\s*\d{1,2}일\s*(.*)$/);
    var head = (m ? (m[1] || '') : t).replace(/^[—–\-·:|]+\s*/, '').trim();
    var body = String(n.content || '')
      .replace(/<(br|\/p|\/div|\/li|\/h\d|\/blockquote)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    var lines = body.split(/\n+/).map(function(s){ return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var first = lines[0] || '';
    var sm = first.match(/^(.+?(?:[.!?。？！]|다\.))(?:\s|$)/);
    var sent = sm ? sm[1] : first;
    if(sent.length > 140) sent = sent.slice(0, 140) + '…';
    return { head: head, sent: sent, has: !!(head || lines.length) };
  }

  /* ── 지금 시세 — QUICK GLANCE 가 받아 둔 값 ── */
  function nowVals(){
    try{
      var s = window.__nnGlance && window.__nnGlance.state && window.__nnGlance.state();
      if(s && s.data && s.data.items) return s.data;
    }catch(e){}
    try{ var o = JSON.parse(localStorage.getItem('nn_qg_cache_v1') || 'null'); if(o && o.items) return o; }catch(e){}
    return null;
  }
  function cmp(note, now, k){
    var it = note.market && note.market.items && note.market.items[k], p0 = it ? num(it.p) : null;
    var p1 = (now && now.items && now.items[k]) ? num(now.items[k].p) : null;
    if(p0 == null || p1 == null || p0 <= 0) return null;
    var ch = (p1 - p0) / p0 * 100, r = Math.round(ch * 10) / 10;
    return { k:k, p0:p0, p1:p1, r:r, cls: r > 0 ? 'up' : (r < 0 ? 'dn' : 'flat'),
             t: (r > 0 ? '+' : (r < 0 ? MINUS : '')) + Math.abs(r).toFixed(1) + '%' };
  }

  /* ── 맞는 일기 고르기 ── */
  function diaries(){
    var k = KN(), a = (k && k.data && Array.isArray(k.data.daily)) ? k.data.daily : [];
    return a.filter(function(n){ return n && parse(n.day) && textOf(n).has; });
  }
  function rows(){
    var list = diaries(), t0 = today(), used = {}, out = [];
    MONTHS.forEach(function(M){
      var target = monthsAgo(t0, M), best = null, bd = 99, bdate = null;
      list.forEach(function(n){
        if(used[n.id]) return;
        var d = parse(n.day), dd = Math.abs(diffDays(d, target));
        if(dd > WIN || diffDays(t0, d) < 20) return;
        if(dd < bd || (dd === bd && d < bdate)){ best = n; bd = dd; bdate = d; }
      });
      if(best){ used[best.id] = 1; out.push({ m: M, note: best, date: parse(best.day) }); }
    });
    return out;
  }

  /* ══════════ 그리기 ══════════ */
  var box = null, lastSig = '';
  function ensureBox(){
    if(box && box.parentNode) return box;
    var desk = document.querySelector('.daily-desk');
    if(!desk) return null;
    box = document.createElement('div');
    box.className = 'dd-card dd-lookback reveal-up';
    box.id = 'ddLookback';
    box.innerHTML = '<div class="dd-head"><span class="dd-label">LOOK BACK</span>'
      + '<span class="dd-sub">몇 달 전 오늘의 일기 · 그 뒤 시장</span></div>'
      + '<div class="lb-list" id="ddLbList" role="list"></div>';
    var after = document.getElementById('ddMacroCard') || document.getElementById('ddReview') || document.getElementById('ddBrief');
    if(after && after.parentNode === desk) desk.insertBefore(box, after.nextSibling);
    else desk.appendChild(box);
    box.addEventListener('click', function(e){
      var r = e.target.closest ? e.target.closest('.lb-row') : null;
      if(r) openDay(r.getAttribute('data-day'));
    });
    reveal(box);
    return box;
  }
  /* 다른 DAILY DESK 칸처럼 화면에 들어올 때 떠오른다(페이지가 처음 뜰 때 잡아 둔 관찰자는 이 칸을 모른다) */
  function reveal(el){
    if(!('IntersectionObserver' in window)){ el.classList.add('is-visible'); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ el.classList.add('is-visible'); io.disconnect(); } });
    }, { threshold: 0.05, rootMargin: '0px 0px 5% 0px' });
    io.observe(el);
  }
  function openDay(day){
    if(!day) return;
    try{
      if(typeof window.switchPage === 'function') window.switchPage('daily');
      setTimeout(function(){ try{ if(window.__nnDaily && window.__nnDaily.open) window.__nnDaily.open(day); }catch(e){} }, 200);
    }catch(e){}
  }
  function agoLb(M){ return M === 12 ? '1년 전' : M + '개월 전'; }
  /* 해는 적지 않는다 — '1년 전' · '3개월 전' 이 이미 말해 준다(전체 날짜는 줄의 title) */
  function dateLb(d){
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 <i>' + '일월화수목금토'.charAt(d.getDay()) + '</i>';
  }
  function mkHtml(note, now){
    var main = null, side = [];
    for(var i = 0; i < MAIN.length && !main; i++) main = cmp(note, now, MAIN[i]);
    SIDE.forEach(function(k){ if(side.length < 2 && (!main || main.k !== k)){ var c = cmp(note, now, k); if(c) side.push(c); } });
    if(!main && !side.length){
      var had = !!(note.market && note.market.items && Object.keys(note.market.items).length);
      return '<span class="lb-mk"><span class="lb-none">' + (had && !now ? '지금 시세를 받는 중' : '그날 시세 기록 없음') + '</span></span>';
    }
    var h = '';
    if(main){
      var mm = META[main.k];
      h += '<span class="lb-m lb-m1 ' + main.cls + '" title="' + esc(mm.lb + ' 그날 ' + fmt(main.k, main.p0) + ' → 지금 ' + fmt(main.k, main.p1)) + '">'
        + '<em>' + esc(mm.lb) + '</em>' + fmt(main.k, main.p0) + '<i>→</i>' + fmt(main.k, main.p1) + '<b>' + main.t + '</b></span>';
    }
    side.forEach(function(c, i){
      var m2 = META[c.k];
      h += '<span class="lb-m lb-m2 m' + (i + 2) + ' ' + c.cls + '" title="' + esc(m2.lb + ' 그날 ' + fmt(c.k, c.p0) + ' → 지금 ' + fmt(c.k, c.p1)) + '">'
        + '<em>' + esc(m2.lb) + '</em><b>' + c.t + '</b></span>';
    });
    return '<span class="lb-mk">' + h + '</span>';
  }
  function emptyLine(list){
    var oldest = null;
    list.forEach(function(n){ var d = parse(n.day); if(d && (!oldest || d < oldest)) oldest = d; });
    var base = '1 · 3 · 6 · 12개월 전 이맘때(앞뒤 3일) 쓴 일기가 여기에 나와요';
    if(oldest && diffDays(today(), oldest) < 28){
      var first = new Date(oldest.getFullYear(), oldest.getMonth() + 1, oldest.getDate());
      return base + ' — <b>' + (oldest.getMonth() + 1) + '월 ' + oldest.getDate() + '일</b> 첫 일기로부터 한 달이 되는 '
        + (first.getMonth() + 1) + '월 ' + first.getDate() + '일 무렵부터 시작돼요.';
    }
    return base + ' — 지금은 그 무렵에 쓴 일기가 없어요.';
  }

  function render(){
    var list = diaries();
    var el = (list.length || box) ? ensureBox() : null;
    if(!el) return;
    if(!list.length){ el.classList.remove('on'); lastSig = ''; return; }
    var rs = rows(), now = nowVals();
    var sig = JSON.stringify([rs.map(function(r){ return [r.m, r.note.id, r.note.title, String(r.note.content || '').length, r.note.market && r.note.market.at]; }),
                              now && now.at, list.length, ymd(today())]);
    el.classList.add('on');
    if(sig === lastSig) return;
    lastSig = sig;
    var host = el.querySelector('#ddLbList');
    if(!rs.length){
      host.innerHTML = '<div class="lb-empty">' + emptyLine(list) + '</div>';
      return;
    }
    host.innerHTML = rs.map(function(r){
      var tx = textOf(r.note);
      return '<button type="button" class="lb-row" role="listitem" data-day="' + esc(r.note.day) + '" data-m="' + r.m + '" title="' + esc(r.note.day + ' 일기 열기') + '">'
        + '<span class="lb-ago">' + agoLb(r.m) + '</span>'
        + '<span class="lb-date">' + dateLb(r.date) + '</span>'
        + '<span class="lb-tx">' + (tx.head ? '<b>' + esc(tx.head) + '</b>' : '') + (tx.sent ? '<span>' + esc(tx.sent) + '</span>' : '') + '</span>'
        + mkHtml(r.note, now)
        + '<span class="lb-go" aria-hidden="true">›</span></button>';
    }).join('');
  }

  /* ══════════ 스타일 ══════════ */
  var L = 'html.nn-bgmode-hero:not(.nn-bgscroll-dark) ';
  var CSS = [
  '#ddLookback{display:none;--lb-ink:#f3f0e8;--lb-ink2:rgba(255,255,255,.62);--lb-ink3:rgba(255,255,255,.38);--lb-rule:rgba(255,255,255,.075);',
  '  --lb-hov:rgba(255,255,255,.035);--lb-acc:#e8c47e;--lb-up:#4ade80;--lb-dn:#ff5b5b;--lb-chip:rgba(255,255,255,.035);--lb-chipb:rgba(255,255,255,.1)}',
  '#ddLookback.on{display:block}',
  /* 종이 모드에서 다음 칸(D-DAY · RECENT NOTES)과 QUICK GLANCE 만큼 띄운다 (2026-12-01 덤) */
  L + '#ddLookback{margin-bottom:clamp(46px,5.5vw,78px)!important}',
  L + '#ddLookback{--lb-ink:#14120F;--lb-ink2:#575145;--lb-ink3:#948C7D;--lb-rule:rgba(20,18,15,.1);--lb-hov:rgba(138,106,36,.05);',
  '  --lb-acc:#8A6A24;--lb-up:#15803d;--lb-dn:#c0392b;--lb-chip:transparent;--lb-chipb:rgba(20,18,15,.16)}',
  '#ddLookback .lb-list{display:flex;flex-direction:column;margin:2px -14px 0}',
  '#ddLookback .lb-row{position:relative;display:grid;grid-template-columns:70px 84px minmax(0,1fr) auto 12px;align-items:center;gap:14px;width:100%;',
  '  box-sizing:border-box;margin:0;padding:12px 14px;border:0;border-radius:0;background:transparent;',
  '  text-align:left;cursor:pointer;color:inherit;font:inherit;transition:background-color .16s ease}',
  /* 줄 사이 괘선 — 줄은 양옆으로 14px 삐져나가 있으니(마우스를 올린 바탕), 괘선은 그만큼 들여서 머리 줄 괘선과 길이를 맞춘다 */
  '#ddLookback .lb-row + .lb-row::before{content:"";position:absolute;top:0;left:14px;right:14px;height:1px;background:var(--lb-rule);pointer-events:none}',
  '#ddLookback .lb-row:hover{background:var(--lb-hov)}',
  '#ddLookback .lb-row:focus-visible{outline:none;box-shadow:inset 0 0 0 1px var(--lb-acc)}',
  '#ddLookback .lb-ago{justify-self:start;font:700 10.5px/1 \'Pretendard\',sans-serif;letter-spacing:.02em;color:var(--lb-acc);white-space:nowrap;',
  '  padding:5px 9px;border-radius:999px;border:1px solid color-mix(in srgb,var(--lb-acc) 45%,transparent);background:color-mix(in srgb,var(--lb-acc) 8%,transparent)}',
  '#ddLookback .lb-date{font:600 12.5px/1.2 \'Pretendard\',sans-serif;color:var(--lb-ink2);font-variant-numeric:tabular-nums;white-space:nowrap}',
  '#ddLookback .lb-date i{font-style:normal;font-weight:400;color:var(--lb-ink3);margin-left:3px}',
  '#ddLookback .lb-tx{min-width:0;display:flex;align-items:baseline;gap:8px;overflow:hidden;white-space:nowrap}',
  '#ddLookback .lb-tx b{flex:0 1 auto;max-width:48%;overflow:hidden;text-overflow:ellipsis;font:700 13.5px/1.45 \'Pretendard\',sans-serif;color:var(--lb-ink)}',
  '#ddLookback .lb-tx span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;font:400 13px/1.45 \'Pretendard\',sans-serif;color:var(--lb-ink2)}',
  '#ddLookback .lb-tx b + span::before{content:"·";margin:0 8px 0 0;color:var(--lb-ink3)}',
  '#ddLookback .lb-mk{display:flex;align-items:center;gap:6px;white-space:nowrap}',
  '#ddLookback .lb-m{display:inline-flex;align-items:baseline;gap:5px;font:500 11.5px/1 \'Pretendard\',sans-serif;color:var(--lb-ink2);',
  '  padding:5px 9px;border-radius:999px;background:var(--lb-chip);border:1px solid var(--lb-chipb);font-variant-numeric:tabular-nums}',
  '#ddLookback .lb-m em{font-style:normal;color:var(--lb-ink3);margin-right:1px}',
  '#ddLookback .lb-m i{font-style:normal;color:var(--lb-ink3)}',
  '#ddLookback .lb-m b{font-weight:700;margin-left:2px;color:var(--lb-ink2)}',
  '#ddLookback .lb-m.up b{color:var(--lb-up)}',
  '#ddLookback .lb-m.dn b{color:var(--lb-dn)}',
  '#ddLookback .lb-none{font:400 11.5px/1.3 \'Pretendard\',sans-serif;color:var(--lb-ink3)}',
  '#ddLookback .lb-go{font:400 17px/1 \'Pretendard\',sans-serif;color:var(--lb-ink3);transition:transform .16s,color .16s}',
  '#ddLookback .lb-row:hover .lb-go{color:var(--lb-acc);transform:translateX(2px)}',
  '#ddLookback .lb-empty{font:400 12px/1.7 \'Pretendard\',sans-serif;color:var(--lb-ink3);padding:4px 0 6px}',
  '#ddLookback .lb-empty b{color:var(--lb-ink2);font-weight:600}',
  '@media (max-width:1180px){#ddLookback .lb-m.m3{display:none}}',
  '@media (max-width:900px){#ddLookback .lb-m.m2{display:none}}',
  '@media (max-width:760px){',
  '  #ddLookback .lb-list{margin:2px -12px 0}',
  '  #ddLookback .lb-row{grid-template-columns:auto minmax(0,1fr) 12px;grid-template-areas:"ago date go" "tx tx tx" "mk mk mk";gap:7px 10px;padding:12px}',
  '  #ddLookback .lb-ago{grid-area:ago}',
  '  #ddLookback .lb-date{grid-area:date}',
  '  #ddLookback .lb-go{grid-area:go}',
  '  #ddLookback .lb-tx{grid-area:tx;white-space:normal;display:block;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
  '  #ddLookback .lb-tx b{display:inline;max-width:none}',
  '  #ddLookback .lb-tx span{display:inline}',
  '  #ddLookback .lb-tx b + span::before{margin:0 6px 0 6px}',
  '  #ddLookback .lb-row + .lb-row::before{left:12px;right:12px}',
  '  #ddLookback .lb-mk{grid-area:mk;flex-wrap:wrap}',
  '  #ddLookback .lb-m.m2{display:inline-flex}',
  '}',
  '@media (prefers-reduced-motion:reduce){#ddLookback .lb-go{transition:none}}'
  ].join('\n');
  function injectCss(){
    if(document.getElementById('nnLookbackCss')) return;
    var s = document.createElement('style'); s.id = 'nnLookbackCss'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ══════════ 엮기 ══════════ */
  function homeShown(){ var h = document.getElementById('page-home'); return !h || h.classList.contains('active') || !!h.offsetParent; }
  function boot(){
    injectCss();
    var tries = 0;
    (function wait(){
      var k = KN();
      if(k && k.data){ render(); return; }
      if(++tries < 60) setTimeout(wait, 250);
    })();
    /* 늦게 오는 것들(로그인 · 클라우드 · QUICK GLANCE 첫 시세) 뒤에 한 번씩 더 */
    [1600, 4200, 9000].forEach(function(ms){ setTimeout(render, ms); });
    window.addEventListener('nn:sync', function(){ try{ render(); }catch(e){} });
    window.addEventListener('nn:vault-reloaded', function(){ try{ render(); }catch(e){} });
    window.addEventListener('focus', function(){ try{ render(); }catch(e){} });
    /* 지금 시세가 새로 들어오면(QUICK GLANCE 는 홈이 보일 때 5분마다) 비교 값도 새로 — 바뀐 게 없으면 다시 그리지 않는다 */
    setInterval(function(){ if(!document.hidden && homeShown()) { try{ render(); }catch(e){} } }, 20000);
    var orig = window.switchPage;
    if(typeof orig === 'function' && !orig.__lbWrapped){
      var w = function(name){ var r = orig.apply(this, arguments); if(name === 'home') setTimeout(function(){ try{ render(); }catch(e){} }, 90); return r; };
      try{ Object.keys(orig).forEach(function(p){ if(!(p in w)) w[p] = orig[p]; }); }catch(e){}
      w.__lbWrapped = true; window.switchPage = w;
    }
  }

  window.__nnLookback = { render: render, rows: function(){ return rows().map(function(r){ return { m: r.m, day: r.note.day, id: r.note.id }; }); } };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
