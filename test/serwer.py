"""Podgląd na komputerze. Uruchom: python test/serwer.py [port], potem http://localhost:8767 (testy: /test/)."""
import http.server, json, sys
from pathlib import Path
from urllib.parse import unquote, urlparse

R = Path(__file__).resolve().parent.parent
TYPY = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".webmanifest": "application/manifest+json", ".gs": "text/plain", ".json": "application/json"}

USLUGI = "PropertiesService, SpreadsheetApp, LockService, Utilities, MailApp, Session, ScriptApp, HtmlService, ContentService, UrlFetchApp"

class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        p = unquote(urlparse(self.path).path)
        if p.endswith("/"): p += "index.html"
        f = (R / p[1:] if p.startswith(("/test/", "/google/", "/prywatne/podglad/")) else R / "docs" / p[1:]).resolve()
        ok = R in f.parents and f.is_file()
        dane = f.read_bytes() if ok else b"404"
        if p == "/test/kod-gs.js":  # Kod.gs jako moduł, bo zabezpieczenia strony nie pozwalają uruchamiać tekstu
            ok, f = True, Path("x.js")
            dane = ("export default ({ " + USLUGI + " }) => {\n" + (R / "google/Kod.gs").read_text("utf-8") + "\nreturn { doPost, doGet, przygotuj, polaczTelefon, odlaczOsobe, wyslijAlerty, WERSJA };\n};").encode()
        if p == "/test/pliki.json":  # spis plików aplikacji, żeby test porównał go z listą w sw.js
            ok, f = True, Path("x.json")
            dane = json.dumps(sorted(x.relative_to(R / "docs").as_posix() for x in (R / "docs").rglob("*") if x.is_file())).encode()
        self.send_response(200 if ok else 404)
        typ = TYPY.get(f.suffix, "application/octet-stream")
        self.send_header("Content-Type", typ + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers(); self.wfile.write(dane)
    def log_message(self, f, *a):
        if len(a) > 1 and str(a[1]) != "200": super().log_message(f, *a)

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8767
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
