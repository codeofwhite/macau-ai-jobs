// All comparisons are in CNY. Never infer a contracting company from its brand.
const referenceRate=0.831621
const orgURL='https://portal.dsedj.gov.mo/webdsejspace/page/pfcp/index.jsp?id=706149'
const internURL='https://hrss.sz.gov.cn/ztfw/gaojyzt/jycy/qnjyjhsgbt/'
const leads={
 '一微科技（澳門）一人有限公司':'珠海一微半导体股份有限公司（珠海市，不能據此認定在橫琴）',
 '普強（國際）科技有限公司':'普强时代（珠海横琴）信息技术有限公司',
 '芯潮流 (澳門) 科技一人有限公司':'芯潮流（珠海）科技有限公司'
}
function intern(j){return /實習|实习/.test(j.kind)}
function locationOf(j){return j.place||regions[j.city]+(j.source==='南沙校區'?' · 南沙':'')}
function monthNo(iso){return Number(iso.slice(0,4))*12+Number(iso.slice(5,7))}
function estimate(j,p,offer){
 const place=sites[j.url]||locationOf(j), student=intern(j), notes=[],plans=[],sources=new Set()
 const months=p.months, available=last=>Math.max(0,Math.min(months,monthNo(last)-monthNo(p.start)+1))
 const whole= /全職|全职/.test(j.kind)
 let base=null,reason='未披露可核實的月薪，填入報價後參與排名。'
 const mop=j.salary?.match(/^MOP\s*([\d,]+)\s*[–—-]\s*([\d,]+)$/)
 if(offer){
   const v=offer.amount*(offer.unit==='day'?p.days:offer.unit==='mop'?p.fx:1)
   base=[v,v];reason='自填報價 · '+offer.amount+' '+({day:'人民幣／日 × '+p.days+' 天',mop:'澳門元／月',cny:'人民幣／月'})[offer.unit]
 }else if(mop){
   base=mop.slice(1).map(x=>Number(x.replaceAll(',',''))*p.fx)
   reason='平台薪酬按月換算 · '+j.salary
 }else if(j.perDay){
   base=j.perDay.map(v=>v*p.days);reason='日薪 ¥'+j.perDay.join('–')+' × '+p.days+' 天'
 }else if(j.stipend){
   base=[j.stipend,j.stipend];reason='在讀碩士月薪 ¥'+j.stipend
 }
 const add=(label,low,high=low)=>plans.push({label,low,high})
 if(student){
   notes.push('實習不適用澳門職業之路及深圳配套。只按一個出勤月計。')
   sources.add(0)
   if(j.cohort)notes.push('限 '+j.cohort+' 屆。先確認畢業屆別及實習合同。')
   if(j.housing){
     notes.push('與 IDEA 研究院簽實習合同。非深圳本地大學房補按招聘頁與月薪並列試算，須再確認發放條件。')
     add('企業房補',...j.housing)
   }
   if(j.meal)notes.push('另有美團餐補 ¥'+j.meal+' × '+p.days+' 天＝¥'+j.meal*p.days+'，不計入現金。')
   if(place.includes('深圳'))notes.push('深圳指定實習計劃的補助由接收單位申領，未算作個人收入。')
   if(place.includes('南沙')){notes.push('只有南沙區組織的指定計劃才可申請每月 ¥1,000，最長 6 個月。未核實入選，不計入。');sources.add(1)}
   if(j.url.endsWith('/469606'))notes.push('招聘板標示 6,000–7,999，未列計薪週期。公司名帶橫琴，工作地為深圳。')
 }else if(/橫琴|廣州|深圳|珠海|東莞|中山|佛山|惠州|肇慶|江門/.test(place)){
   const hq=place.includes('橫琴'),sz=place.includes('深圳'),ns=place.includes('南沙')
   const pf=p.start<='2027-10'&&p.start>='2026-11'&&p.road?Math.min(18,available('2029-04')):0
   if(!whole)notes.push('未確認全職僱用，僅模擬簽全職合同後的收入。')
   if(hq&&place.includes('澳門'))notes.push('按橫琴任職試算。只在澳門工作沒有這筆資助。先核實內地簽約方、實際工作地及社保。')
   if(sz&&place.includes('上海'))notes.push('按深圳到崗試算。若分配上海，不享受本表灣區補貼。')
   sources.add(0)
   if(pf){
     add('職業之路',5000*p.fx*pf/months)
     notes.push('職業之路每月 MOP 5,000 × '+pf+' 個月，按比較期均攤。須申請時不超過 35 歲、已有副學士或以上學歷，內地合資格僱主正式聘用，同一僱主至少 60 日，按規定參保。外派、補繳及已領額度會影響金額。')
   }else notes.push(p.road?'起算月已超出第二期申請窗口，未計職業之路。':'已關閉職業之路與其配套。')
   if(sz){
     sources.add(5)
     if(pf&&p.cn)add('職業之路＋深圳配套',(5000*p.fx+2000)*pf/months)
     notes.push('深圳配套每月 ¥2,000，以參加職業之路並按計劃安排在深圳就業為前提。按兩項同時獲批及月份重合估算，不能單領配套。')
     if(!place.includes('前海'))notes.push('只標深圳，未確認前海合作區單位及社保，不計前海。')
   }
   if(hq){
     sources.add(3)
     const n=[6,18,30].filter(m=>m<=available('2029-12')).length
     if(n)add('橫琴生活補貼',n*(p.degree==='master'?30000:20000)/months)
     notes.push('橫琴 18–45 歲。區內合同累計至少 3 年，或符合澳門關聯公司路徑（合同累計至少 1 年、每年在區工作至少 183 天等）。按規定繳費滿 6、18、30 個月分批申請，本期試算 '+n+' 筆，須在有效期內辦理。澳門合同不直接套用職業之路。兩地補貼能否同領未核實，只取較高方案。')
   }
   if(ns){
     sources.add(1)
     const n=available('2029-06')
     if(n&&p.cn){
       add('南沙生活補貼',(p.degree==='master'?2000:1000)*Math.min(30,n)/months)
       if(base)add('南沙薪金補貼',...base.map(v=>Math.min(v*.1,3000)*n/months))
     }
     notes.push('南沙須未滿 45 歲及具中國國籍。生活補貼要求全日制學歷，最多 30 個月；薪金補貼為月薪 10%，每月上限 ¥3,000。僅算至政策到期前的完整月份。財政供養人員及法定機構聘用者不適用。校區未能證明合資格，各方案不相加。')
   }
   if(place.includes('前海')){
     sources.add(2)
     const n=available('2027-06')
     if(n&&p.cn)add('前海就業補貼',(p.degree==='master'?4000:3000)*n/months)
     notes.push('前海只算現行有效期至 2027 年 6 月。須符合首次就業、合同及區內社保等條件。同類不重複，其他津貼不併計。')
   }
   if(leads[j.company])notes.push('教青局名錄有近名企業 '+leads[j.company]+'。與招聘公司名稱不同，不能視為同一僱主。')
   else notes.push('尚未確認簽約主體列入資助名錄。未列名單仍可提交核實。')
 }else notes.push('工作地不在內地九市或橫琴，未計本表內地就業資助。')
 const best=plans.sort((a,b)=>b.low-a.low)[0]
 const extra=p.include&&best?[best.low,best.high]:[0,0]
 return {base,reason,notes,plans,sources,extra,total:base&&base.map((v,i)=>v+extra[i]),selected:p.include&&best?best.label:'只計薪資'}
}

