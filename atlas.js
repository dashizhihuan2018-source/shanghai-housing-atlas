'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const cases={
 cao:{title:'曹家渡 9A-20',type:'高层双组团',date:'2024.10.25',area:'18,501.78',far:'2.68',gfa:'49,584.77',volume:'49,230.33',tag:'C050301',count:4,
 plan:'https://www.jingan.gov.cn/zmhd/007008/007008001/20241025/aaee3a9f-699b-4d8c-9dbf-14f02724d43e.html',
 land:'7eb1b605-1dfd-457a-9562-129056b7d449/0',price:'https://www.shanghai.gov.cn/nw4411/20240915/be0cbc06e7bc4666923002abbeb5e5af.html',context:'上海市政府报道成交楼板价约 11.41 万元/㎡。',
 note:'固定 1 号住宅与 4 号配套，重排 2、3、5、6 号住宅。2、3、5 号按等宽分段高度近似，公共通道及入口合并为示意禁建带。未单列附属用房及架空层。试算朝向 21°，退界 3 米、排距 18 米、侧距 6 米。',
 trade:'曹家渡的两组住宅在地块转折处衔接。R5 将南墙连续日照达到一小时的点位占比从 R4 的 97.3% 提高到 99.3%，共同室外点日照覆盖略有下降，弱风点仍多于 R0。'},
 shi:{title:'石门二路 053-b-1',type:'高低混合街坊',date:'2026.11.11',area:'16,809.38',far:'3.53',gfa:'59,337.11',volume:'36,384',tag:'C050202',count:5,
 plan:'https://ghzyj.sh.gov.cn/nw2268/20261111/3bc3bd58dde84df78e2ec8a858e54c6b.html',
 land:'444a59c0-9f38-461b-9b9d-55cf63ec1118/1',price:'https://m.jiemian.com/article/13082059.html',context:'据界面新闻，成交楼面价为 90,390 元/㎡，该地含商业用途。',
 note:'固定南侧 1 号高层与商业、公共服务体量，仅重排 2–6 号低层住宅。1W、1E 为 1 号高层组团的两个模型体块，W、S 为合并简化的商业体块。裙房、街墙和塔楼面积简化较大。试算朝向 28°，退界 2 米、排距 4.5 米、侧距 4 米。',
 trade:'石门二路的高层在南，低层在北。R2 与参考楼位最接近，但南墙连续日照达到一小时的点位占比降到 44.7%。R5 从自动复排的 46.1% 提高到 60.6%，同号重合仍达 90.3%。南墙指标仍低于较疏散的 R1。'}}
