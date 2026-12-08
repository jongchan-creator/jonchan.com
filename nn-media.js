/* ══════════════════════════════════════════════════════════════════
   NEWNORMAL — MEDIA 영상 분류 칸 · 칸마다 '+ 영상' (nn-media.js)   2026-12-08 신설 (§0-AT)

   회장님: "미디어 섹션에 여러 유튜브 영상 등을 기록해 넣을 건데, 기본적인 영상 종류에 따른
            분류 예시 카테고리를 다양하게 미리 만들어 놔 줘"

   ① 영상 종류별 칸 12개를 한 번만 넣는다 (기존 '아카이브 (예시)'와 직접 만든 칸 뒤에, 접힌 채)
        시장 · 경제 해설 · 기업 · 실적 분석 · 인터뷰 · 대담 · 강연 · 컨퍼런스 · 산업 · 기술 트렌드 · 투자 철학 · 공부법 ·
        다큐멘터리 · 책 리뷰 · 요약 · 역사 · 교양 · 지정학 · 강의 · 튜토리얼 · 자기계발 · 생산성 · 나중에 볼 영상
      · 이름이 같은 칸이 이미 있으면 그 칸은 넣지 않는다. 칸 이름 · 아이콘은 여느 칸처럼 바꾸고 지울 수 있다.
      · '넣었음' 표시는 저장본 안(data._seedGone 의 'media_cats_v1')에 둔다 — 예시 글과 같은 방식이라
        지운 칸은 다른 기기 · 새로고침에서도 되살아나지 않는다.
      · ⚠ 넣기는 메모리에만 한다(저장 안 함) — nn-core 의 예시 글 · 기본 칸 보정과 같은 방식.
        다음에 무엇이든 고쳐 저장할 때 함께 저장된다. 클라우드를 받기 전의 옛 저장본을 '더 최신'으로 만들어
        다른 기기의 기록을 덮는 일이 없게 하려는 것(§3-4b). 저장본을 다시 읽으면(nn:vault-reloaded) 다시 맞춘다.
   ② 칸 머리마다 '+ 영상' — 누르면 그 칸에 새 영상 카드(링크 칸에 커서). 접혀 있으면 펼친다.
   ③ MEDIA 에서 칸을 접어도 몸통이 보이던 것(nn-style.css 의 grid!important) — 접힌 칸은 머리만.

   로딩 순서: … → nn-srs.js → nn-wordlink.js → nn-media.js → nn-capture.js …
   window.__nnMedia = { cats, apply(), seeded() }
   ══════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.__nnMedia) return;

  var T = 'media', MARK = 'media_cats_v1';
  var CATS = [
    { id:'grp_media_market',  name:'시장 · 경제 해설 📊',     icon:'📊' },
    { id:'grp_media_company', name:'기업 · 실적 분석 🏢',     icon:'🏢' },
    { id:'grp_media_talk',    name:'인터뷰 · 대담 🎙️',       icon:'🎙️' },
    { id:'grp_media_lecture', name:'강연 · 컨퍼런스 🎤',      icon:'🎤' },
    { id:'grp_media_tech',    name:'산업 · 기술 트렌드 🔬',   icon:'🔬' },
    { id:'grp_media_invest',  name:'투자 철학 · 공부법 🧭',   icon:'🧭' },
    { id:'grp_media_docu',    name:'다큐멘터리 🎞️',          icon:'🎞️' },
    { id:'grp_media_book',    name:'책 리뷰 · 요약 📚',       icon:'📚' },
    { id:'grp_media_history', name:'역사 · 교양 · 지정학 🌏', icon:'🌏' },
    { id:'grp_media_howto',   name:'강의 · 튜토리얼 🛠️',     icon:'🛠️' },
    { id:'grp_media_growth',  name:'자기계발 · 생산성 💡',    icon:'💡' },
    { id:'grp_media_later',   name:'나중에 볼 영상 🔖',       icon:'🔖' }
  ];

  function KN(){ return window.KnowledgeNotes; }
  function nameKey(s){
    return String(s || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}️‍]/gu, '')
      .replace(/\(예시\)/g, '').replace(/[\s·•ㆍ.,/&\-]/g, '').toLowerCase();
  }
  function paneShown(){
    var el = document.getElementById('media-sidebar-list');
    return !!(el && el.getClientRects().length);
  }

  /* ① 한 번만 넣기 (메모리) */
  function apply(){
    var k = KN();
    if (!k || k._ready === false || !k.groups || !k.data || typeof k._seedGone !== 'function') return false;
    var g = k.groups[T];
    if (!Array.isArray(g)) return false;
    if (k._seedGone(MARK)) return true;                 /* 이미 넣었다(지운 칸은 그대로 지운 채) */
    var have = {}, names = {};
    g.forEach(function(x){ if (x){ have[x.id] = 1; names[nameKey(x.name)] = 1; } });
    var added = 0;
    CATS.forEach(function(c){
      if (have[c.id] || names[nameKey(c.name)]) return;
      g.push({ id: c.id, name: c.name, collapsed: true, parentId: null, icon: c.icon });
      added++;
    });
    k._seedGone(MARK, true);
    if (added && paneShown()){ try { k.renderSidebar(T); } catch(e) {} }
    return true;
  }

  /* ② 칸 머리마다 '+ 영상' */
  function decorate(){
    var list = document.getElementById('media-sidebar-list'); if (!list) return;
    list.querySelectorAll('.note-group-header').forEach(function(h){
      if (h.querySelector('.mg-add')) return;
      var ic = h.querySelector('[data-gicon]'), gid = ic ? ic.getAttribute('data-gicon') : '';
      if (!gid) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mg-add'; b.setAttribute('data-gid', gid);
      b.innerHTML = '&#43; 영상'; b.title = '이 칸에 새 영상 · 미디어 추가';
      var sub = h.querySelector('.note-group-addsub');
      h.insertBefore(b, sub || null);
    });
  }
  function addTo(gid){
    var k = KN(); if (!k || !gid) return;
    var g = (k.groups[T] || []).find(function(x){ return x.id === gid; });
    if (g && g.collapsed) g.collapsed = false;
    /* 하위 칸이면 위 칸들도 펼친다 — 새 카드가 바로 보이게 */
    var p = g, guard = 0;
    while (p && p.parentId && guard++ < 8){
      p = (k.groups[T] || []).find(function(x){ return x.id === p.parentId; });
      if (p && p.collapsed) p.collapsed = false;
    }
    k.create(T, gid);
  }

  function hook(){
    var k = KN();
    if (!k || typeof k.renderSidebar !== 'function') return false;
    if (!k.renderSidebar.__media){
      var o = k.renderSidebar;
      var w = function(type){
        if (type === T){ try { apply(); } catch(e) {} }
        var r = o.apply(this, arguments);
        if (type === T){ try { decorate(); } catch(e) {} }
        return r;
      };
      try { Object.keys(o).forEach(function(p){ if (!(p in w)) w[p] = o[p]; }); } catch(e) {}
      w.__media = true; k.renderSidebar = w;
    }
    return true;
  }

  var CSS = [
    '#media-sidebar-list .note-group-header .mg-add{flex-shrink:0;white-space:nowrap;cursor:pointer;font-size:9.5px;font-weight:700;line-height:1.4;',
    '  padding:2px 9px;border-radius:9px;background:rgba(127,190,245,.12);border:1px solid rgba(110,165,215,.45);color:#3d78a8;',
    '  opacity:.75;transition:opacity .15s,background .15s,color .15s}',
    '#media-sidebar-list .note-group-header:hover .mg-add,#media-sidebar-list .mg-add:focus-visible{opacity:1}',
    '#media-sidebar-list .mg-add:hover{background:rgba(127,190,245,.24);color:#1f5a8a}',
    '@media (hover:none){#media-sidebar-list .note-group-header .mg-add{opacity:1}}',
    /* 접은 칸은 접힌다 — nn-style.css 의 `#media-editor-layout:not(.editing) .note-group-body{display:grid!important}` 가
       접기를 눌러 버려, MEDIA 에서는 칸을 접어도 몸통이 그대로 보였다(예전부터 있던 것 · 2026-12-08 고침) */
    '#media-editor-layout:not(.editing) .note-group.collapsed > .note-group-body{display:none!important}'
  ].join('\n');

  function boot(){
    if (!document.getElementById('nnMediaCss')){
      var s = document.createElement('style'); s.id = 'nnMediaCss'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    }
    document.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('#media-sidebar-list .mg-add') : null;
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      addTo(b.getAttribute('data-gid'));
    }, true);
    window.addEventListener('nn:vault-reloaded', function(){ try { apply(); if (paneShown()) KN().renderSidebar(T); } catch(e) {} });
    var tries = 0;
    (function wait(){
      if (hook()){
        var k = KN();
        if (k && k._ready !== false && apply()){ if (paneShown()){ try { k.renderSidebar(T); } catch(e) {} } return; }
      }
      if (++tries < 80) setTimeout(wait, 150);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  window.__nnMedia = {
    cats: CATS.map(function(c){ return { id: c.id, name: c.name, icon: c.icon }; }),
    apply: apply,
    seeded: function(){ var k = KN(); return !!(k && typeof k._seedGone === 'function' && k._seedGone(MARK)); }
  };
})();
