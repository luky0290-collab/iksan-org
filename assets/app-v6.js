(function () {
  var EXEC = 'https://script.google.com/macros/s/AKfycbw5zQV0Q4yA278oPoXs79IZjfLT-YFoV3mcRozS6ieDKg8xQ_d8o_E_9Aq9sONaVw6OUg/exec';
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var inKakao = /KAKAOTALK/i.test(ua);
  var inApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);
  // 안드로이드에서 크롬이 아닌 브라우저로 설치하면 그 브라우저 바로가기가 생기고, 지울 때 브라우저가 지워질 수 있음
  var notChrome = isAndroid && (!!navigator.brave || /SamsungBrowser|Firefox|Whale|EdgA|OPR|MiuiBrowser|YaBrowser|DuckDuckGo/i.test(ua));
  var standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches ||
    navigator.standalone === true || /[?&]app=1/.test(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var deferred = null;
  var desktopShortcut = document.querySelector('.desktop-shortcut');
  if (desktopShortcut && !isIOS && !isAndroid) desktopShortcut.hidden = false;

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refreshInstall(); });
  addEventListener('appinstalled', function () { deferred = null; show('done'); });

  function show(id) {
    ['kakao', 'chrome', 'install', 'done'].forEach(function (s) { var el = $(s); if (el) el.hidden = s !== id; });
  }
  function openApp() {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(EXEC)) {
      alert('운영자가 앱 연결 주소를 설정한 뒤 열 수 있습니다.');
      return;
    }
    var zone = document.documentElement.getAttribute('data-zone');
    var url = new URL(EXEC);
    if (/^[123]$/.test(zone)) url.searchParams.set('z', zone);
    location.assign(url.href);
  }

  function refreshInstall() {
    var btn = $('installBtn'), help = $('help');
    if (!btn) return;
    btn.innerHTML = isIOS || isAndroid ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>휴대폰에 설치하기' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/></svg>컴퓨터에 설치하기';
    if (deferred) { btn.hidden = false; help.hidden = true; return; }
    btn.hidden = true; help.hidden = false;
    var h;
    if (isIOS) h = '<b>아이폰 설치 방법</b><ol><li>Safari 아래쪽 <b>공유 버튼</b>(네모에 위쪽 화살표)을 누릅니다.</li><li><b>홈 화면에 추가</b>를 누릅니다.</li><li>오른쪽 위 <b>추가</b>를 누르면 홈 화면에 앱이 생깁니다.</li></ol><p>Safari가 아닌 다른 앱에서 열었다면 Safari로 이 주소를 여세요.</p>';
    else if (isAndroid) h = '<b>안드로이드 설치 방법</b><ol><li>Chrome 오른쪽 위 <b>⋮</b> 메뉴를 누릅니다.</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다.</li><li><b>설치</b>를 누르면 홈 화면에 앱이 생깁니다.</li></ol>';
    else h = '<b>컴퓨터 설치 방법</b><ol><li>Chrome 또는 Edge 주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 화살표)을 누릅니다.</li><li>안 보이면 오른쪽 위 <b>⋮ / …</b> 메뉴 → <b>앱</b> → <b>이 사이트를 앱으로 설치</b>를 누릅니다.</li></ol><p>다른 브라우저라면 Chrome이나 Edge로 이 주소를 여세요. 바탕화면과 시작 메뉴에 앱이 생깁니다.</p>';
    if (!isIOS && !isAndroid) {
      h += '<p><b>Windows 바탕화면 아이콘</b> 설치 뒤 바로가기 선택 창이 나오면 <b>바탕 화면</b>을 선택하세요. 창이 나오지 않으면 Chrome 앱 목록(chrome://apps)에서 앱의 바로가기 만들기 메뉴를, Edge 앱 관리(edge://apps)에서는 앱 세부 정보의 바탕 화면 바로가기 메뉴를 확인하세요.</p>';
    }
    help.innerHTML = h;
  }

  function afterGate() {
    if (standalone) { openApp(); return; }
    if (notChrome) { show('chrome'); return; }
    show('install'); refreshInstall();
  }
  $('toChrome').onclick = function () {
    location.href = 'intent:' + '//' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end';
  };
  $('copyUrl2').onclick = function () {
    navigator.clipboard.writeText(location.href).then(function () { $('copyUrl2').textContent = '주소를 복사했습니다 · 크롬에 붙여 넣으세요'; }, function () { prompt('주소를 복사하세요', location.href); });
  };

  // 카카오톡 등 앱 안 브라우저에서는 설치가 안 되므로 바깥 브라우저로 넘깁니다
  if (inApp && !standalone) {
    show('kakao');
    if (inKakao) location.href = 'kakaotalk:' + '//web/openExternal?url=' + encodeURIComponent(location.href);
    $('copyUrl').onclick = function () {
      navigator.clipboard.writeText(location.href).then(function () { $('copyUrl').textContent = '주소를 복사했습니다'; }, function () { prompt('주소를 복사하세요', location.href); });
    };
    return;
  }

  $('installBtn').onclick = async function () {
    if (!deferred) return;
    deferred.prompt();
    var r = await deferred.userChoice; deferred = null;
    if (r.outcome === 'accepted') show('done'); else refreshInstall();
  };
  $('openNow').onclick = function () { show('none'); openApp(); };
  var o2 = $('openNow2'); if (o2) o2.onclick = function () { show('none'); openApp(); };

  try { localStorage.removeItem('acc'); } catch (e) {}
  afterGate();
})();
