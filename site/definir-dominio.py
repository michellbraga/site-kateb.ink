#!/usr/bin/env python3
"""Troca o domínio provisório em index.html, robots.txt, sitemap.xml e .htaccess.
Uso: python3 definir-dominio.py https://www.katinktattoo.com.br   (sem barra no final)"""
import sys, pathlib
if len(sys.argv) != 2 or not sys.argv[1].startswith('http'):
    sys.exit(__doc__)
url = sys.argv[1].rstrip('/'); host = url.split('//', 1)[1]
for n in ('index.html', 'robots.txt', 'sitemap.xml', '.htaccess'):
    p = pathlib.Path(__file__).parent / n
    t = p.read_text(encoding='utf-8')
    t = t.replace('https://www.SEU-DOMINIO.com.br', url).replace('https://SEU-DOMINIO.com.br', url).replace('SEU-DOMINIO.com.br', host.replace('www.', '', 1))
    p.write_text(t, encoding='utf-8')
print('Domínio definido:', url)
