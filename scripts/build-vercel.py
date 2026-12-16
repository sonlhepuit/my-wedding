#!/usr/bin/env python3
"""Build the Vercel cloud manager without changing the GitHub Pages export."""
import os, shutil
from pathlib import Path
from importlib.util import spec_from_file_location, module_from_spec
ROOT=Path(__file__).resolve().parents[1]
spec=spec_from_file_location('pages',ROOT/'scripts/build-pages.py');pages=module_from_spec(spec);spec.loader.exec_module(pages)
site=(os.environ.get('SITE_URL') or 'https://'+os.environ.get('VERCEL_PROJECT_PRODUCTION_URL',os.environ.get('VERCEL_URL','localhost:4186'))).rstrip('/')
out=ROOT/'_site'
pages.build('',out,site)
# Public recipients are rendered one at a time by the API; do not publish the full list here.
(out/'guests.json').unlink(missing_ok=True);shutil.rmtree(out/'invite',ignore_errors=True)
shutil.copy2(ROOT/'backend/public/guest-access.js',out/'guest-access.js')
def replace_once(text,old,new):
    if text.count(old)!=1: raise ValueError('Cloud manager integration no longer matches source: '+old[:70])
    return text.replace(old,new,1)
# The manager page and script in dist/ already talk to /api/admin; only the invitation needs the server-rendered recipient.
s=(out/'invitation-guests.js').read_text()
s=replace_once(s,"if(requestedId){fetch(dataURL,", "const serverRecipient=document.querySelector('meta[name=\"wedding-recipient\"]')?.content;if(serverRecipient)recipient=guestName(serverRecipient);\nif(requestedId&&!serverRecipient){fetch(dataURL,")
(out/'invitation-guests.js').write_text(s)
print('Vercel cloud build ready; GitHub Pages source unchanged.')
