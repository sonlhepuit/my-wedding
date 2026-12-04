#!/usr/bin/env python3
"""Package only Git-included assets and adapt root URLs to GitHub Pages' base path."""
import argparse, re, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = re.compile(r'''(?<![A-Za-z0-9:/])/(?:_next/|assets/|images/|music/|fonts/|gift-qr/|vendor/|vi/mau-thiep/|(?:local-runtime|music-player|contact-buttons|gift-tabs|rsvp-message|celebration|cover-design|mobile|wedding-calendar|wedding-map)\.(?:js|css)|wedding-route\.json|opened\.html)''')

def rewrite(text, base):
    return ASSET.sub(lambda m: base + m.group(0), text) if base else text

def build(base, output):
    base = '/' + base.strip('/') if base.strip('/') else ''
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
            dest.write_text(rewrite(source.read_text(), base))
        else:
            shutil.copy2(source, dest)
        count += 1
    (output / '.nojekyll').touch()
    # The app rewrites the URL to /vi/mau-thiep/.../demo; serve the cover when that URL is reloaded.
    shutil.copy2(output / 'index.html', output / '404.html')
    print(f'Packaged {count} files at {output}, base path: {base or "/"}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--output', default='_site')
    args = parser.parse_args()
    build(args.base, args.output)
