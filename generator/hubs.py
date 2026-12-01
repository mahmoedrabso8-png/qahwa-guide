# -*- coding: utf-8 -*-
import sys,re,html
sys.path.insert(0,'/tmp/gen')
import data1,data2,data3,data4,data5,data6
A=data1.A+data2.A+data3.A+data4.A+data5.A+data6.A
e=lambda s:html.escape(s)
SECN={'espresso-machines':'مكائن الإسبريسو المنزلية والتجارية','automatic-machines':'المكائن الأوتوماتيكية والقهوة الباردة','capsule-turkish':'الكبسولات والتركية والقهوة السعودية','comparisons':'المقارنات المباشرة (VS)','grinders-accessories':'المطاحن وأدوات الباريستا والوصفات'}
def desc(a): 
    d=a['desc']; return d if len(d)<=140 else d[:137].rsplit(' ',1)[0]+'...'
# hubs
for sec in SECN:
    p=f'/tmp/site/{sec}/index.html'; h=open(p).read()
    cards=''
    for a in A:
        if a['sec']!=sec: continue
        url='/'+a['f'][:-5]
        if f'href="{url}"' in h: continue
        cards+=f'''        <article class="article-card">
          <div><span class="tag">{e(a['tag'])}</span><h3><a href="{url}">{e(a['h1'])}</a></h3><p>{e(desc(a))}</p></div>
          <div class="card-footer"><span>دليل محدّث 2026</span><a href="{url}">اقرأ المقال ←</a></div>
        </article>
'''
    if cards:
        i=h.rindex('</article>')+len('</article>\n')
        h=h[:i]+cards+h[i:]
    n=h.count('<article class="article-card"')
    h=re.sub(r'\((\d+) مقالاً\)',f'({n} مقالاً)',h,count=1)
    h=re.sub(r'(<meta[^>]*content=")\d+( (?:دليلاً|دليل|مواجهة))',lambda m:m.group(1)+str(n)+m.group(2),h)
    h=re.sub(r'(<p>)\d+( (?:دليلاً|دليل|مواجهة))',lambda m:m.group(1)+str(n)+m.group(2),h)
    open(p,'w').write(h); print(sec,n)
    globals().setdefault('N',{})[sec]=n
# home
p='/tmp/site/index.html'; h=open(p).read()
cards=''
for a in A:
    url='/'+a['f'][:-5]
    if f'href="{url}"' in h: continue
    cards+=f'''      <article class="article-card" data-cat="{a['sec']}">
        <div>
          <span class="tag">{e(a['tag'])}</span>
          <h3><a href="{url}">{e(a['h1'])}</a></h3>
          <p>{e(desc(a))}</p>
        </div>
        <div class="card-footer">
          <span>{SECN[a['sec']]}</span>
          <a href="{url}">اقرأ الدليل ←</a>
        </div>
      </article>
'''
if cards:
    i=h.rindex('</article>')+len('</article>\n')
    h=h[:i]+cards+h[i:]
tot=h.count('<article class="article-card"')
print('home cards',tot)
h=h.replace('75 دليلاً ومقارنة',f'{tot} دليلاً ومقارنة').replace('75 دليلاً ومراجعة',f'{tot} دليلاً ومراجعة').replace('(75 مقالاً ومقارنة',f'({tot} مقالاً ومقارنة').replace('id="visible-count">75<',f'id="visible-count">{tot}<').replace('الكل (75)',f'الكل ({tot})')
nm=N
for sec,old in (('espresso-machines','الإسبريسو'),('automatic-machines','الأوتوماتيكية'),('capsule-turkish','الكبسولات'),('comparisons','المقارنات VS'),('grinders-accessories','المطاحن والأدو')):
    h=re.sub(r'(data-filter="'+sec+r'"[^>]*>[^<(]*)\(\d+\)',lambda m:m.group(1)+f'({nm[sec]})',h)
    h=re.sub(r'(href="/'+sec+r'//?" class="silo-card">.*?<h3>[^<(]*)\(\d+\)',lambda m:m.group(1)+f'({nm[sec]})',h)
h=re.sub(r'<p>18 مواجهة','<p>'+str(nm['comparisons'])+' مواجهة',h)
open(p,'w').write(h)
