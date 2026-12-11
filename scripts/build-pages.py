#!/usr/bin/env python3
"""Package only Git-included assets and adapt root URLs to GitHub Pages' base path."""
import argparse, html, json, re, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = re.compile(r'''(?<![A-Za-z0-9:/])/(?:_next/|assets/|images/|music/|fonts/|gift-qr/|vendor/|vi/mau-thiep/|(?:guest-manager|invitation-guests|local-runtime|music-player|contact-buttons|gift-tabs|rsvp-message|extra-florals|timeline-icons|celebration|cover-design|mobile|wedding-calendar|wedding-map)\.(?:js|css)|wedding-route\.json|opened\.html|favicon\.ico|(?:apple-touch-icon|icon)(?:-\d+)?-v2\.png)''')
# Link-preview tags (og:url, og:image, canonical) need absolute URLs; pages hold this placeholder.
SITE_URL = '__SITE_URL__'

# The two original page chunks are byte-identical exports of one module.
# Publish the module under one stable invitation path; never publish the old page.
PAGE_ASSET_ALIASES = {
    'app/vi/mau-thiep/%5BtemplateId%5D/demo/': 'app/invitation/',
    'app/vi/mau-thiep/[templateId]/demo/': 'app/invitation/',
}

def public_asset_path(value):
    for old, new in PAGE_ASSET_ALIASES.items():
        value = value.replace(old, new)
    return value

def rewrite(text, base, site_url):
    text = public_asset_path(text)
    text = ASSET.sub(lambda m: base + m.group(0), text) if base else text
    return text.replace(SITE_URL, site_url)

def guest_pages(output, site_url, base):
    data = output / 'guests.json'
    if not data.exists():
        return 0
    doc = json.loads(data.read_text())
    if doc.get('version') != 1 or not isinstance(doc.get('guests'), list):
        raise ValueError('Invalid guests.json schema')
    template = (output / 'index.html').read_text()
    ids = set()
    for guest in doc['guests']:
        identity, name = guest['id'], guest['name']
        if not re.fullmatch(r'[\w-]{1,80}', identity) or identity in ids:
            raise ValueError('Invalid or duplicate guest ID')
        if not isinstance(name, str) or not name.strip() or len(name) > 120:
            raise ValueError('Invalid guest name')
        ids.add(identity)
        url = (site_url or base) + '/invite/' + identity + '/'
        title = 'Trân trọng kính mời ' + name
        description = 'Tới dự tiệc mừng lễ thành hôn của Hồng Sơn & Lan Anh · 22–23.01.2027'
        page = re.sub(r'<title>.*?</title>', lambda _: '<title>' + html.escape(title) + '</title>', template)
        values = {'og:title': title, 'twitter:title': title, 'og:description': description, 'twitter:description': description, 'og:url': url}
        def meta(match):
            tag = match.group(0)
            prop = re.search(r'(?:property|name)="([^"]+)"', tag)
            if prop and prop[1] in values:
                tag = re.sub(r'content="[^"]*"', lambda _: 'content="' + html.escape(values[prop[1]], quote=True) + '"', tag)
            return tag
        page = re.sub(r'<meta\b[^>]*>', meta, page)
        page = re.sub(r'<link rel="canonical" href="[^"]*"/?>', lambda _: '<link rel="canonical" href="' + html.escape(url, quote=True) + '"/>', page)
        target = output / 'invite' / identity / 'index.html'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page)
    return len(ids)

def build(base, output, site_url=''):
    base = '/' + base.strip('/') if base.strip('/') else ''
    site_url = site_url.rstrip('/')
    output = Path(output).resolve()
    if output.exists():
        raise SystemExit('Output already exists; choose a new output directory.')
    paths = subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'dist'], cwd=ROOT).decode().split('\0')
    count = 0
    for relative in sorted(set(filter(None, paths))):
        if relative.startswith('dist/vi/mau-thiep/'):
            continue
        source = ROOT / relative
        if not source.is_file():
            continue
        dest = output / public_asset_path(source.relative_to(ROOT / 'dist').as_posix())
        dest.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix in ('.html', '.js', '.css', '.json', '.svg'):
            dest.write_text(rewrite(source.read_text(), base, site_url))
        else:
            shutil.copy2(source, dest)
        count += 1
    personalized = guest_pages(output, site_url, base)
    print(f'Generated {personalized} personalized preview pages')
    (output / '.nojekyll').touch()
    # Unknown invitation links show the cover without navigating to a template route.
    shutil.copy2(output / 'index.html', output / '404.html')
    print(f'Packaged {count} files at {output}, base path: {base or "/"}, site URL: {site_url or "(relative)"}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--output', default='_site')
    parser.add_argument('--site-url', default='', help='Absolute site URL for link previews, e.g. https://example.com')
    args = parser.parse_args()
    build(args.base, args.output, args.site_url)
