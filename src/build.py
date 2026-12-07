#!/usr/bin/env python3
"""Builds the Casa Duna site: src/pages/*.html + src/partials -> *.html in the repo root.
Run:  python3 src/build.py
"""
import re, pathlib, datetime, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'

NAV = ['houses', 'gallery', 'experiences', 'la-ventana', 'rates']

def partial(name):
    return (SRC / 'partials' / f'{name}.html').read_text()

def calendar_html():
    """Our own availability calendar. Booked dates come from data/availability.json,
    which src/fetch_availability.py refreshes from the Google Calendar every hour (see .github/workflows)."""
    return partial('availability')

def build():
    css_js = (ROOT/'assets/site.css').read_bytes() + (ROOT/'assets/site.js').read_bytes()
    version = hashlib.md5(css_js).hexdigest()[:8]
    year = str(datetime.date.today().year)
    for page in sorted((SRC / 'pages').glob('*.html')):
        text = page.read_text()
        m = re.match(r'\s*<!--(.*?)-->\s*', text, re.S)
        meta = dict(line.split(':', 1) for line in m.group(1).strip().splitlines() if ':' in line)
        meta = {k.strip(): v.strip() for k, v in meta.items()}
        body = text[m.end():]
        body = re.sub(r'\{\{>\s*(\w+)\s*\}\}', lambda mm: partial(mm.group(1)), body)
        body = body.replace('{{calendar}}', calendar_html())
        header = partial('header').replace('{{header_class}}', '' if meta.get('header') == 'overlay' else ' site-header--solid')
        for n in NAV:
            header = header.replace('{{cur_%s}}' % n, ' aria-current="page"' if meta.get('nav') == n else '')
        html = partial('head') + header + '<main id="main">\n' + body.strip() + '\n</main>\n' + partial('footer')
        canonical = 'https://casaduna.com/' + ('' if page.stem == 'index' else page.stem + '.html')
        robots = '<meta name="robots" content="%s">\n' % meta['robots'] if meta.get('robots') else ''
        for k, v in {'robots': robots, 'canonical': canonical, 'title': meta['title'], 'description': meta['description'], 'version': version, 'year': year}.items():
            html = html.replace('{{%s}}' % k, v)
        leftover = re.findall(r'\{\{[^}]*\}\}', html)
        if leftover:
            raise SystemExit(f'{page.name}: unfilled placeholders {leftover}')
        (ROOT / page.name).write_text(html)
        print('built', page.name)

if __name__ == '__main__':
    build()
