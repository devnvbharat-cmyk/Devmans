(function() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function(err) {
        console.warn('SW register failed:', err);
      });
    });
  }

  var isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (isStandalone) return;

  var deferredPrompt = null;
  var bar = null;

  function showInstallBar() {
    if (bar || isStandalone) return;
    bar = document.createElement('div');
    bar.id = 'dmPwaInstallBar';
    bar.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:99999;background:#0f172a;color:#f8fafc;border:1.5px solid #f59e0b;border-radius:999px;padding:8px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,0.45);font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:13px;max-width:92vw;';
    bar.innerHTML = '<span style="font-weight:700;color:#fbbf24;white-space:nowrap;">Install App</span>' +
      '<button id="dmPwaInstallBtn" type="button" style="background:#f59e0b;color:#0f172a;border:none;border-radius:999px;padding:6px 14px;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;">Install Now</button>' +
      '<button id="dmPwaDismissBtn" type="button" aria-label="Close" style="background:transparent;color:#94a3b8;border:none;font-size:16px;font-weight:700;cursor:pointer;padding:0 4px;line-height:1;">&times;</button>';
    document.body.appendChild(bar);

    document.getElementById('dmPwaDismissBtn').onclick = function() {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      bar = null;
    };
    document.getElementById('dmPwaInstallBtn').onclick = function() {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function(choice) {
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted' && bar && bar.parentNode) {
          bar.parentNode.removeChild(bar);
          bar = null;
        }
      });
    };
  }

  window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    deferredPrompt = e;
    if (document.body) {
      showInstallBar();
    } else {
      window.addEventListener('DOMContentLoaded', showInstallBar);
    }
  });

  window.addEventListener('appinstalled', function() {
    deferredPrompt = null;
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
  });
})();
