#!/usr/bin/env python3
"""Package only Git-included assets and adapt root URLs to GitHub Pages' base path."""
import argparse, html, json, re, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = re.compile(r'''(?<![A-Za-z0-9:/])/(?:_next/|assets/|images/|music/|fonts/|gift-qr/|vendor/|vi/mau-thiep/|(?:invitation-messages|smartphone-runtime|guest-access|guest-manager|invitation-guests|guest-replies|local-runtime|music-player|cover-open|contact-buttons|gift-tabs|rsvp-message|extra-florals|timeline-icons|celebration|cover-design|mobile|wedding-calendar|wedding-details|template-offline|wedding-wishes|wedding-map|wedding-journey|wedding-scene-models|wedding-scene)\.(?:js|css)|(?:wedding-route|wedding-scene|manifest)\.json|opened\.html|favicon\.ico|(?:apple-touch-icon|icon)(?:-\d+)?-v2\.png)''')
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

def social_metadata(page, canonical, image_url):
    """Keep one server-rendered preview block before scripts for link crawlers."""
    values = {}
    for tag in re.findall(r'<meta\b[^>]*>', page, re.I):
        attrs = dict((key.lower(), html.unescape(value)) for key, value in re.findall(r'([\w:-]+)="([^"]*)"', tag))
        key = attrs.get('property', attrs.get('name', ''))
        if key.startswith(('og:', 'twitter:')) and key not in values:
            values[key] = attrs.get('content', '')
    title = values.get('og:title', 'Hồng Sơn ♡ Lan Anh')
    description = values.get('og:description', 'Trân trọng kính mời tới dự lễ thành hôn của Hồng Sơn & Lan Anh · 22–23.01.2027')
    tags = [('property', key, value) for key, value in {
        'og:type': 'website', 'og:site_name': 'Hồng Sơn & Lan Anh',
        'og:title': title, 'og:description': description, 'og:url': canonical,
        'og:locale': 'vi_VN', 'og:image': image_url, 'og:image:url': image_url,
        'og:image:secure_url': image_url, 'og:image:type': 'image/jpeg',
        'og:image:width': '1200', 'og:image:height': '630',
        'og:image:alt': 'Thiệp cưới Hồng Sơn & Lan Anh · 22–23.01.2027',
    }.items()]
    tags += [('name', key, value) for key, value in {
        'description': description, 'twitter:card': 'summary_large_image',
        'twitter:title': title, 'twitter:description': description,
        'twitter:url': canonical, 'twitter:image': image_url,
        'twitter:image:alt': 'Thiệp cưới Hồng Sơn & Lan Anh',
    }.items()]
    def keep_meta(match):
        tag = match[0]
        key = re.search(r'(?:property|name)="([^"]+)"', tag, re.I)
        if re.search(r'\bcharset\s*=', tag, re.I) or (key and (key[1].startswith(('og:', 'twitter:')) or key[1] == 'description')):
            return ''
        return tag
    page = re.sub(r'<meta\b[^>]*>', keep_meta, page, flags=re.I)
    page = re.sub(r'<link\b[^>]*rel="canonical"[^>]*>', '', page, flags=re.I)
    block = '<meta charset="utf-8"/>' + ''.join('<meta ' + kind + '="' + key + '" content="' + html.escape(value, quote=True).replace('\n', '&#10;') + '"/>' for kind, key, value in tags)
    block += '<link rel="canonical" href="' + html.escape(canonical, quote=True) + '"/>'
    return re.sub(r'<head\b[^>]*>', lambda match: match[0] + block, page, count=1, flags=re.I)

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
        preview_title = 'Trân trọng kính mời:\n' + name
        values = {'og:title': preview_title, 'twitter:title': preview_title, 'og:description': description, 'twitter:description': description, 'og:url': url}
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
        page = social_metadata(page, url, (site_url or base) + '/og-invitation-v5.jpg')
        target.write_text(page)
    return len(ids)

CLOUD_URL = 'https://my-wedding-theta-livid.vercel.app'

def hand_off_to_cloud(output, cloud):
    """The guest list lives in MongoDB behind the Vercel app, so GitHub Pages publishes no names:
    old /invite/<uuid>/ links (now 404s) and the manager page redirect to the same paths on Vercel."""
    redirect = ('<script>(function(){var m=location.pathname.match(/\\/invite\\/([\\w-]{1,80})\\/?$/);'
                'if(m)location.replace(' + json.dumps(cloud) + '+"/invite/"+m[1]+"/");})();</script>')
    page = output / '404.html'
    page.write_text(re.sub(r'<head\b[^>]*>', lambda m: m[0] + redirect, page.read_text(), count=1, flags=re.I))
    manager = cloud + '/guest-links.html'
    (output / 'guest-links.html').write_text('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">'
        '<meta http-equiv="refresh" content="0;url=' + html.escape(manager, quote=True) + '"><title>Quản lý khách mời</title>'
        '<p>Trang quản lý khách mời đã chuyển sang <a href="' + html.escape(manager, quote=True) + '">' + html.escape(manager) + '</a>.</p>')

def mobile_media(page):
    """Set native loading hints before browsers discover offscreen images."""
    count = 0
    def image(match):
        nonlocal count
        count += 1
        tag = match.group(0)
        if not re.search(r'\bdecoding=', tag):
            tag = tag.replace('<img', '<img decoding="async"', 1)
        if count > 4 and not re.search(r'\bloading=', tag):
            tag = tag.replace('<img', '<img loading="lazy"', 1)
        return tag
    page = re.sub(r'<img\b[^>]*>', image, page)
    return re.sub(r'<audio\b[^>]*>', lambda m: re.sub(r'preload="[^"]*"', 'preload="none"', m[0]), page)

def build(base, output, site_url='', cloud_url=''):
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
            content = rewrite(source.read_text(), base, site_url)
            dest.write_text(mobile_media(content) if source.suffix == '.html' else content)
        else:
            shutil.copy2(source, dest)
        count += 1
    image = output / 'og-cover.jpg'
    if image.exists():
        shutil.copy2(image, output / 'og-invitation-v5.jpg')
    for filename in ('index.html', 'opened.html'):
        page = output / filename
        if page.exists():
            page.write_text(social_metadata(page.read_text(), (site_url or base) + '/', (site_url or base) + '/og-invitation-v5.jpg'))
    personalized = guest_pages(output, site_url, base)
    print(f'Generated {personalized} personalized preview pages')
    (output / '.nojekyll').touch()
    # Unknown invitation links show the cover without navigating to a template route.
    shutil.copy2(output / 'index.html', output / '404.html')
    if cloud_url:
        hand_off_to_cloud(output, cloud_url.rstrip('/'))
    print(f'Packaged {count} files at {output}, base path: {base or "/"}, site URL: {site_url or "(relative)"}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--output', default='_site')
    parser.add_argument('--site-url', default='', help='Absolute site URL for link previews, e.g. https://example.com')
    parser.add_argument('--cloud-url', default=None, help='Vercel app that holds the guest list (default: CLOUD_URL; pass "" to disable)')
    args = parser.parse_args()
    parser_cloud = args.cloud_url if args.cloud_url is not None else CLOUD_URL
    build(args.base, args.output, args.site_url, parser_cloud)
