/* 2026-11-28 점검 정리 — 마지막에 불러온다(index.html 맨 끝 패치 다음).
 * 1) 여러 패치(v20·v23·v24·v27·v28·v29)가 같은 제목 섹션을 거듭 넣는 문제 → 같은 제목은 처음 것만 남김
 * 2) 페이지 자체 버전 표기가 v17/v18/v22 로 엇갈림 → 제목(<title>)과 같은 하나로(앱 카드 버전은 각 앱 버전이라 그대로)
 * 3) 폐지된 지식뷰어(ai-knowledge, 2026-09-23 폐지) 링크 숨김
 * 4) 내부 운영 수치(AI 세션 수) KPI 숨김
 * 패치들이 타이머로 늦게 내용을 넣으므로 처음 15초 동안 변화가 있을 때마다 다시 정리한다. */
(function () {
  var VERSION = (document.title.match(/v\d{2}\.0/) || ['v29.0'])[0];

  function dedupe() {
    var seen = {};
    var secs = document.querySelectorAll('section');
    for (var i = 0; i < secs.length; i++) {
      var h = secs[i].querySelector('h1,h2,h3');
      if (!h) continue;
      var k = h.textContent.trim().replace(/\s+/g, ' ');
      if (!k) continue;
      if (seen[k]) { if (secs[i].parentNode) secs[i].parentNode.removeChild(secs[i]); }
      else seen[k] = 1;
    }
  }

  function versions() {
    var b = document.querySelectorAll('.v17-banner-badge');
    for (var i = 0; i < b.length; i++) if (b[i].textContent !== VERSION) b[i].textContent = VERSION;
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = tw.nextNode())) if (/Portfolio\s+v\d{2}\.0/.test(n.nodeValue)) list.push(n);
    for (var j = 0; j < list.length; j++) {
      var nv = list[j].nodeValue.replace(/Portfolio\s+v\d{2}\.0/g, 'Portfolio ' + VERSION);
      if (nv !== list[j].nodeValue) list[j].nodeValue = nv;   /* 같으면 건드리지 않아 감시가 되풀이되지 않게 */
    }
  }

  function deadLinks() {
    var a = document.querySelectorAll('a[href*="bsy522-dot.github.io/ai-knowledge"]');
    for (var i = 0; i < a.length; i++) { a[i].removeAttribute('href'); a[i].style.display = 'none'; }
  }

  function privateStats() {
    var s = document.querySelectorAll('.stat-num');
    for (var i = 0; i < s.length; i++) {
      var l = s[i].nextElementSibling;
      if (l && /session/i.test(l.textContent) && s[i].parentElement) s[i].parentElement.style.display = 'none';
    }
  }

  var busy = false;
  function run() {
    if (busy) return; busy = true;
    try { dedupe(); versions(); deadLinks(); privateStats(); } catch (e) {}
    busy = false;
  }

  function start() {
    run();
    var t = null;
    var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); run(); }, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
