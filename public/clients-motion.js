// Only the amount of enlargement has inertia. Repack from the interpolated
// sizes on every frame so adjacent edges never move at different speeds.
function clientLens(groups,plane,pack,curve){
 const active=new Map()
 let frame,last,group
 function tick(now){
  const dt=clamp(now-last,0,55)/1000,speed=22,decay=Math.exp(-speed*dt)
  last=now
  const changed=new Set()
  for(const [p,m] of active){
   const g=m.group,value=g.hover.get(p)||0
   if(value===m.target&&!m.velocity)continue
   const delta=value-m.target,v=m.velocity+speed*delta
   let next=m.target+(delta+v*dt)*decay
   m.velocity=(m.velocity-speed*v*dt)*decay
   if(Math.abs(delta)+Math.abs(v)/speed<.0004){
    next=m.target
    m.velocity=0
    if(!next)active.delete(p)
   }
   g.hover.set(p,next)
   changed.add(g)
  }
  changed.forEach(pack)
  frame=changed.size?requestAnimationFrame(tick):null
 }
 function run(){
  if(frame||!active.size)return
  last=performance.now()
  frame=requestAnimationFrame(tick)
 }
 function clear(immediate=false){
  group?.el.classList.remove('underLens')
  group=null
  if(immediate){
   cancelAnimationFrame(frame)
   frame=null
   for(const g of groups)if(g.hover?.size){g.hover.clear();pack(g)}
   active.clear()
  }else{
   for(const m of active.values())m.target=0
   run()
  }
 }
 function move(px,py,print){
  if(reduced)return
  const next=print?groups[+print.parentElement.dataset.client]:group
  if(next!==group)clear()
  if(!next)return
  group=next
  const rect=plane.getBoundingClientRect()
  const {x,y,z}=curve?curve.local(group,px,py-rect.top):{
   x:(px-rect.left)*plane.offsetWidth/rect.width-group.el.offsetLeft,
   y:(py-rect.top)*plane.offsetWidth/rect.width-group.el.offsetTop,
   z:rect.width/plane.offsetWidth
  }
  // Measure from the resting sheet, including any current agent activity.
  // Growing a tile under a stationary pointer cannot feed back into the lens.
  const base=curve||group.sizes.size?group.sheet(p=>group.sizes.get(p)??1,curve?group.display:undefined).positions:group.positions
  let total=0
  for(const [p,b] of base){
   const detached=p.classList.contains('detached')
   const d=Math.max(Math.abs(x-b.x)-b.w/2,Math.abs(y-b.y)-b.h/2)
   const edge=Math.min(b.w,b.h)*.55+10/z
   const weight=detached||print?.classList.contains('detached')?Number(p===print):smooth(clamp(.58-d/edge,0,1))
   if(!weight&&!active.has(p))continue
   const gain=p.matches('.samplePrint')?clamp(36/(Math.max(b.w,b.h)*z),.1,.58):clamp(42/(b.w*z),.06,.19)
   if(!active.has(p))active.set(p,{velocity:0,group})
   active.get(p).target=gain*weight
   total+=weight
  }
  if(!total)return clear()
  group.el.classList.add('underLens')
  run()
 }
 return {move,clear}
}

