"""Read HKUST(GZ)'s public non-faculty job index, following the school's Apply links."""
from datetime import datetime, date
import json
from pathlib import Path
import re
from collect import TZ, get

URL='https://infh.hkust-gz.edu.cn/wp-json/university/v1/zpHubList'
MATCH=re.compile(r'算法|智能化|视觉|嵌入式|前后端|IoT|机器人|robot|计算机|机器学习|深度学习|大模型|人工智能|machine learning|computer vision|data science|AI\b',re.I)

def vacancies(data, now):
    all_roles=[r for h in data['data'] for r in h['zpCareerList'] if r['jobType']==0]
    if not all_roles:
        raise ValueError('校方招聘列表為空')
    result=[]
    for r in all_roles:
        title=r['postNameCh'].strip()
        if not MATCH.search(title) or re.search('Officer \\(111|Administrative Officer|行政专员|Secretary',title,re.I):
            continue
        if not r['onlineDate']<=now<r['offlineDate']:
            continue
        if r['source']==0:
            url=f"https://sc.hotjob.cn/wt/HKUSTGZ/web/index/webPositionN310!getOnePosition?postId={r['postId']}&recruitType={r['recruitType']}&brandCode=1&importPost=0&columnId=2"
        else:
            url=f"https://career.hkust-gz.edu.cn/en/job-detail?jobId={r['id']}"
        result.append(dict(title=title,code=r['jobid'],url=url,start=r['onlineDate'][:10],city='广州',company='香港科技大學（廣州）',source='南沙校區',end=None))
    return sorted(result,key=lambda r:r['start'],reverse=True)


from bs4 import BeautifulSoup

KEYS=['算法','机器人','大模型','人工智能','港澳','前海','实习','AI','开发实习','算法实习']
BOARD='https://career.cuhk.edu.cn'
CITIES='广州 深圳 珠海 佛山 惠州 东莞 中山 江门 肇庆 香港 澳门'.split()


def postings(html,today):
    page=BeautifulSoup(html,'html.parser')
    if not page.select_one('input[name=title_type]'):
        raise ValueError('校招檢索頁不可用')
    for a in page.select('.sousuo_list_xx a.f18'):
        row=a.find_parent('li')
        end=row.select_one('.sousuo_span2').get_text(strip=True).split('：')[-1]
        if datetime.fromisoformat(end).date()<today:
            continue
        area,kind,degree=[x.strip() for x in a.parent.div.get_text(strip=True).split('｜')]
        city=next((x for x in CITIES if x in area),None)
        title=a.get_text(strip=True)
        start=row.select_one('.sousuo_span1').get_text(strip=True).split('：')[-1]
        if ('实习' in title or kind=='实习') and (today-date.fromisoformat(start)).days>365:
            continue
        if not city or not re.search(r'机器人|算法|智能|大模型|(?<![a-z])AI(?![a-z])|软件|机器学习|视觉|开发|嵌入式|数据|计算机|感知|港澳青年|澳门居民',title,re.I):
            continue
        if re.search('比赛|挑战赛|仅限香港|香港青年',title):
            continue
        yield dict(title=title,city=city,source='港中深招聘板',url=BOARD+a['href'],
                   company=row.select_one('.sousuo_list_com').get_text(strip=True),
                   start=start,
                   end=end,kind='实习' if '实习' in title else kind,degree=degree)


def intern_pay(html):
    text=BeautifulSoup(html,'html.parser').get_text(' ',strip=True)
    if '工作内容描述' not in text:
        raise ValueError('實習詳情不可讀')
    desc=re.sub(r'\s+','',text.split('工作内容描述',1)[1])
    day=re.search(r'日薪(\d+)[-–至](\d+)元/天',desc)
    if day:
        return dict(perDay=[int(x) for x in day.groups()])
    masters=re.search(r'硕士[：:](\d+)元?/月',desc)
    if masters:
        result=dict(stipend=int(masters[1]))
        if '房补：1000-2000/月，非深圳本地大学享有' in desc:
            result['housing']=[1000,2000]
        if '餐补每天50打入美团账户' in desc:
            result['meal']=50
        cohort=re.search(r'(20\d\d)届本科及以上',desc)
        if cohort:
            result['cohort']=cohort[1]
        return result
    return {}


def save(data, pages):
    now=datetime.now(TZ)
    jobs=vacancies(data,now.strftime('%Y-%m-%d %H:%M:%S'))
    board={j['url']:j for page in pages for j in postings(page,now.date())}
    for job in board.values():
        if job['kind']=='实习':
            job.update(intern_pay(get(job['url'])))
    jobs.extend(sorted(board.values(),key=lambda j:j['start'],reverse=True))
    print('灣區校招與科研',len(jobs))
    Path('site/campus.json').write_text(json.dumps(dict(updated=now.isoformat(timespec='minutes'),jobs=jobs),ensure_ascii=False,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':
    save(json.loads(get(URL)),[get(BOARD+'/job/search?domain=careercuhk&title_type=1&title='+key) for key in KEYS])
