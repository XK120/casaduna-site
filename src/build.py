#!/usr/bin/env python3
"""Builds the Casa Duna site: src/pages/*.html + src/partials -> *.html in the repo root.
Run:  python3 src/build.py
"""
import re, pathlib, datetime, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'

NAV = ['houses', 'gallery', 'experiences', 'la-ventana', 'rates']

LANGS = {'en': {'pages': 'pages', 'partials': 'partials', 'out': ROOT, 'prefix': '', 'asset': ''},
         'es': {'pages': 'pages-es', 'partials': 'partials-es', 'out': ROOT / 'es', 'prefix': 'es/', 'asset': '../'}}

def partial(name, lang='en'):
    if lang != 'en':
        f = SRC / LANGS[lang]['partials'] / f'{name}.html'
        if f.exists():
            return f.read_text()
    return (SRC / 'partials' / f'{name}.html').read_text()

def url(stem, lang):
    return 'https://casaduna.com/' + LANGS[lang]['prefix'] + ('' if stem == 'index' else stem + '.html')

def build():
    css_js = (ROOT/'assets/site.css').read_bytes() + (ROOT/'assets/site.js').read_bytes()
    version = hashlib.md5(css_js).hexdigest()[:8]
    year = str(datetime.date.today().year)
    stems = {l: {p.stem for p in (SRC / c['pages']).glob('*.html')} for l, c in LANGS.items()}
    for lang, cfg in LANGS.items():
        cfg['out'].mkdir(exist_ok=True)
        for page in sorted((SRC / cfg['pages']).glob('*.html')):
            text = page.read_text()
            m = re.match(r'\s*<!--(.*?)-->\s*', text, re.S)
            meta = dict(line.split(':', 1) for line in m.group(1).strip().splitlines() if ':' in line)
            meta = {k.strip(): v.strip() for k, v in meta.items()}
            body = text[m.end():]
            body = re.sub(r'\{\{>\s*(\w+)\s*\}\}', lambda mm: partial(mm.group(1), lang), body)
            body = body.replace('{{calendar}}', partial('availability', lang))
            header = partial('header', lang).replace('{{header_class}}', '' if meta.get('header') == 'overlay' else ' site-header--solid')
            for n in NAV:
                header = header.replace('{{cur_%s}}' % n, ' aria-current="page"' if meta.get('nav') == n else '')
            stem = page.stem
            # language switcher and hreflang: only link to a twin that exists
            en_href = ('../' if lang == 'es' else '') + ('index.html' if stem == 'index' else stem + '.html') if stem in stems['en'] else ('../index.html' if lang == 'es' else 'index.html')
            es_href = ('' if lang == 'es' else 'es/') + ('index.html' if stem == 'index' else stem + '.html') if stem in stems['es'] else ('index.html' if lang == 'es' else 'es/index.html')
            header = header.replace('{{href_en}}', en_href).replace('{{href_es}}', es_href)
            alts = ''
            if stem in stems['en'] and stem in stems['es'] and not meta.get('robots'):
                alts = ('<link rel="alternate" hreflang="en" href="%s">\n<link rel="alternate" hreflang="es" href="%s">\n<link rel="alternate" hreflang="x-default" href="%s">\n'
                        % (url(stem, 'en'), url(stem, 'es'), url(stem, 'en')))
            html = partial('head', lang) + header + '<main id="main">\n' + body.strip() + '\n</main>\n' + partial('footer', lang)
            robots = '<meta name="robots" content="%s">\n' % meta['robots'] if meta.get('robots') else ''
            for k, v in {'robots': robots + alts, 'canonical': url(stem, lang), 'title': meta['title'], 'description': meta['description'], 'version': version, 'year': year, 'root': '/'}.items():
                html = html.replace('{{%s}}' % k, v)
            if lang == 'es':
                # pages live one folder down, so shared files are one level up
                html = re.sub(r'((?:src|href|poster|data-availability|data-full)=")(assets|images|media|data)/', r'\1../\2/', html)
                html = re.sub(r'url\((["\']?)(images|media)/', r'url(\1../\2/', html)
            leftover = re.findall(r'\{\{[^}]*\}\}', html)
            if leftover:
                raise SystemExit(f'{lang}/{page.name}: unfilled placeholders {leftover}')
            (cfg['out'] / page.name).write_text(html)
            print('built', lang, page.name)

if __name__ == '__main__':
    build()
