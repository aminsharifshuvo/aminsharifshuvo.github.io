/* Amin Sharif Shuvo — installable app (PWA) */
(function () {
  "use strict";
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  if (standalone) return; // already installed
  try {
    var dismissed = Number(localStorage.getItem("ass-install-dismissed") || 0);
    if (dismissed && Date.now() - dismissed < 7 * 24 * 3600 * 1000) return;
  } catch (e) {}
  var deferred = null;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function showButton(onClick) {
    if (document.getElementById("ass-install-btn")) return;
    var wrap = document.createElement("div");
    wrap.id = "ass-install-wrap";
    wrap.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:9999;display:flex;gap:8px;align-items:center;background:#06231c;color:#f4e2a0;border:1px solid #c9a227;border-radius:999px;padding:8px 8px 8px 18px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:600 15px/1.2 system-ui,sans-serif;max-width:92vw";
    var label = document.createElement("span");
    label.textContent = "Install Shuvo app";
    var btn = document.createElement("button");
    btn.id = "ass-install-btn"; btn.type = "button"; btn.textContent = "Install";
    btn.style.cssText = "background:#c9a227;color:#06231c;border:0;border-radius:999px;padding:9px 18px;font:700 15px system-ui,sans-serif;cursor:pointer";
    var close = document.createElement("button");
    close.type = "button"; close.textContent = "\u00d7"; close.setAttribute("aria-label", "Dismiss install prompt");
    close.style.cssText = "background:transparent;color:#f4e2a0;border:0;font-size:20px;cursor:pointer;padding:4px 8px";
    close.addEventListener("click", function () {
      wrap.remove();
      try { localStorage.setItem("ass-install-dismissed", String(Date.now())); } catch (e) {}
    });
    btn.addEventListener("click", function () { onClick(wrap, label, btn); });
    wrap.appendChild(label); wrap.appendChild(btn); wrap.appendChild(close);
    document.body.appendChild(wrap);
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    showButton(function (wrap) {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; wrap.remove(); });
    });
  });
  window.addEventListener("appinstalled", function () {
    var w = document.getElementById("ass-install-wrap");
    if (w) w.remove();
  });
  if (isIOS) {
    // iOS Safari has no install prompt API: show Add-to-Home-Screen steps.
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(function () {
        showButton(function (wrap, label, btn) {
          label.textContent = "Tap Share, then \u201cAdd to Home Screen\u201d";
          btn.remove();
        });
      }, 2500);
    });
  }
})();
