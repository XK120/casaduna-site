#!/usr/bin/env python3
"""Builds the Casa Duna site: src/pages/*.html + src/partials -> *.html in the repo root.
Run:  python3 src/build.py
"""
import re, pathlib, datetime, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'

# Paste the public Google Calendar ID here (e.g. abc123@group.calendar.google.com) to show live availability.
CALENDAR_ID = 'fn6env2a99t8oq7354bmem1jug@group.calendar.google.com'
CALENDAR_TZ = 'America/Mazatlan'

NAV = ['houses', 'gallery', 'experiences', 'la-ventana', 'rates']

def partial(name):
    return (SRC / 'partials' / f'{name}.html').read_text()

def calendar_html():
    if CALENDAR_ID:
        from urllib.parse import quote
        src = (f'https://calendar.google.com/calendar/embed?src={quote(CALENDAR_ID)}'
               f'&ctz={quote(CALENDAR_TZ)}&mode=MONTH&showTitle=0&showPrint=0&showTabs=1&showCalendars=0&showTz=0'
               '&wkst=1&bgcolor=%23ffffff&color=%230F5C6B')
        return f'<div class="calendar-frame"><iframe title="Casa Duna availability" src="{src}" loading="lazy"></iframe></div>'
    return ('<div class="calendar-frame calendar-placeholder"><p class="h3" style="margin:0">Availability calendar</p>'
            '<p>The live calendar appears here once the public Casa Duna calendar is connected.</p>'
            '<p><span class="confirm">Waiting for the new public Google Calendar</span></p></div>')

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
        for k, v in {'title': meta['title'], 'description': meta['description'], 'version': version, 'year': year}.items():
            html = html.replace('{{%s}}' % k, v)
        leftover = re.findall(r'\{\{[^}]*\}\}', html)
        if leftover:
            raise SystemExit(f'{page.name}: unfilled placeholders {leftover}')
        (ROOT / page.name).write_text(html)
        print('built', page.name)

if __name__ == '__main__':
    build()
