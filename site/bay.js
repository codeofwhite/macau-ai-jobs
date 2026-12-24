const regions={
 '广州':'廣州','深圳':'深圳','珠海':'珠海','佛山':'佛山','惠州':'惠州','东莞':'東莞','中山':'中山','江门':'江門','肇庆':'肇慶','香港':'香港','澳门':'澳門'
}
const cityPages=['guangzhou','shenzhen','zhuhai','foshan','huizhou','dongguan','zhongshan','jiangmen','zhaoqing','HongKong','Macao']
const policy=[
 ['澳門青年大灣區職業之路 · 第二期','每月 MOP 5,000，累計上限 MOP 90,000','內地九市及橫琴。申請時不超過 35 歲，持有效或可續期澳門居民證及副學士或以上學歷，2025/01/01 起正式入職，須符合合同工時與僱主要求。實習、兼職不適用。僱主未列入名單仍可先遞交核實。另查股東、曾領資助及原單位續約等限制。申請期 2026/10/30 至 2027/10/31。','https://portal.dsedj.gov.mo/webdsejspace/addon/upload/Upload_viewfile_page.jsp?id=714974','第二期章程 PDF','https://portal.dsedj.gov.mo/webdsejspace/page/pfcp/index.jsp','申請入口'],
 ['廣州 · 南沙','指定實習每月 ¥1,000 ｜ 全日制碩士就業生活補貼每月 ¥2,000','未滿 45 歲、具中國國籍的港澳居民。區組織的港澳青年實習計劃最多補助 6 個月；符合條件的全日制碩士到區就業，生活補貼共 30 個月。全日制專科以上港澳學生來區求職可查最長 15 天免費住宿。財政供養人員及法定機構聘用者不適用，科研崗先查單位性質。','https://www.gzns.gov.cn/zwgk/tzgg/content/post_10951611.html','南沙實施辦法','https://www.gzns.gov.cn/zwgk/zdlyxxgk/jycy/zpxx/','區招聘公告'],
 ['深圳 · 前海','碩士就業補貼每月 ¥4,000，累計最長 3 年','須未滿 45 歲、具中國國籍並符合港澳身份規定。2021/07/01 後首次在合作區就業，核對此前個稅社保記錄、區內用人單位、一年以上勞動合同、申請時社保關係在區內。按批次事後申請，同類政策不重複。現行措施自 2024/07/01 起有效 3 年，畢業後先查續期。一般深圳職位不能直接套用。','https://qh.sz.gov.cn/sygnan/xxgk/xxgkml/zcfg/gfxwj/content/post_11493190.html','前海十二條','https://qh.sz.gov.cn/sygnan/xxgk/xxgkml/rsxx/','前海人事信息'],
 ['珠海 · 橫琴','澳門青年生活補貼，碩士 ¥90,000，學士 ¥60,000，分三年發放','18 至 45 歲澳門居民。合作區用工路徑要求累計合同至少 3 年，在職且連續繳納當地個稅、社保，三筆分別核對 6、18、30 個月。澳門關聯公司路徑另須每年在區工作至少 183 天等。領取期間提升學位可按新標準申請餘下款項。辦法有效至 2029/12/31。','https://www.hengqin.gov.cn/lab/gfxwj/all/content/post_3931634.html','橫琴第十至十二條','https://www.dsal.gov.mo/bayarea/zh_cn/text/employment_hengqin.html','居民招聘專區'],
 ['內地九市 · 在讀可關注','大灣區職場導師計劃','具中國國籍的港澳永久居民，年滿 18 歲、正在攻讀或已取得學士以上學位，有意向或已在九市工作，可留意當地學員招募。省細則港澳青年年齡上限為 45 歲（含）。可獲實習指導與求職推薦，指導津貼發給導師。','https://www.by.gov.cn/ywdt/ztzl/byqygadwqfzghgyxczl/zcgaqnlsfzzc/content/post_10631756.html','廣東實施細則'],
 ['深圳 · 職業之路配套','符合指定計劃者每月 ¥2,000','須參加澳門青年大灣區職業之路資助計劃並按計劃安排在深圳就業，限參加計劃且在深圳就業期間。申請前確認本地受理規則與同類補助限制。','https://hrss.sz.gov.cn/ztfw/jycy/zcfg/szszc/content/post_12635038.html','深圳人社局']
]
function benefits(){
 const g=$('#guide')
 g.replaceChildren(el('h2','澳門居民 · 灣區求職與資助'),el('p','條款核對於 2026/12/24。¥ 為人民幣，MOP 為澳門元。各項單列，未假設可以疊加或已獲批。','note'))
 const filter=el('select')
 filter.setAttribute('aria-label','按地區查看資助')
 for(const name of ['全部地區','廣州 · 南沙','深圳 · 前海','珠海 · 橫琴','其他內地六市'])filter.add(new Option(name))
 const result=el('div')
 g.append(filter,result)
 function show(){
   result.replaceChildren()
   const i=filter.selectedIndex
   for(const [k,[title,amount,terms,url,label,extra,extraLabel]] of policy.entries()){
     if(i && ![0,4,i===4?-1:i,i===2?5:-1].includes(k))continue
     const box=el('article','','guideCard')
     box.append(el('b',title),el('h3',amount),el('p',terms),link(label,url))
     if(extra)box.append(link(extraLabel,extra))
     result.append(box)
   }
 }
 filter.onchange=show;show()
 g.append(el('h2','各市求職入口'),el('p','勞工局就業資訊。九市政策不涵蓋香港、澳門本地工作。','note'))
 const cities=el('div','','cities')
 Object.values(regions).forEach((city,i)=>cities.append(link(city,'https://www.dsal.gov.mo/bayarea/zh_cn/text/employment_shenzhen/article/'+cityPages[i]+'E.html')))
 g.append(cities)
}
async function campusBoard(){
 const g=$('#guide')
 g.replaceChildren(el('p','讀取校招列表…'))
 const response=await fetch('campus.json',{cache:'no-store'})
 if(!response.ok) throw Error(response.status)
 const data=await response.json()
 if(view!=='bay')return
 const now=Date.now(), today=new Date(now+28800000).toISOString().slice(0,10)
 const current=data.jobs.filter(j=>!j.end||j.end>=today)
 const select=el('select')
 select.setAttribute('aria-label','校招城市')
 select.add(new Option('全部地區',''))
 select.add(new Option('南沙校區','南沙'))
 for(const [id,label] of Object.entries(regions))select.add(new Option(label,id))
 const list=el('div')
 g.replaceChildren(el('h2','大灣區校招與研究職位'),el('p',(now-Date.parse(data.updated)>36*3600000?'更新延遲 · ':'更新於 ')+data.updated.slice(0,16).replace('T',' ')+' 澳門時間。公開招聘板線索，須核對校外申請資格、實際地點及截止日。南沙校區不代表必定符合補貼。','note'),select,list)
 function show(){
   const matches=current.filter(j=>!select.value||(select.value==='南沙'?j.source==='南沙校區':j.city===select.value))
   list.replaceChildren(el('p',matches.length+' 條線索','muted'))
   if(!matches.length)list.append(link('查看勞工局各市就業資訊','https://www.dsal.gov.mo/bayarea/zh_cn/text/every_obtain_employment.html'))
   for(const j of matches){
     const card=el('article','','guideCard')
     card.append(el('b',regions[j.city]+' · '+j.source),el('h3',j.title),el('p',j.company),el('div',j.end?j.kind+' · '+j.degree+' · 招聘板截止 '+j.end:'校方編號 '+j.code+' · 申請期及學歷見原文','muted'),link('查看職位',j.url))
     list.append(card)
   }
 }
 select.onchange=show;show()
}
