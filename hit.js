// 餘白網站匿名進站計數：只送「哪一頁、utm 來源與活動」，不寫 cookie、同分頁同頁只算一次。資料進 raresoul-pay hits 表（slug 以 yb- 開頭）。
(function () {
  try {
    var page = (document.currentScript && document.currentScript.dataset.page) || "page";
    var q = new URLSearchParams(location.search);
    var key = "yb.hit." + page;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("https://raresoul-pay.deepgill1004.workers.dev/api/hit", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ event: "landing", slug: "yb-" + page, source: q.get("utm_source") || "direct", campaign: q.get("utm_campaign") || "direct" }),
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
