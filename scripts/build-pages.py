#!/usr/bin/env python3
"""Package only Git-included assets and adapt root URLs to GitHub Pages' base path."""
import argparse, re, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = re.compile(r'''(?<![A-Za-z0-9:/])/(?:_next/|assets/|images/|music/|fonts/|gift-qr/|vendor/|vi/mau-thiep/|(?:invitation-guests|local-runtime|music-player|contact-buttons|gift-tabs|rsvp-message|extra-florals|timeline-icons|celebration|cover-design|mobile|wedding-calendar|wedding-map)\.(?:js|css)|wedding-route\.json|opened\.html|favicon\.ico|(?:apple-touch-icon|icon)(?:-\d+)?-v2\.png)''')
# Link-preview tags (og:url, og:image, canonical) need absolute URLs; pages hold this placeholder.
SITE_URL = '__SITE_URL__'

def rewrite(text, base, site_url):
    text = ASSET.sub(lambda m: base + m.group(0), text) if base else text
    return text.replace(SITE_URL, site_url)

def build(base, output, site_url=''):
    base = '/' + base.strip('/') if base.strip('/') else ''
    site_url = site_url.rstrip('/')
    output = Path(output).resolve()
    if output.exists():
        raise SystemExit('Output already exists; choose a new output directory.')
    paths = subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'dist'], cwd=ROOT).decode().split('\0')
    count = 0
    for relative in sorted(set(filter(None, paths))):
        source = ROOT / relative
        if not source.is_file():
            continue
        dest = output / source.relative_to(ROOT / 'dist')
        dest.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix in ('.html', '.js', '.css', '.json', '.svg'):
            dest.write_text(rewrite(source.read_text(), base, site_url))
        else:
            shutil.copy2(source, dest)
        count += 1
    (output / '.nojekyll').touch()
    # The app rewrites the URL to /vi/mau-thiep/.../demo; serve the cover when that URL is reloaded.
    shutil.copy2(output / 'index.html', output / '404.html')
    print(f'Packaged {count} files at {output}, base path: {base or "/"}, site URL: {site_url or "(relative)"}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--output', default='_site')
    parser.add_argument('--site-url', default='', help='Absolute site URL for link previews, e.g. https://example.com')
    args = parser.parse_args()
    build(args.base, args.output, args.site_url)
