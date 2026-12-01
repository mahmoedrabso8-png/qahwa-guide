import re,glob,html,urllib.parse
cfg=open('/tmp/site/assets/affiliate-config.js',encoding='utf8').read()
TAG='zezo0b8-21'
P={a:(b,c) for a,b,c in re.findall(r'"([a-z0-9-]+)": \{ amazon: "([^"]*)", noon: "([^"]*)"',cfg)}
def az(u): return u+('&' if '?' in u else '?')+'tag='+TAG
def nm(pid):
    k=urllib.parse.unquote(P[pid][0].split('k=')[1].split('&')[0]).replace('+',' ')
    for g in (' espresso machine',' coffee machine',' coffee maker',' hand coffee grinder'): k=k.replace(g,'')
    return k
def a(pid,store,txt):
    u=P[pid][0 if store=='amazon' else 1]
    u=az(u) if store=='amazon' else u
    return f'<a href="{html.escape(u,quote=True)}" data-product="{pid}" data-store="{store}" target="_blank" rel="nofollow sponsored noopener">{txt}</a>'
EXTRA={
 'grinders-accessories/home-coffee-corner-setup-saudi.html':['kingrinder-k6','milk-pitcher','hario-v60-kit','wdt-tool','dallah-alarab'],
 'automatic-machines/best-drip-coffee-makers-saudi.html':['xbloom-studio'],
 'comparisons/philips-3300-vs-4300-vs-5500-lattego.html':['philips-4300'],
 'espresso-machines/best-espresso-for-beginners.html':['hibrew-h10b'],
 'espresso-machines/best-small-cafe-food-truck-machines.html':['lelit-bianca'],
 'espresso-machines/review-gemilai-crm3605.html':['hibrew-h10a'],
 'espresso-machines/review-sage-oracle-jet.html':['lelit-bianca'],
 'grinders-accessories/best-v60-pour-over-kit-saudi.html':['xbloom-studio'],
}
for f in glob.glob('/tmp/site/**/*.html',recursive=True):
    rel=f[len('/tmp/site/'):]
    t=open(f,encoding='utf8').read();o=t
    t=re.sub(r'<!--aff-->.*?<!--/aff-->','',t,flags=re.S)
    # inline amazon-only links -> add noon sibling
    def inl(m):
        pid=m.group(1)
        if pid in P and f'data-product="{pid}" data-store="noon"' not in m.group(0)+t[m.end():m.end()+300]:
            return m.group(0)+' | '+a(pid,'noon','نون')
        return m.group(0)
    t=re.sub(r'<a href="#" data-product="([a-z0-9-]+)" data-store="amazon">أمازون</a>',inl,t)
    ex=[p for p in EXTRA.get(rel,[]) if p in P]
    if ex:
        have=set(re.findall(r'data-product="([^"]+)"',t))
        ex=[p for p in ex if p not in have or rel.endswith('home-coffee-corner-setup-saudi.html') and p not in have]
    if ex:
        box='<!--aff--><h2>روابط شراء المنتجات المذكورة</h2><ul>'+''.join(f'<li>{html.escape(nm(p))} — {a(p,"amazon","أمازون")} | {a(p,"noon","نون")}</li>' for p in ex)+'</ul><!--/aff-->\n'
        if '<div class="related-box"' in t: t=t.replace('<div class="related-box"',box+'<div class="related-box"',1)
        else: t=re.sub(r'(\s*</div>\s*</div>\s*</main>)',lambda m:'\n'+box+m.group(1),t,count=1)
    # bake hrefs
    def bake(m):
        s=m.group(0)
        pid=re.search(r'data-product="([^"]+)"',s).group(1);st=re.search(r'data-store="([^"]+)"',s).group(1)
        if pid not in P or st not in('amazon','noon'):return s
        u=P[pid][0 if st=='amazon' else 1]
        if st=='amazon':u=az(u)
        s=re.sub(r'href="[^"]*"','href="'+html.escape(u,quote=True)+'"',s,count=1)
        s=re.sub(r' (?:target|rel)="[^"]*"','',s)
        return s.replace('<a ','<a target="_blank" rel="nofollow sponsored noopener" ',1)
    t=re.sub(r'<a [^>]*data-product="[^"]+"[^>]*>',bake,t)
    if t!=o: open(f,'w',encoding='utf8').write(t)
