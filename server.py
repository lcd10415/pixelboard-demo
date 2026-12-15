#!/usr/bin/env python3
"""PixelBoard local demo server — no ESP32 required."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import json
import os

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8765"))

STATE = {
    "pattern": 0,
    "brightness": 180,
    "speed": 128,
}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"[demo] {self.address_string()} - {fmt % args}")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if path in ("/", "/index.html"):
            self.path = "/index.html"
            return super().do_GET()

        if path == "/pattern":
            if "value" in qs:
                STATE["pattern"] = int(qs["value"][0])
            return self._text("OK")

        if path == "/brightness":
            if "value" in qs:
                STATE["brightness"] = int(qs["value"][0])
            return self._text("OK")

        if path == "/speed":
            if "value" in qs:
                STATE["speed"] = int(qs["value"][0])
            return self._text("OK")

        if path in ("/drawclear", "/drawpixel", "/drawimage", "/videocontrol", "/previewInterval"):
            return self._text("OK")

        if path == "/pixelStatus":
            # 16x16 RGB placeholder (client-side patterns.js drives real preview)
            body = bytes([0, 0, 0] * 256)
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if path == "/api/state":
            return self._json(STATE)

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        if length:
            self.rfile.read(length)
        if parsed.path == "/videoframe":
            return self._text("OK")
        self.send_error(404)

    def _text(self, text):
        data = text.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _json(self, obj):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def main():
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print("=" * 56)
    print("  PixelBoard Demo Server")
    print(f"  Local:   http://127.0.0.1:{PORT}/")
    print(f"  Phone:   http://<本机局域网IP>:{PORT}/")
    print("  演示：特效 / 随手画 Draw / 视频上传 Video")
    print("  Ctrl+C 停止")
    print("=" * 56)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")


if __name__ == "__main__":
    main()
