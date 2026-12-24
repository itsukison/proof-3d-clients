// Sample client assignments for the studio's existing jobs. Supporting prints
// are details and alternate treatments, never additional gallery selections.
let clientCanvas
const clients=[
 {name:'Atlas Journal',ids:[6,2],additional:['shoal','doves','lake'],roll:['boat','market','nets','dancer'],at:[.505,.505,.38]},
 {name:'Lena Brooks',ids:[0],additional:['escalator'],roll:['train','rail','bus','platform'],at:[.179,.255,.254]},
 {name:'Jules & Camille',ids:[3],additional:['meadow'],roll:['terrace','bouquet','paris','newyork'],at:[.819,.248,.25]},
 {name:'Alex Morgan',ids:[1,5],additional:['crossing','glimpse','aquarium'],roll:['window','kiosk','toronto','flowers'],at:[.19,.777,.307]},
 {name:'Noah Kim',ids:[4],additional:['sunlight'],roll:['river','scooter','balloons','wyoming'],at:[.831,.775,.249]}
]
// Extra frames belong to the working roll only, never the delivery edition.
const workingRoll=c=>curvedClients()?[...c.roll,...c.additional]:c.roll
const supportingPhotos=c=>workingRoll(c).filter(name=>!c.ids.some(id=>jobs[id].photo===name))
const clientFor=id=>clients.find(c=>c.ids.includes(id))
const clientStates=['Needs input','Needs approval','Failed']
const clientStatus=id=>clientStates.indexOf(jobs[id].status)
function clientQueue(){
 const f=state.board.filter
 return state.queue.filter(id=>f===-1||clientStatus(id)===f)
}
// Keep all drafts reachable, but only call attention to completed checks.
function readyChecks(){
 return clientQueue().filter(id=>!state.board.live?.pending.has(id))
}
function clientResult(id){
 const label=decisionLabel(state.history.find(h=>h.id===id))
 return {label:clientFor(id).name+' · '+label,content:finishedPhoto(id)+'<span>'+label+'</span>'}
}
function clientWall(){
 const board=state.board??={filter:-1,zoom:1,x:0,y:0,offsets:{}}
 if(!clientQueue().length&&board.filter!==-1)Object.assign(board,{filter:-1,zoom:1,x:0,y:0,client:null})
 const curved=curvedClients()
 if(board.curved!==curved)Object.assign(board,{curved,zoom:1,x:0,y:0,client:null})
 const views=[['clients','Clients'],['clients-3d','3D clients'],['hybrid','3D gallery']]
 const current=curved?'clients-3d':'clients'
 const menu=btn('views',$('.brand').innerHTML+icon('m6 10 6 6 6-6',15),'signature','Studio menu')
 const filters=['All',...clientStates].map((name,i)=>{
  const n=state.queue.filter(id=>!i||clientStatus(id)===i-1).length
  return '<button class="tone'+(i-1)+'" data-filter="'+(i-1)+'" '+(!n&&i?'disabled':'')+'>'+
   (i?'<i></i>':'')+name+' <span>'+n+'</span></button>'
 }).join('')
 const groups=clients.map((c,k)=>{
  const heroes=c.ids.map(id=>{
   const j=jobs[id]
   if(!state.queue.includes(id)){
    const result=clientResult(id)
    return `<button class="clientPrint resultPrint" data-job="${id}" aria-label="${result.label}">${result.content}</button>`
   }
   const held=id===5&&state.delivery.held
   const title=held?'On hold':j.title
   return openBtn(id,photo(j.photo)+'<span class="issueLabel"><i></i>'+title+'</span>','clientPrint flagged tone'+clientStatus(id))
  }).join('')
  // Alternate close details with full frames around the open proofs.
  const samples=curved?curvedSamples(c):Array.from({length:12},(_,i)=>({
   name:c.roll[(i+[0,2,3][Math.floor(i/4)])%4],
   treatment:['','detailLeft','detailRight','','mono','detailLeft','detailRight','mono','mono','mono','detailRight','detailLeft'][i]
  }))
  const details=samples.map(({name,treatment})=>{
   return `<button class="clientPrint samplePrint ${treatment}" data-photo="${name}" aria-label="Preview ${name} · ${c.name}"><div class="printFace">${photo(name)}</div></button>`
  }).join('')
  return `<section class="clientGroup" aria-label="${c.name}" data-client="${k}">
   <button class="clientName">${c.name}<span></span>${icon('M4 12h16m-6-6 6 6-6 6',15)}</button>
   ${heroes}${details}</section>`
 }).join('')
 const play=btn('playEdits','','playEdits','Pause edits')
 const restart=btn('restartEdits',icon('M4 9a8.5 8.5 0 1 1 1 9M4 3v6h6',17)+'<span>Restart</span>','restartEdits','Restart edits')
 const activity=btn('activity',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',18)+'Activity','','Activity')
 const reset=btn('arrange',icon('M4 9a8.5 8.5 0 1 1 1 9M4 3v6h6',17),'','Restore photo positions')
 return `<div class="wall clients${curved?' clients3d':''}">
  <div class="clientBar">${menu}<div class="clientFilters" role="group" aria-label="Filter open reviews">${filters}</div><div class="clientTools">${play}${restart}${activity}</div></div>
  <div class="clientStage" aria-label="${curved?'Curved client wall. Drag to rotate, scroll to zoom.':'Client photo canvas'}">
   <div class="clientPlane">${groups}</div>
   ${curved?'<div class="clientArrows" hidden>'+btn('prevClient',icon('m15 5-7 7 7 7',19),'','Previous client')+btn('nextClient',icon('m9 5 7 7-7 7',19),'','Next client')+'</div>':''}
   ${curved&&!board.explored&&!reduced&&board.filter===-1?'<div class="panHint">'+icon('M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',16)+'Drag to rotate · Scroll to zoom</div>':''}
  </div>
  <div class="clientFoot">
   <div class="mapViews">${views.map(([key,name])=>`<a href="#${key}"${current===key?' aria-current="page"':''}>${name}</a>`).join('')}</div>
   <div class="clientFocus">${count()?btn('turnLeft',icon('m15 6-6 6 6 6',17),'','Previous decision')+
    '<div class="clientSummary" aria-live="polite"></div>'+btn('turnRight',icon('m9 6 6 6-6 6',17),'','Next decision')+
    btn('locate','Review '+right,'goReview')+
    btn('showChecks','Show all','goReview showChecks','Show all open decisions'):btn('summary','All caught up '+diag,'goReview','All caught up · View summary')}</div>
   <div class="mapZoom">${reset}${btn('less',icon('M5 12h14',16),'','Zoom out')}${btn('scale','100%','','Reset view')}${btn('more',icon('M5 12h14M12 5v14',16),'','Zoom in')}${btn('fit',icon('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',17),'','Fit all clients')}</div>
  </div></div>`
}

// The middle band has one shared height. The side stacks divide it, and
// each outer strip is packed from its inside edge, even mid-animation.
function clientLayout(heroes,prints,width,factor=()=>1){
 const pair=heroes.length===2,gap=width*.012
 const hero=width*(pair?.38:.577)
 const sizes=heroes.map(factor),largest=Math.max(...sizes)
 // At rest the center prints share the scale of the surrounding contact sheet.
 const height=hero/1.5*Math.max(largest,pair?.66:.52)
 const positions=new Map()
 function put(el,x,y,w,h){positions.set(el,{x,y,w,h})}
 const middle=sizes.reduce((sum,s)=>sum+s*hero,0)+(pair?gap:0)
 let x=-middle/2
 heroes.forEach((el,i)=>{
  const w=hero*sizes[i]
  put(el,x+w/2,0,w,height)
  x+=w+gap
 })
 let next=0
 for(const sign of [-1,1]){
  const a=prints[next++],b=prints[next++],fa=factor(a),fb=factor(b)
  const width0=(width-hero*heroes.length-gap*(heroes.length+1))/2
  const side=width0*Math.min(1,largest)+hero*heroes.length*Math.max(0,1-largest)*.26
  const ratio=sign<0?.47:.56
  const split=(height-gap)*ratio*fa/(ratio*fa+(1-ratio)*fb)
  const position=w=>sign*(middle/2+gap+w/2)
  const wa=side*.92*fa,wb=side*fb
  put(a,position(wa),(split-height)/2,wa,split)
  put(b,position(wb),(split+gap)/2,wb,height-gap-split)
 }
 function row(sign,units,heights){
  const strip=prints.slice(next,next+4)
  next+=4
  const scales=strip.map(p=>factor(p)*Math.min(1,.6+largest*.4))
  const widths=units.map((v,i)=>v*width*scales[i])
  let x=-(widths.reduce((a,v)=>a+v,0)+gap*3)/2
  const inner=height/2+gap
  let extent=0
  strip.forEach((p,i)=>{
   const w=widths[i],h=width*(pair?.105:.131)*heights[i]*scales[i]
   put(p,x+w/2,sign*(inner+h/2),w,h)
   extent=Math.max(extent,inner+h)
   x+=gap+w
  })
  return extent
 }
 const extent=row(-1,[.17,.112,.19,.149],[.78,1,.89,.71])
 row(1,[.134,.17,.146,.176],[.74,1.06,1,.87])
 return {positions,extent}
}
function bindClients(returning){
 const board=state.board,stage=$('.clientStage'),plane=$('.clientPlane')
 const wall=stage.closest('.clients')
 const filters=[...document.querySelectorAll('[data-filter]')]
 const groups=clients.map((client,i)=>{
  const el=plane.children[i]
  return {client,el,label:el.firstElementChild,proofs:[...el.querySelectorAll('.flagged,.resultPrint')],prints:[...el.querySelectorAll('.samplePrint')]}
 })
 const curve=board.curved?clientCylinder(board,stage,groups):null
 if(curve)for(const g of groups)for(const p of [...g.proofs,...g.prints]){
  const img=p.querySelector('img')
  if(!img){p.photoRatio=.8;continue} // Approved 4:5 crop
  const measure=()=>{p.photoRatio=img.naturalWidth/img.naturalHeight}
  if(img.naturalWidth)measure()
  else img.addEventListener('load',()=>{measure();pack(g)},{once:true})
 }
 const hint=stage.querySelector('.panHint')
 function dismissHint(){
  if(!hint||hint.hidden)return
  hint.hidden=true
  board.explored=true
 }
 let w,h,worldHeight,drag
 const zoomOut=$('.mapZoom [data-do=less]'),zoomIn=$('.mapZoom [data-do=more]')
 const scale=$('.mapZoom [data-do=scale]'),arrange=$('[data-do=arrange]')
 function camera(animate=true,travel=false){
  lens.clear()
  if(animate) dismissHint()
  const z=board.zoom
  if(curve){
   for(const g of groups)g.label.setAttribute('aria-pressed',board.client===g.client.name)
   stage.querySelector('.clientArrows').hidden=!board.client||groups.filter(g=>!g.el.hidden&&!g.el.inert).length<2
   curve.move(animate,travel)
  }else{
   board.x=clamp(board.x,-Math.max(0,(z-1)*w/2),Math.max(0,(z-1)*w/2))
   board.y=worldHeight*z<h?(h-worldHeight*z)/2:clamp(board.y,h-worldHeight*z,0)
   plane.style.transform=`translate(${board.x+(1-z)*w/2}px,${board.y}px) scale(${z})`
   plane.style.setProperty('--inv',1/z)
   for(const g of groups){
    for(const p of g.proofs){
     p.classList.toggle('compactPrint',parseFloat(p.style.width)*z<(p.matches('.resultPrint')?150:108))
    }
   }
  }
  scale.textContent=Math.round(z*100)+'%'
  zoomOut.disabled=z<=.6
  zoomIn.disabled=z>=4
  arrange.hidden=!!curve||board.filter!==-1||!Object.keys(board.offsets).length
 }
 function place(el,p){
  const offset=!wall.inert&&!curve&&board.filter===-1&&board.offsets[el.dataset.key]
  const shift=offset||[0,0]
  el.classList.toggle('detached',!!offset)
  el.dataset.owner=el.parentElement.getAttribute('aria-label')
  el.style.removeProperty('scale')
  el.style.width=p.w+'px'
  el.style.height=p.h+'px'
  const parentX=parseFloat(el.parentElement.style.left),parentY=parseFloat(el.parentElement.style.top)
  if(curve){el.style.left=p.x+'px';el.style.top=p.y+'px';return}
  el.style.left=clamp(p.x+shift[0]*w,p.w/2-parentX,w-parentX-p.w/2)+'px'
  el.style.top=clamp(p.y+shift[1]*h,p.h/2-parentY,worldHeight-parentY-p.h/2)+'px'
 }
 function pack(g){
  if(!g.positions||g.el.hidden)return
  g.factor=p=>p.classList.contains('detached')?1:(g.sizes.get(p)??1)*(1+(g.hover.get(p)??0))
  const {positions,extent}=g.sheet(g.factor)
  for(const [p,b] of positions){
   if(p.classList.contains('detached')){
    p.style.scale=1+(g.hover.get(p)??0)
   }else{
    p.style.left=b.x+'px';p.style.top=b.y+'px'
    p.style.width=b.w+'px';p.style.height=b.h+'px'
   }
  }
  g.label.style.top=(-extent-15)+'px'
  curve?.pack(g,positions,extent)
 }
 function layout(){
  lens.clear(true)
  w=stage.clientWidth;h=stage.clientHeight
  const ids=wall.inert?state.queue:clientQueue()
  const visible=groups.filter(g=>wall.inert||board.filter===-1||g.client.ids.some(id=>ids.includes(id)))
  const narrow=w<740,stack=narrow||h>w*.96||h<385
  const n=visible.length
  const rowH=Math.max(250,Math.min(h*.97,narrow?Math.min(334,w*.8):Math.min(430,w*.61)))
  worldHeight=stack?Math.max(h,rowH*n):h
  curve?.resize(w,h,worldHeight,stack,n)
  filters.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===board.filter))
  if(curve){
   const target=filters[board.filter+1],bar=target.parentElement
   bar.style.setProperty('--tab-left',target.offsetLeft+'px')
   bar.style.setProperty('--tab-width',target.offsetWidth+'px')
  }
  groups.forEach((g,k)=>{
   const {client,el,label,proofs,prints}=g
   const i=visible.indexOf(g)
   el.hidden=i<0
   if(el.hidden)return
   const active=client.ids.filter(id=>ids.includes(id))
   const featured=proofs.filter(p=>p.hasAttribute('data-id')&&active.includes(+p.dataset.id))
   const others=proofs.filter(p=>!featured.includes(p))
   const heroes=curve||!featured.length?proofs:featured
   const extras=heroes===proofs?prints:[...others,...prints]
   const pair=heroes.length===2
   let x,y,width
   if(curve){
    [x,y,width,g.height]=curve.slot(k,i,n,rowH,pair)
    g.width=width
    g.sheet=(factor,pose)=>curve.sheet(g,k,factor,pose)
   }else{
    const [cx,cy,span]=client.at
    x=stack?.5:n===5?cx:(i+.5)/n
    y=stack?(i+.5)/n:n===5?cy:.5
    const maxWidth=stack?Math.min(w*.91,rowH*(pair?1.47:1.03)):n===5?Math.min(w*span,h*(k===0?.9:pair?.732:.53)):Math.min(w*.9/n,h*(pair?1.35:1))
    const room=Math.min(y*worldHeight-38,(1-y)*worldHeight-8)
    width=Math.min(maxWidth,room/(pair?.26:.35))*(active.length?1:.68)
    g.sheet=factor=>clientLayout(heroes,extras,width,factor)
   }
   // Leave the live corners of the sheet in view behind a raised print.
   const slot=n===5?k:[1,4,2,3][i]
   const [bx,by]=[[.5,1],[.1,.055],[.9,.055],[.1,.945],[.9,.945]][slot]
   // Fit the left and right prints inside the narrow review backdrop.
   const restX=clamp(bx*w,Math.min(w*.25,92),w-Math.min(w*.25,92))
   el.style.setProperty('--rest-x',restX-x*w+'px')
   el.style.setProperty('--rest-y',by*h-y*worldHeight+'px')
   el.style.setProperty('--rest-scale',Math.min(1,Math.min(w*.48,Math.max(210,w*.24))/width))
   if(curve)curve.place(g,x*w,y*worldHeight)
   el.style.left=x*w+'px'
   el.style.top=y*worldHeight+'px'
   el.classList.toggle('settled',!active.length)
   label.querySelector('span').textContent=active.length||'✓'
   const {positions,extent}=g.sheet()
   g.extent=extent
   g.positions=positions
   g.heroes=heroes
   Object.assign(g,{extras,width,hover:new Map(),sizes:new Map()})
   label.style.top=(-extent-15)+'px'
   for(const [j,p] of [...proofs,...prints].entries()){
    p.dataset.key=k+'-'+j
    p.hidden=!positions.has(p)
    if(!p.hidden)place(p,positions.get(p))
   }
  })
  camera(false)
 }
 function center(x,y,z,travel=false){
  board.zoom=clamp(z,.6,4)
  board.x=(w/2-x)*board.zoom
  board.y=h/2-y*board.zoom
  camera(true,travel)
 }
 function fit(){board.client=null;center(w/2,h/2,1,!!curve)}
 function zoom(z,x=w/2,y=h/2){
  z=clamp(z,.6,4)
  if(curve){
   board.client=null
   curve.zoom(z,x,y)
   camera()
   return
  }
  center(w/2+(x-w/2-board.x)/board.zoom-(x-w/2)/z,(y-board.y)/board.zoom-(y-h/2)/z,z)
 }
 function select(id,follow=false){
  if(!count()||state.current!==null)return
  const ids=readyChecks()
  const waiting=!ids.length
  const dock=$('.clientFocus')
  dock.classList.toggle('waiting',waiting)
  const summary=$('.clientSummary')
  const buttons=dock.querySelectorAll('[data-do^=turn]')
  buttons.forEach(b=>b.disabled=ids.length<2)
  plane.querySelector('.chosen')?.classList.remove('chosen')
  if(waiting){
   state.focus=-1
   summary.textContent=board.live.running?'Agents editing':'Edits paused'
   return
  }
  if(!ids.includes(id))id=ids[0]
  state.focus=id
  const j=jobs[id],c=clientFor(id)
  const chosen=plane.querySelector('[data-id="'+id+'"]')
  chosen.classList.add('chosen')
  summary.innerHTML=`<span>${c.name} · ${id===5&&state.delivery.held?'Gallery held':j.title}</span>
   <small class="tone${clientStatus(id)}"><i></i>${reviewStatus(j)} · Due ${j.time}</small>`
  if(follow){
   const box=chosen.getBoundingClientRect(),bounds=stage.getBoundingClientRect()
   if(box.left<0||box.right>w||box.top<bounds.top||box.bottom>bounds.bottom){
    center(chosen.parentElement.offsetLeft+chosen.offsetLeft,chosen.parentElement.offsetTop+chosen.offsetTop,board.zoom)
   }
  }
 }
 spotlight=id=>{
  playback.takeControl()
  if(curve)reveal(groups.find(g=>g.client.ids.includes(id)),id)
  else select(id,true)
 }
 function reveal(group,selected){
  const {el,positions}=group
  const edge=Math.max(...[...positions.values()].map(p=>p.x+p.w/2))
  const id=selected??group.client.ids.find(id=>readyChecks().includes(id))
  if(id!=null)select(id)
  if(curve){
   if(!board.client)board.overview={x:board.x,y:board.y,zoom:board.zoom}
   board.client=group.client.name
   center(group.x,group.y,curve.focusZoom(group),true)
  }else if(worldHeight>h&&id!=null){
   const proof=el.querySelector('[data-id="'+id+'"]')
   center(el.offsetLeft+proof.offsetLeft,el.offsetTop+proof.offsetTop,Math.min(w*.84/proof.offsetWidth,h*.72/proof.offsetHeight))
  }else center(el.offsetLeft,el.offsetTop,Math.max(1,Math.min(w*.43/edge,h*.44/Math.abs(group.label.offsetTop))))
 }
 // Client navigation also works during playback, before reviews surface.
 if(curve){
  function switchClient(step){
   const visible=groups.filter(g=>!g.el.hidden&&!g.el.inert)
   const current=visible.findIndex(g=>g.client.name===board.client)
   if(current<0||visible.length<2)return
   playback.takeControl()
   reveal(visible[(current+step+visible.length)%visible.length])
  }
  stage.querySelector('[data-do=prevClient]').onclick=()=>switchClient(-1)
  stage.querySelector('[data-do=nextClient]').onclick=()=>switchClient(1)
 }
 const lens=clientLens(groups,plane,pack,curve)
 const playback=clientPlayback(groups,select,el=>{
  if(reduced)return
  if(board.zoom!==1)fit()
  if(worldHeight<=h)return
  const y=el.parentElement.offsetTop+el.offsetTop
  if(y+board.y<el.offsetHeight||y+board.y>h-el.offsetHeight)center(w/2,y,1)
 },()=>worldHeight>h,pack,()=>{
  Object.assign(board,{filter:-1,offsets:{}})
  layout();fit()
 })
 function preview(el,g){
  lens.clear()
  playback.takeControl()
  inspectClient(g.client,el.dataset.photo||jobs[+el.dataset.job].photo)
 }
 for(const g of groups){
  g.label.onclick=()=>{
   playback.takeControl()
   if(curve&&board.client===g.client.name){
    Object.assign(board,board.overview,{client:null})
    camera(true,true)
   }else if(!curve&&board.zoom>1.1)fit()
   else reveal(g)
  }
  g.label.onfocus=()=>{
   if(!g.label.matches(':focus-visible'))return
   const r=g.label.getBoundingClientRect(),bounds=stage.getBoundingClientRect()
   if(r.top<bounds.top||r.bottom>bounds.bottom||r.left<0||r.right>w)center(g.el.offsetLeft,g.el.offsetTop,1)
  }
  for(const p of [...g.prints,...g.proofs]){
   p.onfocus=()=>{
    if(!p.matches(':focus-visible'))return
    if(p.matches('.flagged'))return spotlight(+p.dataset.id)
    const r=p.getBoundingClientRect(),bounds=stage.getBoundingClientRect()
    if(r.top<bounds.top||r.bottom>bounds.bottom||r.left<0||r.right>w){
     playback.takeControl()
     center(g.el.offsetLeft+p.offsetLeft,g.el.offsetTop+p.offsetTop,board.zoom)
    }
   }
   if(!p.matches('.flagged'))p.onclick=()=>preview(p,g)
  }
 }
 filters.forEach(b=>b.onclick=()=>{
  playback.takeControl()
  const filter=+b.dataset.filter
  if(curve){
   dismissHint()
   if(filter===board.filter){fit();return}
   curve.navigate(filter,()=>{layout();playback.refresh()})
  }else{
   board.filter=filter
   layout();fit();select(state.focus);playback.refresh()
  }
 })
 zoomOut.onclick=()=>{playback.takeControl();zoom(board.zoom-.2)}
 zoomIn.onclick=()=>{playback.takeControl();zoom(board.zoom+.2)}
 scale.onclick=$('.mapZoom [data-do=fit]').onclick=fit
 arrange.onclick=()=>{board.offsets={};layout();fit();playback.refresh()}
 stage.onwheel=e=>{
  e.preventDefault()
  playback.takeControl()
  if(drag)return
  board.client=null
  if(curve&&!e.ctrlKey&&!e.metaKey&&(worldHeight>h||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))){
   curve.scroll(e)
   camera()
  }else if(worldHeight>h&&!e.ctrlKey&&!e.metaKey){
   board.y-=e.deltaY;board.x-=e.deltaX;camera()
  }else{
   zoom(clamp(board.zoom*Math.exp(-e.deltaY*(e.ctrlKey?.01:.002)),.6,4),e.clientX,e.clientY-stage.getBoundingClientRect().top)
  }
 }
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('.clientArrows')||!curve&&e.target.closest('.clientName'))return
  playback.takeControl()
  const p=e.target.closest('.clientPrint')
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,ox:board.x,oy:board.y,
   photo:curve||e.pointerType==='touch'||board.filter!==-1?null:p,offset:board.offsets[p?.dataset.key]||[0,0]}
 }
 stage.onpointermove=e=>{
  if(!drag&&e.pointerType==='mouse'&&!panel.open){
   const p=e.target.closest('.clientPrint')
   if(p?.matches('.flagged:not(.pendingEdit)')&&+p.dataset.id!==state.focus){
    playback.takeControl()
    select(+p.dataset.id)
   }
   curve?.look(e.clientX,e.clientY-stage.getBoundingClientRect().top)
   lens.move(e.clientX,e.clientY,p)
  }
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.active){
   if(Math.hypot(dx,dy)<6)return
   board.client=null
   drag.active=true
   dismissHint()
   curve?.grab(drag)
   stage.setPointerCapture(e.pointerId)
   stage.classList.add('moving')
   if(drag.photo)playback.detach(drag.photo)
   lens.clear(true)
  }
  const p=drag.photo
  if(p){
   p.classList.add('movingPrint')
   const group=groups[+p.parentElement.dataset.client]
   const pos=group.positions.get(p)
   const x=group.el.offsetLeft+pos.x,y=group.el.offsetTop+pos.y
   const targetX=clamp(x+drag.offset[0]*w+dx/board.zoom,pos.w/2,w-pos.w/2)
   const targetY=clamp(y+drag.offset[1]*h+dy/board.zoom,25+pos.h/2,worldHeight-pos.h/2)
   if(Math.hypot(targetX-x,targetY-y)<14)delete board.offsets[p.dataset.key]
   else board.offsets[p.dataset.key]=[(targetX-x)/w,(targetY-y)/h]
   place(p,pos)
  }else if(curve){
   curve.drag(e)
  }else{
   board.x=drag.ox+dx;board.y=drag.oy+dy
  }
  camera(false)
 }
 function release(e){
  if(drag?.id!==e.pointerId)return
  stage.classList.remove('moving')
  drag.photo?.classList.remove('movingPrint')
  if(drag.active&&drag.photo)playback.refresh()
  if(drag.active)curve?.release(e)
  drag=null
 }
 stage.onpointerup=stage.onpointercancel=release
 // Transferring implicit touch capture from a print to the stage also
 // bubbles a lost event from the print. The swipe is still in progress.
 stage.onlostpointercapture=e=>{if(e.target===stage)release(e)}
 stage.onpointerleave=e=>{curve?.look();lens.clear();if(!drag?.active)release(e)}
 function keys(e){
  if(wall.inert||panel.open||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape')playback.stop()
  if(['Escape','0','f'].includes(e.key))fit()
  if(['=','+'].includes(e.key))zoomIn.click()
  if(e.key==='-')zoomOut.click()
 }
 document.addEventListener('keydown',keys)
 layout()
 playback.start()
 if(returning!=null&&!count()){
  // The final answer can belong to a different group than the one we opened.
  const last=plane.querySelector('[data-job="'+returning+'"]')
  const y=last.parentElement.offsetTop+last.offsetTop
  Object.assign(board,{x:0,y:h/2-y,zoom:1,client:null})
  camera(false)
 }else if(state.current===null)select(state.focus,true)
 const observer=new ResizeObserver(()=>{
  if(w===stage.clientWidth&&h===stage.clientHeight)return
  layout();fit();playback.refresh()
 })
 observer.observe(stage)
 clientCanvas={
  review(id){
   dismissHint()
   curve?.stop()
   const resetBackdrop=!wall.inert&&(board.filter!==-1||Object.keys(board.offsets).length)
   wall.inert=true
   curve?.drawBackdrop()
   lens.clear()
   if(resetBackdrop){layout();playback.refresh()}
   for(const g of groups)for(const p of g.proofs){
    const job=+p.dataset.id
    if(p.matches('.flagged')&&!state.queue.includes(job)){
     // Keep the actual slot so the print can land before the group recedes.
     const result=clientResult(job)
     delete p.dataset.id
     delete p.dataset.do
     delete board.offsets[p.dataset.key]
     p.dataset.job=job
     p.className='clientPrint resultPrint'
     p.setAttribute('aria-label',result.label)
     p.innerHTML=result.content
    }
    p.classList.toggle('lifted',job===id)
   }
   playback.review(id)
  },
  dispose(){
   curve?.stop()
   playback.stop(true)
   lens.clear(true)
   observer.disconnect()
   document.removeEventListener('keydown',keys)
  }
 }
}
