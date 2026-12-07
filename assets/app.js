(function () {
  var EXEC = 'https://script.google.com/macros/s/AKfycbxjxx2yjZ5mRA49DoGElAjbKzwhVKJQ0AtEhNJe60rxCUosJSBAw_0A2O9TurADrych/exec';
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

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refreshInstall(); });
  addEventListener('appinstalled', function () { deferred = null; show('done'); });

  function show(id) {
    ['kakao', 'chrome', 'gf', 'install', 'done'].forEach(function (s) { var el = $(s); if (el) el.hidden = s !== id; });
  }
  function code() { try { return localStorage.getItem('acc') || ''; } catch (e) { return ''; } }

  // 비밀번호는 이 페이지에 두지 않고 구글 서버(doPost)에서 확인합니다
  // 구글 서버가 가끔 응답을 안 주면 "확인하는 중…"에 멈추므로 15초 뒤 한 번 더 시도합니다
  async function verify(v, again) {
    var ac = window.AbortController ? new AbortController() : null;
    var t = ac && setTimeout(function () { ac.abort(); }, 15000);
    try {
      var r = await fetch(EXEC, { method: 'POST', body: JSON.stringify({ code: v }), signal: ac && ac.signal });
      return await r.json();
    } catch (e) {
      if (!again) return verify(v, true);
      return { ok: false, msg: '서버 응답이 없습니다. 잠시 뒤 확인을 다시 눌러 주세요' };
    } finally { clearTimeout(t); }
  }

  function openApp() {
    document.body.classList.add('running');
    var f = document.createElement('iframe');
    var z = document.documentElement.getAttribute('data-zone');
    f.src = EXEC + '?k=' + encodeURIComponent(code()) + (z ? '&z=' + z : '');
    f.allow = 'web-share; clipboard-write';
    f.title = document.title;
    f.className = 'appframe';
    document.body.appendChild(f);
  }

  function refreshInstall() {
    var btn = $('installBtn'), help = $('help');
    if (!btn) return;
    btn.textContent = isIOS || isAndroid ? '📲 휴대폰에 설치하기' : '💻 컴퓨터에 설치하기';
    if (deferred) { btn.hidden = false; help.hidden = true; return; }
    btn.hidden = true; help.hidden = false;
    var h;
    if (isIOS) h = '<b>아이폰 설치 방법</b><ol><li>Safari 아래쪽 <b>공유 버튼</b>(네모에 위쪽 화살표)을 누릅니다.</li><li><b>홈 화면에 추가</b>를 누릅니다.</li><li>오른쪽 위 <b>추가</b>를 누르면 홈 화면에 앱이 생깁니다.</li></ol><p>Safari가 아닌 다른 앱에서 열었다면 Safari로 이 주소를 여세요.</p>';
    else if (isAndroid) h = '<b>안드로이드 설치 방법</b><ol><li>Chrome 오른쪽 위 <b>⋮</b> 메뉴를 누릅니다.</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다.</li><li><b>설치</b>를 누르면 홈 화면에 앱이 생깁니다.</li></ol>';
    else h = '<b>컴퓨터 설치 방법</b><ol><li>Chrome 또는 Edge 주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 화살표)을 누릅니다.</li><li>안 보이면 오른쪽 위 <b>⋮ / …</b> 메뉴 → <b>앱</b> → <b>이 사이트를 앱으로 설치</b>를 누릅니다.</li></ol><p>다른 브라우저라면 Chrome이나 Edge로 이 주소를 여세요. 바탕화면과 시작 메뉴에 앱이 생깁니다.</p>';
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

  $('gf').onsubmit = async function (e) {
    e.preventDefault();
    var v = $('gIn').value.trim(), b = $('gf').querySelector('button');
    if (!v) return;
    b.disabled = true; $('gErr').textContent = '확인하는 중…';
    var r = await verify(v);
    b.disabled = false;
    if (!r.ok) { $('gErr').textContent = r.msg || '비밀번호가 맞지 않습니다'; $('gIn').select(); return; }
    $('gErr').textContent = '';
    try { localStorage.setItem('acc', v); } catch (x) {}
    afterGate();
  };
  $('installBtn').onclick = async function () {
    if (!deferred) return;
    deferred.prompt();
    var r = await deferred.userChoice; deferred = null;
    if (r.outcome === 'accepted') show('done'); else refreshInstall();
  };
  $('openNow').onclick = function () { show('none'); openApp(); };
  var o2 = $('openNow2'); if (o2) o2.onclick = function () { show('none'); openApp(); };

  (async function () {
    var c = code();
    show('gf');
    if (c) {
      $('gErr').textContent = '확인하는 중…';   // 저장된 비밀번호를 확인하는 동안 빈 화면이 되지 않게
      var r = await verify(c);
      if (r.ok) { $('gErr').textContent = ''; afterGate(); return; }
      $('gErr').textContent = /맞지 않/.test(r.msg || '') ? '' : (r.msg || '');
      if (/맞지 않/.test(r.msg || '')) try { localStorage.removeItem('acc'); } catch (x) {}
    }
    setTimeout(function () { $('gIn').focus(); }, 50);
  })();
})();
