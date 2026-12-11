# Genera los íconos de public/ a partir de scripts/icono/icono.svg.
# Uso (desde la raíz del repo): pip install playwright && playwright install chromium && python3 scripts/iconos.py
import os
from playwright.sync_api import sync_playwright
raiz=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
svg=open(os.path.join(raiz,'scripts','icono','icono.svg')).read()
out=os.path.join(raiz,'public')+os.sep
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    for name,size,pad in [('icon-192.png',192,0),('icon-512.png',512,0),('apple-touch-icon.png',180,0),('icon-maskable-512.png',512,0.1)]:
        pg=b.new_page(viewport={'width':size,'height':size})
        inner=int(size*(1-2*pad))
        pg.set_content(f'<html><body style="margin:0;background:#04080d;display:flex;align-items:center;justify-content:center;width:{size}px;height:{size}px">'+svg.replace('<svg ',f'<svg width="{inner}" height="{inner}" ',1)+'</body></html>')
        pg.screenshot(path=out+name,omit_background=False)
    b.close()
print('ok')