const rounds=['公示推演','R0　现有强排','R1　自动分组','R2　形态优先','R3　环境折中','R4　自动复排','R5　日照微调']
const layers=['总平面','冬至日照','东南风','西北风']
let selected='',key='cao',data,mode=0,variant=6,zoom=1,dx=0,dy=0,serial=0
const cache={},pct=x=>(100*x).toFixed(1)+'%',met=x=>x.toFixed(2)+' m'
const palettes=[['#595387','#9186b6','#e2d6be','#ffe5a0','#f8ab4b','#d05227'],['#683e88','#8467b5','#6794d4','#75c7c2','#b6dfab','#f9db72']]
function field(g){
 const cvs=document.createElement('canvas')
 cvs.width=g.nx;cvs.height=g.ny
 const ctx=cvs.getContext('2d'),im=ctx.createImageData(g.nx,g.ny),raw=atob(g.v)
 const colors=palettes[mode===1?0:1].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
 for(let i=0;i<raw.length;i++){
  const v=raw.charCodeAt(i)
  if(v===255)continue
  const p=Math.min(4.999,v/40/(mode===1?6:3)*5),j=Math.floor(p),t=p-j
  const k=((g.ny-1-Math.floor(i/g.nx))*g.nx+i%g.nx)*4
  for(let n=0;n<3;n++)im.data[k+n]=colors[j][n]*(1-t)+colors[j+1][n]*t
  im.data[k+3]=255
 }
 ctx.putImageData(im,0,0)
 return '<image x="'+(g.x0-.5)+'" y="'+(data.h-g.y0-g.ny+.5)+'" width="'+g.nx+'" height="'+g.ny+'" href="'+cvs.toDataURL()+'"/>'
}
const shape=(a,tail='')=>'M'+a.map(([x,y])=>x+','+(data.h-y)).join('L')+tail
const box=(x,y,w,h,fill,stroke='none',sw=.35)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const txt=(x,y,s,t,c='#405362',w=500,extra='')=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'" font-weight="'+w+'" '+extra+'>'+t+'</text>'
const path=(d,s,w,f='none',attr='')=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="'+f+'" '+attr+'/>'
function block(row,right,outline=false){
 const [id,x,y,l,w,a,floors,move]=row
 const ink=!move?'#647583':right?'#153eac':'#275d54',fill=!move?'#dee5ea':right?'#c0d4ff':'#bfdbcf'
 const t='<g '+(move&&!outline?'data-bld="'+id+'" ':'')+'transform="translate('+x+' '+y+') rotate('+a+')">'
 if(outline)return t+path('M'+(-l/2)+','+(-w/2)+'h'+l+'v'+w+'h-'+l+'Z','#d2513b',.83,'none','stroke-dasharray="2 1.25"')+'</g>'
 const u=l/floors.length
 let roof=''
 floors.forEach((floor,i)=>{
  const lft=-l/2+i*u
  roof+=box(lft+.8,-w/2+.8,u-1.6,w-1.6,'none',ink,.23)
  roof+=box(lft+u*.31,-w/2+.8,u*.38,1.5,ink)
  for(let j=0;j<4;j++)roof+=box(lft+u*(.1+.21*j),w/2-1.75,u*.16,1,ink)
 })
 const caption=id+' · '+[...new Set(floors)].join('/')+'F'
 return t+(move&&selected===id?box(-l/2-1.3,-w/2-1.3,l+2.6,w+2.6,'none','#f09523',1.2):'')+'<title>'+id+' 号体量　'+floors.join(' / ')+' 层　'+l+' × '+w+' m</title>'+(!mode?box(-l/2+1.4,-w/2+1.9,l,w,'#354d5a33'):'')+box(-l/2,-w/2,l,w,mode?'#ffffff':fill,ink,.65)+'<g opacity=".58">'+roof+'</g>'+txt(0,1.4,Math.min(4.7,(l-2)/(.53*caption.length)),caption,ink,700)+'</g>'
}
function drawing(index,right){
 const {w,h,site,exclusions}=data,plan=data.plans[index],ring=shape(site,'Z'),id=right?'r':'l'
 const x=(w-318)/2,y=(h-214)/2
 const streets=key==='cao'?[['康　定　路',108,15,9],['规　划　道　路',226,77,53]]:[['顺　德　路',48,9,-30],['石　门　二　路',5,105,65],['新　闸　路',137,156,-45]]
 const road=key==='cao'?'M-30 -12 L172 22 M141 -50 C212 28 191 102 341 163':'M-46 -10 L66 240 M-26 59 L127 -36 M61 233 L244 54'
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,318,214].join(' ')+'" font-family="Arial,PingFang SC,sans-serif" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="'+cases[key].title+' '+rounds[index]+' '+layers[mode]+'">'
 s+='<defs><clipPath id="clip'+id+'">'+path(ring,'none',0,'white')+'</clipPath><pattern id="grid'+id+'" width="10" height="10" patternUnits="userSpaceOnUse">'+path('M0 10 V0 H10','#dce4e7',.35)+'</pattern></defs>'
 s+='<g class="world" transform="translate('+[w/2+dx,h/2+dy]+') scale('+zoom+') translate('+[-w/2,-h/2]+')">'
 s+=box(-240,-240,760,760,'#f7fafb')+box(-240,-240,760,760,'url(#grid'+id+')')+path(road,'#d5dfe3',18)+path(road,'#eef2f4',17)+path(road,'white',.8,'none','stroke-dasharray="5 3"')
 for(const [name,a,b,r] of streets)s+=txt(a,b,4.6,name,'#728391',500,'transform="rotate('+r+' '+a+' '+b+')"')
 const context=key==='cao'?[[73,45,55,29,-7],[139,37,42,15,-7],[142,66,43,16,-7],[124,184,69,27,-21],[9,16,17,23,-21],[260,49,44,30,-21]]:[[5,23,24,14,-23],[23,8,22,14,-23],[166,16,32,30,-25],[184,58,28,18,-25],[-20,133,28,12,-25],[167,172,50,24,-44]]
 for(const [a,b,l,k,r] of context)s+='<g transform="translate('+a+' '+b+') rotate('+r+')">'+box(-l/2,-k/2,l,k,'#f0f4f6','#d8e0e6',.36)+box(-l/2+1.3,-k/2+1.3,l-2.6,k-2.6,'none','#d8e0e6',.26)+'</g>'
 s+='<g clip-path="url(#clip'+id+')">'+path(ring,'none',0,mode?'#eff3f4':'#e0edda')
 if(mode)s+=field(plan.grids[mode-1])
 else{
  s+=path(ring,'#c7d5c3',6)+path(ring,'#fbfcf8',5)
  for(const [j,k] of plan.paths.entries())s+=path(shape(k),'#c2cdbe',j?3:5.2)
  for(const [j,k] of plan.paths.entries())s+=path(shape(k),'#fffefa',j?2.5:4.6)
  for(const e of exclusions){
   s+=path(shape(e,'Z'),'#83939b',.42,'#e8e6db','stroke-dasharray="2 1"')
   s+=path('M25 0 L43 52 Q45 77 60 76 L118 69','#ffffff',5.5)
   s+=txt(35,31,3.6,'通 道 示 意','#66665d',550,'transform="rotate(71 35 31)"')
  }
  plan.trees.forEach(([a,b,r],i)=>{
   const col=['#accb98','#bdd4a9','#91b9a7','#c6d99f'][i%4]
   s+='<g transform="translate('+a+' '+(h-b)+')"><circle cx=".65" cy=".85" r="'+r+'" fill="#4b675927"/><circle r="'+r+'" fill="'+col+'" stroke="#759f83" stroke-width=".2"/><circle r="'+r*.57+'" fill="none" stroke="#f9ffdb" stroke-width=".3"/></g>'
  })
 }
 s+='</g>'+path(ring,'#a24a55',.55,'none','stroke-dasharray="4 1.4"')
 s+=plan.rows.map(row=>block(row,right)).join('')
 if(!mode)for(const [id,cx,cy,l,depth,a,floors,moving] of plan.rows){
  if(!moving)continue
  const v=-depth/2-2.5
  s+='<g transform="translate('+cx+' '+cy+') rotate('+a+')">'+path('M'+(-l/2)+' '+v+'h'+l+'m0 -1v2 M'+(-l/2)+' '+(v-1)+'v2','#485971',.29)+box(-5.5,v-1.8,11,3.6,'#ffffffee')+txt(0,v+1,3.1,l+' m','#3e4c60',550)+'</g>'
 }
 if(mode===1)for(const [a,b,t] of plan.samples)s+='<circle cx="'+a+'" cy="'+b+'" r=".79" fill="'+(t>=60?'#106147':'#d61950')+'"><title>南墙最长连续日照 '+t+' 分钟</title></circle>'
 if(right&&$('#ghost').checked)s+=data.plans[0].rows.filter(a=>a[7]).map(row=>block(row,false,true)).join('')
 s+='</g><g transform="translate('+(x+298)+' '+(y+24)+')">'+txt(0,-8,5.5,'N','#1d3446',700)+path('M0 -5 L4 8 L0 5 L-4 8Z','#203646',.5,'white')+path('M0 -5 V5 L-4 8Z','none',0,'#203646')+'</g>'
 const d=zoom>=2?10:20
 s+='<g transform="translate('+(x+12)+' '+(y+201)+')">'+box(-3,-7,d*zoom+16,12,'#ffffffdf')+box(0,0,d*zoom,1.35,'white','#293f50')+box(0,0,d*zoom/2,1.35,'#293f50')+txt(0,-1.8,4,'0')+txt(d*zoom,-1.8,4,d+' m')+'</g>'
 return s+'</svg>'
}
function paint(){
 if(!data)return
 $('#a').innerHTML=drawing(0,false)
 $('#b').innerHTML=drawing(variant,true)
 inspect()
 $('#reset').textContent=Math.round(zoom*100)+'%'
 all('.drawing').forEach(a=>a.classList.toggle('zoom',zoom>1))
 const keyItem=(color,label)=>'<span><i style="background:'+color+'"></i>'+label+'</span>'
 $('#legend').innerHTML=(mode?'<span>0<em style="background:linear-gradient(90deg,'+palettes[mode===1?0:1].join(',')+')"></em>'+(mode===1?'6 h':'≥ 3 m/s')+'</span>':keyItem('#779f92','公示住宅')+keyItem('#527ce1','重排住宅')+keyItem('#bac7d1','固定体量'))+($('#ghost').checked?'<span><i style="background:none;border:2px dashed #d2513b"></i>原楼位</span>':'')+(mode===1?keyItem('#106147','南墙 ≥ 1 h')+keyItem('#d61950','南墙 < 1 h'):'')+'<span>示意边界 · 同比例</span>'
}
function stats(){
 const plans=data.plans,r=plans[variant].metrics,base=plans[0].metrics
 $('#variant').value=variant
 $('#note').textContent=(variant>=5?'自动复排不读取可动楼位，参数在这两例上校准。':variant>=3?'本轮用公示楼位参与筛选。':'按既定住宅清单生成，未用原楼位筛选。')+'可联动缩放、放大后拖动。'
 $('#basis').textContent='共同室外点 '+data.common.toLocaleString('zh-CN')+' 个，南墙 '+r.count+' 个采样点。点击轮次切换右图。'
 $('#result').innerHTML=[['同号基底重合',pct(r.hit),'现有强排 '+pct(plans[1].metrics.hit)],['楼心平均偏差',met(r.distance),'最大 '+met(r.max)],['南墙连续日照 ≥ 1 h',pct(r.facade),'公示推演 '+pct(base.facade)],['双向平均弱风点',pct(r.low),'公示推演 '+pct(base.low)]].map(([a,b,c])=>'<div><span>'+a+'</span><b>'+b+'</b><small>'+c+'</small></div>').join('')
 $('tbody').innerHTML=plans.map(({metrics:m},i)=>'<tr class="'+(variant===i?'chosen':'')+'"><td>'+(i?'<button data-i="'+i+'">'+rounds[i]+'</button>':rounds[i])+'</td>'+[pct(m.hit),pct(m.loose),met(m.distance),met(m.max),met(m.gap),pct(m.facade),m.mean.toFixed(2)+' h',pct(m.lit),pct(m.low)].map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')
 paint()
}
async function loadSite(id){
 const request=++serial
 try{
  const d=cache[id]??await fetch(id+'.json?v=5').then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
  cache[id]=d
  if(request!==serial)return
  data=d;key=id;selected="";zoom=1;dx=dy=0
  const c=cases[key]
  $('#title').textContent=c.title+' · '+c.type
  $('#facts').textContent='用地 '+c.area+' ㎡　 容积率 '+c.far+'　 重排 '+c.count+' 栋住宅　·　示意模型'
  $('#pubdate').textContent=c.date+' 公示'
  $('#tradeoff').textContent=c.trade+(id==='cao'?' R4 边界扰动 100 次，有 19 次参考案不再满足试算条件。其余 81 次自动复排的最低重合率为 84.5%。':' R4 边界扰动 100 次，有 39 次参考案不再满足试算条件。其余 61 次自动复排的最低重合率为 80.6%。')+' 扰动为每个顶点沿两轴各随机移动不超过 1 米，再等比校准面积。'
  $('#sources').innerHTML='<h3>'+c.tag+' 单元</h3><p>公示与出让资料列明用地 '+c.area+' ㎡、容积率 '+c.far+'、计容面积 '+c.gfa+' ㎡。</p><p>'+c.note+'</p><p>矩形基底 × 分段层数合计 '+c.volume+' ㎡，只作六案等量校验，与法定计容口径不同。</p><p>'+c.context+'</p><p><a href="'+c.plan+'">规划公示原件 ↗</a>　<a href="https://biz.ghzyj.sh.gov.cn/shtdsc/jy/api/wholeLife/info/0/'+c.land+'">上海土地市场 ↗</a>　<a href="'+c.price+'">成交报道 ↗</a></p>'
  all('#sites button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.site===key))
  stats()
 }catch(e){if(request===serial){$('#note').textContent='数据载入未完成，请重新选择地块。';console.error(e)}}
}
$('#variant').innerHTML=rounds.map((t,i)=>i?'<option value="'+i+'">'+t+'</option>':'').join('')
$('#variant').onchange=e=>{variant=+e.target.value;stats()}
$('tbody').onclick=e=>{if(e.target.dataset.i){variant=+e.target.dataset.i;stats();$('.desk').scrollIntoView()}}
$('#ghost').onchange=paint
all('#sites button').forEach(el=>el.onclick=()=>loadSite(el.dataset.site))
$('#layers').innerHTML=layers.map((l,i)=>'<button aria-pressed="'+(!i)+'">'+l+'</button>').join('')
all('#layers button').forEach((el,i)=>el.onclick=()=>{
 mode=i;all('#layers button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));paint()
})
function bound(){
 const clip=(v,d)=>Math.max(-d,Math.min(d,v))
 dx=clip(dx,159*(zoom-1));dy=clip(dy,107*(zoom-1))
}
all('[data-zoom]').forEach(el=>el.onclick=()=>{const v=+el.dataset.zoom,old=zoom;zoom=v?Math.max(1,Math.min(4,zoom+v*.5)):1;dx*=zoom/old;dy*=zoom/old;bound();paint()})
all('.drawing').forEach(el=>{
 let drag
 el.onpointerdown=e=>{if(zoom===1)return;el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy]}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{drag=null}
 el.onpointermove=e=>{
  if(!drag)return
  const k=Math.max(318/el.clientWidth,214/el.clientHeight)
  dx=drag[2]+(e.clientX-drag[0])*k;dy=drag[3]+(e.clientY-drag[1])*k;bound()
  all('.world').forEach(g=>g.setAttribute('transform','translate('+[data.w/2+dx,data.h/2+dy]+') scale('+zoom+') translate('+[-data.w/2,-data.h/2]+')'))
 }
})
function save(t,s,ext){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([s],{type:t}))
 a.href=u;a.download=key+'-R'+(variant-1)+'-'+layers[mode]+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)
}
$('#print').onclick=()=>window.print()
$('#save').onclick=()=>{
 if(!data)return
 const d=(i,x)=>drawing(i,!!i).replace('<svg ','<svg x="'+x+'" y="80" width="760" height="512" ')
 save('image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="670" font-family="Arial,PingFang SC,sans-serif">'+box(0,0,1600,670,'white')+txt(410,52,24,cases[key].title+'　公示推演')+txt(1190,52,24,rounds[variant]+'　'+layers[mode])+d(0,30)+d(variant,810)+txt(800,608,16,(mode===1?'紫 → 橙　地面 0 至 6 h　南墙绿 ≥ 1 h，红 < 1 h':mode?'紫 → 黄　风速 0 至 ≥ 3 m/s':'绿为公示住宅　蓝为重排住宅　灰为固定体量')+($('#ghost').checked?'　红色虚线为原楼位':''))+txt(800,644,18,'上海住宅总图实验　·　示意边界与自绘体量　·　景观及步道为示意　·　模拟结果不作报批依据')+'</svg>','svg')
}
$('#csv').onclick=()=>{
 if(!data)return
 const lines=[['方案','同号重合率','不计楼号重合率','平均偏差_m','最大偏差_m','排距偏差_m','南墙达1h比例','南墙均时_h','场地达1h比例','场地均时_h','弱风比例','东南弱风比例','西北弱风比例','共有室外点','南墙点数']]
 data.plans.forEach(({metrics:m},i)=>lines.push([rounds[i],m.hit,m.loose,m.distance,m.max,m.gap,m.facade,m.mean,m.lit,m.ground,m.low,...m.wind,data.common,m.count]))
 save('text/csv','\ufeff'+lines.map(l=>l.join(',')).join('\r\n'),'csv')
}
function inspect(){
 const list=data.plans[0].rows.filter(r=>r[7]).sort((a,b)=>a[0]-b[0])
 let info='点选楼号，查看同栋位移'
 if(selected){
  const [,x,y,l,w,,f]=list.find(r=>r[0]===selected)
  const [,u,v]=data.plans[variant].rows.find(r=>r[0]===selected)
  info=l+' × '+w+' m　'+f.join(' / ')+' 层　楼心位移 '+met(Math.hypot(x-u,y-v))
 }
 $('#details').innerHTML='<strong>逐栋对照</strong>'+list.map(r=>'<button data-bld="'+r[0]+'" aria-pressed="'+(selected===r[0])+'">'+r[0]+' 号</button>').join('')+'<span>'+info+'</span>'
}
$('.desk').addEventListener('click',e=>{
 const node=e.target.closest('[data-bld]')
 if(!node)return
 const id=node.dataset.bld
 selected=selected===id?'':id;paint()
 if(node.tagName==='BUTTON')$('#details [data-bld="'+id+'"]').focus({preventScroll:true})
})
loadSite(key)