// One clock drives both checks and routine work under the review.
// Routine jobs never enter the human queue or run on a blocked frame.
function studioPass(el,name,treatment){
 el.insertAdjacentHTML('beforeend','<div aria-hidden="true" class="agentPass '+treatments[treatment][2]+'">'+
  '<div class="negative">'+photo(name)+'<div class="developed">'+photo(name)+'</div><i class="edge"></i></div>'+nodeCursor('')+'</div>')
 return el.lastElementChild
}
function clientRoutine(index,time){
 const period=5380+index*317
 const elapsed=time+[0,530,3030,1940,4570][index]
 const cycle=Math.floor(elapsed/period)
 const progress=(elapsed%period)/(period-1640)
 const client=clients[index]
 const photos=supportingPhotos(client)
 return {name:photos[cycle%photos.length],progress,cycle,treatment:(cycle+index*2)%treatments.length}
}
function clientClock(paint){
 let frame,last
 const board=state.board
 function tick(now){
  if(!board.live?.running)return
  if(!document.hidden){
   board.live.time+=clamp(now-last,0,100)
   paint(board.live)
  }
  last=now
  frame=requestAnimationFrame(tick)
 }
 return {
  start(){cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(tick)},
  stop(){cancelAnimationFrame(frame)}
 }
}
// A decision gets one pass on its own print, independent of the routine edit
// cycling through that group. Only the studio clock advances this pass.
function resumeClientEdit(el,id){
 const entry=state.history.find(h=>h.id===id)
 const pins=entry.pins||[]
 const label=[
  state.look===4?'Matching reference':'Applying '+looks[state.look],
  state.approved?'Applying crop':'Keeping full frame',
  'Editing 9 · Waiting on Sam',
  pins.length?'Removing bystanders':'Keeping everyone',
  'Retouching',
  'Gallery sent',
  entry.retoucher?'With retoucher':'Repairing edge'
 ][id]
 const pass=document.createElement('div')
 pass.className='agentPass resumePass working'
 pass.setAttribute('aria-hidden','true')
 const wipe=id===0||id===1&&state.approved
 const [w,h]=sources[id]||[1,1]
 const tracks=pins.map(({points,kind})=>{
  const shape=points.length===1?'<circle cx="'+points[0][0]+'" cy="'+points[0][1]+'" r="24"/>':'<polyline points="'+points.join(' ')+'"/>'
  return '<g class="'+kind+'">'+shape+'</g>'
 }).join('')
 const mask=tracks?'<svg class="tracks" viewBox="0 0 '+w+' '+h+'">'+tracks+'</svg>':''
 pass.innerHTML='<div class="negative">'+photo(jobs[id].photo)+(wipe?
  '<div class="developed">'+finishedPhoto(id)+'</div><i class="edge"></i>':mask)+'</div>'+nodeCursor(label)
 el.append(pass)
 el.classList.add('agentActive','resuming')
 const caption=pass.querySelector('.operator span')
 const marks=pass.querySelectorAll('.tracks g')
 const move=(x,y)=>{
  pass.style.setProperty('--x',x*100+'%')
  pass.style.setProperty('--y',y*100+'%')
 }
 return t=>{
  if(t>=1){
   el.classList.remove('agentActive','resuming')
   pass.remove()
   return
  }
  const p=1-(1-t)**1.8
  pass.style.opacity=Math.min(1,(1-t)*8)
  if(pins.length&&!entry.retoucher){
   const i=Math.min(pins.length-1,Math.floor(p*pins.length))
   const {kind,points}=pins[i]
   const offset=(points.length-1)*(p*pins.length-i)
   const [x,y]=points[Math.floor(offset)],[endX,endY]=points[Math.ceil(offset)]
   move((x+(endX-x)*(offset%1))/w,(y+(endY-y)*(offset%1))/h)
   marks.forEach((mark,n)=>mark.classList.toggle('active',i===n))
   const action=kind==='Remove'?'Removing':label
   const text=action+(pins.length>1?' · '+(i+1):'')
   if(caption.textContent!==text)caption.textContent=text
  }else{
   move(.12+.7*p,.37+.08*Math.sin(p*Math.PI*2))
   pass.style.setProperty('--split',p*100+'%')
  }
 }
}
function clientPlayback(groups,select,follow,stacked,pack,resetView){
 const button=$('.playEdits'),board=state.board
 const editMs=2050,checkMs=1390,popMs=920
 const clock=clientClock(paint)
 const resumed=new Map()
 function paintReturns({time,returns}){
  if(!returns?.size)return
  for(const [id,start] of returns){
   const t=clamp((time-start-460)/2530,0,1)
   if(!resumed.has(id)){
    const el=groups.flatMap(g=>g.proofs).find(p=>+p.dataset.job===id)
    if(!el)continue
    resumed.set(id,resumeClientEdit(el,id))
   }
   resumed.get(id)(t)
   if(t===1){resumed.delete(id);returns.delete(id)}
  }
 }
 function clearReturns(){
  for(const finish of resumed.values())finish(1)
  resumed.clear()
 }
 let automatic=false
 function updateCounts(){
  const ready=state.queue.filter(id=>!board.live.pending.has(id))
  for(const filter of document.querySelectorAll('.clientFilters button')){
   const f=+filter.dataset.filter
   filter.querySelector('span').textContent=ready.filter(id=>f===-1||clientStatus(id)===f).length
  }
  for(const g of groups){
   const label=g.label.querySelector('span')
   const n=g.client.ids.filter(id=>ready.includes(id)&&(board.filter===-1||clientStatus(id)===board.filter)).length
   label.hidden=!n&&!g.el.classList.contains('settled')
   label.textContent=n||'✓'
  }
 }
 function controls(){
  updateCounts()
  select(state.focus)
  const playing=board.live?.running
  button.title=(playing?'Pause':'Resume')+' edits'
  button.setAttribute('aria-label',button.title)
  button.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="'+
   (playing?'M7 5h3v14H7zM14 5h3v14h-3z':'M7 4 20 12 7 20Z')+'"/></svg>'
  button.classList.toggle('playing',!!playing)
  const toggle=$('.reviewLive')
  if(toggle){
   toggle.title=button.title
   toggle.setAttribute('aria-label',button.title)
   toggle.classList.toggle('running',!!playing)
   toggle.innerHTML=button.innerHTML
  }
 }
 function clearPass(g){
  if(!g.pass)return
  g.pass.parentElement.classList.remove('agentActive','routinePass')
  g.pass.remove()
  g.pass=null
 }
 function reset(g){
  clearPass(g)
  for(const p of g.proofs)p.classList.remove('pendingEdit','surfacing')
  g.sizes?.clear()
  g.track=null
 }
 function stop(dispose=false){
  clock.stop()
  if(dispose)return
  clearReturns()
  board.live={pending:new Set(),schedule:new Map(),time:0,running:false}
  for(const g of groups){reset(g);pack(g)}
  controls()
 }
 function begin(){
  clearReturns()
  automatic=true
  const ids=(stacked()?clients.flatMap(c=>c.ids):order)
   .filter(id=>state.queue.includes(id)&&!(id===5&&state.delivery.held))
  let start=520
  const starts=new Map()
  for(const [i,id] of ids.entries()){
   starts.set(id,start)
   start+=[5420,7360,4880,6540,8320,5960][i]||6000
  }
  board.live={pending:new Set(starts.keys()),schedule:starts,running:true,time:0}
 }
 function routine(g,index,time){
  const {name,cycle,progress,treatment}=clientRoutine(index,time)
  if(progress>=1){clearPass(g);return}
  if(!g.pass||g.cycle!==cycle){
   clearPass(g)
   const prints=g.prints.filter(p=>!p.hidden&&p.dataset.photo===name&&!p.matches('.detached,.movingPrint')&&(!board.curved||!p.matches('.mono,.insetDetail')))
   if(!prints.length)return
   const el=prints[cycle%prints.length]
   g.pass=studioPass(el,name,treatment)
   g.cycle=cycle
   el.classList.add('agentActive','routinePass')
  }
  renderEdit(g.pass,treatment,reduced?.55:progress)
 }
 function processProof(g,el,id,t){
  const treatment=[3,2,4,0,1,7,5][id]
  if(!g.track){
   clearPass(g)
   g.track=el
   if(automatic&&state.current===null&&!panel.open)follow(el)
   el.classList.add('agentActive')
   g.pass=studioPass(el,jobs[id].photo,treatment)
  }
  if(t<editMs){
   renderEdit(g.pass,treatment,reduced?.55:t/editMs)
  }else{
   if(!g.pass.classList.contains('checking')){
    g.pass.className='agentPass'
    g.pass.querySelector('.negative').innerHTML=photo(jobs[id].photo)+checkOverlay(id)
    g.pass.querySelector('.operator span').textContent=checkLabels[id]
   }
   checkPhoto(g.pass,id,reduced?.7:(t-editMs)/checkMs)
  }
 }
 function paint({time,pending,schedule}){
  paintReturns(board.live)
  // Run checks on a shared timeline, including clients outside the filter.
  let surfaced
  for(const id of pending){
   if(time-schedule.get(id)<editMs+checkMs)continue
   pending.delete(id)
   surfaced=id
  }
  const ease=v=>smooth(clamp(v,0,1))
  groups.forEach((g,index)=>{
   if(g.el.hidden||g.el.inert)return
   let changed=false
   for(const el of g.heroes){
    const id=+el.dataset.id
    const start=schedule.get(id)
    if(start===undefined)continue
    const t=time-start,pop=t-editMs-checkMs
    if(pop>=popMs&&!g.sizes.has(el))continue
    el.classList.toggle('pendingEdit',pop<0)
    el.classList.toggle('surfacing',pop>=0&&pop<popMs&&!reduced)
    if(t>=0&&pop<0)processProof(g,el,id,t)
    if(pop>=0&&g.track===el){
     clearPass(g)
     g.track=null
    }
    const base=g.heroes.length===2?.46:.36
    const size=reduced?(pop<0?base:1):base+.12*ease(t/720)+(1-base-.12)*ease(pop/560)
     +.085*ease(pop/440)*(1-ease((pop-440)/480))
    if(size!==g.sizes.get(el))changed=true
    if(pop>=popMs)g.sizes.delete(el)
    else g.sizes.set(el,size)
   }
   if(changed)pack(g)
   if(!g.track)routine(g,index,time)
  })
  if(surfaced!==undefined){
   updateCounts()
   select(automatic&&!panel.open&&clientQueue().includes(surfaced)?surfaced:state.focus)
  }
 }
 function refresh(){
  groups.forEach(g=>{reset(g);pack(g)})
  if(board.live.running||board.live.time||board.live.pending.size||board.live.returns?.size)paint(board.live)
  controls()
 }
 const showAll=$('.showChecks')
 if(showAll)showAll.onclick=()=>{
  board.live.pending.clear()
  board.live.schedule.clear()
  refresh()
 }
 $('.restartEdits').onclick=()=>{
  resetView()
  begin()
  refresh()
  clock.start()
 }
 button.onclick=()=>{
  board.live.running=!board.live.running
  if(board.live.running)clock.start()
  else clock.stop()
  controls()
 }
 function start(){
  if(!board.live){
   if(reduced)return stop()
   begin()
  }
  refresh()
  if(board.live.running)clock.start()
 }
 function review(id){
  automatic=false
  // Opening a check early releases its operator to work on a different photo.
  board.live.pending.delete(id)
  const scheduled=board.live.schedule.delete(id)
  if(scheduled){
   const g=groups.find(g=>g.client.ids.includes(id))
   if(!g.el.hidden){
    reset(g)
    pack(g)
    paint(board.live)
   }
  }
  paintReturns(board.live)
  controls()
 }
 return {start,stop,refresh,review,takeControl(){automatic=false},detach(p){
  const g=groups[+p.parentElement.dataset.client]
  if(g.pass?.parentElement===p){clearPass(g);g.track=null}
  board.live.pending.delete(+p.dataset.id)
  board.live.schedule.delete(+p.dataset.id)
  g.sizes.delete(p)
  p.classList.remove('pendingEdit','surfacing')
  pack(g)
 }}
}
