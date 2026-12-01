import re,glob,os,json,html as H
from PIL import Image,ImageDraw,ImageFont
B='https://qahwa.maelumatii.com'
DATE='2026-11-30'
SITE='دليل القهوة الخليجي'
SEC={'espresso-machines':'مكائن الإسبريسو','automatic-machines':'المكائن الأوتوماتيكية','capsule-turkish':'الكبسولات والقهوة التركية','comparisons':'المقارنات المباشرة (VS)','grinders-accessories':'المطاحن وأدوات الباريستا'}
def url(p):
    if p=='index.html': return B+'/'
    if p.endswith('/index.html'): return B+'/'+p[:-11]+'/'
    return B+'/'+p[:-5]
def path(p): return url(p)[len(B):]
# images
os.makedirs('assets',exist_ok=True)
im=Image.new('RGB',(1200,630),'#3b2415');d=ImageDraw.Draw(im)
d.rectangle([0,540,1200,630],fill='#c9a36a')
d.rounded_rectangle([430,170,730,420],radius=40,fill='#f5e9d8');d.ellipse([700,230,840,350],outline='#f5e9d8',width=26)
d.rectangle([380,420,780,445],fill='#f5e9d8')
for x in (500,580,660):d.rounded_rectangle([x,90,x+16,150],radius=8,fill='#c9a36a')
f=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',46) if os.path.exists('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf') else ImageFont.load_default()
d.text((600,560),'qahwa.maelumatii.com',font=f,fill='#3b2415',anchor='mm')
im.save('assets/og-image.png',optimize=True)
ic=Image.new('RGBA',(64,64),'#3b2415');di=ImageDraw.Draw(ic)
di.rounded_rectangle([14,22,42,50],radius=6,fill='#f5e9d8');di.ellipse([38,28,56,46],outline='#f5e9d8',width=4);di.rectangle([10,50,48,54],fill='#c9a36a')
ic.save('favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
# about
t=open('about.html',encoding='utf8').read()
if 'كيف نعمل' not in t:
    add='''<h2>كيف نعمل</h2>
<p>نكتب المراجعات والمقارنات اعتماداً على المواصفات المنشورة في صفحات الشركات المصنّعة ومواقع المتاجر، وعلى أدلة الاستخدام الرسمية. لا ندّعي أننا جرّبنا كل مكينة بأنفسنا، ولا نعرض نتائج اختبار عملي إلا إذا ذكرنا ذلك صراحة.</p>
<ul>
  <li><strong>المصادر:</strong> مواصفات الشركات المصنّعة وأدلة المستخدم. إذا لم نتأكد من معلومة نتجنب ذكرها أو نطلب منك التحقق منها لدى المتجر.</li>
  <li><strong>الأسعار:</strong> لا ننشر أسعاراً ثابتة لأنها تتغير بين المتاجر والعروض. تحقق من السعر الحالي في المتجر قبل الشراء.</li>
  <li><strong>الترشيحات:</strong> هي رأي تحريري مبني على المواصفات والفئة السعرية، وليست ترتيباً للمبيعات.</li>
  <li><strong>الروابط التجارية:</strong> بعض الروابط روابط إحالة قد نكسب منها عمولة دون تكلفة إضافية عليك. التفاصيل في <a href="/affiliate-disclosure">إفصاح الأفلييت</a>.</li>
  <li><strong>التصحيح:</strong> إذا وجدت خطأً في مواصفات أو معلومة، راسلنا عبر صفحة <a href="/contact">اتصل بنا</a> وسنراجعها.</li>
</ul>
'''
    t=t.replace('\n      </div>\n    </div>\n    \n  </main>',add+'\n      </div>\n    </div>\n    \n  </main>',1)
    assert 'كيف نعمل' in t
    open('about.html','w',encoding='utf8').write(t)
pages=sorted(glob.glob('**/*.html',recursive=True))
pages=[p for p in pages if p!='404.html']
# 404
open('404.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>الصفحة غير موجودة | دليل القهوة الخليجي</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/assets/style.css" />
</head>
<body>
  <main>
    <div class="article-wrapper">
      <div class="article-header"><h1>الصفحة غير موجودة (404)</h1></div>
      <div class="article-body">
        <p>الرابط الذي فتحته غير موجود أو تم نقله. يمكنك العودة إلى <a href="/">الصفحة الرئيسية</a> أو تصفح الأقسام:</p>
        <ul>
          <li><a href="/espresso-machines/">مكائن الإسبريسو</a></li>
          <li><a href="/automatic-machines/">المكائن الأوتوماتيكية</a></li>
          <li><a href="/capsule-turkish/">الكبسولات والقهوة التركية</a></li>
          <li><a href="/comparisons/">المقارنات المباشرة</a></li>
          <li><a href="/grinders-accessories/">المطاحن وأدوات الباريستا</a></li>
        </ul>
      </div>
    </div>
  </main>
</body>
</html>
''')
def strip(s): return H.unescape(re.sub(r'<[^>]+>','',s)).strip()
def resolve(p,h):
    m=re.match(r'^([^#?]*)((?:[#?].*)?)$',h);u,rest=m.group(1),m.group(2)
    base=os.path.dirname(p)
    q=os.path.normpath(os.path.join(base,u)) if not u.startswith('/') else u.lstrip('/')
    q=q.replace('\\','/')
    if q=='.' : q='index.html'
    return q,rest
for p in pages:
    t=open(p,encoding='utf8').read()
    # strip old injected
    t=re.sub(r'\s*<!--seo-->.*?<!--/seo-->','',t,flags=re.S)
    # links
    def rl(m):
        h=m.group(1)
        if re.match(r'^(https?:|mailto:|tel:|#|/)',h) or '.html' not in h: return m.group(0)
        q,rest=resolve(p,h)
        if not q.endswith('.html') or q=='404.html': return m.group(0)
        pp=path(q)
        return 'href="'+pp+rest+'"'
    t=re.sub(r'href="([^"]*)"',rl,t)
    # tables
    h2s=[(m.start(),strip(m.group(1))) for m in re.finditer(r'<h[23][^>]*>(.*?)</h[23]>',t,flags=re.S)]
    used={};n=[0]
    def tw(m):
        n[0]+=1
        lab=None
        for pos,tx in h2s:
            if pos<m.start(): lab=tx
        lab='جدول: '+lab if lab else 'جدول مقارنة'
        used[lab]=used.get(lab,0)+1
        if used[lab]>1: lab+=f' ({used[lab]})'
        return f'<div class="table-wrap" tabindex="0" role="region" aria-label="{H.escape(lab,quote=True)}">'
    t=re.sub(r'<div class="table-wrap"(?: [^>]*)?>',tw,t)
    title=strip(re.search(r'<title>(.*?)</title>',t,flags=re.S).group(1))
    dm=re.search(r'<meta name="description" content="([^"]*)"',t)
    desc=H.unescape(dm.group(1)) if dm else title
    h1m=re.search(r'<h1[^>]*>(.*?)</h1>',t,flags=re.S);h1=strip(h1m.group(1)) if h1m else title
    u=url(p)
    isart=p.split('/')[0] in SEC and not p.endswith('index.html')
    isidx=p=='index.html'
    q=lambda s:H.escape(s,quote=True)
    seo=['<!--seo-->',f'<link rel="canonical" href="{u}" />','<link rel="icon" href="/favicon.ico" sizes="any" />']
    if p=='extra-articles-index.html': seo.append('<meta name="robots" content="noindex,follow" />')
    seo+= [f'<meta property="og:type" content="{"article" if isart else "website"}" />',f'<meta property="og:site_name" content="{SITE}" />','<meta property="og:locale" content="ar_AR" />',
      f'<meta property="og:title" content="{q(title)}" />',f'<meta property="og:description" content="{q(desc)}" />',f'<meta property="og:url" content="{u}" />',
      f'<meta property="og:image" content="{B}/assets/og-image.png" />','<meta property="og:image:width" content="1200" />','<meta property="og:image:height" content="630" />',f'<meta property="og:image:alt" content="{SITE}" />',
      '<meta name="twitter:card" content="summary_large_image" />',f'<meta name="twitter:title" content="{q(title)}" />',f'<meta name="twitter:description" content="{q(desc)}" />',f'<meta name="twitter:image" content="{B}/assets/og-image.png" />']
    org={"@type":"Organization","name":SITE,"url":B+'/',"logo":{"@type":"ImageObject","url":B+'/assets/og-image.png'}}
    ld=[]
    if isidx:
        ld.append({"@context":"https://schema.org","@graph":[dict(org,**{"@id":B+'/#org'}),{"@type":"WebSite","@id":B+'/#site',"url":B+'/',"name":SITE,"inLanguage":"ar","publisher":{"@id":B+'/#org'}}]})
    if isart:
        ld.append({"@context":"https://schema.org","@type":"Article","headline":h1,"description":desc,"inLanguage":"ar","dateModified":DATE,"mainEntityOfPage":u,"image":B+'/assets/og-image.png',"author":{"@type":"Organization","name":SITE,"url":B+'/'},"publisher":org})
    if p.split('/')[0] in SEC:
        sec=p.split('/')[0];items=[("الرئيسية",B+'/'),(SEC[sec],B+'/'+sec+'/')]
        if isart: items.append((h1,u))
        ld.append({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n_,"item":l} for i,(n_,l) in enumerate(items)]})
    for x in ld: seo.append('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>')
    seo.append('<!--/seo-->')
    t=t.replace('</head>','  '+'\n  '.join(seo)+'\n</head>',1)
    open(p,'w',encoding='utf8').write(t)
# app.js links
a=open('assets/app.js',encoding='utf8').read()
a=re.sub(r'link: "([a-z0-9/-]+)\.html"',lambda m:'link: "/'+m.group(1)+'"',a)
open('assets/app.js','w',encoding='utf8').write(a)
# sitemap
sp=[p for p in pages if p!='extra-articles-index.html']
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{url(p)}</loc><lastmod>{DATE}</lastmod></url>\n' for p in sp)+'</urlset>\n')
open('_headers','w').write('''/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()

/assets/*
  Cache-Control: public, max-age=86400
''')
print(len(pages),len(sp))
