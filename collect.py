import re
import time
import json
from pathlib import Path
from datetime import datetime, timedelta, timezone
import requests
from bs4 import BeautifulSoup

BASE='https://www.mitic.mo/talent/jobs'
TZ=timezone(timedelta(hours=8))
TECH=re.compile(r'演算|算法|大模型|機器人|機械人|具身|人工智|智慧|智能|圖像|視覺|數據|軟件|軟體|開發|程式|嵌入|編譯|傳感|仿真|加速器|自動化|深度學習|機器學習|強化學習|雲端|網絡安全|資訊安全|AI\b|LLM|NLP|NPU|robot|software|data |machine learning|computer vision',re.I)

session=requests.Session()

def get(url):
    time.sleep(1.5)
    try:
        r=session.get(url,timeout=35)
    except requests.ReadTimeout:
        print(f'讀取逾時，5 秒後重試一次 {url}',flush=True)
        time.sleep(5)
        r=session.get(url,timeout=60)
    r.raise_for_status()
    return r.content

def links(html):
    soup=BeautifulSoup(html,'html.parser')
    rows={a['href']:a.find_parent('tr').td.get_text(strip=True) for a in soup.select('tr a[href]') if re.fullmatch(re.escape(BASE)+r'/\d+',a['href'])}
    if not rows:
        raise ValueError('MITIC 職位列表無法解析')
    nxt=soup.find('a',href=re.compile(re.escape(BASE)+r'\?page=\d+$'),string=re.compile('Next'))
    return rows,nxt['href'] if nxt else None

def fields(html):
    s=BeautifulSoup(html,'html.parser')
    return {k.get_text(strip=True): k.find_next_sibling('div').get_text(' ',strip=True)
            for k in s.select('div.grid > div.bg-gray-50')}

import xml.etree.ElementTree as ET

TOPICS = {
 '機器人':r'機器人|機械人|抓取|ROS2|SLAM|導航|運動控制|robot',
 '大模型':r'大模型|多模態|LLM|Transformer|RAG\b|Agent',
 '視覺感知':r'視覺|圖像|傳感器|感知|目標檢測|分割|vision',
 '推理與系統':r'芯片|NPU|編譯器|算子|加速器|量化|FPGA|推理|存儲|SoC\b',
 '語音與語言':r'語音|NLP|語言處理|聲學',
}
SKILLS = 'Python|PyTorch|TensorFlow|Transformer|C\\+\\+|CUDA|Triton|MLIR|NPU|Linux|ROS2|SLAM|FPGA|Verilog|Agent|RAG|RTOS|嵌入式|目標檢測|多模態|圖像分類|分割|抓取點識別|量化|感知|控制|推理|語音識別|視覺|自動駕駛|導航|傳感器融合|芯片|硬件|Kotlin|Unity|分佈式|編譯器'
OUT=Path('site/jobs.json')


def record(code,d):
    title=d['職位名稱']
    text=' '.join([title,d['職務說明'],d['職業技能/專業資格'],d['職位要求']])
    tags=[k for k,v in TOPICS.items() if re.search(v,text,re.I)]
    skills=list(dict.fromkeys(re.findall(SKILLS,text,re.I)))
    deadline=d['截止日期']
    salary=d['薪酬']
    amount=re.search(r'MOP\s*([\d,]+)',salary)
    return dict(id=code,title=title,company=d['企業名稱'],url=BASE+'/'+code,
        degree=d['學歷要求'],experience=d['工作經驗'],language=d['語言要求'],
        subject=d['學科要求'],place=d['工作地點'],kind=d['僱用類型'],seats=d['空缺數'],
        salary=salary,low=int(amount[1].replace(',','')) if amount else None,
        published=datetime.strptime(d['發佈時間'],'%d/%m/%Y %H:%M').date().isoformat(),
        deadline=None if deadline=='—' else datetime.strptime(deadline.split()[0],'%d/%m/%Y').date().isoformat(),
        skills=skills,tags=tags or ['軟件開發'])


def save(jobs,total):
    now=datetime.now(TZ)
    active=[j for j in jobs if not j['deadline'] or j['deadline']>=now.date().isoformat()]
    if not active:
        raise ValueError('本次未取得在招職位，請查驗來源')
    active.sort(key=lambda j:(j['published'],int(j['id'])),reverse=True)
    data=dict(updated=now.isoformat(timespec='minutes'),total=total,jobs=active)
    OUT.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    channel=ET.Element('channel')
    for k,v in dict(title='灣區 AI 企業職位',link='https://codeofwhite.github.io/macau-ai-jobs/',description='MITIC 人工智能與計算機招聘').items():
        ET.SubElement(channel,k).text=v
    for j in active:
        item=ET.SubElement(channel,'item')
        for k,v in dict(title=j['company']+' · '+j['title'],guid=j['url'],link=j['url'],
                        description=' / '.join(j[x] for x in ['place','degree','experience','salary'])).items():
            ET.SubElement(item,k).text=v
    root=ET.Element('rss',version='2.0')
    root.append(channel)
    ET.ElementTree(root).write('site/feed.xml',encoding='utf-8',xml_declaration=True)
    print('目錄',total,'收錄',len(active))


def main():
    url=BASE
    all_jobs={}
    while url:
        page,url=links(get(url))
        all_jobs.update(page)
    jobs=[]
    for link,title in all_jobs.items():
        if TECH.search(title):
            d=fields(get(link))
            if d['狀態']=='招聘中':
                jobs.append(record(link.split('/')[-1],d))
    save(jobs,len(all_jobs))


if __name__=='__main__':
    main()
