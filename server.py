#!/usr/bin/env python3
"""Serve dist/ for a local look at the invitation (no guest list, wishes or confirmations)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import os, re

ROOT = Path(__file__).resolve().parent / 'dist'

class InvitationHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        """Answer byte ranges, which browsers need to move about inside a film."""
        want = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        path = Path(self.translate_path(self.path))
        if not want or not path.is_file():
            return super().send_head()
        size = path.stat().st_size
        first, last = int(want[1]), min(int(want[2] or size - 1), size - 1)
        if first > last:
            self.send_error(416)
            return None
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Content-Range', f'bytes {first}-{last}/{size}')
        self.send_header('Content-Length', str(last - first + 1))
        self.end_headers()
        with path.open('rb') as film:
            film.seek(first)
            return BytesIO(film.read(last - first + 1))

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', '4173'))
    print(f'Invitation running at http://localhost:{port}/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', port), InvitationHandler).serve_forever()
