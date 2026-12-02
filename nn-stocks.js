/* ══════════════════════════════════════════════════════════════════════
   NEWNORMAL — KNOWLEDGE › 종목 · 종목 공부 노트 (nn-stocks.js)   2026-11-30 신설

   회장님 요청: "애셋 탭에 있는 '종목 분석' 섹션을 knowledge 탭으로 가지고 와서, 내가 실제로 그 종목을
                보유했든 안 했든 상관없이 종목 관련해서 공부한 내용을 자유롭게 추가할 수 있도록 —
                입력하는 칸은 투자 일기 칸과 비슷하게"

   무엇이 바뀌었나
     · ASSETS 의 '종목 분석'(옛 HOLDINGS — 종목 목록 + 트레이딩뷰 차트 · 재무 · 뉴스)을
       KNOWLEDGE 의 여섯 번째 칸 '종목 STOCKS' 로 옮겼다. 마크업 · 위젯 코드(nn-core 의 loadHolding 등)는 그대로.
       목록(nn_hold_v2)도 그대로 — 이제 '공부하는 종목' 목록이다(가진 것 · 안 가진 것 모두).
       ASSETS › 주식 · 평가액에 있는 종목에는 '보유', 노트가 있으면 '노트 n' 표시.
     · 종목마다 공부 노트 — 투자 일기와 같은 편집기(제목 · 글꼴 · 목록 · 표 · 사진 · 맥락 잇기 · 공유 …).
       고른 종목의 노트 카드(최신순) → 누르면 편집기. ＋ 새 노트.
     · STOCK SNAPSHOT — 노트를 쓴 날의 주가를 노트 안에 박제한다(일기의 MARKET SNAPSHOT 과 같은 원리:
       그날 열면 받고 5분마다 새로, 날이 지나면 그대로). 나중에 열면 지금 주가와 견줘 '쓴 뒤 +x%'.
       카드에도 '쓴 날 $… → 지금 +x%'. 시세는 MACRO 의 Worker /quote(Yahoo) — 코인 거래소 종목은 박제하지 않는다.
     · 목록에서 뺀 종목의 노트는 지워지지 않는다 — 목록 아래 '목록에서 뺀 종목의 노트' 칩을 누르면 목록에 되살린다.
     · ASSETS 에만 있는(=가졌는데 아직 목록에 없는) 종목은 위에 ＋칩 — 누르면 추가 창이 채워져 열린다(예전 그대로).

   저장 — 지식 노트 엔진의 새 칸 'stock'(nn_knowledge_vault_v2 안) → 클라우드 동기화 · 백업이 그대로 따라온다.
     노트: { id, title, content, date(고친 시각), day(쓴 날 YYYY-MM-DD), tk, sym('NASDAQ:TSLA'), nm, snap{at,p,c,cur}, icon:'📈' }

   엔진(KnowledgeNotes)은 고치지 않았다 — 'daily' 를 만든 방식(nn-daily.js)과 같다
     · data/groups/activeIds 의 'stock' 칸을 여기서 마련한다(엔진의 기본 보정은 네 칸뿐).
     · renderSidebar('stock') 이 원래 목록을 그린 뒤 '고른 종목의 노트 카드'로 갈아 끼우고,
       renderEditor('stock') 뒤에 STOCK SNAPSHOT 을 제목 밑에 붙인다. 열린 노트의 종목으로 차트도 맞춘다.
     · ⚠ nn-core.js 는 통째로 IIFE 안이라 loadHolding · holdRenderSidebar 를 밖에서 감쌀 수 없다(안쪽 호출은 원래 함수로 간다).
       그래서 nn-core 가 쏘는 알림을 듣는다 — nn:holding(종목이 바뀜) · nn:hold-side(목록을 다시 그림).
     · 편집기 모양은 ECONOMICS 칸의 규칙을 복제해 쓴다(일기와 같은 방식 — 경제 칸 디자인을 고치면 따라온다).

   예전 이름으로 불러도 이 칸으로 온다 — switchPage('portfolio') · 주소 #/assets/holdings · 검색창 '종목 분석'(nn-notes · nn-route · nn-core)
   window.__nnStocks = { open(tkOrSym), openNote(id), newNote(), write(tk), addTicker(tk, nm), notesOf(tk), current(), refresh(), quote(it), type:'stock',
                         thesis(id), newThesis(tk), renderThesis() }

   2026-12-01 v2 — 종목 맨 위 '투자 논거' 카드 (CONVICTION 탭을 없애고 논거를 종목 페이지로 · 회장님 결정 A)
     제목 줄 바로 아래(#stkThesis) · 공부 노트 위. 한 종목 = 한 페이지: 판단(위) + 공부(아래), 날짜별 생각은 일기.
     · 카드: 상태(색 띠) · 확신 ●●●●○ · 다음 점검(D-n · 지나면 빨갛게) · 제목 · 한 줄 요약 ·
             왜 믿는가 / 무엇이 위험한가 / 이러면 판다(깨지는 조건) 세 칸 · 생각이 변해 온 기록(상태 이력 가로 줄 + 최근 메모) ·
             [상태 바꾸기] [고치기] · 기록 더 보기(그 종목 매매 기록 · 이 종목이 나온 일기 · 맥락) · 이 종목의 다른 논거 · [＋ 새 논거] · 삭제
     · 논거가 없으면 한 줄 안내 + [＋ 논거 세우기](종목 코드가 채워진 편집 창).
     · 한 종목에 논거가 여럿이면 살아 있는 것(정리 · 깨짐 아님) 중 최근 것을 보여 주고 나머지는 칩으로.
     · 데이터는 예전 그대로 nn_conviction_v1 (편집 · 상태 창도 nn-conviction.js 그대로). 저장 알림 nn:thesis 를 듣고 다시 그린다.
     · window.__nnThesisGo(id) — 다른 곳(홈 REVIEW DUE · 검색창 · FLOW · 맥락 · 종목 한 장 · 리서치 · 일지)에서 논거를 열면
       그 종목 페이지로 와서 카드를 보여 준다. 목록에 없는 종목이면 추가 창을 띄운다.
     · 왼쪽 목록에 논거 표시(상태 색 '논거') · '목록에 없는 종목' 칩에 논거만 있는 종목도.
   로딩 순서: … → nn-backup.js → nn-stocks.js → nn-daily.js → … → nn-notes.js
   ══════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.__nnStocks) return;

  var T = 'stock', FRESH = 5 * 60 * 1000, PAGE = 12;
  var st = { shown: PAGE, inited: false, hooked: false };
  var QC = {};                                   /* 티커 → {at, p, c, cur} 지금 주가(메모리 · 5분) */

  function KN(){ return window.KnowledgeNotes; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function up(s){ return String(s == null ? '' : s).trim().toUpperCase(); }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today(){ return ymd(new Date()); }
  function rd(k, d){ try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch(e) { return d; } }
  function worker(){ try { return (localStorage.getItem('nn_worker_url') || '').trim().replace(/\/+$/, ''); } catch(e) { return ''; } }
  function text(html){
    return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  function firstImg(html){ var m = String(html || '').match(/<img[^>]+src=["']([^"']+)["']/i); return m ? m[1] : ''; }
  function toast(m, o){ try { if (window.__nnToast) window.__nnToast(m, o); } catch(e) {} }

  /* ── 'stock' 칸 마련 ── */
  function ensureBucket(){
    var k = KN();
    if (!k || !k.data) return false;
    if (!Array.isArray(k.data[T])) k.data[T] = [];
    if (!k.groups) k.groups = {};
    if (!Array.isArray(k.groups[T])) k.groups[T] = [];
    if (!k.activeIds) k.activeIds = {};
    if (k.activeIds[T] === undefined) k.activeIds[T] = null;
    return true;
  }

  /* ── 종목 · 노트 ── */
  function items(){ return (window.HOLDINGS && window.HOLDINGS.length) ? window.HOLDINGS : (rd('nn_hold_v2', []) || []); }
  function curItem(){
    var s = window.__holdCur || '', H = items();
    if (!s) return null;
    for (var i = 0; i < H.length; i++) if (H[i] && H[i].sym === s) return H[i];
    return null;
  }
  function itemOf(tk){
    tk = up(tk);
    var H = items();
    for (var i = 0; i < H.length; i++) if (H[i] && (up(H[i].tk) === tk || up(H[i].sym) === tk)) return H[i];
    return null;
  }
  function notesAll(){ var k = KN(); return (k && k.data && Array.isArray(k.data[T])) ? k.data[T] : []; }
  function byNew(a, b){
    var c = String(b.day || '').localeCompare(String(a.day || ''));
    if (c) return c;
    return String(b.id || '').localeCompare(String(a.id || ''));
  }
  function notesOf(tk){ tk = up(tk); return notesAll().filter(function(n){ return n && n.id && up(n.tk) === tk; }).sort(byNew); }
  function find(id){ var a = notesAll(); for (var i = 0; i < a.length; i++) if (a[i] && a[i].id === id) return a[i]; return null; }
  function heldMap(){
    var A = rd('nn_assets_v1', {}) || {}, m = {};
    (A.stocks || []).forEach(function(s){ var t = up(s && s.ticker); if (t) m[t] = s; });
    return m;
  }
  function counts(){ var c = {}; notesAll().forEach(function(n){ var t = up(n && n.tk); if (t) c[t] = (c[t] || 0) + 1; }); return c; }
  function CV(){ return window.__nnConv; }
  function thesesOf(tk){ var c = CV(); if (!c) return []; try { return c.forAssetSorted ? c.forAssetSorted(tk) : c.forAsset(tk); } catch(e) { return []; } }
  function thCounts(){ var c = {}, cv = CV(); if (!cv) return c; try { cv.all().forEach(function(x){ var t = up(x && x.asset); if (t) c[t] = (c[t] || 0) + 1; }); } catch(e) {} return c; }
  function paneShown(){
    var pane = document.getElementById('page-stock'), pg = document.getElementById('page-notes');
    return !!(pane && pane.style.display !== 'none' && pg && pg.classList.contains('active'));
  }

  /* ── 지금 주가 (Worker /quote — MACRO 와 같은 길) ── */
  function getJ(u, ms){
    return new Promise(function(res){
      var done = false, t = setTimeout(function(){ if (!done){ done = true; res(null); } }, ms || 8000);
      try {
        fetch(u).then(function(r){ return r.ok ? r.json() : null; })
          .then(function(j){ if (!done){ done = true; clearTimeout(t); res(j); } }, function(){ if (!done){ done = true; clearTimeout(t); res(null); } });
      } catch(e) { done = true; clearTimeout(t); res(null); }
    });
  }
  function noQuote(it){ var ex = String((it && it.sym) || '').split(':')[0]; return /^(BINANCE|COINBASE|BITSTAMP|KRAKEN|BYBIT|OKX)$/i.test(ex); }
  function quoteOf(it, force){
    var tk = up(it && it.tk);
    if (!tk || noQuote(it)) return Promise.resolve(null);
    var c = QC[tk];
    if (c && !force && Date.now() - c.at < FRESH) return Promise.resolve(c);
    var W = worker(); if (!W) return Promise.resolve(null);
    var ys = tk.replace(/\./g, '-');                 /* BRK.B → BRK-B (Yahoo 기호) */
    return getJ(W + '/quote?us=' + encodeURIComponent(ys), 9000).then(function(d){
      var o = d && d.us && (d.us[ys] || d.us[tk]);
      var p = o ? parseFloat(o.price) : NaN, ch = o ? parseFloat(o.chg) : NaN;
      if (!(p > 0)) return null;
      var q = { at: Date.now(), p: p, c: isFinite(ch) ? Math.round(ch * 100) / 100 : null, cur: (o && o.cur) || 'USD' };
      QC[tk] = q;
      return q;
    });
  }
  function money(p, cur){
    if (!(p > 0)) return '—';
    if (cur === 'KRW') return '₩' + Math.round(p).toLocaleString('ko-KR');
    var d = p >= 1 ? 2 : 4;
    var s = p.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return (!cur || cur === 'USD') ? '$' + s : s + ' ' + cur;
  }
  function pct(v){ return (v > 0 ? '+' : (v < 0 ? '−' : '')) + Math.abs(v).toFixed(2) + '%'; }
  function when(day){
    if (!day) return '';
    var t = today(), y = new Date(); y.setDate(y.getDate() - 1);
    if (day === t) return '오늘';
    if (day === ymd(y)) return '어제';
    var p = day.split('-'), thisYear = String(new Date().getFullYear()) === p[0];
    return (thisYear ? '' : p[0] + '년 ') + (+p[1]) + '월 ' + (+p[2]) + '일';
  }
  function stamp(ms){
    var d = new Date(ms), wd = ['일','월','화','수','목','금','토'][d.getDay()];
    return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' (' + wd + ') ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function heading(n){
    var t = String(n.title || '').trim();
    if (t) return t;
    var b = text(n.content);
    return b ? (b.length > 60 ? b.slice(0, 60) + '…' : b) : '제목 없는 노트';
  }

  /* ══════════ 노트 머리 · 카드 목록 — 고른 종목 것만 ══════════ */
  function paintHead(){
    var h = document.getElementById('stkHead'); if (!h) return;
    var k = KN(), it = curItem(), editing = !!(k && k.activeIds && k.activeIds[T]);
    var html;
    if (!it) html = '<div class="sh-l"><b>공부 노트</b></div>';
    else {
      var n = notesOf(it.tk).length;
      html = '<div class="sh-l"><b>공부 노트</b><span class="sh-tk">' + esc(up(it.tk)) + (it.nm && up(it.nm) !== up(it.tk) ? ' · ' + esc(it.nm) : '') + '</span>'
        + '<span class="sh-n">' + n + '편</span>' + (heldMap()[up(it.tk)] ? '<span class="sh-own">보유 중</span>' : '') + '</div>'
        + (editing ? '' : '<button type="button" class="sh-new" data-act="new">＋ 새 노트</button>');
    }
    if (h.__h !== html){ h.innerHTML = html; h.__h = html; }
  }
  function card(n){
    var img = firstImg(n.content), len = text(n.content).length, cov;
    if (img) cov = '<img src="' + esc(img) + '" alt="" loading="lazy">';
    else {
      var d = String(n.day || '').split('-');
      cov = '<div class="sg-gen"><span class="sg-tk">' + esc(up(n.tk)) + '</span>'
        + '<span class="sg-d">' + (n.day ? d[0] + '.' + d[1] + '.' + d[2] : '') + '</span></div>';
    }
    var isToday = (n.day || '') === today();
    /* 오늘 쓴 노트는 '지금과 비교'가 늘 0% 라 붙이지 않는다 */
    var snap = (n.snap && n.snap.p > 0) ? '<span class="sg-px"' + (isToday ? '' : ' data-p="' + n.snap.p + '"') + '>' + (isToday ? '오늘 ' : '쓴 날 ') + money(n.snap.p, n.snap.cur) + '</span>' : '';
    return '<div class="sg-card" data-id="' + esc(n.id) + '" tabindex="0" role="button" aria-label="' + esc(heading(n)) + ' — 노트 열기">'
      + '<div class="sg-cv">' + cov + '<span class="sg-badge" aria-hidden="true">📈</span></div>'
      + '<div class="sg-t">' + esc(heading(n)) + '</div>'
      + '<div class="sg-meta"><span>' + esc(when(n.day)) + '</span><i></i><span>' + (len ? len.toLocaleString() + '자' : '빈 노트') + '</span>' + (snap ? '<i></i>' + snap : '') + '</div>'
      + '<button type="button" class="sg-del" data-del="' + esc(n.id) + '" title="노트 삭제" aria-label="노트 삭제">✕</button>'
      + '</div>';
  }
  /* 카드의 '쓴 날 $… → 지금 +x%' */
  function paintSince(host, q){
    if (!host || !q || !(q.p > 0)) return;
    host.querySelectorAll('.sg-px[data-p]').forEach(function(el){
      var p0 = parseFloat(el.getAttribute('data-p')); if (!(p0 > 0)) return;
      var ch = (q.p / p0 - 1) * 100, sp = el.querySelector('.sg-since');
      if (!sp){ sp = document.createElement('b'); el.appendChild(sp); }
      sp.className = 'sg-since ' + (ch > 0.005 ? 'up' : (ch < -0.005 ? 'dn' : ''));
      sp.textContent = ' → 지금 ' + pct(ch);
    });
  }
  function renderGallery(){
    var k = KN(), host = document.getElementById('stock-sidebar-list'), lay = document.getElementById('stock-editor-layout');
    if (!k || !host || !lay) return;
    ensureBucket();
    paintHead();
    if (k.activeIds && k.activeIds[T]){ lay.classList.remove('sg-on'); return; }
    lay.classList.remove('editing');                 /* 열려 있던 노트가 지워지거나 사라졌을 때도 목록으로 */
    lay.classList.add('sg-on');
    var it = curItem();
    if (!it){ host.innerHTML = '<div class="sg-empty">왼쪽 목록에서 종목을 고르거나 <b>＋ 종목 추가</b>로 공부할 종목을 넣어 보세요.</div>'; return; }
    var a = notesOf(it.tk);
    if (!a.length){
      host.innerHTML = '<div class="sg-empty"><b>' + esc(up(it.tk)) + '</b> 공부 노트가 아직 없어요.<br>사업 구조 · 실적 · 경쟁사 · 읽은 기사 · 내 생각 — 무엇이든 자유롭게 적어 두면 쓴 날의 주가와 함께 남아요.'
        + '<button type="button" class="sg-first" data-act="new">＋ 첫 노트 쓰기</button></div>';
      return;
    }
    host.innerHTML = '<div class="sg-grid">' + a.slice(0, st.shown).map(card).join('') + '</div>'
      + (a.length > st.shown ? '<button type="button" class="sg-more" data-act="more">더 보기 (' + (a.length - st.shown) + ')</button>' : '');
    var tk = up(it.tk), q = QC[tk];
    if (q && Date.now() - q.at < FRESH) paintSince(host, q);
    else if (host.querySelector('.sg-px[data-p]')) quoteOf(it).then(function(qq){
      var c2 = curItem();
      if (qq && c2 && up(c2.tk) === tk && !(k.activeIds && k.activeIds[T])) paintSince(document.getElementById('stock-sidebar-list'), qq);
    });
  }
  function bindGallery(){
    var host = document.getElementById('stock-sidebar-list'), head = document.getElementById('stkHead');
    if (head && !head.__stk){
      head.__stk = true;
      head.addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('[data-act="new"]') : null; if (b) newNote(); });
    }
    if (!host || host.__stk) return !!host;
    host.__stk = true;
    host.addEventListener('click', function(e){
      var k = KN(); if (!k || (k.activeIds && k.activeIds[T])) return;
      var t = e.target.closest ? e.target.closest('[data-act],[data-del],.sg-card') : null;
      if (!t || !host.contains(t)) return;
      if (t.hasAttribute('data-del')){ e.stopPropagation(); k.delete(T, t.getAttribute('data-del'), e); return; }
      var act = t.getAttribute('data-act');
      if (act === 'new'){ newNote(); return; }
      if (act === 'more'){ st.shown += PAGE; renderGallery(); return; }
      if (t.classList.contains('sg-card')) openId(t.getAttribute('data-id'));
    });
    host.addEventListener('keydown', function(e){
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('sg-card')){ e.preventDefault(); openId(e.target.getAttribute('data-id')); }
    });
    return true;
  }
  function toNotes(){
    var box = document.getElementById('stkNotes');
    if (!box) return;
    try {
      var r = box.getBoundingClientRect();
      if (r.top < 60 || r.top > window.innerHeight * 0.6) window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top - 84), behavior: 'smooth' });
    } catch(x) {}
  }
  function openId(id){
    var k = KN(); if (!k || !id) return;
    k.select(T, id);
    toNotes();
  }

  /* ＋ 새 노트 — 고른 종목에 */
  function newNote(){
    var k = KN(), it = curItem();
    if (!k || !it){ toast('먼저 왼쪽에서 종목을 골라 주세요', { kind:'del' }); return null; }
    if (k._ready === false){ toast('기록을 불러오는 중이에요 — 잠시 뒤에 다시 눌러 주세요', { kind:'del' }); return null; }
    ensureBucket();
    var note = { id:'note_' + Date.now(), title:'', content:'', date:(k._nowStr ? k._nowStr() : ''), day:today(),
                 tk:up(it.tk), sym:it.sym || '', nm:it.nm || '', groupId:null, icon:'📈', mtime:Date.now() };
    k.data[T].unshift(note);
    k.save();
    k.select(T, note.id);
    setTimeout(function(){
      var ti = document.querySelector('#stock-editor-main .note-title-input');
      if (ti){ try { ti.focus({ preventScroll:true }); } catch(x) { try { ti.focus(); } catch(y) {} } }
      toNotes();
    }, 60);
    return note;
  }

  /* ══════════ STOCK SNAPSHOT — 제목 밑 ══════════ */
  var busy = false;
  function snapHtml(n, live, state){
    var t = today(), day = n.day || t, s = n.snap;
    var h = '<div class="ss-h"><span class="ss-t">STOCK SNAPSHOT</span><span class="ss-tk">' + esc(up(n.tk)) + (n.nm && up(n.nm) !== up(n.tk) ? ' · ' + esc(n.nm) : '') + '</span>';
    if (day === t && !noQuote(n) && worker()) h += '<button type="button" class="ss-rf" title="지금 주가로 다시 받기">' + (state === 'busy' ? '받는 중…' : '↻ 새로 받기') + '</button>';
    h += '</div>';
    if (noQuote(n)) return h + '<div class="ss-empty">코인 거래소 종목은 주가를 박제하지 않아요(차트 · 뉴스는 아래에 그대로).</div>';
    if (!s || !(s.p > 0)){
      var msg = day < t ? '이 노트는 쓴 날 주가가 기록되지 않았어요. 주가는 <b>노트를 쓴 날 열 때</b> 자동으로 박제됩니다.'
        : (state === 'busy' ? '지금 주가를 받아오는 중이에요…'
        : (worker() ? '주가를 받지 못했어요. ↻ 를 눌러 다시 시도해 보세요.' : '주가는 <b>MACRO › 연결 설정의 Worker</b>가 있으면 자동으로 박제됩니다.'));
      return h + '<div class="ss-empty">' + msg + '</div>';
    }
    var ch = s.c != null && isFinite(s.c) ? '<span class="ss-c ' + (s.c > 0 ? 'up' : (s.c < 0 ? 'dn' : '')) + '">전일 대비 ' + (s.c > 0 ? '▲ ' : (s.c < 0 ? '▼ ' : '')) + pct(s.c) + '</span>' : '';
    h += '<div class="ss-g"><div class="ss-k"><div class="ss-l">' + (day === t ? '오늘 주가' : '쓴 날 주가') + '<i>' + stamp(s.at) + ' 기준</i></div>'
      + '<div class="ss-v">' + money(s.p, s.cur) + '</div>' + ch + '</div>';
    if (day !== t){
      if (live && live.p > 0){
        var since = (live.p / s.p - 1) * 100;
        h += '<div class="ss-k"><div class="ss-l">지금<i>' + stamp(live.at) + '</i></div><div class="ss-v">' + money(live.p, live.cur) + '</div>'
          + '<span class="ss-c ' + (since > 0.005 ? 'up' : (since < -0.005 ? 'dn' : '')) + '">쓴 뒤 ' + pct(since) + '</span></div>';
      } else {
        h += '<div class="ss-k ss-dim"><div class="ss-l">지금</div><div class="ss-v">' + (state === 'busy' ? '…' : '—') + '</div><span class="ss-c">' + (worker() ? (state === 'busy' ? '받는 중' : '받지 못함') : 'Worker 필요') + '</span></div>';
      }
    }
    return h + '</div>';
  }
  function mountSnap(){
    var k = KN(); if (!k || !k.activeIds) return;
    var id = k.activeIds[T], n = id ? find(id) : null;
    var area = document.querySelector('#stock-editor-main .editor-scroll-area');
    if (!n || !area) return;
    var ti = area.querySelector('.note-title-input');
    if (ti) ti.placeholder = '제목 — 예: 3분기 실적 정리 · 경쟁사와 비교';
    var box = area.querySelector('.stk-snap');
    if (!box){
      box = document.createElement('div'); box.className = 'stk-snap';
      area.insertBefore(box, ti ? ti.nextSibling : area.firstChild);
      box.addEventListener('click', function(e){ if (e.target && e.target.classList && e.target.classList.contains('ss-rf')) refreshSnap(true); });
    }
    box.setAttribute('data-note', n.id);
    var t = today(), live = QC[up(n.tk)];
    var fresh = live && Date.now() - live.at < FRESH ? live : null;
    box.innerHTML = snapHtml(n, fresh, busy ? 'busy' : '');
    if ((n.day || t) === t){
      if (!n.snap || !n.snap.at || Date.now() - n.snap.at > FRESH) refreshSnap(false);
    } else if (n.snap && n.snap.p > 0 && !fresh) refreshSnap(false);
  }
  function refreshSnap(force){
    var k = KN(), id = k && k.activeIds && k.activeIds[T], n = id ? find(id) : null;
    if (!n || busy || noQuote(n)) return;
    if (!worker()) return;
    busy = true;
    var b0 = document.querySelector('#stock-editor-main .stk-snap .ss-rf'); if (b0) b0.textContent = '받는 중…';
    quoteOf({ tk:n.tk, sym:n.sym }, !!force).then(function(q){
      busy = false;
      var n2 = find(id); if (!n2) return;
      var t = today();
      if (q && (n2.day || t) === t){
        n2.snap = { at:q.at, p:q.p, c:q.c, cur:q.cur };
        try { k.save(); } catch(e) {}
      }
      var box = document.querySelector('#stock-editor-main .stk-snap');
      if (box && box.getAttribute('data-note') === id) box.innerHTML = snapHtml(n2, (n2.day || t) === t ? null : q, '');
    });
  }

  /* ══════════ 목록(왼쪽) 꾸미기 — 보유 · 노트 수 · 목록에서 뺀 종목 · 가졌는데 목록에 없는 종목 ══════════ */
  function decorate(){
    var side = document.getElementById('holdSide'); if (!side) return;
    var hm = heldMap(), cnt = counts(), tc = thCounts(), H = items(), bySym = {};
    H.forEach(function(h){ if (h && h.sym) bySym[h.sym] = h; });
    side.querySelectorAll('.hold-item').forEach(function(b){
      var it = bySym[b.getAttribute('data-sym')]; if (!it) return;
      var tk = up(it.tk), box = b.querySelector('.stk-bd');
      var th = tc[tk] ? thesesOf(tk)[0] : null, ts = th && CV() ? CV().statusOf(th.status) : null;
      var html = (hm[tk] ? '<i class="own">보유</i>' : '')
        + (ts ? '<i class="cvb" style="--c:' + esc(ts.c) + '" title="투자 논거 · ' + esc(ts.lb) + '">논거</i>' : '')
        + (cnt[tk] ? '<i class="nc">노트 ' + cnt[tk] + '</i>' : '');
      if (!html){ if (box) box.remove(); return; }
      if (!box){ box = document.createElement('span'); box.className = 'stk-bd'; var nm = b.querySelector('.hold-nm'); b.insertBefore(box, nm ? nm.nextSibling : null); }
      if (box.innerHTML !== html) box.innerHTML = html;
    });
    /* 목록에서 뺀 종목의 노트 */
    var inList = {}; H.forEach(function(h){ if (h) inList[up(h.tk)] = 1; });
    var all = {}; Object.keys(cnt).forEach(function(t){ all[t] = 1; }); Object.keys(tc).forEach(function(t){ all[t] = 1; });
    var orph = Object.keys(all).filter(function(t){ return !inList[t]; }).sort();
    var el = side.querySelector('.stk-orph');
    if (!orph.length){ if (el) el.remove(); }
    else {
      if (!el){ el = document.createElement('div'); el.className = 'stk-orph'; side.appendChild(el); }
      var oh = '<div class="so-h">목록에 없는 종목의 노트 · 논거 <span>누르면 목록에 되살려요</span></div>'
        + orph.map(function(t){ return '<button type="button" class="so-b" data-tk="' + esc(t) + '">' + esc(t) + '<i>' + [cnt[t] ? '노트 ' + cnt[t] : '', tc[t] ? '논거 ' + tc[t] : ''].filter(Boolean).join(' · ') + '</i></button>'; }).join('');
      if (el.innerHTML !== oh) el.innerHTML = oh;
    }
    renderLink(hm, inList);
  }
  function revive(tk){
    tk = up(tk);
    var n = notesOf(tk)[0];
    if (!n){ if (thesesOf(tk).length) openAdd(tk, ''); return false; }   /* 논거만 있는 종목 — 거래소를 골라 넣는다 */
    if (!n.sym || n.sym.indexOf(':') < 0){ openAdd(tk, n.nm || ''); return false; }
    var H = window.HOLDINGS;
    if (!Array.isArray(H) || typeof window.holdSaveAll !== 'function') return false;
    if (!H.some(function(h){ return h && h.sym === n.sym; })) H.push({ sym:n.sym, tk:tk, nm:n.nm || tk, c:'#ff8a7a' });
    try { window.holdSaveAll(); } catch(e) {}
    try { if (typeof window.holdRenderSidebar === 'function') window.holdRenderSidebar(); } catch(e) {}
    try { if (typeof window.loadHolding === 'function') window.loadHolding(n.sym); } catch(e) {}
    toast('↩ ' + tk + ' 을(를) 목록에 되살렸어요');
    return true;
  }
  function openAdd(tk, nm){
    if (typeof window.holdOpenAdd !== 'function') return;
    window.holdOpenAdd();
    setTimeout(function(){
      var a = document.getElementById('haTk'), b = document.getElementById('haNm'), ex = document.getElementById('haEx');
      if (a) a.value = tk || '';
      if (b) b.value = nm || '';
      if (ex) ex.focus();
    }, 80);
  }
  /* ASSETS › 주식 · 평가액에는 있는데 이 목록에는 없는 종목 — 한 번 눌러 넣는다
     (거래소는 사람이 고른다: 트레이딩뷰 기호 'NASDAQ:TSLA' 에 필요하고, ASSETS 에는 거래소가 없다) */
  function renderLink(hm, inList){
    var box = document.getElementById('asHoldLink'); if (!box) return;
    var miss = Object.keys(hm || {}).filter(function(t){ return !inList[t]; }).sort();
    var h = '';
    if (miss.length){
      h = '<div class="hl-row"><span class="hl-lb">보유 중인데 아직 목록에 없는 종목</span>'
        + miss.map(function(t){ return '<button type="button" class="hl-chip hl-c-add" data-tk="' + esc(t) + '" data-nm="' + esc((hm[t] && hm[t].name) || '') + '">＋ ' + esc(t) + '</button>'; }).join('')
        + '</div>';
    }
    if (box.__h !== h){ box.innerHTML = h; box.__h = h; }
    box.style.display = h ? '' : 'none';
  }
  function bindSide(){
    var side = document.getElementById('holdSide'), link = document.getElementById('asHoldLink');
    if (side && !side.__stk){
      side.__stk = true;
      side.addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('.so-b') : null; if (b){ e.stopPropagation(); revive(b.getAttribute('data-tk')); } });
    }
    if (link && !link.__stk){
      link.__stk = true;
      link.addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('.hl-c-add') : null; if (b) openAdd(b.getAttribute('data-tk'), b.getAttribute('data-nm')); });
    }
  }

  /* ══════════ 투자 논거 카드 (2026-12-01 v2 · CONVICTION 탭 → 종목 페이지) ══════════ */
  var TH = { shown:{}, more:false };               /* shown[티커] = 사용자가 고른 논거 id */
  var DONE = { closed:1, broken:1 };
  var CV_LB = ['', '거의 확신 없음', '조금 믿는다', '보통', '꽤 믿는다', '매우 확신한다'];
  function stOf(k){ var c = CV(); return c ? c.statusOf(k) : { k:k, lb:k, c:'#9ba8b5' }; }
  function dots(n){ var h = ''; for (var i = 1; i <= 5; i++) h += '<i' + (i <= n ? ' class="on"' : '') + '></i>'; return h; }
  function reviewTag(x){
    if (!x.nextReview || DONE[x.status]) return '';
    var d0 = new Date(today() + 'T00:00:00'), d1 = new Date(String(x.nextReview) + 'T00:00:00');
    var diff = Math.round((d1 - d0) / 86400000);
    if (!isFinite(diff)) return '';
    if (diff < 0) return '<span class="sth-rv od" title="다음 점검일 ' + esc(x.nextReview) + '">점검할 때 지남 · ' + (-diff) + '일</span>';
    if (diff === 0) return '<span class="sth-rv od" title="다음 점검일 ' + esc(x.nextReview) + '">오늘 점검</span>';
    return '<span class="sth-rv" title="다음 점검일 ' + esc(x.nextReview) + '">다음 점검 ' + esc(when(x.nextReview)) + ' · D-' + diff + '</span>';
  }
  /* marks — '이러면 판다' 조건별 마지막 30초 점검 { 조건 글: 'no'|'near'|'hit' } (2026-12-01) */
  var MKLB = { no:'아직 아님', near:'가까워짐', hit:'일어남' };
  function col(title, arr, cls, emptyTxt, marks, mDate){
    var a = Array.isArray(arr) ? arr.filter(function(v){ return String(v || '').trim(); }) : [];
    return '<div class="sth-col ' + cls + '"><div class="sth-ct">' + title + '</div>'
      + (a.length ? '<ul>' + a.map(function(v){
          var m = marks && marks[String(v).trim()];
          return '<li>' + esc(v) + (m ? ' <em class="sth-mk ' + m + '" title="' + esc((mDate || '') + ' 점검') + '">' + MKLB[m] + '</em>' : '') + '</li>';
        }).join('') + '</ul>'
                  : '<div class="sth-ce">' + emptyTxt + '</div>')
      + '</div>';
  }
  /* 점검 칸의 한 줄 요약 — '아직 아님 2 · 가까워짐 1' */
  function ckSum(e){
    var n = { no:0, near:0, hit:0 };
    (e.marks || []).forEach(function(m){ if (n[m.v] != null) n[m.v]++; });
    var p = [];
    if (n.hit) p.push('일어남 ' + n.hit); if (n.near) p.push('가까워짐 ' + n.near); if (n.no) p.push('아직 아님 ' + n.no);
    return p.join(' · ');
  }
  function histHtml(x){
    var h = Array.isArray(x.history) ? x.history : [];
    if (!h.length) return '';
    var show = h.slice(-6), cut = h.length - show.length, last = h[h.length - 1];
    var lastTxt = '';
    if (last){
      if (last.kind === 'check'){ var cs = ckSum(last); lastTxt = '점검' + (cs ? ' — ' + cs : '') + (last.note ? ' · ' + last.note : ''); }
      else lastTxt = last.note || '';
    }
    return '<div class="sth-hist"><span class="sth-hl">생각이 변해 온 기록</span><ol>'
      + (cut > 0 ? '<li class="sth-hcut">이전 ' + cut + '</li>' : '')
      + show.map(function(e, i){
          var isLast = (i === show.length - 1), dt = esc(String(e.date || '').slice(2).replace(/-/g, '.'));
          if (e.kind === 'check'){
            /* 30초 점검 — 상태가 바뀐 게 아니라 '그때 조건을 살폈다'는 표시. 일어난 조건이 있으면 붉게 · 가까워졌으면 금빛 */
            var mk = (e.marks || []).some(function(m){ return m.v === 'hit'; }) ? 'hit' : ((e.marks || []).some(function(m){ return m.v === 'near'; }) ? 'near' : 'no');
            return '<li class="ck ' + mk + (isLast ? ' now' : '') + '" title="' + esc(e.date + ' · 30초 점검' + (ckSum(e) ? ' — ' + ckSum(e) : '') + (e.note ? ' · ' + e.note : '')) + '">'
              + '<b>점검</b><i>' + dt + '</i></li>';
          }
          var s0 = stOf(e.status);
          return '<li' + (isLast ? ' class="now"' : '') + ' style="--c:' + esc(s0.c) + '" title="' + esc(e.date + ' · ' + s0.lb + (e.note ? ' — ' + e.note : '')) + '">'
            + '<b>' + esc(s0.lb) + '</b><i>' + dt + '</i></li>';
        }).join('')
      + '</ol>' + (lastTxt ? '<div class="sth-hn"><span>' + esc(String(last.date || '')) + '</span>' + esc(lastTxt) + '</div>' : '')
      + '</div>';
  }
  function renderThesis(){
    var box = document.getElementById('stkThesis'); if (!box) return;
    var it = curItem(), c = CV();
    if (!it || !c){ box.className = 'stk-th sth-none'; box.innerHTML = ''; box.removeAttribute('data-tk'); return; }
    var tk = up(it.tk), list = thesesOf(tk);
    box.setAttribute('data-tk', tk);
    if (!list.length){
      box.className = 'stk-th sth-empty';
      box.removeAttribute('data-id');
      box.style.removeProperty('--c');
      var eh = '<div class="sth-eh"><span class="sth-lb">투자 논거</span><span class="sth-en">THESIS</span></div>'
        + '<div class="sth-e">아직 <b>' + esc(tk) + '</b>의 논거가 없어요 — <b>왜 믿는지 · 무엇이 위험한지 · 이러면 판다</b>를 한 장으로 남겨 두면, 흔들릴 때 무엇을 다시 볼지 알 수 있어요.</div>'
        + '<button type="button" class="sth-new" data-th="new">＋ 논거 세우기</button>';
      if (box.__h !== eh){ box.innerHTML = eh; box.__h = eh; }
      return;
    }
    var x = null, want = TH.shown[tk];
    for (var i = 0; i < list.length; i++) if (list[i].id === want){ x = list[i]; break; }
    if (!x) x = list[0];
    var s = stOf(x.status), cv = Math.max(1, Math.min(5, parseInt(x.conviction, 10) || 3));
    var others = list.filter(function(o){ return o.id !== x.id; });
    var J = window.__nnJournal, trades = 0;
    try { trades = J && J.forAsset ? J.forAsset(tk).length : 0; } catch(e) {}
    /* 30초 점검 — 점검일이 지났거나 오늘이면 금빛으로 앞에 (정리 · 깨짐인 논거에는 없음) */
    var due = false;
    if (x.nextReview && !DONE[x.status]){ due = String(x.nextReview) <= today(); }
    var lc = c.lastCheck ? c.lastCheck(x) : null, lm = null;
    if (lc && lc.marks){ lm = {}; lc.marks.forEach(function(m){ lm[String(m.c).trim()] = m.v; }); }
    var h = '<div class="sth-h">'
      +   '<span class="sth-lb">투자 논거</span><span class="sth-en">THESIS</span>'
      +   '<span class="sth-st">' + esc(s.lb) + '</span>'
      +   '<span class="sth-cv" title="확신 ' + cv + '/5 · ' + esc(CV_LB[cv]) + '">' + dots(cv) + '<em>' + esc(CV_LB[cv]) + '</em></span>'
      +   reviewTag(x)
      +   '<span class="sth-acts">'
      +     (DONE[x.status] ? '' : '<button type="button" class="sth-ck' + (due ? ' due' : '') + '" data-th="check" title="‘이러면 판다’ 조건을 하나씩 살피고 다음 점검일을 잡습니다">'
      +       '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.6V8l2.3 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>30초 점검</button>')
      +     '<button type="button" data-th="status">상태 바꾸기</button><button type="button" data-th="edit">고치기</button></span>'
      + '</div>'
      + '<div class="sth-t">' + esc(x.title || '제목 없는 논거') + '</div>'
      + (x.summary ? '<div class="sth-s">' + esc(x.summary) + '</div>' : '')
      + '<div class="sth-cols">'
      +   col('왜 믿는가', x.believe, 'bl', '아직 적지 않았어요')
      +   col('무엇이 위험한가', x.risks, 'rk', '아직 적지 않았어요')
      +   col('이러면 판다 · 깨지는 조건', x.breaks, 'br', '가장 중요한 칸이에요 — [고치기]에서 적어 두세요', lm, lc ? lc.date : '')
      + '</div>'
      + histHtml(x)
      + '<div class="sth-foot">'
      +   '<button type="button" class="sth-tg' + (TH.more ? ' on' : '') + '" data-th="more" aria-expanded="' + (TH.more ? 'true' : 'false') + '">'
      +     '기록 더 보기 <span>매매 ' + trades + ' · 일기 · 맥락</span><i>' + (TH.more ? '▴' : '▾') + '</i></button>'
      +   (others.length ? '<span class="sth-oth"><span>이 종목의 다른 논거</span>' + others.map(function(o){
            var so = stOf(o.status);
            return '<button type="button" data-th="pick" data-id="' + esc(o.id) + '" style="--c:' + esc(so.c) + '" title="' + esc(so.lb) + '"><i></i>' + esc(o.title || '제목 없는 논거') + '</button>';
          }).join('') + '</span>' : '')
      +   '<span class="sth-fr"><button type="button" data-th="new">＋ 새 논거</button><button type="button" class="sth-del" data-th="del">삭제</button></span>'
      + '</div>'
      + (TH.more ? '<div class="sth-more"><div class="sth-mx" data-k="trade"></div><div class="sth-mx" data-k="diary"></div><div class="sth-mx" data-k="rel"></div></div>' : '');
    box.className = 'stk-th' + (DONE[x.status] ? ' sth-done' : '');
    box.setAttribute('data-id', x.id);
    box.style.setProperty('--c', s.c);
    box.innerHTML = h; box.__h = null;
    if (TH.more){
      try { var tb = box.querySelector('.sth-mx[data-k="trade"]'); if (tb && window.__nnTradeLog && window.__nnTradeLog.block) tb.innerHTML = window.__nnTradeLog.block(tk); } catch(e) {}
      try { var dy = box.querySelector('.sth-mx[data-k="diary"]'); if (dy && window.__nnTicker && window.__nnTicker.diaryBlock) dy.appendChild(window.__nnTicker.diaryBlock(tk, x.id)); } catch(e) {}
      try { var rl = box.querySelector('.sth-mx[data-k="rel"]'); if (rl && window.__nnRelPanel) rl.appendChild(window.__nnRelPanel('thesis:' + x.id)); } catch(e) {}
    }
  }
  function toThesis(){
    var box = document.getElementById('stkThesis'); if (!box) return;
    try {
      var r = box.getBoundingClientRect();
      if (r.top < 60 || r.top > window.innerHeight * 0.55) window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top - 84), behavior: 'smooth' });
    } catch(x) {}
  }
  function bindThesis(){
    var box = document.getElementById('stkThesis');
    if (!box || box.__stk) return;
    box.__stk = true;
    box.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('[data-th]') : null;
      if (!b || !box.contains(b)) return;
      var act = b.getAttribute('data-th'), id = box.getAttribute('data-id'), tk = box.getAttribute('data-tk');
      if (act === 'new'){ if (window.__nnConvEditor) window.__nnConvEditor(null, { asset: tk }); return; }
      if (act === 'edit' && id){ if (window.__nnConvEditor) window.__nnConvEditor(id); return; }
      if (act === 'status' && id){ if (window.__nnConvStatus) window.__nnConvStatus(id); return; }
      if (act === 'check' && id){ if (window.__nnConvCheck) window.__nnConvCheck(id); return; }
      if (act === 'del' && id){ if (window.__nnConvDelete) window.__nnConvDelete(id); return; }
      if (act === 'pick'){ TH.shown[tk] = b.getAttribute('data-id'); renderThesis(); return; }
      if (act === 'more'){ TH.more = !TH.more; renderThesis(); return; }
    });
  }
  /* 다른 곳에서 논거 하나를 연다 — 그 종목 페이지로 와서 카드를 보여 준다 */
  function thesisGo(id){
    var c = CV(), x = c && c.byId ? c.byId(id) : null;
    if (!x) return false;
    var tk = up(x.asset);
    if (!tk){ if (window.__nnThesisBoard) window.__nnThesisBoard(id); return false; }
    TH.shown[tk] = id;
    show();
    whenReady(function(){
      var hit = itemOf(tk), k = KN();
      if (!hit){
        renderThesis();
        toast(tk + ' 은(는) 아직 종목 목록에 없어요 — 넣으면 이 논거를 종목 페이지에서 볼 수 있어요');
        openAdd(tk, '');
        return;
      }
      if (k && k.activeIds && k.activeIds[T]){ var n = find(k.activeIds[T]); if (!n || up(n.tk) !== tk) k.closeEditor(T); }
      var cur = curItem();
      if (!cur || up(cur.tk) !== tk) window.loadHolding(hit.sym); else renderThesis();
      setTimeout(toThesis, 160);
    });
    return true;
  }
  /* 종목 하나에 새 논거 — 그 종목 페이지에서 편집 창 (목록에 없으면 저장 뒤 추가 창) */
  function newThesis(tk){
    tk = up(tk); if (!tk) return;
    var ed = function(after){ if (window.__nnConvEditor) window.__nnConvEditor(null, after ? { asset: tk, after: after } : { asset: tk }); };
    show();
    whenReady(function(){
      var hit = itemOf(tk);
      if (!hit){ ed(function(res){ if (res && res.id) setTimeout(function(){ thesisGo(res.id); }, 60); }); return; }
      var cur = curItem();
      if (!cur || up(cur.tk) !== tk) window.loadHolding(hit.sym);
      setTimeout(function(){ toThesis(); ed(null); }, 160);
    });
  }
  window.__nnThesisGo = thesisGo;

  /* ══════════ 엮기 ══════════ */
  /* 종목이 바뀌었다(nn:holding) — 다른 종목의 노트를 쓰던 중이면 그 종목 노트 목록으로 */
  function onTicker(){
    var k = KN(); if (!k || !ensureBucket()) return;
    try { renderThesis(); } catch(e) {}
    var it = curItem(), id = k.activeIds[T];
    if (id){
      var n = find(id);
      if (!n || !it || up(n.tk) !== up(it.tk)){ k.closeEditor(T); return; }
      paintHead();
      return;
    }
    st.shown = PAGE;
    k.renderSidebar(T);
  }
  /* 노트를 다른 길(검색창 · 최근 기록 · 맥락)로 열었을 때 — 차트도 그 노트의 종목으로 맞춘다 */
  function syncTicker(){
    var k = KN(), id = k && k.activeIds && k.activeIds[T], n = id ? find(id) : null;
    if (!n || !st.inited || !paneShown()) return;
    var it = curItem();
    if (it && up(it.tk) === up(n.tk)) return;
    var hit = itemOf(n.tk);
    if (hit){ if (typeof window.loadHolding === 'function') window.loadHolding(hit.sym); return; }
    revive(n.tk);
  }
  function copyProps(from, to){ try { Object.keys(from).forEach(function(p){ if (!(p in to)) to[p] = from[p]; }); } catch(e) {} }
  function hook(){
    var k = KN();
    if (!k || !k.data || typeof k.renderSidebar !== 'function' || typeof k.renderEditor !== 'function') return false;
    ensureBucket();
    if (!k.renderSidebar.__stk){
      var os = k.renderSidebar;
      var ws = function(type){
        if (type === T) ensureBucket();
        var r = os.apply(this, arguments);
        if (type === T){ try { bindGallery(); renderGallery(); } catch(e) {} }
        return r;
      };
      copyProps(os, ws); ws.__stk = true; k.renderSidebar = ws;
    }
    if (!k.renderEditor.__stk){
      var oe = k.renderEditor;
      var we = function(type){
        var r = oe.apply(this, arguments);
        if (type === T){
          try {
            var lay = document.getElementById('stock-editor-layout'), on = !!(k.activeIds && k.activeIds[T] && find(k.activeIds[T]));
            if (lay && on){ lay.classList.add('editing'); lay.classList.remove('sg-on'); }
          } catch(e) {}
          setTimeout(function(){ try { syncTicker(); mountSnap(); paintHead(); } catch(e) {} }, 0);
        }
        return r;
      };
      copyProps(oe, we); we.__stk = true; k.renderEditor = we;
    }
    st.hooked = true;
    return true;
  }

  /* 칸이 보일 때 — 트레이딩뷰 위젯은 보이는 상태에서 만들어야 높이가 잡힌다(처음 한 번) */
  function onShow(){
    if (!hook() || !paneShown()) return;
    bindSide(); bindGallery();
    var first = !st.inited;
    st.inited = true;
    try { if (typeof window.initHoldings === 'function') window.initHoldings(); } catch(e) {}
    try { decorate(); } catch(e) {}
    try { renderThesis(); } catch(e) {}
    if (first){
      var k = KN();
      try { if (k.activeIds && k.activeIds[T]) k.renderEditor(T); else k.renderSidebar(T); } catch(e) {}
    }
  }

  /* 밖에서 — 종목 하나를 이 칸에서 연다(검색창 · 종목 한 장 · 맥락) */
  function whenReady(fn, n){
    n = n || 0;
    var side = document.getElementById('holdSide');
    if (st.inited && side && side.querySelector('.hold-item') && hook() && paneShown()){ try { fn(); } catch(e) {} return; }
    if (n > 45) return;
    setTimeout(function(){ whenReady(fn, n + 1); }, 120);
  }
  function show(){ if (typeof window.switchPage === 'function') window.switchPage(T); }
  function open(key){
    show();
    var k0 = up(key);
    whenReady(function(){
      var hit = itemOf(k0) || itemOf(k0.split(':').pop());
      var k = KN();
      if (k && k.activeIds && k.activeIds[T]){
        var n = find(k.activeIds[T]);
        if (!hit || !n || up(n.tk) !== up(hit.tk)) k.closeEditor(T);
      }
      if (hit) window.loadHolding(hit.sym);
      else openAdd(k0.split(':').pop(), '');
    });
  }
  function openNote(id){
    var n = find(id); if (!n) return;
    show();
    whenReady(function(){
      var hit = itemOf(n.tk);
      if (hit) window.loadHolding(hit.sym);
      else revive(n.tk);
      setTimeout(function(){ try { KN().select(T, id); toNotes(); } catch(e) {} }, 60);
    });
  }
  /* 종목 한 장의 [공부 노트 쓰기] — 그 종목을 고르고 새 노트를 연다 */
  function write(tk){
    tk = up(tk); if (!tk) return;
    show();
    whenReady(function(){
      var hit = itemOf(tk);
      if (!hit){ addTicker(tk, ''); return; }
      window.loadHolding(hit.sym);
      setTimeout(newNote, 60);
    });
  }
  /* 목록에 없는 종목을 넣는다 — 이미 있으면 그 종목을 연다 */
  function addTicker(tk, nm){
    tk = up(tk); if (!tk) return;
    show();
    whenReady(function(){
      var hit = itemOf(tk);
      if (hit){ window.loadHolding(hit.sym); return; }
      if (notesOf(tk).length && revive(tk)) return;
      openAdd(tk, nm || '');
    });
  }

  function boot(){
    var tries = 0;
    (function wait(){
      if (hook()){
        window.addEventListener('nn:notes-tab', function(e){ if (e && e.detail && e.detail.type === T) setTimeout(onShow, 30); });
        window.addEventListener('nn:holding', function(){ try { onTicker(); } catch(e) {} });
        window.addEventListener('nn:hold-side', function(){ try { bindSide(); decorate(); } catch(e) {} });
        window.addEventListener('nn:vault-reloaded', function(){ try { ensureBucket(); decorate(); paintHead(); } catch(e) {} });
        window.addEventListener('storage', function(e){
          if (e && e.key === 'nn_assets_v1') try { decorate(); paintHead(); } catch(x) {}
          if (e && (e.key === 'nn_conviction_v1' || e.key === 'nn_journal_v1')) try { decorate(); renderThesis(); } catch(x) {}
        });
        /* 논거가 바뀌면(어디서 고쳤든) 카드 · 목록 표시를 다시 */
        window.addEventListener('nn:thesis', function(){ try { renderThesis(); if (st.inited) decorate(); } catch(e) {} });
        /* 다른 기기에서 고친 논거가 클라우드로 들어오면(nn:sync) — 바뀌었을 때만 다시 */
        var cvRaw = null;
        try { cvRaw = localStorage.getItem('nn_conviction_v1'); } catch(e) {}
        window.addEventListener('nn:sync', function(){ setTimeout(function(){ try { var r = localStorage.getItem('nn_conviction_v1'); if (r !== cvRaw){ cvRaw = r; renderThesis(); if (st.inited) decorate(); } } catch(e) {} }, 300); });
        /* 매매 기록 · 복기 창을 닫으면 카드의 '매매 n' · 펼친 기록을 다시 (그 창들은 따로 알리지 않는다) */
        try {
          new MutationObserver(function(ms){
            for (var i = 0; i < ms.length; i++){
              var rm = ms[i].removedNodes;
              for (var j = 0; j < rm.length; j++){
                if (rm[j].classList && rm[j].classList.contains('hub-modal-ov') && paneShown()){ setTimeout(function(){ try { renderThesis(); } catch(e) {} }, 30); return; }
              }
            }
          }).observe(document.body, { childList: true });
        } catch(e) {}
        bindThesis();
        if (paneShown()) onShow();
        return;
      }
      if (++tries > 75) return;
      setTimeout(wait, 200);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__nnStocks = {
    open: open, openNote: openNote, newNote: newNote, write: write, addTicker: addTicker, notesOf: notesOf, current: curItem,
    refresh: function(){ try { decorate(); renderGallery(); renderThesis(); } catch(e) {} },
    quote: quoteOf, type: T, state: st,
    thesis: thesisGo, newThesis: newThesis, renderThesis: renderThesis, thesisState: TH
  };
})();

/* ── 모양 — 파일이 직접 주입 (nn-style.css 순서 불변) ── */
(function(){
  'use strict';
  if (document.getElementById('nnStocksCss')) return;
  var C = '255,138,122', H = '#ff8a7a', L = '#stock-editor-layout';
  var CSS = [
  /* ══ ① 머리글을 다른 지식 칸과 똑같이 (일기와 같은 값 — nn-style.css 는 고치지 않는다) ══ */
  '#page-stock > div:first-child{padding-top:94px!important}',
  '#page-stock > div > div:first-child{font-size:13.5px!important;font-weight:700!important;letter-spacing:.35em!important;margin-bottom:.2rem!important;opacity:1!important;',
  '  color:#ffc2b8!important;text-shadow:0 2px 6px rgba(0,0,0,.9),0 0 16px rgba(' + C + ',.5)!important}',
  /* 영문 부제목 — 복제본이 ECONOMICS 초록을 들고 오므로 종목 색으로 덮는다 */
  '#page-stock > div:first-child > p:first-of-type:not(.hold-desc){color:#ffb8ac!important;font-weight:600!important;text-shadow:0 1px 5px rgba(0,0,0,.9)!important;opacity:1!important}',
  'body #page-stock > div > p.hold-desc{color:#fff!important;opacity:1!important;font-weight:400!important;text-shadow:0 1px 5px rgba(0,0,0,.95),0 0 15px rgba(0,0,0,.8)!important;max-width:none}',

  /* ══ ② 옮겨 온 종목 분석 — 자기 여백을 내려놓고 지식 칸 폭에 맞춘다 ══ */
  /* ⚠ nn-style.css 의 `.hold-wrap{padding-top:94px!important}` 를 눌러야 한다(독립 탭 시절 값) */
  '#page-stock #page-portfolio .hold-wrap{padding:0!important;max-width:none;margin:0}',
  '#page-stock .hold-layout{margin-top:34px}',
  '#page-stock .hold-item{background:rgba(32,20,20,.6)!important;border-color:rgba(' + C + ',.3)!important;--bc:' + H + '!important}',
  '#page-stock .hold-detail-title{color:rgba(255,190,178,.98)!important;text-shadow:0 0 10px rgba(' + C + ',.6)!important}',
  /* 제목 줄 — 종목 이름 옆에 '종목 한 장' 단추(nn-ticker)가 한 줄로 붙는다(세로 칸 안에서 혼자 꽉 차게 늘어나지 않게) */
  '#page-stock .stk-trow{display:flex;align-items:center;gap:6px 4px;flex-wrap:wrap;min-height:30px}',
  '#page-stock .stk-trow #tkHoldBtn{flex:none}',
  '#page-stock .hold-w{border-color:rgba(' + C + ',.16)!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4),0 0 18px rgba(' + C + ',.05)!important}',
  '#page-stock .hold-add-btn{background:rgba(' + C + ',.12)!important;border-color:rgba(' + C + ',.5)!important;color:#ffc2b8!important}',
  '#page-stock .hold-add-btn:hover{border-color:' + H + '!important;box-shadow:0 0 18px -5px ' + H + '!important}',
  '#page-stock .hw-krw{background:rgba(24,16,16,.4)!important;border-left-color:rgba(' + C + ',.5)!important}',
  /* 목록 표시 — 보유 · 노트 수 */
  '.hold-item .stk-bd{display:flex;gap:4px;margin-top:4px;pointer-events:none}',
  '.hold-item .stk-bd i{font-style:normal;font:700 9.5px/1 \'Pretendard\',sans-serif;letter-spacing:.02em;padding:3px 6px;border-radius:999px}',
  '.hold-item .stk-bd .own{color:#9fe3b9;background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.35)}',
  '.hold-item .stk-bd .nc{color:#ffc2b8;background:rgba(' + C + ',.12);border:1px solid rgba(' + C + ',.38)}',
  '.stk-orph{margin-top:14px;padding-top:12px;border-top:1px dashed rgba(255,255,255,.14);display:flex;flex-wrap:wrap;gap:6px}',
  '.stk-orph .so-h{flex:1 1 100%;font:600 11.5px \'Pretendard\',sans-serif;color:rgba(255,255,255,.62)}',
  '.stk-orph .so-h span{display:block;font-weight:400;font-size:10.5px;color:rgba(255,255,255,.4);margin-top:2px}',
  '.stk-orph .so-b{cursor:pointer;font:700 11.5px \'Pretendard\',sans-serif;letter-spacing:.03em;padding:5px 10px;border-radius:8px;color:#f0ede6;',
  '  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16)}',
  '.stk-orph .so-b i{font-style:normal;margin-left:6px;color:#ffc2b8}',
  '.stk-orph .so-b:hover{border-color:' + H + ';color:#fff}',
  /* 가졌는데 목록에 없는 종목 칩 */
  '#page-stock .hold-link{display:flex;flex-direction:column;gap:7px;margin:26px 0 0}',
  '#page-stock .hl-row{display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-family:\'Pretendard\',sans-serif}',
  '#page-stock .hl-lb{font-size:11.5px;font-weight:600;color:rgba(255,190,178,.95)}',
  '#page-stock .hl-chip{cursor:pointer;font:600 12px \'Pretendard\',sans-serif;padding:5px 11px;border-radius:999px;line-height:1.25;color:#ffc2b8;',
  '  background:rgba(' + C + ',.12);border:1px solid rgba(' + C + ',.45);transition:.16s}',
  '#page-stock .hl-chip:hover{background:rgba(' + C + ',.24);border-color:' + H + ';box-shadow:0 0 16px -4px ' + H + ';transform:translateY(-1px)}',

  /* ══ ③ 공부 노트 ══ */
  '.stk-notes{margin:2px 0 6px;scroll-margin-top:84px}',
  '.stk-nhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px;font-family:\'Pretendard\',sans-serif;min-height:34px}',
  '.stk-nhead .sh-l{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;min-width:0}',
  '.stk-nhead b{font-size:15px;font-weight:800;color:#f5f2ec;letter-spacing:-.01em;text-shadow:0 1px 4px rgba(0,0,0,.8)}',
  '.stk-nhead .sh-tk{font:700 12.5px \'Pretendard\',sans-serif;letter-spacing:.04em;color:#ffc2b8;text-shadow:0 1px 4px rgba(0,0,0,.8)}',
  '.stk-nhead .sh-n{font-size:12px;color:rgba(255,255,255,.6)}',
  '.stk-nhead .sh-own{font:700 10.5px \'Pretendard\',sans-serif;color:#9fe3b9;padding:2px 7px;border-radius:999px;background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.35)}',
  '.stk-nhead .sh-new{margin-left:auto;cursor:pointer;font:700 12.5px \'Pretendard\',sans-serif;padding:8px 16px;border-radius:999px;color:#1a0f0d;background:' + H + ';border:1px solid ' + H + ';transition:.15s}',
  '.stk-nhead .sh-new:hover{background:#ffa598;box-shadow:0 0 20px -5px ' + H + '}',
  '.stk-mh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:22px 0 -4px;font-family:\'Pretendard\',sans-serif}',
  '.stk-mh b{font-size:13px;font-weight:700;color:rgba(255,255,255,.86);text-shadow:0 1px 4px rgba(0,0,0,.8)}',
  '.stk-mh span{font-size:11.5px;color:rgba(255,255,255,.5)}',

  /* 노트 칸 = 흰 종이(일기와 같은 편집기). 목록일 때는 높이를 내용만큼,
     편집할 때는 왼쪽 좁은 목록 없이 편집기만 이 칸 폭에 꽉 차게
     ⚠ 복제된 ECONOMICS 규칙(#…:not(.editing) 1100px 고정 · .editing 80vw 가운데 정렬)을 같은 무게로 뒤에서 누른다 */
  L + ':not(.editing){height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;max-width:none!important}',
  L + ':not(.editing) .editor-main{display:none!important}',
  L + ':not(.editing) .editor-sidebar{height:auto!important;min-height:0!important;max-height:none!important;padding:22px 24px 24px!important;overflow:visible!important}',
  L + ':not(.editing) .editor-sidebar-list{height:auto!important;max-height:none!important;overflow:visible!important;padding:0!important;margin-top:0!important;flex:none!important}',
  L + ' .add-group-btn,' + L + ' .add-page-btn{display:none!important}',
  L + '.editing{grid-template-columns:1fr!important;width:100%!important;max-width:100%!important;left:0!important;transform:none!important;',
  '  margin:0!important;height:auto!important;min-height:0!important;background:transparent!important;border:none!important;overflow:visible!important}',
  L + '.editing .editor-sidebar{display:none!important}',
  L + '.editing .editor-main{display:flex!important;margin:0!important;min-height:620px!important;border-radius:14px!important;height:auto!important}',
  L + '.editing .editor-scroll-area{min-height:520px!important}',
  '#stock-editor-main .note-editable-body{min-height:420px!important}',
  '#stock-editor-main .note-editable-body:empty::before{content:"사업 구조 · 실적 · 경쟁사 · 읽은 기사 · 내 판단 — 이 종목에 대해 공부한 것을 자유롭게 적어 보세요."!important}',

  '.sg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 18px}',
  '.sg-card{position:relative;cursor:pointer;outline:none;min-width:0}',
  '.sg-cv{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#f1ecea;transition:transform .2s,box-shadow .2s}',
  '.sg-card:hover .sg-cv,.sg-card:focus .sg-cv{transform:translateY(-3px);box-shadow:0 14px 26px -14px rgba(110,30,20,.5)}',
  '.sg-card:focus-visible .sg-cv{outline:2px solid #e2685a;outline-offset:2px}',
  '.sg-cv img{width:100%;height:100%;object-fit:cover;display:block}',
  '.sg-gen{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;',
  '  background:radial-gradient(120% 90% at 20% 10%,#5a2a26 0%,#26151a 55%,#120c0f 100%);color:#fff}',
  '.sg-tk{font-family:\'Bebas Neue\',sans-serif;font-size:40px;line-height:1;letter-spacing:.06em;text-shadow:0 0 22px rgba(' + C + ',.5)}',
  '.sg-d{font-family:\'Bebas Neue\',sans-serif;font-size:12.5px;letter-spacing:.24em;color:#ffb8ac}',
  '.sg-badge{position:absolute;left:9px;top:9px;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 6px rgba(0,0,0,.18)}',
  '.sg-t{margin-top:10px;font-family:\'Pretendard\',sans-serif;font-size:14.5px;font-weight:700;line-height:1.42;color:#16161a;letter-spacing:-.01em;',
  '  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all}',
  '.sg-card:hover .sg-t{color:#a23a2c}',
  '.sg-meta{margin-top:5px;display:flex;align-items:center;gap:6px 7px;flex-wrap:wrap;font-family:\'Pretendard\',sans-serif;font-size:12px;color:#8b8b94}',
  '.sg-meta i{width:1px;height:10px;background:rgba(0,0,0,.18)}',
  '.sg-px{color:#5b5b63;font-variant-numeric:tabular-nums}',
  '.sg-since{font-weight:700}.sg-since.up{color:#15803d}.sg-since.dn{color:#c2410c}',
  '.sg-del{position:absolute;right:8px;top:8px;width:26px;height:26px;border-radius:50%;border:none;background:rgba(10,8,14,.72);color:#fff;font-size:12px;cursor:pointer;opacity:0;transition:.15s;z-index:2}',
  '.sg-card:hover .sg-del,.sg-card:focus-within .sg-del{opacity:1}',
  '.sg-del:hover{background:#e5484d}',
  '@media (hover:none){.sg-del{opacity:.85}}',
  '.sg-more{display:block;margin:24px auto 0;cursor:pointer;font:700 13px \'Pretendard\',sans-serif;padding:10px 26px;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:#fff;color:#2a2a30}',
  '.sg-more:hover{background:#f7f2f1}',
  '.sg-empty{padding:34px 12px 30px;text-align:center;font-family:\'Pretendard\',sans-serif;font-size:13.5px;line-height:1.8;color:#7b7b84;word-break:keep-all}',
  '.sg-empty b{color:#a23a2c}',
  '.sg-first{display:block;margin:14px auto 0;cursor:pointer;font:700 13px \'Pretendard\',sans-serif;padding:10px 22px;border-radius:999px;border:1px solid #e2685a;background:rgba(' + C + ',.14);color:#a23a2c}',
  '.sg-first:hover{background:rgba(' + C + ',.26)}',

  /* STOCK SNAPSHOT — 흰 편집기 위의 어두운 카드(일기의 MARKET SNAPSHOT 과 같은 결) */
  '.stk-snap{margin:14px 0 18px;border-radius:14px;padding:14px 16px 13px;background:linear-gradient(135deg,#1f1413 0%,#0e0b0c 100%);',
  '  border:1px solid rgba(' + C + ',.4);font-family:\'Pretendard\',sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 12px 28px -16px rgba(60,20,15,.75)}',
  '.stk-snap .ss-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}',
  '.stk-snap .ss-t{font-family:\'Bebas Neue\',sans-serif;font-size:14px;letter-spacing:.24em;color:' + H + ';text-shadow:0 0 10px rgba(' + C + ',.55)}',
  '.stk-snap .ss-tk{font:700 12px \'Pretendard\',sans-serif;color:rgba(255,255,255,.75);letter-spacing:.03em}',
  '.stk-snap .ss-rf{margin-left:auto;cursor:pointer;font:700 11px \'Pretendard\',sans-serif;padding:5px 11px;border-radius:999px;color:#ffc2b8;background:rgba(' + C + ',.12);border:1px solid rgba(' + C + ',.45)}',
  '.stk-snap .ss-rf:hover{background:rgba(' + C + ',.26);color:#fff}',
  '.stk-snap .ss-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
  '.stk-snap .ss-k{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:9px 12px 8px;min-width:0}',
  '.stk-snap .ss-k.ss-dim{opacity:.55}',
  '.stk-snap .ss-l{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:600;color:rgba(255,255,255,.72)}',
  '.stk-snap .ss-l i{font-style:normal;font-weight:400;font-size:10.5px;color:rgba(255,255,255,.38);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.stk-snap .ss-v{font-family:\'Bebas Neue\',sans-serif;font-size:26px;letter-spacing:.03em;color:#fff;line-height:1.1;margin-top:3px;font-variant-numeric:tabular-nums}',
  '.stk-snap .ss-c{display:block;font-size:11.5px;font-weight:700;margin-top:1px;color:rgba(255,255,255,.45);font-variant-numeric:tabular-nums}',
  '.stk-snap .ss-c.up{color:#4ade80}.stk-snap .ss-c.dn{color:#ff6b6b}',
  '.stk-snap .ss-empty{font-size:12.5px;line-height:1.6;color:rgba(255,255,255,.62);padding:4px 2px}',
  '.stk-snap .ss-empty b{color:#ffc2b8}',

  /* ASSETS 페이지 폭 — 예전 '종목 분석'이 들어 있던 때 정한 값 그대로(옛 nn-wealth.js 에서 옮김 — 화면이 갑자기 좁아지지 않게) */
  '#page-assets > .as-page-wrap{max-width:1586px}',

  '@media (max-width:1100px){.sg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  '@media (max-width:900px){#page-assets > .as-page-wrap{max-width:1300px}}',
  '@media (max-width:860px){#page-stock .hold-side .stk-orph{flex:1 1 100%}}',
  '@media (max-width:760px){',
  '  ' + L + ':not(.editing) .editor-sidebar{padding:16px 14px 18px!important}',
  '  ' + L + '.editing .editor-main{min-height:70vh!important}',
  '  .stk-nhead .sh-new{margin-left:0}',
  '  .stk-snap .ss-v{font-size:22px}',
  '}',
  '@media (max-width:520px){.sg-grid{grid-template-columns:1fr}.stk-snap .ss-g{grid-template-columns:1fr}}',

  /* ══ ⑤ 투자 논거 카드 (2026-12-01 v2) — 제목 줄 아래 · 공부 노트 위 ══ */
  '.stk-th{position:relative;margin:6px 0 24px;padding:16px 20px 13px 24px;border-radius:14px;font-family:\'Pretendard\',sans-serif;scroll-margin-top:84px;--c:' + H + ';',
  '  background:linear-gradient(180deg,rgba(24,18,18,.86),rgba(14,12,13,.82));border:1px solid rgba(255,255,255,.1);box-shadow:0 14px 34px -22px rgba(0,0,0,.9)}',
  '.stk-th::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:var(--c);box-shadow:0 0 12px var(--c)}',
  '.stk-th.sth-none{display:none}',
  '.stk-th button{font-family:inherit}',
  '.sth-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;margin-bottom:9px}',
  '.sth-lb{font:800 13.5px/1.2 \'Pretendard\',sans-serif;color:#f5f2ec;letter-spacing:-.01em;text-shadow:0 1px 4px rgba(0,0,0,.8)}',
  '.sth-en{font:400 11px/1 \'Bebas Neue\',sans-serif;letter-spacing:.24em;color:rgba(255,194,184,.72);margin-left:-3px}',
  '.sth-st{font:700 11px/1 \'Pretendard\',sans-serif;color:var(--c);border:1px solid var(--c);border-radius:999px;padding:4px 10px;background:rgba(0,0,0,.25)}',
  '.sth-cv{display:inline-flex;align-items:center;gap:3px}',
  '.sth-cv i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.14)}',
  '.sth-cv i.on{background:rgba(255,236,226,.9)}',
  '.sth-cv em{font-style:normal;font-size:11px;color:rgba(255,255,255,.5);margin-left:5px}',
  '.sth-rv{font:600 11px/1 \'Pretendard\',sans-serif;color:rgba(255,255,255,.6);padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.05);font-variant-numeric:tabular-nums}',
  '.sth-rv.od{color:#ffb4a8;background:rgba(255,91,91,.12);box-shadow:inset 0 0 0 1px rgba(255,91,91,.38)}',
  '.sth-acts{margin-left:auto;display:inline-flex;gap:6px}',
  '.sth-acts button,.sth-fr button,.sth-new,.sth-tg,.sth-oth button{cursor:pointer;font:600 11.5px/1 \'Pretendard\',sans-serif;color:rgba(255,255,255,.8);background:rgba(255,255,255,.05);',
  '  border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:6px 12px;transition:background .15s,border-color .15s,color .15s}',
  '.sth-acts button:hover,.sth-fr button:hover,.sth-new:hover,.sth-tg:hover,.sth-oth button:hover{color:#fff;border-color:rgba(' + C + ',.65);background:rgba(' + C + ',.14)}',
  /* 30초 점검 단추 — 점검할 때가 되면 금빛 */
  '.sth-acts .sth-ck{display:inline-flex;align-items:center;gap:5px}',
  '.sth-acts .sth-ck svg{width:12px;height:12px;flex:none}',
  '.sth-acts .sth-ck.due{color:#1a140a;border-color:#e8c47e;background:linear-gradient(135deg,#f3dca6,#d9b46e);box-shadow:0 4px 14px -6px rgba(232,196,126,.7)}',
  '.sth-acts .sth-ck.due:hover{color:#000;border-color:#f3dca6;background:linear-gradient(135deg,#f8e6b8,#e0bd78)}',
  /* '이러면 판다' 조건 옆 — 마지막 점검에서 고른 것 */
  '.sth-mk{display:inline-block;margin-left:4px;font:700 10px/1 \'Pretendard\',sans-serif;font-style:normal;letter-spacing:.01em;padding:3px 6px;border-radius:999px;vertical-align:1px;white-space:nowrap}',
  '.sth-mk.no{color:#9fe0c8;background:rgba(92,174,148,.14);box-shadow:inset 0 0 0 1px rgba(92,174,148,.35)}',
  '.sth-mk.near{color:#ffd896;background:rgba(224,169,74,.16);box-shadow:inset 0 0 0 1px rgba(224,169,74,.45)}',
  '.sth-mk.hit{color:#ffd0c8;background:rgba(255,91,91,.2);box-shadow:inset 0 0 0 1px rgba(255,107,107,.55)}',
  /* 기록 줄의 '점검' 칸 */
  '.sth-hist li.ck{color:rgba(255,255,255,.72);background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}',
  '.sth-hist li.ck b::before{content:"\\2713";margin-right:4px;font-weight:800}',
  '.sth-hist li.ck.near{color:#ffd896;box-shadow:inset 0 0 0 1px rgba(224,169,74,.45)}',
  '.sth-hist li.ck.hit{color:#ffc2b8;box-shadow:inset 0 0 0 1px rgba(255,107,107,.5)}',
  '.sth-t{font:800 19px/1.35 \'Pretendard\',sans-serif;color:#f7f4ee;letter-spacing:-.015em;margin:2px 0 3px;text-shadow:0 1px 6px rgba(0,0,0,.6)}',
  '.sth-s{font:400 13px/1.6 \'Pretendard\',sans-serif;color:rgba(255,255,255,.68)}',
  '.sth-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:13px 0 12px}',
  '.sth-col{background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:10px 12px 8px;min-width:0}',
  '.sth-ct{font:700 11px/1.3 \'Pretendard\',sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.58);margin-bottom:6px}',
  '.sth-col ul{margin:0;padding-left:16px}',
  '.sth-col li{font:400 12.5px/1.62 \'Pretendard\',sans-serif;color:rgba(255,255,255,.82);margin:1px 0;overflow-wrap:anywhere}',
  '.sth-col.br{background:rgba(255,91,91,.07);border-color:rgba(255,120,110,.28)}',
  '.sth-col.br .sth-ct{color:#ffa196}',
  '.sth-col.br li{color:#ffd0c8}',
  '.sth-ce{font:400 12px/1.55 \'Pretendard\',sans-serif;color:rgba(255,255,255,.36);padding:1px 0 3px}',
  '.sth-hist{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:2px 0 10px}',
  '.sth-hl{font:700 11px/1.3 \'Pretendard\',sans-serif;color:rgba(255,255,255,.5)}',
  '.sth-hist ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px}',
  '.sth-hist li{position:relative;display:inline-flex;align-items:baseline;gap:5px;font:700 11px/1.2 \'Pretendard\',sans-serif;color:var(--c);padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.04);cursor:default}',
  '.sth-hist li+li::before{content:"\\2192";position:absolute;left:-14px;color:rgba(255,255,255,.28);font-weight:400}',
  '.sth-hist li i{font-style:normal;font-weight:400;font-size:10.5px;color:rgba(255,255,255,.42);font-variant-numeric:tabular-nums}',
  '.sth-hist li.now{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px var(--c)}',
  '.sth-hist li.sth-hcut{color:rgba(255,255,255,.4)}',
  '.sth-hn{flex:1 1 100%;font:400 12px/1.6 \'Pretendard\',sans-serif;color:rgba(255,255,255,.62)}',
  '.sth-hn span{color:rgba(255,255,255,.38);margin-right:8px;font-variant-numeric:tabular-nums}',
  '.sth-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding-top:11px;border-top:1px solid rgba(255,255,255,.07)}',
  '.sth-tg span{font-weight:400;color:rgba(255,255,255,.45);margin-left:4px}',
  '.sth-tg i{font-style:normal;margin-left:6px;color:rgba(255,255,255,.5)}',
  '.sth-tg.on{border-color:rgba(' + C + ',.5);background:rgba(' + C + ',.1)}',
  '.sth-oth{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.sth-oth>span{font:500 11px/1 \'Pretendard\',sans-serif;color:rgba(255,255,255,.45)}',
  '.sth-oth button{display:inline-flex;align-items:center;gap:6px;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.sth-oth button i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--c)}',
  '.sth-fr{margin-left:auto;display:inline-flex;gap:6px}',
  '.sth-fr .sth-del{color:rgba(255,170,160,.85);border-color:rgba(255,91,91,.28);background:transparent}',
  '.sth-fr .sth-del:hover{color:#fff;border-color:#ff5b5b;background:rgba(255,91,91,.16)}',
  '.sth-more{margin-top:14px;display:flex;flex-direction:column;gap:10px}',
  '.sth-more .cv-blk{margin-bottom:4px}',
  '.sth-more .sth-mx:empty{display:none}',
  '.stk-th.sth-done .sth-t,.stk-th.sth-done .sth-cols{opacity:.78}',
  /* 논거가 아직 없을 때 — 한 줄 */
  '.stk-th.sth-empty{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:13px 18px 13px 24px}',
  '.stk-th.sth-empty::before{opacity:.55}',
  '.sth-eh{display:inline-flex;align-items:baseline;gap:8px}',
  '.sth-e{flex:1 1 380px;font:400 12.5px/1.6 \'Pretendard\',sans-serif;color:rgba(255,255,255,.64)}',
  '.sth-e b{color:#ffd8d0;font-weight:600}',
  '.sth-new{color:#ffe1da!important;border-color:rgba(' + C + ',.55)!important;background:rgba(' + C + ',.14)!important}',
  /* 왼쪽 목록의 '논거' 표시 — 상태 색 */
  '.hold-item .stk-bd .cvb{color:var(--c);background:rgba(0,0,0,.25);border:1px solid var(--c)}',
  '@media (max-width:760px){',
  '  .stk-th{padding:14px 14px 12px 18px}',
  '  .sth-cols{grid-template-columns:1fr;gap:8px}',
  '  .sth-acts{margin-left:0;flex:1 1 100%}',
  '  .sth-t{font-size:17px}',
  '  .sth-fr{margin-left:0}',
  '}'
  ].join('\n');

  /* ECONOMICS 칸 모양을 통째로 물려받는다(일기와 같은 방식) — 편집기 흰 종이 · 툴바 · 제목 칸 …
     ⚠ 복제본을 먼저, 위의 종목 전용 규칙을 뒤에 넣어야 색 · 높이가 이긴다 */
  function splitSel(t){ var out = [], depth = 0, cur = ''; for (var i = 0; i < t.length; i++){ var ch = t.charAt(i); if (ch === '(') depth++; else if (ch === ')') depth--; if (ch === ',' && depth === 0){ out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; }
  var RX = /#economics-editor-layout|#economics-editor-main|#economics-sidebar-list/;
  function swap(sel){ return sel.replace(/#economics-editor-layout/g, '#stock-editor-layout').replace(/#economics-editor-main/g, '#stock-editor-main').replace(/#economics-sidebar-list/g, '#stock-sidebar-list'); }
  function walk(rules, acc){
    for (var i = 0; i < rules.length; i++){
      var r = rules[i];
      if (r.type === 1 && r.selectorText && RX.test(r.selectorText)){
        var keep = splitSel(r.selectorText).filter(function(x){ return RX.test(x); });
        if (keep.length) acc.push(keep.map(function(x){ return swap(x.trim()); }).join(',') + '{' + r.style.cssText + '}');
      } else if (r.type === 4 && r.cssRules){
        var inner = []; walk(r.cssRules, inner);
        if (inner.length) acc.push('@media ' + r.conditionText + '{' + inner.join('') + '}');
      }
    }
  }
  var clone = [];
  for (var si = 0; si < document.styleSheets.length; si++){
    var sh = document.styleSheets[si], rs = null;
    try { rs = sh.cssRules; } catch(e) { rs = null; }       /* 다른 도메인(구글 폰트)은 읽을 수 없다 */
    if (rs) walk(rs, clone);
  }
  if (clone.length){ var c = document.createElement('style'); c.id = 'nnStocksClone'; c.textContent = clone.join('\n'); document.head.appendChild(c); }
  var s = document.createElement('style'); s.id = 'nnStocksCss'; s.textContent = CSS; document.head.appendChild(s);
})();