const sites=JSON.parse(localStorage.getItem('work-sites')||'{}')
const quotes=JSON.parse(localStorage.getItem('private-offers')||'{}')
const params={fx:referenceRate,days:20,start:'2027-07',months:12,degree:'master',include:true,cn:true,road:true}
let campusData,regional=[],group='all',search=''
function amount(values){
 if(!values)return '薪酬待核'
 return '¥'+[...new Set(values.map(x=>Math.round(x).toLocaleString('en-US')))].join('–')
}
function describe(j,c){
 const wrap=el('div','','breakdown')
 const place=locationOf(j)
 if(!intern(j)&&/深圳|橫琴|廣州/.test(place)){
   const pick=el('select')
   pick.setAttribute('aria-label','實際工作地')
   pick.add(new Option('按招聘地點試算',''))
   const choices=place.includes('深圳')?['深圳','深圳前海']:place.includes('橫琴')?['橫琴']:['廣州','廣州南沙']
   if(place.includes('澳門'))choices.push('澳門')
   if(place.includes('上海'))choices.push('上海')
   for(const site of choices)pick.add(new Option(site,site))
   pick.value=sites[j.url]||''
   pick.onchange=()=>{
     if(pick.value)sites[j.url]=pick.value
     else delete sites[j.url]
     localStorage.setItem('work-sites',JSON.stringify(sites))
     drawRows(j.url)
   }
   wrap.append(el('b','確認工作地後重算 '),pick)
 }
 wrap.append(el('p',c.reason))
 if(c.plans.length){
   wrap.append(el('b',intern(j)?'可另計的企業津貼':'各方案月均增量 · 不跨行相加'))
   for(const plan of c.plans){
     const line=el('div','','line')
     line.append(el('span',plan.label),el('b','+'+amount([plan.low,plan.high])))
     wrap.append(line)
   }
 }
 for(const note of c.notes)wrap.append(el('p',note,'muted'))
 const refs=el('div','','refs')
 for(const i of c.sources)refs.append(link(policy[i][0],policy[i][3]))
 if(intern(j)&&locationOf(j).includes('深圳'))refs.append(link('深圳實習補助對象',internURL))
 if(!intern(j)&&c.sources.has(0))refs.append(link('教青局僱主名錄',orgURL))
 refs.append(link('招聘原文',j.url))
 wrap.append(refs)
 return wrap
}
function offerForm(j){
 const form=el('form','','offer'),value=el('input'),unit=el('select')
 value.type='number';value.step='0.01';value.min='0';value.max='10000000';value.required=true
 value.placeholder='自填稅前薪酬';value.setAttribute('aria-label','自填稅前薪酬')
 unit.setAttribute('aria-label','計薪方式')
 unit.add(new Option('人民幣／月','cny'));unit.add(new Option('澳門元／月','mop'))
 if(intern(j))unit.add(new Option('人民幣／日','day'))
 if(quotes[j.url]){unit.value=quotes[j.url].unit;value.value=quotes[j.url].amount}
 const clear=el('button','清除');clear.type='button'
 function update(){
   localStorage.setItem('private-offers',JSON.stringify(quotes))
   drawRows(j.url)
 }
 clear.onclick=()=>{delete quotes[j.url];update()}
 form.onsubmit=e=>{e.preventDefault();quotes[j.url]={amount:value.valueAsNumber,unit:unit.value};update()}
 form.append(value,unit,el('button','套用並排序','primary'),clear)
 return form
}
function incomeLink(j){
 const c=estimate(j,params,quotes[j.url])
 const b=el('button',(c.total?'試算 '+amount(c.total)+'／月':'填薪試算')+' · 查看補貼及排序 ↗','check')
 b.onclick=()=>{group='all';search='';change('pay');drawRows(j.url)}
 return b
}
function drawRows(open){
 const target=$('#payRows')
 $('#basis').textContent='全職按 '+params.start+' 月初入職及申請，連續工作 '+params.months+' 個月。1 澳門元 ≈ '+params.fx+' 元人民幣。'
 target.replaceChildren()
 const now=new Date(Date.now()+28800000).toISOString().slice(0,10)
 const rows=[...jobs,...regional].filter(j=>!j.end||j.end>=now).filter(j=>{
    if(group==='intern'&&!intern(j)||group==='full'&&intern(j)||group==='entry'&&!(j.experience==='無需經驗'&&master(j)))return false
    return [j.title,j.company,locationOf(j),j.source].join(' ').toLowerCase().includes(search.toLowerCase())
 }).map(j=>({j,c:estimate(j,params,quotes[j.url])}))
 rows.sort((a,b)=>(b.c.total?.[0]??-1)-(a.c.total?.[0]??-1)||(b.c.total?.[1]??-1)-(a.c.total?.[1]??-1))
 const known=rows.filter(x=>x.c.total).length
 target.append(el('p',known+' 個可比較 · '+(rows.length-known)+' 個薪酬待核（自填後參排）','muted'))
 let rank=0,last=-1
 rows.forEach(({j,c},index)=>{
   const row=el('details','','payRow'),top=el('summary')
   if(c.total&&c.total[0]!==last){rank=index+1;last=c.total[0]}
   const name=el('div'),pay=el('div','','result')
   name.append(el('b',j.title),el('div',j.company+' · '+(sites[j.url]||locationOf(j)),'muted'))
   const role=intern(j)?'實習'+(j.cohort?' · 限 '+j.cohort+' 屆':''):j.source==='南沙校區'?'科研／技術 · 聘用方式待核':j.kind
   if(j.end)name.append(el('div','招聘板截止 '+j.end,'muted'))
   if(j.experience)name.append(el('span',j.experience,'tag'))
   name.append(el('span',role,'tag'),el('span',c.selected,'tag good'))
   pay.append(el('b',amount(c.total)),el('div',c.base?'底薪 '+amount(c.base)+(c.extra[1]?' ＋ '+amount(c.extra):''):'點開填入報價','muted'))
   top.append(el('span',c.total?String(rank).padStart(2,'0'):'—','num'),name,pay)
   row.append(top,describe(j,c),offerForm(j))
   target.append(row)
   if(open===j.url){row.open=true;requestAnimationFrame(()=>row.scrollIntoView({block:'start'}))}
 })
}
function incomeBoard(){
 const g=$('#guide')
 g.replaceChildren($('#payTemplate').content.cloneNode(true))
 g.prepend(el('div',$('#stamp').textContent+' · 校招資料 '+campusData.updated.slice(0,16).replace('T',' '),'muted'))
 const form=$('#settings')
 for(const field of form.elements){
   if(!field.name)continue
   if(field.name==='includeMode')field.value=params.include?'yes':'no'
   else if(field.type==='checkbox')field.checked=params[field.name]
   else field.value=params[field.name]
 }
 form.onsubmit=e=>e.preventDefault()
 form.onchange=()=>{
   if(!form.reportValidity())return
   for(const f of form.elements)if(f.name==='includeMode')params.include=f.value==='yes';else if(f.name)params[f.name]=f.type==='checkbox'?f.checked:['fx','days','months'].includes(f.name)?Number(f.value):f.value
   drawRows()
 }
 $('#payGroup').value=group
 $('#payGroup').onchange=e=>{group=e.target.value;history.replaceState(null,'',group==='intern'?'#intern':'#income');drawRows()}
 $('#paySearch').value=search
 $('#paySearch').oninput=e=>{search=e.target.value.trim();drawRows()}
 drawRows()
}

