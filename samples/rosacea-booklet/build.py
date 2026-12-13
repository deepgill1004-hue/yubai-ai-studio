# 產出玫瑰斑衛教手冊內頁樣張：page1.png、page2.png、sample.pdf、mockup.png（兩頁並排）
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent
MOCK = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1600px;height:1200px;background:linear-gradient(135deg,#cfc6b6,#e9e2d4);display:flex;align-items:center;justify-content:center;gap:56px;font-family:"Noto Serif TC","PMingLiU",serif}
img{height:1010px;box-shadow:0 26px 60px rgba(60,40,20,.35),0 4px 10px rgba(60,40,20,.2);border-radius:3px}
img:first-child{transform:rotate(-1.6deg)} img:last-child{transform:rotate(1.4deg) translateY(14px)}
</style></head><body><img src="page1.jpg"><img src="page2.jpg"></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto((ROOT / "pages.html").as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(600)
    pg.pdf(path=str(ROOT / "sample.pdf"), prefer_css_page_size=True, print_background=True)
    pg.close()
    ctx = b.new_context(device_scale_factor=2.4, viewport={"width": 900, "height": 900})
    pg = ctx.new_page()
    pg.goto((ROOT / "pages.html").as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(600)
    for i in range(2):
        pg.screenshot(path=str(ROOT / f"page{i+1}.jpg"), type="jpeg", quality=88, clip=pg.locator(".page").nth(i).bounding_box(), full_page=True)
    print("fonts", pg.evaluate("getComputedStyle(document.querySelector('h1')).fontFamily"), pg.evaluate("document.fonts.check('20px \"Noto Serif TC\"')"))
    ctx.close()
    (ROOT / "mockup.html").write_text(MOCK, encoding="utf-8")
    pg = b.new_page(viewport={"width": 1600, "height": 1200})
    pg.goto((ROOT / "mockup.html").as_uri()); pg.wait_for_timeout(500)
    pg.screenshot(path=str(ROOT / "mockup.jpg"), type="jpeg", quality=88)
    b.close()
print("ok")
