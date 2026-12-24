// Each pair shares a column. Only the grid tracks move, so neighbors meet
// throughout a handoff and a larger frame never covers another photograph.
const order = [6,0,3,4,1,5,2]
const cursorMark = '<svg viewBox="0 0 20 22" width="19" height="21" aria-hidden="true"><path d="M2 2 18 13 10 14 6 21Z"/></svg>'
const treatments = [
 ['Exposure', '+0.7 EV', 'light'],
 ['Shadows', '+24', 'dodge'],
 ['Temperature', '5,200 K', 'warm'],
 ['Highlights', '−36', 'recover'],
 ['Contrast', '+18', 'contrast'],
 ['Exposure', '+0.4 EV', 'light'],
 ['Shadows', '+32', 'dodge'],
 ['Temperature', '4,800 K', 'cool'],
 ['Highlights', '−21', 'recover']
]
const nodeCursor = name => '<span class="operator">'+cursorMark+'<span>'+name+'</span></span>'
const additions=['wyoming','bouquet','newyork','terrace','balloons','river','platform','dancer']
function routine(i) {
 const [label,,style]=treatments[i%treatments.length]
 const name=roll[i]??additions[i-roll.length]
 return `<div class="frame routine ${style}" data-frame="${i}" aria-hidden="true">
  <div class="negative">${photo(name)}<div class="developed">${photo(name)}</div><i class="edge"></i></div>
  ${nodeCursor(label)}</div>`
}
const checkLabels=['Testing looks','Framing','Counting','Locating faces','Checking detail','Checking access','Masking']
function checkOverlay(i){
 return [`<span class="samples"><i></i><i></i><i></i></span>`,corners,
  '<span class="countCheck"><b></b><b></b><b></b><span></span></span>',...Array(4).fill('<i class="scan"></i>')][i]
}
function decision(i) {
 const j=jobs[i]
 if(!state.queue.includes(i))return `<div class="frame returned" data-job="${i}">
   ${finishedPhoto(i)}</div>`
 return openBtn(i,`<span class="negative">${photo(j.photo)}${checkOverlay(i)}</span>
  ${nodeCursor(checkLabels[i])}
  <span class="glint"></span><span class="answer"><span class="shade"></span>${status(j)}
  <span class="taskname"><span>${i===5&&state.delivery.held?'Gallery held':j.title}<small>${j.project} · ${exploring?j.time:j.set}</small></span>${diag}</span></span>`,'frame request')
}
function wall(){
 if(direction==='clients')return clientWall()
 const pair=(a,b)=>'<div class="pair">'+routine(a)+routine(b)+'</div>'
 const view=depth?(exploring&&direction!=='hybrid'?focusWall():curvedWall()):`<div class="wall flat">
  <div class="band north">${decision(0)}${pair(0,5)}${decision(1)}${routine(8)}${decision(3)}</div>
  <div class="band south">${decision(6)}${decision(2)}${pair(2,3)}${decision(5)}${decision(4)}</div>
 </div>`
 const menu=btn('views',$('.brand').innerHTML+icon('m6 10 6 6 6-6',15),'signature','Studio menu')
 const activity=btn('activity',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',19)+'<span>Activity</span>','','Activity')
 return view+`<div class="dock galleryDock">
 ${menu}${directionSwitcher()}
 ${depth&&direction!=='spotlight'?zoomTools():''}
 ${pauseBtn()}<div class="wallStatus"><span class="signal"></span><span class="runLabel">${state.paused?'Paused':'Agents editing'}</span></div>
 ${count()&&(!exploring||direction==='hybrid')?btn('replay',icon('M4 9a8.5 8.5 0 1 1 1 9M4 3v6h6',17),'replay','Replay edits'):''}
 <div class="choices">${state.queue.map(i=>btn('find'+i,photo(jobs[i].photo),'mini','Locate '+jobs[i].project)).join('')}</div>
 ${count()?'<span class="pending">'+count()+' open</span>'+reviewLink('locate'):direction==='hybrid'?btn('summary','All caught up '+diag,'pending','All caught up · View summary'):'<span class="pending">All caught up</span>'}
 ${activity}</div>`
}
function layoutWall(wall,id,queue){
 if(depth)return
 const north=[0,-1,1,-1,3],south=[6,2,-1,5,4]
 const fractions=values=>values.map(n=>n+'fr').join(' ')
 const band=ids=>fractions(ids.map(i=>i===id&&id>=0?48:queue.includes(i)?21:12))
 wall.style.gridTemplateRows=fractions(id<0?[52,48]:north.includes(id)?[61,39]:[39,61])
 wall.firstElementChild.style.gridTemplateColumns=band(north)
 wall.lastElementChild.style.gridTemplateColumns=band(south)

}
function moveStudio(dir){
 const ids=direction==='clients'?readyChecks():state.queue
 if(!ids.length)return
 const from=ids.indexOf(state.focus)
 spotlight(ids[from<0?0:(from+dir+ids.length)%ids.length])
}
let spotlight=()=>{}
const smooth=t=>t*t*(3-2*t)
function renderEdit(el,i,t){
 const [label,val,kind]=treatments[i]
 const p=smooth(clamp((t-.12)/.72,0,1))
 el.style.setProperty('--amount',p)
 el.style.setProperty('--split',(p*100)+'%')
 const y=kind==='dodge'?55-23*Math.sin(p*Math.PI):44-8*Math.sin(p*6)
 el.style.setProperty('--y',y+'%')
 el.style.setProperty('--x',(12+68*p)+'%')
 const caption=el.querySelector('.operator span')
 const work=t>.6?label+' '+val:label
 if(caption.textContent!==work)caption.textContent=work
 el.classList.toggle('working',t>.01&&t<.96)
}
function checkPhoto(el,id,t) {
 const p=smooth(clamp(t*1.2,0,1))
 el.classList.add('checking')
 el.style.setProperty('--amount',p)
 el.style.setProperty('--x', [39+32*p,83-15*p,32+p*39,28+p*42,48+p*23,25+p*54,37+p*22][id]+'%')
 el.style.setProperty('--y', [47-15*Math.sin(p*Math.PI),76-24*p,40,48,49-p*16,56,27-7*Math.sin(p*Math.PI)][id]+'%')
 if(id===0)el.querySelector('img').className='look'+Math.min(3,Math.floor(t*3)+1)
 if(id===2)el.querySelector('.countCheck span').textContent=Math.round(p*selectionCount)+' / '+promised
}
function studioMotion(returning){
 if(direction==='clients')return bindClients(returning)
 const sheet=$('.wall')
 const frames=depth?[]:[...sheet.querySelectorAll('.routine')]
 const requests=[...sheet.querySelectorAll('.request')]
 const revealed=state.revealed??=new Set()
 const waiting=state.sequence??=order.filter(i=>state.queue.includes(i))
 let clock=state.clock??0,prev=performance.now(),frame,hover,over=false
 let curved
 const reveal=id=>{
  revealed.add(id)
  const el=sheet.querySelector('[data-id="'+id+'"]')
  if(!el)return
  el.classList.remove('checking')
  el.querySelector('img').className=''
  el.classList.add('ready')
 }
 const focus=id=>{
  state.focus=id
  layoutWall(sheet,id,[...revealed].filter(i=>state.queue.includes(i)))
  requests.forEach(el=>el.classList.toggle('lit',+el.dataset.id===id))
  document.querySelectorAll('.mini').forEach(el=>el.classList.toggle('picked',el.dataset.do==='find'+id))
 }
 const hybrid=direction==='hybrid'
 spotlight=(id,move=true)=>{
  if(!count())return
  const next=state.queue.includes(id)?id:state.queue[(state.queue.indexOf(state.focus)+1)%count()]
  if(hybrid)reveal(next)
  else state.queue.forEach(reveal)
  focus(next)
  if(move)curved?.locate(state.focus)
 }

 if(hybrid&&!state.paused&&!reduced){
  if(!state.hybridPositions)revealed.clear()
  if(!state.queue.includes(state.focus))state.focus=state.queue[0]??-1
  if(state.hybridPositions){
   if(state.focus>=0)revealed.add(state.focus)
   state.queue.filter(id=>revealed.has(id)).forEach(reveal)
  }
 }else if(exploring||state.paused||(!depth&&returning!=null))state.queue.forEach(reveal)
 else revealed.forEach(reveal)
 if(returning!=null){
  layoutWall(sheet,returning,[...state.queue,returning])
  sheet.getBoundingClientRect()
 }
 focus(state.queue.includes(state.focus)?state.focus:order.find(i=>revealed.has(i)&&state.queue.includes(i))??-1)
 curved=direction==='spotlight'?bindSpotlight(sheet):depth?bindCurve(sheet,returning):null
 // The flat contact sheet keeps the full roll in place.
 const sequence=[3,0,8,2,5]
 const last=new Map()
 function tick(now){
  if(!state.paused&&!panel.open&&!document.hidden){
   clock+=Math.min(80,now-prev)
   state.clock=clock
   for(const el of requests){
    const id=+el.dataset.id
    if(revealed.has(id))continue
    const t=hybrid?curved.check(id):(clock-120-waiting.indexOf(id)*2280)/1740
    if(t>=1){
     reveal(id)
     // New requests grow independently. Never pull the viewer away from
     // a review they can already see on the wall.
     focus((over||curved)&&state.focus>=0?state.focus:id)
    }else if(t>=0)checkPhoto(el,id,t)
   }
  }
  if((!state.paused&&!panel.open&&!document.hidden)||!frame){
   for(const el of frames){
    const i=+el.dataset.frame
    const time=clock-sequence.indexOf(i)*2500
    if(time<0)continue
    const lap=Math.floor(time/(2500*sequence.length))
    const t=Math.min(1,(time%(2500*sequence.length))/3220)
    if(t===1&&last.get(el)===lap)continue
    if(t===1)last.set(el,lap)
    if(el.dataset.lap!==String(lap)){
     el.dataset.lap=lap
     const style=treatments[(i+lap)%9][2]
     el.className='frame routine '+style
     if(lap&&t<.06&&!reduced){
      // A new pass starts from the previous exposure, without a hard cut.
      el.querySelector('.negative>img').animate([{filter:'none'},{filter:getComputedStyle(el.querySelector('.negative>img')).filter}],{duration:610,easing:'ease-in-out'})
     }
    }
    renderEdit(el,(i+lap)%9,t)
   }
  }
  curved?.paint(now-prev,clock)
  prev=now
  frame=requestAnimationFrame(tick)
 }
 requests.forEach(el=>{
  el.onpointermove=e=>{
   if(exploring||depth&&(e.buttons||curved.moving()))return
   if(over||!el.classList.contains('ready'))return
   over=true
   if(!state.paused)hover=setTimeout(()=>{
    if(state.paused||panel.open||curved?.moving())return
    const id=+el.dataset.id
    focus(id)
    curved?.bringIntoView(id)
   },440)
  }
  el.onpointerleave=()=>{over=false;clearTimeout(hover)}
  el.onfocus=()=>{if(el.matches(':focus-visible')&&!el.classList.contains('lit'))spotlight(+el.dataset.id)}
 })
 tick(prev)
 dispose=()=>{cancelAnimationFrame(frame);clearTimeout(hover);curved?.save()}
}

// Nine places on the wall, thirteen photographs on the roll. Alternate
// inner and outer positions so the two active edits rarely share an edge.
// The playhead alone determines the frame, including after a review or pause.
const editOrder=[1,3,5,0,6,4,2,8,7]
const editRoll=[10,5,2,9,13,14,12,11,8,3,16,0,15]
const editInterval=3400
function editAt(slot,clock){
 const period=editOrder.length*editInterval
 const position=editOrder.indexOf(slot)
 const time=clock+1200-(position+1)*editInterval
 const round=Math.floor(time/period)+1
 const number=round*editOrder.length+position
 const remaining=round*period-time
 const age=period-remaining
 const source=editRoll[number%editRoll.length]
 const treatment=(source+Math.floor(number/editRoll.length))%treatments.length
 // The finished result holds briefly after the cursor leaves. The source
 // changes at zero opacity, never while the lens can see it.
 const pass=clamp(1-(remaining-1150)/7300,0,1)
 const exit=smooth(clamp(1-remaining/920,0,1))
 const enter=smooth(clamp(1-age/1080,0,1))
 return {source,treatment,pass,exit,enter}
}
function updateEdit(tile,slot,clock){
 const edit=editAt(slot,clock)
 let frame=tile.firstElementChild
 if(+frame.dataset.frame!==edit.source){
  tile.innerHTML=routine(edit.source)
  frame=tile.firstElementChild
 }
 if(frame.dataset.treatment!==String(edit.treatment)){
  frame.dataset.treatment=edit.treatment
  frame.className='frame routine '+treatments[edit.treatment][2]
 }
 if(edit.pass>0)renderEdit(frame,edit.treatment,edit.pass)
 return edit
}
// Nonnegative ids belong exclusively to unresolved decisions. If the
// middle review closes, an edit from the bottom takes the vacant space.
const mosaicIds=[~0,3,~1,4,~2,~3,1,6,0,~4,~5,5,~6,2,~7,~8]
function curvedWall(){
 // A review hides the wall, but the other agents continue their work.
 // Catch up once on return without replaying every missed handoff.
 if(state.camera?.reviewStart!=null){
  state.clock=(state.clock??0)+performance.now()-state.camera.reviewStart
  delete state.camera.reviewStart
 }
 const print=id=>id<0?routine(editAt(~id,state.clock??0).source):decision(id)
 const hybrid=direction==='hybrid'
 const ids=hybrid?mosaicIds:mosaicIds.filter(id=>id<0||state.queue.includes(id))
 return `<div class="wall curved${hybrid?' study hybrid':''}" aria-label="Curved studio wall">`+ids.map(id=>
  '<div class="tile" data-slot="'+id+'">'+print(id)+'</div>'
 ).join('')+'<div class="panHint">'+icon('M3 12h18M12 3v18M8 7l4-4 4 4M17 8l4 4-4 4M8 17l4 4 4-4M7 8l-4 4 4 4',16)+'Drag to move · Scroll to zoom</div></div>'
}
function mosaicLayout(ready,emphasis,work,fit){
 const cells=new Map()
 const focus=id=>emphasis[id]*(1-.5*fit)
 const pull=id=>.035*ready[id]+.105*focus(id)
 const center=pull(6)
 const left=.372-.48*center+Math.max(pull(4),pull(1))*.65
 const right=.628+.48*center-Math.max(pull(0),pull(5))*.65
 const top=.30-.59*center+.79*pull(3)
 const bottom=.70+.59*center-.79*pull(2)
 function put(id,x0,y0,x1,y1){
  cells.set(id,{x:(x0+x1)/2,y:(y0+y1-1)/2,width:x1-x0,height:y1-y0})
 }
 function row(ids,x0,y0,x1,y1){
  ids=ids.filter(id=>work.has(id))
  const weights=ids.map(id=>id<0?1+work.get(id)*.16:1.14+ready[id]*.76+focus(id)*1.05)
  const unit=(x1-x0)/weights.reduce((a,b)=>a+b,0)
  ids.forEach((id,i)=>{
   const next=x0+weights[i]*unit
   put(id,x0,y0,next,y1)
   x0=next
  })
 }
 const middle=work.has(6)
 put(middle?6:~7,left,top,right,bottom)
 row([~0,3,~1],0,0,right,top)
 row(middle?[~6,2,~7,~8]:[~6,2,~8],left,bottom,1,1)
 const west=top+(1-top)*(.54+pull(4)-pull(1))
 const east=bottom*(.46+pull(0)-pull(5))
 row([4,~2],0,top,left,west)
 row([~3,1],0,west,left,1)
 row([0,~4],right,0,1,east)
 row([~5,5],right,east,1,bottom)
 return cells
}
function zoomTools(){
 return '<div class="zoomTools" role="group" aria-label="Wall zoom">'+
  btn('less',icon('M5 12h14',17),'','Zoom out (−)')+
  btn('scale','100%','','Reset zoom (0)')+
  btn('more',icon('M5 12h14M12 5v14',17),'','Zoom in (+)')+
  btn('fit',icon('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5M8 9h8v6H8z',18),'','Fit all photos (F)')+'</div>'
}
// Project a print by joining its two edges on the cylinder. The same
// geometry drives the original gallery and the grouped client view.
function galleryChord(r,angle,half){
 const radius=r*Math.cos(half)
 return {radius,width:2*r*Math.sin(half),x:radius*Math.sin(angle),z:r-radius*Math.cos(angle)}
}
function bindCurve(sheet,returning){
 const session=state
 const tiles=Array.from(sheet.querySelectorAll('.tile'))
 const hint=sheet.querySelector('.panHint')
 const wrap=d=>d-Math.round(d)
 const hybrid=sheet.classList.contains('hybrid')
 const study=exploring&&!hybrid
 const previous=hybrid?state.hybridPositions:null
 const layout=hybrid?hybridLayout(state.queue,state.focus,previous):null
 delete state.hybridPositions
 const start=hybrid?previous?.camera:exploring?null:state.camera
 const min=study?1:.6,max=study?2:1.8
 let z=start?.z??1,zoom=z,x=start?.x??.5,y=start?.y??0,tx=x,ty=y
 let w=0,h=0,r=0,period=0,drag=null,stop=0
 let lookX=0,lookY=0,dx=0,dy=0,travel=null,anchor=null
 let manual=study||!!start?.manual,partial=false
 const ready=jobs.map(j=>Number(state.revealed.has(j.id)&&state.queue.includes(j.id)||j.id===returning))
 const emphasis=jobs.map(j=>Number((returning??state.focus)===j.id))
 const work=previous?.work??new Map(tiles.map(tile=>[+tile.dataset.slot,0]))
 let lastView=''
 let entrance=hybrid&&!previous&&!state.paused&&!reduced&&returning==null?1:0
 // A print can straddle both edges during a pan. Only the larger
 // portion carries a label, an agent cursor and a keyboard target.
 const seams=new Map()
 function continuation(source){
  let tile=seams.get(source)
  if(tile&&tile.firstElementChild.dataset.frame!==source.firstElementChild.dataset.frame){
   tile.remove()
   tile=null
  }
  if(!tile){
   tile=source.cloneNode(true)
   tile.setAttribute('aria-hidden','true')
   tile.querySelectorAll('.answer,.operator,.countCheck,.samples').forEach(el=>el.remove())
   if(tile.firstElementChild.matches('button'))tile.firstElementChild.tabIndex=-1
   sheet.insertBefore(tile,hint)
   seams.set(source,tile)
  }
  const frame=source.firstElementChild,copy=tile.firstElementChild
  copy.className=frame.className
  copy.onpointermove=frame.onpointermove
  copy.onpointerleave=frame.onpointerleave
  for(const key of ['--amount','--split']){
   copy.style.setProperty(key,frame.style.getPropertyValue(key))
  }
  if(frame.matches('.request'))copy.querySelector('img').className=frame.querySelector('img').className
  return tile
 }
 const moving=()=>!!drag||performance.now()<stop
 if((start||hybrid)&&hint)hint.hidden=true
 const bounds=new ResizeObserver(()=>{w=sheet.clientWidth;h=sheet.clientHeight})
 bounds.observe(sheet)
 const range=()=>study?(1-1/z)/2:Math.max(0,.485-.36/z)
 const limitY=v=>clamp(v,-range(),range())
 function interrupt(){
  manual=true
  travel=anchor=null
  partial=false
  x=tx=x+dx;y=ty=limitY(y+dy);dx=dy=0
  stop=performance.now()+420
  if(hint)hint.hidden=true
  lookX=lookY=0
 }
 function bringIntoView(id){
  if(z<=min)return
  locate(id,true)
 }
 function locate(id,justEnough=false){
  if(id<0||study&&zoom===1)return
  if(hybrid){
   layout.select(id)
   if(!manual&&zoom===1)return
  }
  interrupt()
  travel=id
  partial=justEnough
  stop=performance.now()+950
 }
 const tools=$('.zoomTools'),readout=tools.querySelector('[data-do=scale]')
 function showScale(){
  readout.textContent=Math.round(zoom*100)+'%'
  if(study)sheet.classList.toggle('zoomed',zoom>1)
  tools.querySelector('[data-do=less]').disabled=zoom<=min
  tools.querySelector('[data-do=more]').disabled=zoom>=max
  tools.querySelector('[data-do=fit]').setAttribute('aria-pressed',zoom===min)
 }
 function setZoom(next,point){
  if(drag)return
  interrupt()
  zoom=clamp(Math.round(next*1000)/1000,min,max)
  if(zoom===1&&(study||hybrid&&!point)){
   tx=hybrid?Math.floor(x)+.5:.5
   ty=0
   if(hybrid)manual=false
  }
  else if(point){
   // Pin the world point underneath the pointer while the lens moves.
   anchor={u:point.clientX,v:point.clientY/h-.5,world:x+longitude(point.clientX),level:y+(point.clientY/h-.5)/z}
  }else if((zoom>z||zoom===1)&&state.focus>=0)travel=state.focus
  else if(zoom===1)ty=0
  stop=performance.now()+760
  showScale()
 }
 const actions={less:()=>setZoom(zoom-.2),more:()=>setZoom(zoom+.2),scale:()=>setZoom(1),fit:()=>setZoom(min)}
 tools.onclick=e=>actions[e.target.closest('button')?.dataset.do]?.()
 function shortcuts(e){
  if(panel.open||e.altKey||e.metaKey||e.ctrlKey)return
  const action={'+':'more','=':'more','-':'less','0':'scale',f:'fit'}[e.key.toLowerCase()]
  if(action){e.preventDefault();actions[action]()}
 }
 document.addEventListener('keydown',shortcuts)
 showScale()
 const longitude=px=>r*Math.atan((px-w/2)/r)/period
 sheet.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||study&&zoom===1)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,
   vx:0,vy:0,time:performance.now(),origin:x+dx,level:y+dy}
 }
 sheet.onpointermove=e=>{
  if(!drag){
   if(!manual&&!state.paused&&!reduced&&e.pointerType==='mouse'){
    lookX=(e.clientX/w-.5)*(hybrid ? .042 : .075)
    lookY=(e.clientY/h-.5)*(hybrid ? .038 : .07)
   }
   const item=e.target.closest('.ready')
   if(item){
    const box=item.getBoundingClientRect()
    item.style.setProperty('--shine',((e.clientX-box.left)/box.width*130-15)+'%')
   }
   return
  }
  if(e.pointerId!==drag.id)return
  if(!drag.active){
   if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5)return
   interrupt()
   drag.active=true
   sheet.setPointerCapture(e.pointerId)
   sheet.classList.add('grabbing')
  }
  const time=performance.now(),dt=Math.max(8,time-drag.time)
  drag.vx=.55*drag.vx+.45*(longitude(drag.lastX)-longitude(e.clientX))/dt
  drag.vy=.55*drag.vy+.45*(drag.lastY-e.clientY)/(h*z)/dt
  drag.lastX=e.clientX;drag.lastY=e.clientY;drag.time=time
  x=tx=drag.origin+longitude(drag.x)-longitude(e.clientX)
  y=ty=limitY(drag.level+(drag.y-e.clientY)/(h*z))
 }
 function release(e){
  if(drag?.id!==e.pointerId)return
  if(drag.active){
   sheet.classList.remove('grabbing')
   if(!reduced&&e.type==='pointerup'&&performance.now()-drag.time<85){
    tx+=clamp(drag.vx*145,-.20,.20)
    ty=limitY(ty+drag.vy*125)
   }
   stop=performance.now()+450
  }
  drag=null
 }
 sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=release
 sheet.onpointerleave=()=>{if(!drag?.active)drag=null;lookX=lookY=0}
 let wheelAxis,wheelTime=0
 sheet.onwheel=e=>{
  e.preventDefault()
  if(drag)return
  const unit=e.deltaMode===1?18:e.deltaMode===2?h:1
  const now=performance.now()
  if(now-wheelTime>140||!wheelAxis)wheelAxis=Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey?'pan':'zoom'
  wheelTime=now
  if(e.ctrlKey||wheelAxis==='zoom'){
   setZoom(zoom*Math.exp(clamp(-e.deltaY*unit*(e.ctrlKey ? .009 : .002),-.32,.32)),e)
  }else{
   if(study&&zoom===1)return
   if(!manual||travel!==null||anchor)interrupt()
   stop=now+440
   tx+=clamp((e.deltaX||e.deltaY)*unit/period,-.22,.22)
   if(!e.shiftKey)ty=limitY(ty+e.deltaY*unit/(h*z))
  }
 }
 function paint(dt,clock=state.clock??0){
  const elapsed=dt
  dt=Math.min(dt,64)
  if(!w){w=sheet.clientWidth;h=sheet.clientHeight}
  const ease=ms=>reduced?1:1-Math.exp(-dt/ms)
  z+=(zoom-z)*ease(115)
  if(Math.abs(z-zoom)<.0005)z=zoom
  const fit=smooth(clamp((1-z)/.4,0,1))
  r=Math.max(w*.57,370)
  const edge=Math.atan(w/(2*r))
  const arc=2*r*edge
  const base=clamp(1.68*h,1.075*arc,Math.max(1040,1.35*w))
  const gap=(hybrid?clamp(Math.min(w*.016,h*.031),10,30):clamp(Math.min(w*.02,h*.036),14,34))*Math.min(z,1.3)
  const overview=.96*arc
  period=z>=1?base*z:overview+(base-overview)*(z-min)/(1-min)
  if(study)period=arc*z
  if(hybrid){
   // The initial pull-in reveals the moving outer roll before settling
   // on the queue. Direct manipulation takes priority over the entrance.
   entrance=manual?0:state.paused?entrance:Math.max(0,entrance-elapsed/2350)
   period=arc*(z>=1?1.22*z:.96+.26*(z-min)/(1-min))*(1-.13*smooth(entrance))
  }
  const portrait=hybrid&&(w<h*.96||w<660)
  const span=portrait?Math.min(.935,1.01*Math.cos(.39*period/(z*r))):hybrid?.907:.935
  const rise=study?h*z:h*z*(span+.17*fit)*(1-.075*smooth(entrance))
  const frozen=hybrid&&state.paused
  const grow=frozen?0:ease(235)
  if(!hybrid)for(const {id} of jobs){
   const active=state.queue.includes(id)&&state.revealed.has(id)
   ready[id]+=(Number(active)-ready[id])*grow
   emphasis[id]+=(Number(active&&state.focus===id)-emphasis[id])*grow
  }
  if(study){
   for(const tile of tiles)if(+tile.dataset.slot<0)ambientEdit(tile,clock)
   // Background passes never resize a study. Leave the projected geometry
   // untouched between camera moves, resizes and decision handoffs.
   const view=[w,h,z,x,y].join('/')
   if(view===lastView&&!drag&&!anchor&&travel===null&&z===zoom&&
      Math.abs(x-tx)+Math.abs(y-ty)<.00001&&!(ready[returning]>.001))return
   lastView=view
  }else tiles.forEach(tile=>{
   const id=+tile.dataset.slot
   if(id<0)tile.edit=updateEdit(tile,~id,clock)
   const busy=tile.firstElementChild.matches('.working,.checking')
   work.set(id,work.get(id)+(Number(busy)-work.get(id))*grow)
  })
  const cells=hybrid?layout.paint(w,h,work,elapsed):study?reviewLayout(w,h,r,arc,returning,ready,work):mosaicLayout(ready,emphasis,work,fit)
  if(!drag&&!panel.open){
   if(anchor){
    tx=x=anchor.world-longitude(anchor.u)
    ty=y=limitY(anchor.level-anchor.v/z)
    if(z===zoom)anchor=null
   }else if(travel!==null){
    const cell=hybrid&&zoom<=1?{x:.5,y:0}:cells.get(travel)
    const offset=study?cell.x-x:wrap(cell.x-x)
    // Hover only nudges a print that would be clipped. Explicit selection
    // moves it to the middle of the lens.
    const roomX=partial?Math.max(0,edge*r/period-cell.width/2-.02):0
    const roomY=partial?Math.max(0,.37/z-cell.height*.55):0
    tx=x+offset-clamp(offset,-roomX,roomX)
    ty=limitY(clamp(y,cell.y*rise/(h*z)-roomY,cell.y*rise/(h*z)+roomY))
    if(performance.now()>stop)travel=null
   }else if(!manual&&!state.paused&&!reduced){
    const t=(state.clock??0)/1000
    tx=(hybrid?Math.floor(x):0)+.5+.015*Math.sin(t*.44)
    ty=.012*Math.sin(t*.32)
   }
   if(!frozen||manual){
    const move=ease(travel!==null?165:110)
    x+=(tx-x)*move;y+=(ty-y)*move
    dx+=(lookX-dx)*ease(340);dy+=(lookY-dy)*ease(340)
   }
  }
  // Gradually unwind to the shared outside edges at Fit. Interior
  // boundaries are different on every level and never constrain the pan.
  if(study){
   const half=.5/z
   x=clamp(x,half,1-half)
   y=limitY(y)
   if(Math.abs(x-tx)<.00001)x=tx
   if(Math.abs(y-ty)<.00001)y=ty
   if(!anchor){
    tx=clamp(tx,.5/zoom,1-.5/zoom)
    ty=clamp(ty,-.5+.5/zoom,.5-.5/zoom)
   }
  }
  if(z<1){
   const mid=Math.floor(x)+.5
   const span=.5*(1-smooth(clamp((1-z)/.32,0,1)))
   tx=clamp(tx,mid-span,mid+span)
   x=clamp(x,mid-span,mid+span)
   y=limitY(y);ty=limitY(ty)
  }
  const px=n=>n.toFixed(2)+'px'
  function project(tile,offset,half,top,height){
   const angle=offset*period/r
   const hidden=Math.abs(angle)-half>edge
   if(tile.hidden!==hidden)tile.hidden=hidden
   if(hidden)return
   const {radius,width,x,z}=galleryChord(r,angle,half)
   tile.style.width=px(width)
   tile.style.transform='translateX(-50%) translate3d('+px(x)+',0,'+px(z)+') rotateY('+(-angle).toFixed(6)+'rad)'
   const el=tile.firstElementChild
   el.style.top=px(top)
   el.style.height=px(height)
   if(tile.hasAttribute('aria-hidden')||!el.matches('.request,.working'))return
   const outer=Math.min(edge,Math.abs(angle)+half)
   const limit=h/2*Math.cos(half)*Math.cos(outer)/Math.cos(outer-Math.abs(angle))
   const trim=Math.max(0,width/2-radius*Math.tan(Math.min(half,edge-Math.abs(angle))))
   const high=Math.max(0,-limit-top),low=Math.max(0,top+height-limit)
   const area=height-high-low
   el.style.setProperty('--trimTop',px(high))
   el.style.setProperty('--trimBottom',px(low))
   el.style.setProperty('--trimLeft',px(angle<0?trim:0))
   el.style.setProperty('--trimRight',px(angle>0?trim:0))
   if(el.classList.contains('routine')){
    el.style.setProperty('--label',clamp(Math.min((width-trim-105)/12,(area-48)/12),0,1).toFixed(2))
   }else{
    el.style.setProperty('--visible',clamp(Math.min((width-trim-66)/28,(area-58)/32),0,1).toFixed(2))
   }
  }
  tiles.forEach(tile=>{
   const id=+tile.dataset.slot,cell=cells.get(id)
   if(study){
    const half=cell.width*period/(2*r)
    const height=cell.height*rise
    project(tile,cell.x-x,half,(cell.y-y)*rise-height/2,height)
    return
   }
   if(hybrid&&id>=0){
    tile.style.zIndex=id===state.focus?'3':state.queue.includes(id)?'2':'1'
    if(id===returning)tile.firstElementChild.style.opacity=.59+.41*(1-(cell.depart??1))
   }
   const i=mosaicIds.indexOf(id)
   // Hybrid uses one curve for position, size and the crop inside the slot.
   // Starting or finishing a check should never kick the print forward.
   const loosen=hybrid&&id>=0?1-cell.pull:(1-(ready[id]??0))*(1-.57*work.get(id))
   const room=cell.width*period-gap
   const tall=cell.height*rise-gap
   // Give each print its own proportions and bias inside the available
   // space. As a review surfaces it takes over that space continuously.
   let width=room*(1-loosen*(.04+.12*((i*7)%5)/4))
   let height=tall*(1-loosen*(.08+.26*((i*3)%7)/6))
   let ox=(room-width)*(((i*11)%9)/8-.5)
   let oy=(tall-height)*(((i*5)%8)/7-.5)
   if(tile.edit){
    // Pull the finished print away from the viewer toward the outside
    // of its cell. It never crosses a pending decision, even during a pan.
    const {exit,enter}=tile.edit
    const leave=reduced?0:exit,arrive=reduced?0:enter
    const scale=1-.54*leave-.29*arrive
    const shift=.27*leave-.14*arrive
    ox+=width*shift*clamp((cell.x-.5)*4,-1,1)
    oy+=height*shift*clamp(cell.y*3,-1,1)
    width*=scale
    height*=scale
    tile.style.opacity=1-leave*leave-arrive
   }
   const offset=wrap(cell.x+ox/period-x-dx)
   const top=cell.y*rise+oy-(y+dy)*h*z-height/2
   const half=width/(2*r)
   project(tile,offset,half,top,height)
   if(period>arc&&Math.abs(offset)+(half+edge)*r/period>1){
    const copy=continuation(tile)
    copy.style.opacity=tile.style.opacity
    project(copy,offset-Math.sign(offset),half,top,height)
   }else if(seams.has(tile)){
    seams.get(tile).remove()
    seams.delete(tile)
   }
  })
 }
 // When a decision advances in the reader, the next print can be
 // on the far side of the wall. Restore the scale and follow that review.
 if(start&&start.focus!==state.focus&&state.focus>=0&&zoom>min&&(!hybrid||manual))locate(state.focus)
 paint(0)
 return {paint,locate,bringIntoView,moving,check:layout?.check,save:()=>{
  bounds.disconnect()
  document.removeEventListener('keydown',shortcuts)
  const focus=Number(sheet.querySelector('.lit')?.dataset.id??-1)
  if(hybrid){
   if(session.current!=null){
    session.hybridPositions={...layout.snapshot(),work,camera:{x:x+dx,y:y+dy,z,manual,focus}}
    if(!session.paused)session.camera={reviewStart:performance.now()}
   }
   return
  }
  if(study)return
  session.camera={x:x+dx,y:limitY(y+dy),z:zoom,manual,focus}
  if(!session.paused&&session.current!=null)session.camera.reviewStart=performance.now()
 }}
}
