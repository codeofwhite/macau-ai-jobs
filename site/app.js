const $=s=>document.querySelector(s)
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
function link(text,url,cls=''){
  const a=el('a',text+' ↗',cls)
  a.href=url;a.target='_blank';a.rel='noopener'
  return a
}
for(let i=0;i<38;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d','M0 '+(130+i*2)+' C145 '+(130+i*4)+' 145 '+(-130+i*9)+' 305 '+(90+i*2)+' S460 '+(125-i*5)+' 540 '+(40+i*3))
  path.setAttribute('stroke',i%3?'#83e8c9':'#dcffa6')
  path.setAttribute('stroke-dasharray','1.3 4')
  path.setAttribute('stroke-linecap','round')
  path.setAttribute('opacity',.45+i/100)
  path.setAttribute('fill','none')
  $('#wave').append(path)
}
const guides={
student:[
['百度 ACG · 具身模型研發實習','北京 / 上海 · 日常實習','VLA、仿真及真機評估、強化學習。可準備一份從數據採集、訓練到真機失敗分析的項目報告。日常實習計劃一般至少 3 個月，請查單崗條件。','https://talent.baidu.com/jobs/detail/INTERN/a068d8a1-c7cf-4df6-8204-378ad1bbb1d6'],
['字節跳動 Seed · 大模型與機器人','2027 屆校招及實習 · 按畢業月份分流','2026 年 9 月至 2027 年 8 月畢業可查看應屆職位，2027 年 9 月起畢業可查看實習。研究方向包括機器人操作、多模態與強化學習。','https://seed.bytedance.com/zh/blog/bytedance-seed-2027-foundation-model-campus-recruitment-is-now-open-internships-included'],
['微軟亞洲研究院 · 空間智能組','北京 / 上海 · 全職研究實習','接受相關專業碩士生，須獲導師許可並可實習至少 3 個月。方向包括 3D 感知及機器人動作學習，原頁較早，先向團隊確認名額。','https://www.microsoft.com/en-us/research/opportunity/research-intern-for-spatial-intelligence-group/?lang=zh-cn'],
['百度 · 多模態與文檔理解實習','在校生 · 每週至少 4 天','要求線下至少 4 個月。可展示 OCR、視覺模型微調、文檔解析或評測項目，申請前核對地點及到崗日期。','https://talent.baidu.com/jobs/detail/INTERN/e9554cc5-e399-45e2-ad05-11a8d19024e9']],
local:[
['澳門居民招聘專區','勞工事務局 · 橫琴及大灣區','居民定向的求職入口。進入後可用「人工智能」「算法」「机器人」「大模型」搜尋；每個職位的學歷和經驗要求另計。','https://www.dsal.gov.mo/bayarea/zh_cn/text/employment_hengqin.html'],
['中葡經貿中心 × 滴滴出行','限澳門居民 · 2027 屆 · 葡語須達工作水平','國際化金融產品助理看重 AI 產品項目或實習，營運分析方向看重 SQL。核對畢業屆別及葡語能力，公告內有報名二維碼。','https://www.hengqin.gov.cn/macao_zh_hans/hzqgl/dtyw/dtxx/content/post_3967661.html'],
['司法警察局 · 電子證據','往期參考 · 2026 年 5 月開考已結束','曾要求成年澳門永久性居民，接受計算機科學、軟件工程、電腦法證及相關學位。可留意下一輪高級技術員開考，先核對已有學位的專業。','https://www.bo.dsaj.gov.mo/cn/bo/b/link/98649'],
['科技公職與澳大招聘','持續追蹤 · 每日更新','查看公報中的技術職位與澳大研究機會。兩類招聘各有資格要求，永久居民身份不代表自動符合專業或學位要求。','https://codeofwhite.github.io/macau-exams/']]
}
const highlights={
129:'把多模態感知用於抓取點識別及機器人決策。可展示從相機標定、抓取預測到真機閉環的完整實驗，附不同物件和初始位置的成功率。',
132:'偏計算機視覺模型訓練與部署。可展示檢測、分割的精度，以及落地後的推理延遲。',
138:'偏圖像與語音模型的硬件化。可準備同一模型量化前後的精度、延遲和記憶體比較。',
127:'偏傳感器算法評估與硬件協作。可展示標定、誤差分佈及真實場景下的穩定性。',
22:'工作可能分為嵌入式開發與大模型應用。先問清團隊分工及模型開發所佔比例。',
72:'偏端側模型壓縮和硬件協同。可展示在相同硬件上的吞吐、顯存及精度實測，另核對 FPGA 或數字電路要求。',
136:'偏機器人開發套件。準備 ROS 2、傳感器接入或 SLAM 端到端演示。',
122:'偏語音識別、合成和降噪，需核對語音工具鏈經驗。可用不同噪聲水平下的字錯率說明效果。',
116:'偏多模態模型復現、推理優化與評測。可提交可重現的模型基準測試。'
}
const fav=new Set(JSON.parse(localStorage.getItem('favorites')||'[]'))
let jobs=[],active,view='all',previous=0
const mobile=matchMedia('(max-width:740px)')
const fresh=j=>j.experience==='無需經驗'
const master=j=>j.degree==='碩士'
const priority=j=>Number(fresh(j))*100+Number(master(j))*50+Number(j.tags.includes('機器人'))*20+Number(j.tags.includes('大模型'))*10+j.tags.length
function tags(j){
 const row=el('div','','tags')
 for(const x of [j.degree,j.experience,...j.tags])row.append(el('span',x,'tag'+(x==='碩士'||x==='無需經驗'?' good':'')))
 return row
}
function back(){
 $('#board').classList.remove('expanded')
 if(mobile.matches)window.scrollTo(0,previous)
}
function details(j){
 const box=$('#detail')
 box.replaceChildren()
 const head=el('div','','line'),close=el('button','‹ 返回列表','back')
 close.onclick=back
 head.append(el('span',j.kind+' · '+j.seats+' 個空缺','muted'),close)
 box.append(head,el('h2',j.title),el('div',j.company),el('div',j.salary,'pay'),tags(j))
 const facts=el('div','','facts')
 for(const [title,value] of [['工作地點',j.place],['語言要求',j.language],['相關學科',j.subject],['發佈 / 截止',j.published+' / '+(j.deadline||'未列明')]]){
   const one=el('div');one.append(el('small',title),value==='—'?'未列明':value);facts.append(one)
 }
 box.append(facts,el('h3','申請前核對'))
 const reason=master(j)?'要求碩士，在讀可先詢問最遲取得學位的日期。':j.degree.startsWith('學士')?'以學士為學歷門檻，先核對本科專業及全職到崗時間。':'按原文核對所需學位及到崗日期。'
 box.append(el('p',reason+(fresh(j)?'平台未要求工作年資。':'另要求 '+j.experience+' 工作經驗，請確認實習是否計入。')))
 if(j.skills.length)box.append(el('p','技術關鍵詞 · '+j.skills.join('、'),'muted'))
 if(highlights[j.id]) box.append(el('h3','作品集建議'),el('p',highlights[j.id]))
 const buttons=el('div','','actions'),save=el('button',fav.has(j.id)?'★ 已收藏':'☆ 收藏')
 save.onclick=()=>{
   if(fav.has(j.id))fav.delete(j.id);else fav.add(j.id)
   localStorage.setItem('favorites',JSON.stringify([...fav]))
   if(view==='saved')back()
   render()
 }
 buttons.append(link('查看招聘原文',j.url,'primary'),save)
 box.append(buttons)
 box.append(incomeLink(j))
}
function render(){
 for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-pressed',b.dataset.view===view)
 const guide=$('#guide'),board=$('#board')
 board.hidden=!!guides[view]||view==='bay'||view==='benefits'||view==='pay';guide.hidden=!board.hidden
 if(view==='pay'){incomeBoard();return}
 if(view==='benefits'){benefits();return}
 if(view==='bay'){
   campusBoard().catch(error=>{if(view==='bay')guide.textContent='校招列表讀取失敗';console.error(error)})
   return
 }
 if(board.hidden){
  guide.replaceChildren(el('h2',view==='local'?'澳門居民定向機會':'研究實習與畢業招聘'),el('p','人工整理於 2026/12/24 · 請先確認職缺仍開放。此區不計入每日在招數。','note'))
  for(const [title,terms,desc,url] of guides[view]){
    const card=el('article','','guideCard')
    card.append(el('h3',title),el('p',terms,'muted'),el('p',desc),link('查看來源',url))
    guide.append(card)
  }
  return
 }
 const q=$('#board input').value.trim().toLowerCase().replaceAll('机器人','機器人').replaceAll('视觉','視覺').replaceAll('软件','軟件').replaceAll('开发','開發').replaceAll('图像','圖像').replaceAll('硕士','碩士').replaceAll('传感器','傳感器').replaceAll('澳门','澳門').replaceAll('横琴','橫琴')
 const filtered=jobs.filter(j=>(view!=='master'||(fresh(j)&&master(j)))&&(view!=='saved'||fav.has(j.id))&&(!$('#topic').value||j.tags.includes($('#topic').value))&&j.place.includes($('#place').value)&&[j.company,j.title,j.degree,j.subject,j.place,...j.skills,...j.tags].join(' ').toLowerCase().includes(q))
 const order=$('#order').selectedIndex
 filtered.sort((a,b)=>order===1?(b.low??-1)-(a.low??-1):order===2?b.published.localeCompare(a.published):priority(b)-priority(a))
 $('#count').textContent=filtered.length+' 個職位'
 const list=$('#list')
 list.replaceChildren()
 $('#detail').hidden=!filtered.length
 if(!filtered.length){
  list.append(el('p',view==='saved'&&!fav.size?'在職位詳情按 ☆ 收藏，即可在此查看。':'沒有符合條件的職位。'))
  const reset=el('button','顯示全部職位');reset.onclick=()=>change('all');list.append(reset);return
 }
 if(!filtered.includes(active))active=filtered[0]
 for(const j of filtered){
   const btn=el('button','','job'),title=el('div','','line')
   btn.setAttribute('aria-pressed',active===j)
   title.append(el('b',(fav.has(j.id)?'★ ':'')+j.title),el('span',j.salary,'salary'))
   btn.append(title,el('div',j.company+' · '+j.place,'muted'),tags(j))
   btn.onclick=()=>{
     active=j;previous=scrollY
     board.classList.add('expanded')
     render()
     if(mobile.matches)$('#detail').scrollIntoView()
   }
   list.append(btn)
 }
 details(active)
}
function change(next){
 history.replaceState(null,'',next==='pay'?'#income':location.pathname)
 view=next;active=null;$('#board').classList.remove('expanded')
 $('#board input').value=''
 for(const s of document.querySelectorAll('#board select'))s.selectedIndex=0
 render()
}
async function start(){
 const r=await fetch('jobs.json',{cache:'no-store'})
 if(!r.ok)throw Error(r.status)
 const data=await r.json()
 jobs=data.jobs
 const response=await fetch('campus.json',{cache:'no-store'})
 if(!response.ok)throw Error(response.status)
 campusData=await response.json()
 regional=campusData.jobs
 if(location.hash==='#income'||location.hash==='#intern'){
   view='pay'
   if(location.hash==='#intern')group='intern'
 }
 for(const tag of new Set(jobs.flatMap(j=>j.tags)))$('#topic').add(new Option(tag,tag))
 $('#stats').textContent=jobs.length+' 個企業職位　·　'+jobs.filter(j=>master(j)&&fresh(j)).length+' 個要求碩士且無需經驗'
 const old=Date.now()-Date.parse(data.updated)>36*3600000
 $('#stamp').textContent=(old?'更新延遲 · ':'更新於 ')+data.updated.slice(0,16).replace('T',' ')+' 澳門'
 for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>change(b.dataset.view)
 for(const f of document.querySelectorAll('#board input, #board select'))f.oninput=()=>{active=null;render()}
 render()
}
start().catch(e=>{$('#stats').textContent='資料載入失敗，請到 MITIC 核對。';console.error(e)})

