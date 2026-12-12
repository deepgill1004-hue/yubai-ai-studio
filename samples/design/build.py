import sys, math
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
JOBS = {
    "namecard": ("namecard.html", ["front", "back"], 90),
    "warranty": ("warranty.html", ["front", "back"], 100),
    "dm": ("dm.html", ["front"], 148),
}
MM = 96 / 25.4

def build(p, key):
    html, names, w_mm = JOBS[key]
    folder = ROOT / key
    url = (folder / html).as_uri()
    scale = math.ceil(1700 / (w_mm * MM) * 100) / 100
    b = p.chromium.launch()
    # 印刷 PDF（含出血＋裁切線）
    pg = b.new_page()
    pg.goto(url); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
    pg.pdf(path=str(folder / "print.pdf"), prefer_css_page_size=True, print_background=True)
    pg.close()
    # 成品尺寸預覽 PNG
    ctx = b.new_context(device_scale_factor=scale, viewport={"width": 1000, "height": 1000})
    pg = ctx.new_page()
    pg.goto(url); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
    trims = pg.locator(".trim")
    for i, n in enumerate(names):
        bb = trims.nth(i).bounding_box()
        pg.screenshot(path=str(folder / f"{n}.png"), clip=bb, full_page=True)
    ctx.close()
    # 作品集展示圖
    mk = folder / "mockup.html"
    if mk.exists():
        pg = b.new_page(viewport={"width": 1600, "height": 1200})
        pg.goto(mk.as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(500)
        pg.screenshot(path=str(folder / "mockup.png"))
    b.close()
    print(key, "ok scale", scale)

with sync_playwright() as p:
    for k in (sys.argv[1:] or JOBS.keys()):
        build(p, k)
