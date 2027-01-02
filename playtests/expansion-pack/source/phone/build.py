import base64,re,pathlib
r=pathlib.Path(__file__).parent;h=(r/'index.html').read_text()
b=lambda p,m:'data:'+m+';base64,'+base64.b64encode((r/p).read_bytes()).decode()
h=h.replace('url(cinzel-var.woff2)','url('+b('cinzel-var.woff2','font/woff2')+')')
h=re.sub(r'src="(art/\w+\.webp)"',lambda m:'src="'+b(m[1],'image/webp')+'"',h)
h=re.sub(r'url\((sym/\w+\.svg)\)',lambda m:'url('+b(m[1],'image/svg+xml')+')',h)
(r/'out').mkdir(exist_ok=True);(r/'out/index.html').write_text(h);print(len(h))
