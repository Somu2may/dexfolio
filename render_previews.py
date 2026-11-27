#!/usr/bin/env python3
import socketserver, threading, http.server
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path("/workspace/dexblocker-portfolio")
PREV = ROOT / "preview"
PREV.mkdir(exist_ok=True)
PORT = 8771

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, format, *args):
        pass

class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True

def start_server():
    httpd = ReuseServer(("127.0.0.1", PORT), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def capture(page, url, out, css_w, css_h):
    page.set_viewport_size({"width": css_w, "height": css_h})
    page.goto(url, wait_until="networkidle", timeout=60000)
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(400)
    info = page.evaluate("""() => ({
      fonts: document.fonts.status,
      body: getComputedStyle(document.body).fontFamily,
      h1: getComputedStyle(document.querySelector('h1')).fontFamily,
      logo: document.querySelector('.hero-logo')?.naturalWidth,
      pfp: document.querySelector('.pfp')?.naturalWidth,
      scrollH: document.documentElement.scrollHeight
    })""")
    page.screenshot(path=str(out), full_page=True, type="png")
    im = Image.open(out)
    return info, im.size

def main():
    start_server()
    url = f"http://127.0.0.1:{PORT}/"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            args=["--disable-dev-shm-usage", "--no-sandbox", "--font-render-hinting=none"],
        )
        context = browser.new_context(device_scale_factor=2)
        page = context.new_page()
        desk = PREV / "desktop.png"
        mob = PREV / "mobile.png"
        info_d, size_d = capture(page, url, desk, 1440, 900)
        info_m, size_m = capture(page, url, mob, 390, 844)
        print("DESKTOP", size_d, info_d)
        print("MOBILE", size_m, info_m)
        browser.close()

if __name__ == "__main__":
    main()
