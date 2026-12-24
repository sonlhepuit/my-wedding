#!/usr/bin/env python3
"""Serve dist/ for a local look at the invitation (no guest list, wishes or confirmations)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parent / 'dist'

class InvitationHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', '4173'))
    print(f'Invitation running at http://localhost:{port}/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', port), InvitationHandler).serve_forever()
