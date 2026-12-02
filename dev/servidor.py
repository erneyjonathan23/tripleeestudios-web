#!/usr/bin/env python3
"""Servidor local de la web de TRIPLEEE Studios (solo para trabajar en el computador).

Sirve la carpeta Web/ en http://localhost:8099 y acepta un POST de la pagina dev/compilar.html,
que manda el CSS final generado por Tailwind y lo guarda en assets/css/site.css.
Uso:  python3 Web/dev/servidor.py      (y abrir http://localhost:8099/dev/compilar.html)
"""
import http.server
import os
import socketserver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(ROOT, "assets", "css", "site.css")
PORT = 8099


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/__guardar-css":
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 2_000_000:
            self.send_error(400)
            return
        data = self.rfile.read(length)
        with open(TARGET, "wb") as f:
            f.write(data)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(("guardado %d bytes" % len(data)).encode("utf-8"))


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    print("Web en http://localhost:%d" % PORT)
    httpd.serve_forever()
