#!/usr/bin/env python3
"""Serve the mirrored invitation, including direct links to the opened state."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import os

ROOT = Path(__file__).resolve().parent / 'dist'
ROUTE = '/vi/mau-thiep/minimalism-do-dam/demo'

class InvitationHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def route_page(self):
        url = urlsplit(self.path)
        if url.path.rstrip('/') in ('', ROUTE):
            self.path = '/opened.html' if parse_qs(url.query).get('open') == ['1'] else '/index.html'

    def do_GET(self):
        self.route_page()
        super().do_GET()

    def do_HEAD(self):
        self.route_page()
        super().do_HEAD()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', '4173'))
    print(f'Invitation running at http://localhost:{port}{ROUTE}?open=1', flush=True)
    ThreadingHTTPServer(('127.0.0.1', port), InvitationHandler).serve_forever()
