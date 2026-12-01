# -*- coding: utf-8 -*-
import re,json,os,shutil,sys,html
sys.path.insert(0,'/tmp/gen')
SEC={'espresso-machines':'مكائن الإسبريسو','automatic-machines':'المكائن الأوتوماتيكية','capsule-turkish':'الكبسولات والقهوة التركية','comparisons':'المقارنات المباشرة (VS)','grinders-accessories':'المطاحن وأدوات الباريستا'}
BAR='''  <div class="disclosure-bar">
    <div class="container">
      بصفتنا شركاء في برنامج أمازون، قد نحصل على عمولة من عمليات الشراء المؤهلة عبر الروابط في هذا الموقع.
    </div>
  </div>'''
e=html.escape
def link(u):
    return '../'+u.strip('/')+'.html'
def body(a):
    sec=a['sec']; slug=a['f'].split('/')[-1]
    o=[]
    o.append('<div class="article-wrapper">')
    o.append(f'  <div class="breadcrumbs"><a href="../index.html">الرئيسية</a> / <a href="index.html">{SEC[sec]}</a> / <span>{e(a["h1"][:70])}</span></div>')
    o.append('  <div class="article-header">')
    o.append(f'    <span class="tag">{e(a["tag"])}</span>')
    o.append(f'    <h1>{e(a["h1"])}</h1>')
    o.append('    <div class="article-meta"><span>آخر تحديث: نوفمبر 2026</span><span>•</span><span>السوق السعودي والخليجي</span></div>')
    o.append(f'    <p>{e(a["intro"])}</p>')
    o.append(f'    <div class="verdict-box"><strong>الخلاصة السريعة:</strong> {e(a["verdict"])}</div>')
    o.append('  </div>')
    o.append('  <div class="article-body">')
    for h,items in a['secs']:
        o.append(f'    <h2>{e(h)}</h2>')
        for it in items:
            if isinstance(it,tuple):
                o.append('    <ul>'+''.join(f'<li>{e(x)}</li>' for x in it[1])+'</ul>')
            else: o.append(f'    <p>{e(it)}</p>')
    o.append('    <div class="pros-cons">')
    o.append('      <div class="pros"><h4>المميزات</h4><ul>'+''.join(f'<li>{e(x)}</li>' for x in a['pros'])+'</ul></div>')
    o.append('      <div class="cons"><h4>العيوب والتحفظات</h4><ul>'+''.join(f'<li>{e(x)}</li>' for x in a['cons'])+'</ul></div>')
    o.append('    </div>')
    for nm,pid in a['buy']:
        o.append(f'    <div class="product-box"><div class="product-box-header"><h3>تحقق من توفر وسعر {e(nm)}</h3><span class="price-pill">السعر متغير: تحقق من المتجر</span></div><div class="cta-row">')
        o.append(f'      <a href="#" data-product="{pid}" data-store="amazon" class="btn btn-amazon">تحقق من السعر في أمازون السعودية</a>')
        o.append(f'      <a href="#" data-product="{pid}" data-store="noon" class="btn btn-noon">تحقق من السعر في نون</a>')
        o.append('    </div></div>')
    o.append('    <h2>الأسئلة الشائعة</h2>')
    for q,ans in a['faq']:
        o.append(f'    <div class="faq-item"><h3>{e(q)}</h3><p>{e(ans)}</p></div>')
    o.append('    <div class="related-box"><h3>مقالات مرتبطة قد تهمك:</h3><ul>'+''.join(f'<li><a href="{link(u)}">{e(t)}</a></li>' for u,t in a['rel'])+'</ul></div>')
    o.append('  </div>')
    o.append('</div>')
    return '\n'.join(o)
def render(a):
    f=a['f']; dst='/tmp/site/'+f
    if os.path.exists(dst): h=open(dst).read()
    else: h=open('/tmp/p5src/'+f).read()
    ft=a['h1']+' | دليل القهوة الخليجي'
    h=re.sub(r'<title>.*?</title>','<title>'+e(ft)+'</title>',h,flags=re.S)
    h=re.sub(r'<meta name="description" content=".*?" />','<meta name="description" content="'+e(a['desc'],quote=True)+'" />',h,flags=re.S)
    ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":t}} for q,t in a['faq']]}
    h=re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "FAQPage".*?</script>','<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',h,flags=re.S)
    h=re.sub(r'<div class="disclosure-bar">.*?</div>\s*</div>',BAR.strip(),h,count=1,flags=re.S)
    h=re.sub(r'<main>.*?</main>','<main>\n'+body(a).replace('\\','\\\\')+'\n  </main>',h,flags=re.S) if False else h[:h.index('<main>')]+'<main>\n'+body(a)+'\n  </main>'+h[h.index('</main>')+7:]
    os.makedirs(os.path.dirname(dst),exist_ok=True)
    open(dst,'w').write(h)
if __name__=='__main__':
    import importlib
    allA=[]
    for m in sys.argv[1:]:
        mod=importlib.import_module(m); allA+=mod.A
    for a in allA: render(a)
    json.dump([{k:a[k] for k in('f','sec','h1','desc','tag')} for a in allA],open('/tmp/gen/meta_'+'_'.join(sys.argv[1:])+'.json','w'),ensure_ascii=False)
    print(len(allA),'rendered')
