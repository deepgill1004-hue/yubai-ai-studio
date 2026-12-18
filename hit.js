// 餘白網站匿名進站計數：只送「哪一頁、utm 來源與活動」，不寫 cookie、同分頁同頁只算一次。資料進 raresoul-pay hits 表（slug 以 yb- 開頭）。
(function () {
  try {
    var page = (document.currentScript && document.currentScript.dataset.page) || "page";
    var q = new URLSearchParams(location.search);
    var key = "yb.hit." + page;
    // 12/16：網址沒帶 utm 時看從哪個網站來（只記網站名，不記搜尋字與完整網址）；之前 Google 進站全被記成 direct。
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (e) {}
    if (ref === location.hostname) ref = "internal";
    var m = ref.match(/(google|bing|yahoo|duckduckgo|chatgpt|perplexity|facebook|instagram|threads|pinterest|line)\./);
    // 12/19：AI 搜尋來的人分開記（ai-chatgpt、ai-gemini…），用來看 GEO 有沒有帶人；gemini.google.com 以前會被算成 google。
    var ai = ref.match(/(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|grok\.com|you\.com)$/);
    if (ai) m = ["", "ai-" + ({"chat": "chatgpt"}[ai[1].split(".")[0]] || ai[1].split(".")[0])];
    var src = q.get("utm_source") || (m ? (m[1] === "google" && /^(mail|docs|drive)\./.test(ref) ? "google-app" : m[1]) : ref.replace(/[^a-z0-9]/g, "-").slice(0, 40)) || "direct";
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("https://raresoul-pay.deepgill1004.workers.dev/api/hit", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ event: "landing", slug: "yb-" + page, source: src, campaign: q.get("utm_campaign") || "direct" }),
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();

// 12/6 互導：每一頁頁尾前放社群入口（原本整個網站沒有任何一個連回社群帳號的連結）。點了記一次 ybclick-follow。
(function () {
  try {
    if (document.getElementById("yb-follow")) return;
    var page = (document.currentScript && document.currentScript.dataset.page) || "page";
    var box = document.createElement("div"); box.id = "yb-follow";
    box.style.cssText = "max-width:920px;margin:28px auto 0;padding:16px 18px;border:1px solid #ecdfd3;border-radius:14px;background:#fff;font:15px/1.7 'Noto Sans TC','Microsoft JhengHei',sans-serif;color:#2b2724";
    var links = [["Threads @yubai.help.tw", "https://www.threads.com/@yubai.help.tw"], ["Instagram", "https://www.instagram.com/yubai.help.tw/"], ["16 型主題測驗 RareSoul", "https://deepgill1004-hue.github.io/raresoul-64-mvp/?utm_source=yubai_site&utm_campaign=crosslink"]];
    box.innerHTML = "<b>每天一則醫美自保、勞權的白話整理，追蹤才不會漏：</b><br>" + links.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener" style="color:#8a6d4b;margin-right:16px">' + l[0] + "</a>"; }).join("");
    box.addEventListener("click", function (e) {
      if (e.target.tagName !== "A") return;
      fetch("https://raresoul-pay.deepgill1004.workers.dev/api/hit", { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({ event: "landing", slug: "ybclick-follow", source: page, campaign: e.target.textContent.slice(0, 20) }), keepalive: true }).catch(function () {});
    });
    var put = function () { var f = document.querySelector("footer"); if (f && f.parentNode) f.parentNode.insertBefore(box, f); else document.body.appendChild(box); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
  } catch (e) {}
})();
