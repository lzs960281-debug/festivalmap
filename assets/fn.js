/* AI태식이네 전국 축제 지도 — Cloudflare D1 익명 조회·UTM 집계 (쿠키·스토리지·개인정보 0건) */
(function () {
  "use strict";
  var A = "https://taesik-funnel.live-counter.workers.dev/api/event";
  var q = new URLSearchParams(location.search);
  var u = (q.get("utm_source") || "").slice(0, 32);
  var c = (q.get("utm_campaign") || "").slice(0, 48);
  var b = JSON.stringify({
    site: "festivalmap",
    page: location.pathname,
    event_type: u ? "utm_click" : "view",
    utm_source: u,
    utm_campaign: c
  });
  if (navigator.sendBeacon) {
    navigator.sendBeacon(A, new Blob([b], { type: "text/plain;charset=UTF-8" }));
  } else if (window.fetch) {
    fetch(A, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: b, keepalive: true }).catch(function () {});
  }
})();
