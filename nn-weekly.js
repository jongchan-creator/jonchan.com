/* ══════════════════════════════════════════════════════════════════════
   NEWNORMAL — 홈 WEEK IN REVIEW · 주간 결산 (nn-weekly.js · 2026-12-01)

   왜
     매일 기록은 흩어지고, 분기 복기(JOURNAL)는 너무 멀다 — 그 사이의 주간 고리.
     (회장님이 고른 제안 · 이름은 '이번 주 한 장' → '주간 결산(WEEK IN REVIEW)' · 한 줄 칸은 '이번 주 총평')

   보이는 때 — 토요일 저녁 6시부터 월요일 낮 12시까지, DAILY DESK 맨 위(TODAY'S BRIEFING 위).
     결산하는 주 = 월~일. 토 · 일에는 이번 주, 월요일 오전에는 막 끝난 지난주.
     [닫기]를 누르면 그 주에는 다시 뜨지 않는다(nn_week_hide_v1 · 이 기기).
     미리 보기: 주소 끝에 ?week 를 붙여 열면 평일에도 보인다 — 결산 시간 밖이면 막 끝난 지난주.
     내 기록이 하나도 없는 방문자에게는 뜨지 않는다.

   무엇을 — 새로 받는 것 없이 이미 있는 기록만 · 점수 · 연속 기록 없이 사실만
     · 기록한 날 — 월~일 일곱 점(글이 있는 일기를 쓴 날은 채움)
     · 단어 — 새로 넣은 단어 · 복습한 횟수(nn_srs_log_v1)
     · 논거 — 30초 점검 · 상태 변화 · 새로 세운 논거
     · 매매 기록 — 그 주 날짜의 매매 기록(JOURNAL)
     · 노트 — 그 주에 새로 쓴 경제 · 종목 · 책 · 미디어 노트
     · 시장 — QUICK GLANCE 의 30거래일 흐름에서 최근 5거래일(비트코인 7일) 변화
     · 이번 주 총평 — 한 줄 → [일기에 남기기] = 토 · 일이면 오늘 일기, 월요일이면 지난 일요일 일기 끝에
       <p data-nn-week="주 시작일"><b>이번 주 총평</b> · …</p> 로 붙는다(다시 남기면 그 줄을 바꾼다 · 그날 일기가 없으면 만든다).

   window.__nnWeekly = { render, week(), stats(), force(on) }
   ══════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.__nnWeekly) return;

  var HIDE = 'nn_week_hide_v1', NOTE = 'nn_week_note_v1';
  var DAYS = ['월','화','수','목','금','토','일'];
  var MK = [ {k:'ixic', lb:'나스닥', n:5}, {k:'spx', lb:'S&P 500', n:5}, {k:'kospi', lb:'코스피', n:5}, {k:'krw', lb:'원/달러', n:5}, {k:'btc', lb:'비트코인', n:7} ];
  var MINUS = '−';
  var forced = null;   /* 시험 · 미리 보기: true = 때와 상관없이 보임, false = 숨김 */

  function KN(){ return window.KnowledgeNotes; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(s){
    var m = /^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/.exec(String(s || ''));
    return m ? m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]) : '';
  }
  function ls(k, d){ try { var v = localStorage.getItem(k); return v == null ? d : v; } catch(e) { return d; } }
  function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e) {} }
  function plain(html){ return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function num(v){ v = (typeof v === 'string') ? parseFloat(v) : v; return (v == null || isNaN(v)) ? null : Number(v); }

  /* ── 결산하는 주 ── */
  function now(){ return window.__nnWeeklyNow ? new Date(window.__nnWeeklyNow) : new Date(); }
  function weekOf(d){
    var t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dow = (t.getDay() + 6) % 7;                 /* 월 0 … 일 6 */
    var mon = new Date(t); mon.setDate(t.getDate() - dow);
    var days = []; for(var i = 0; i < 7; i++){ var x = new Date(mon); x.setDate(mon.getDate() + i); days.push(ymd(x)); }
    return { key: days[0], days: days, from: days[0], to: days[6] };
  }
  /* 토 18시 ~ 일 · 월 12시 */
  function inWindow(d){
    var g = d.getDay(), h = d.getHours();
    return (g === 6 && h >= 18) || g === 0 || (g === 1 && h < 12);
  }
  function target(){
    var d = now();
    /* 월요일 오전 = 지난주 · 미리 보기(?week)로 결산 시간 밖에 열면 = 막 끝난 지난주(쓰지 않은 앞날로 총평이 가지 않게) */
    if(d.getDay() === 1 || (forced === true && !inWindow(d))){ var y = new Date(d); y.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 1); return weekOf(y); }
    return weekOf(d);
  }
  function inW(day, w){ return !!day && day >= w.from && day <= w.to; }

  /* ── 사실 모으기 ── */
  function stats(w){
    w = w || target();
    var k = KN(), D = (k && k.data) || {}, out = { diary:{}, words:0, reviews:0, checks:0, moves:0, theses:0, trades:0, notes:0 };
    (D.daily || []).forEach(function(n){ if(n && inW(n.day, w) && plain(n.content)) out.diary[n.day] = 1; });
    (D.lexicon || []).forEach(function(n){
      if(!n || !n.id) return;
      var t = String(n.title || '').trim(); if(!t || t === '새로운 용어 혹은 단어 기입') return;
      var day = parseDay(n.date); if(!day){ var m = /(\d{13})/.exec(String(n.id)); if(m) day = ymd(new Date(+m[1])); }
      if(inW(day, w)) out.words++;
    });
    try {
      var lg = JSON.parse(ls('nn_srs_log_v1', '[]') || '[]');
      if(Array.isArray(lg)) lg.forEach(function(e){ if(Array.isArray(e) && inW(ymd(new Date(+e[1])), w)) out.reviews++; });
    } catch(e) {}
    try {
      var C = window.__nnConv;
      if(C) C.all().forEach(function(x){
        if(inW(String(x.createdAt || '').slice(0, 10), w)) out.theses++;
        (x.history || []).forEach(function(h, i){
          if(!h || !inW(h.date, w)) return;
          if(h.kind === 'check') out.checks++;
          else if(i > 0 && h.status) out.moves++;
        });
      });
    } catch(e) {}
    try { var J = window.__nnJournal; if(J) J.all().forEach(function(j){ if(j && inW(String(j.date || '').slice(0, 10), w)) out.trades++; }); } catch(e) {}
    ['economics', 'stock', 'books', 'media'].forEach(function(t){
      (D[t] || []).forEach(function(n){
        if(!n || !n.id) return;
        var day = n.day || parseDay(n.date); if(!day){ var m = /(\d{13})/.exec(String(n.id)); if(m) day = ymd(new Date(+m[1])); }
        if(inW(day, w)) out.notes++;
      });
    });
    out.days = Object.keys(out.diary).length;
    return out;
  }
  function market(){
    var d = null;
    try { var s = window.__nnGlance && window.__nnGlance.state && window.__nnGlance.state(); if(s && s.data && s.data.items) d = s.data; } catch(e) {}
    if(!d){ try { var o = JSON.parse(ls('nn_qg_cache_v1', 'null')); if(o && o.items) d = o; } catch(e) {} }
    if(!d) return [];
    var out = [];
    MK.forEach(function(x){
      var it = d.items[x.k]; if(!it || !Array.isArray(it.s) || it.s.length < x.n + 1) return;
      var a = it.s, base = num(a[a.length - 1 - x.n]), last = num(it.p != null ? it.p : a[a.length - 1]);
      if(base == null || last == null || base <= 0) return;
      var r = Math.round((last - base) / base * 1000) / 10;
      out.push({ k:x.k, lb:x.lb, t:(r > 0 ? '+' : (r < 0 ? MINUS : '')) + Math.abs(r).toFixed(1) + '%', cls: r > 0 ? 'up' : (r < 0 ? 'dn' : 'flat'), n:x.n });
    });
    return out;
  }
  function hasAnything(){
    var k = KN(), D = (k && k.data) || {};
    if((D.daily || []).some(function(n){ return n && plain(n.content); })) return true;
    if((D.lexicon || []).length > 3) return true;
    try { if(window.__nnConv && window.__nnConv.all().some(function(x){ return x.id !== 'cv_example_1'; })) return true; } catch(e) {}
    return false;
  }

  /* ── 이번 주 총평 → 일기 끝에 ── */
  function noteStore(){ try { var o = JSON.parse(ls(NOTE, '{}')); return (o && typeof o === 'object') ? o : {}; } catch(e) { return {}; } }
  function diaryDay(w){
    var d = now(), t = ymd(d);
    if(inW(t, w) && (d.getDay() === 6 || d.getDay() === 0)) return t;
    return w.to;   /* 그 주 일요일 */
  }
  function diaryTitle(day){ var p = day.split('-'); return p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일'; }
  function saveNote(text, w){
    var k = KN(); if(!k || !k.data) return null;
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if(!text) return null;
    if(!Array.isArray(k.data.daily)) k.data.daily = [];
    var day = diaryDay(w), note = null;
    k.data.daily.forEach(function(n){ if(!note && n && n.day === day) note = n; });
    if(!note){
      note = { id: 'note_' + Date.now(), title: diaryTitle(day), content: '', date: day.replace(/-/g, '.') + ' 00:00', day: day, groupId: null, icon: '📔' };
      k.data.daily.unshift(note);
    }
    var line = '<p data-nn-week="' + w.key + '"><b>이번 주 총평</b> · ' + esc(text) + '</p>';
    var box = document.createElement('div'); box.innerHTML = note.content || '';
    var old = box.querySelector('[data-nn-week="' + w.key + '"]');
    if(old){ var t = document.createElement('div'); t.innerHTML = line; old.parentNode.replaceChild(t.firstChild, old); note.content = box.innerHTML; }
    else note.content = (note.content || '') + line;
    note.mtime = Date.now();
    try { k.save(); } catch(e) {}
    /* 그 일기가 편집기에 열려 있으면 편집기도 새로(안 그러면 다음 입력이 옛 화면으로 덮는다) */
    try { if(k.activeIds && k.activeIds.daily === note.id) k.renderEditor('daily'); } catch(e) {}
    try { if(document.getElementById('daily-sidebar-list')) k.renderSidebar('daily'); } catch(e) {}
    var st = noteStore(); st[w.key] = { text: text, day: day }; lsSet(NOTE, JSON.stringify(st));
    return { day: day, id: note.id };
  }

  /* ══════════ 그리기 ══════════ */
  var box = null, lastSig = '';
  function ensureBox(){
    if(box && box.parentNode) return box;
    var desk = document.querySelector('.daily-desk'); if(!desk) return null;
    box = document.createElement('div'); box.className = 'dd-card dd-weekly reveal-up'; box.id = 'ddWeekly';
    var first = document.getElementById('ddBrief');
    if(first && first.parentNode === desk) desk.insertBefore(box, first); else desk.insertBefore(box, desk.firstChild);
    box.addEventListener('click', onClick);
    box.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target && e.target.id === 'wkNoteIn'){ e.preventDefault(); doSave(); } });
    reveal(box);
    return box;
  }
  function reveal(el){
    if(!('IntersectionObserver' in window)){ el.classList.add('is-visible'); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ el.classList.add('is-visible'); io.disconnect(); } }); }, { threshold: 0.05 });
    io.observe(el);
  }
  function rangeLb(w){
    var a = w.from.split('-'), b = w.to.split('-');
    return (+a[1]) + '월 ' + (+a[2]) + '일 – ' + (a[1] === b[1] ? '' : (+b[1]) + '월 ') + (+b[2]) + '일';
  }
  function rangeShort(w){ var a = w.from.split('-'), b = w.to.split('-'); return (+a[1]) + '.' + (+a[2]) + ' – ' + (+b[1]) + '.' + (+b[2]); }
  function visible(){
    if(forced === false) return false;
    if(!hasAnything()) return false;
    if(forced === true) return true;
    if(!inWindow(now())) return false;
    return ls(HIDE, '') !== target().key;
  }
  function render(){
    var show = visible();
    if(!show){ if(box){ box.classList.remove('on'); } lastSig = ''; return; }
    var el = ensureBox(); if(!el) return;
    var w = target(), s = stats(w), mk = market(), saved = noteStore()[w.key] || null, today = ymd(now());
    var sig = JSON.stringify([w.key, s, mk, saved, today]);
    el.classList.add('on');
    if(sig === lastSig) return;
    var typing = document.activeElement && document.activeElement.id === 'wkNoteIn';
    var draft = typing ? document.activeElement.value : null;
    lastSig = sig;
    var dots = w.days.map(function(d, i){
      var on = !!s.diary[d], fut = d > today, cls = 'wk-dot' + (on ? ' on' : '') + (fut ? ' fut' : '') + (d === today ? ' now' : '');
      return '<span class="' + cls + '" title="' + esc(d + (on ? ' · 일기 씀' : '')) + '"><i></i><em>' + DAYS[i] + '</em></span>';
    }).join('');
    function stat(lb, parts){
      var ps = parts.filter(function(p){ return p[1] > 0; });
      return '<div class="wk-st' + (ps.length ? '' : ' zero') + '"><span class="wk-sl">' + lb + '</span><span class="wk-sv">'
        + (ps.length ? ps.map(function(p){ return p[0] + ' <b>' + p[1] + '</b>'; }).join('<i>·</i>') : '없음') + '</span></div>';
    }
    el.innerHTML = '<div class="dd-head"><span class="dd-label">WEEK IN REVIEW</span>'
      + '<span class="dd-sub">주간 결산 · <span class="wk-rl">' + esc(rangeLb(w)) + '</span><span class="wk-rs">' + esc(rangeShort(w)) + '</span></span>'
      + '<button type="button" class="wk-x" data-wk="hide" title="이번 주에는 다시 띄우지 않습니다">닫기</button></div>'
      + '<div class="wk-body">'
      +   '<div class="wk-days"><span class="wk-dl">기록한 날</span><span class="wk-dots">' + dots + '</span><span class="wk-dn">일기 <b>' + s.days + '</b>일</span></div>'
      +   '<div class="wk-grid">'
      +     stat('단어', [['새로', s.words], ['복습', s.reviews]])
      +     stat('투자 논거', [['점검', s.checks], ['상태 변화', s.moves], ['새 논거', s.theses]])
      +     stat('매매 기록', [['기록', s.trades]])
      +     stat('노트', [['새로 쓴 글', s.notes]])
      +   '</div>'
      +   (mk.length ? '<div class="wk-mk"><span class="wk-ml">시장 <i>최근 5거래일</i></span><span class="wk-ms">' + mk.map(function(m){
            return '<span class="wk-m ' + m.cls + '"' + (m.n !== 5 ? ' title="7일"' : '') + '><em>' + esc(m.lb) + '</em><b>' + m.t + '</b></span>';
          }).join('') + '</span></div>' : '')
      +   '<div class="wk-note"><label class="wk-nl" for="wkNoteIn">이번 주 총평</label>'
      +     '<div class="wk-nf"><input id="wkNoteIn" type="text" maxlength="300" autocomplete="off" placeholder="이번 주를 한 줄로 정리해 보세요 — 무엇을 배웠고, 무엇이 달라졌나요"'
      +       ' value="' + esc(draft != null ? draft : (saved ? saved.text : '')) + '">'
      +     '<button type="button" class="wk-save" data-wk="save">' + (saved ? '고쳐 남기기' : '일기에 남기기') + '</button></div>'
      +     (saved ? '<div class="wk-saved">✓ ' + esc(+saved.day.split('-')[1] + '월 ' + (+saved.day.split('-')[2]) + '일') + ' 일기 끝에 남겼어요 · <button type="button" data-wk="open" data-day="' + esc(saved.day) + '">일기 열기</button></div>' : '')
      +   '</div>'
      + '</div>';
    if(typing){ var i = el.querySelector('#wkNoteIn'); if(i){ i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch(e) {} } }
  }
  function doSave(){
    var i = box && box.querySelector('#wkNoteIn'); if(!i) return;
    var w = target(), r = saveNote(i.value, w);
    if(!r){ if(window.__nnToast) window.__nnToast('총평을 한 줄 적어 주세요', {kind:'del'}); return; }
    lastSig = ''; render();
    if(window.__nnToast) window.__nnToast('✓ ' + (+r.day.split('-')[1]) + '월 ' + (+r.day.split('-')[2]) + '일 일기 끝에 이번 주 총평을 남겼어요');
  }
  function onClick(e){
    var b = e.target.closest ? e.target.closest('[data-wk]') : null; if(!b) return;
    var a = b.getAttribute('data-wk');
    if(a === 'hide'){ lsSet(HIDE, target().key); if(forced === true) forced = null; render(); if(window.__nnToast) window.__nnToast('이번 주 결산을 닫았어요 — 다음 주말에 다시 떠요'); return; }
    if(a === 'save'){ doSave(); return; }
    if(a === 'open'){
      var day = b.getAttribute('data-day');
      try { if(typeof window.switchPage === 'function') window.switchPage('daily'); setTimeout(function(){ try { window.__nnDaily.open(day); } catch(x) {} }, 200); } catch(x) {}
    }
  }

  /* ══════════ 스타일 ══════════ */
  var L = 'html.nn-bgmode-hero:not(.nn-bgscroll-dark) ';
  var CSS = [
  '#ddWeekly{display:none;--wk-ink:#f3f0e8;--wk-ink2:rgba(255,255,255,.62);--wk-ink3:rgba(255,255,255,.38);--wk-rule:rgba(255,255,255,.08);',
  '  --wk-acc:#e8c47e;--wk-up:#4ade80;--wk-dn:#ff5b5b;--wk-fld:rgba(255,255,255,.05);--wk-fldb:rgba(255,255,255,.16)}',
  '#ddWeekly.on{display:block}',
  L + '#ddWeekly{--wk-ink:#14120F;--wk-ink2:#575145;--wk-ink3:#948C7D;--wk-rule:rgba(20,18,15,.1);--wk-acc:#8A6A24;--wk-up:#15803d;--wk-dn:#c0392b;',
  '  --wk-fld:rgba(255,255,255,.6);--wk-fldb:rgba(20,18,15,.18)}',
  '#ddWeekly .dd-head{position:relative;justify-content:flex-start}',
  '#ddWeekly .dd-head .dd-sub{margin-left:auto}',
  L + '#ddWeekly{margin-bottom:clamp(46px,5.5vw,78px)!important}',
  '#ddWeekly .wk-rs{display:none}',
  '#ddWeekly .wk-x{flex:none;white-space:nowrap;margin-left:12px;cursor:pointer;background:none;border:1px solid var(--wk-rule);border-radius:999px;padding:4px 10px;font:600 11px/1 \'Pretendard\',sans-serif;color:var(--wk-ink3);transition:color .15s,border-color .15s}',
  '#ddWeekly .wk-x:hover{color:var(--wk-ink);border-color:var(--wk-ink3)}',
  '#ddWeekly .wk-body{display:flex;flex-direction:column;gap:14px;margin-top:4px;font-family:\'Pretendard\',sans-serif}',
  '#ddWeekly .wk-days{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
  '#ddWeekly .wk-dl,#ddWeekly .wk-ml,#ddWeekly .wk-nl,#ddWeekly .wk-sl{font:600 11.5px/1.2 \'Pretendard\',sans-serif;color:var(--wk-ink3);letter-spacing:.01em}',
  '#ddWeekly .wk-dl{width:64px}',
  '#ddWeekly .wk-dots{display:inline-flex;gap:10px}',
  '#ddWeekly .wk-dot{display:inline-flex;flex-direction:column;align-items:center;gap:5px}',
  '#ddWeekly .wk-dot i{width:11px;height:11px;border-radius:50%;box-sizing:border-box;border:1.5px solid var(--wk-ink3);transition:background-color .2s}',
  '#ddWeekly .wk-dot.on i{background:var(--wk-acc);border-color:var(--wk-acc)}',
  '#ddWeekly .wk-dot.fut i{opacity:.35;border-style:dashed}',
  '#ddWeekly .wk-dot.now i{box-shadow:0 0 0 3px color-mix(in srgb,var(--wk-acc) 22%,transparent)}',
  '#ddWeekly .wk-dot em{font:600 10.5px/1 \'Pretendard\',sans-serif;font-style:normal;color:var(--wk-ink3)}',
  '#ddWeekly .wk-dot.now em{color:var(--wk-acc)}',
  '#ddWeekly .wk-dn{margin-left:auto;font:500 12.5px/1 \'Pretendard\',sans-serif;color:var(--wk-ink2)}',
  '#ddWeekly .wk-dn b,#ddWeekly .wk-sv b{color:var(--wk-ink);font-weight:800;font-variant-numeric:tabular-nums}',
  '#ddWeekly .wk-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--wk-rule);border-bottom:1px solid var(--wk-rule)}',
  '#ddWeekly .wk-st{display:flex;flex-direction:column;gap:7px;padding:13px 14px 12px;border-left:1px solid var(--wk-rule);min-width:0}',
  '#ddWeekly .wk-st:first-child{border-left:0;padding-left:0}',
  '#ddWeekly .wk-sv{font:500 13px/1.45 \'Pretendard\',sans-serif;color:var(--wk-ink2)}',
  '#ddWeekly .wk-sv i{font-style:normal;color:var(--wk-ink3);margin:0 6px}',
  '#ddWeekly .wk-st.zero .wk-sv{color:var(--wk-ink3)}',
  '#ddWeekly .wk-mk{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
  '#ddWeekly .wk-ml{width:64px;display:flex;flex-direction:column;gap:3px}',
  '#ddWeekly .wk-ml i{font-style:normal;font-weight:400;font-size:10px}',
  '#ddWeekly .wk-ms{display:flex;flex-wrap:wrap;gap:6px}',
  '#ddWeekly .wk-m{display:inline-flex;align-items:baseline;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid var(--wk-rule);font:500 12px/1 \'Pretendard\',sans-serif;color:var(--wk-ink2);font-variant-numeric:tabular-nums}',
  '#ddWeekly .wk-m em{font-style:normal;color:var(--wk-ink3)}',
  '#ddWeekly .wk-m b{font-weight:700}',
  '#ddWeekly .wk-m.up b{color:var(--wk-up)}#ddWeekly .wk-m.dn b{color:var(--wk-dn)}',
  '#ddWeekly .wk-note{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
  '#ddWeekly .wk-nl{width:64px}',
  '#ddWeekly .wk-nf{flex:1 1 420px;display:flex;gap:8px;min-width:0}',
  '#ddWeekly #wkNoteIn{flex:1;min-width:0;height:40px;box-sizing:border-box;padding:0 14px;border-radius:10px;border:1px solid var(--wk-fldb);background:var(--wk-fld);',
  '  color:var(--wk-ink);font:500 13.5px/1 \'Pretendard\',sans-serif;outline:none;transition:border-color .15s,box-shadow .15s}',
  '#ddWeekly #wkNoteIn::placeholder{color:var(--wk-ink3)}',
  '#ddWeekly #wkNoteIn:focus{border-color:var(--wk-acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--wk-acc) 16%,transparent)}',
  '#ddWeekly .wk-save{flex:none;cursor:pointer;height:40px;padding:0 16px;border-radius:10px;border:1px solid var(--wk-acc);background:var(--wk-acc);color:#14120f;font:700 12.5px/1 \'Pretendard\',sans-serif;transition:filter .15s}',
  L + '#ddWeekly .wk-save{color:#fff}',
  '#ddWeekly .wk-save:hover{filter:brightness(1.08)}',
  '#ddWeekly .wk-saved{flex:1 1 100%;padding-left:78px;font:500 12px/1.5 \'Pretendard\',sans-serif;color:var(--wk-ink2)}',
  '#ddWeekly .wk-saved button{cursor:pointer;background:none;border:0;padding:0;font:inherit;font-weight:700;color:var(--wk-acc);text-decoration:underline;text-underline-offset:2px}',
  '@media (max-width:760px){',
  '  #ddWeekly .wk-rl{display:none}#ddWeekly .wk-rs{display:inline}',
  '  #ddWeekly .dd-head .dd-sub{white-space:nowrap}',
  '  #ddWeekly .wk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}',
  '  #ddWeekly .wk-st:nth-child(3){border-left:0;padding-left:0}',
  '  #ddWeekly .wk-st:nth-child(n+3){border-top:1px solid var(--wk-rule)}',
  '  #ddWeekly .wk-dl,#ddWeekly .wk-ml,#ddWeekly .wk-nl{width:auto;flex:1 1 100%}',
  '  #ddWeekly .wk-ml{flex-direction:row;gap:6px;align-items:baseline}',
  '  #ddWeekly .wk-dn{margin-left:0}',
  '  #ddWeekly .wk-saved{padding-left:0}',
  '  #ddWeekly .wk-nf{flex-basis:100%}',
  '}'
  ].join('\n');
  function injectCss(){
    if(document.getElementById('nnWeeklyCss')) return;
    var s = document.createElement('style'); s.id = 'nnWeeklyCss'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function boot(){
    injectCss();
    /* 미리 보기: 주소에 ?week 를 붙여 열면 평일에도 보인다(지난주 결산) */
    try { if(/[?&]week(=|&|$)/.test(location.search || '')) forced = true; } catch(e) {}
    var tries = 0;
    (function wait(){ if(KN() && KN().data){ render(); return; } if(++tries < 60) setTimeout(wait, 250); })();
    [1800, 4600].forEach(function(ms){ setTimeout(render, ms); });
    window.addEventListener('nn:sync', function(){ try { render(); } catch(e) {} });
    window.addEventListener('nn:vault-reloaded', function(){ try { render(); } catch(e) {} });
    window.addEventListener('nn:thesis', function(){ try { render(); } catch(e) {} });
    window.addEventListener('focus', function(){ try { render(); } catch(e) {} });
    setInterval(function(){ if(!document.hidden){ try { render(); } catch(e) {} } }, 60000);
    var orig = window.switchPage;
    if(typeof orig === 'function' && !orig.__wkWrapped){
      var sw = function(name){ var r = orig.apply(this, arguments); if(name === 'home') setTimeout(function(){ try { render(); } catch(e) {} }, 90); return r; };
      try { Object.keys(orig).forEach(function(p){ if(!(p in sw)) sw[p] = orig[p]; }); } catch(e) {}
      sw.__wkWrapped = true; window.switchPage = sw;
    }
  }

  window.__nnWeekly = {
    render: function(){ lastSig = ''; render(); },
    week: function(){ return target(); },
    stats: function(){ return stats(target()); },
    market: market,
    force: function(on){ forced = (on == null) ? null : !!on; lastSig = ''; render(); },
    save: function(text){ var r = saveNote(text, target()); lastSig = ''; render(); return r; }
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
