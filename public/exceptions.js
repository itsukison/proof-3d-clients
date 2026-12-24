// Local demonstration data. Points and brush strokes use source image pixels.
const sources={3:[735,490],4:[735,489],6:[736,482]}
const editions=['kiosk','window','rail','flowers','boat']
function studioSession(){
 return {queue:[6,0,3,4,1,5,2],revealed:new Set(),marks:Object.fromEntries([3,4,6].map(id=>[id,{
  pins:[],active:-1,zoom:id===6?2.5:1,
  center:id===6?[330,127]:sources[id].map(n=>n/2),mask:true,pan:false
 }])),delivery:{photos:editions.slice(0,4),recipient:'alex@example.com',access:'View only',
  message:'Hi Alex, here are the final photos from Street color. Your private gallery is ready to view.',
  held:false,editing:false,checked:true,sent:false}}
}
const plusIcon=()=>icon('M4 12h16M12 4v16',16)
const checkIcon=()=>icon('m4 12 5 5L20 6',16)
const circleButton=(a,svg,name)=>btn(a,svg,'pinButton',name)
function evidenceExtra(j){
 if(j.id===5)return '<div class="collection"></div>'
 const [w,h]=sources[j.id]
 // Outline traced on First light. The shaded crescent represents a failed cut.
 const cut=j.id===6?'<path class="loss" d="M287 130 Q289 111 299 103 Q305 97 323 96 L328 93 333 96 Q361 99 372 130 L374 142 Q367 148 364 137 Q353 114 333 110 Q306 105 287 130Z"/>':''
 return `<div class="canvas" style="aspect-ratio:${w}/${h}" tabindex="0" role="group" aria-label="${j.set}. Click to mark. Use arrow keys and Enter to place a pin.">
  <div class="negativeSpace">${photo(j.photo)}<svg viewBox="0 0 ${w} ${h}">${cut}<g class="paths"></g></svg><div class="pins"></div></div>
  <span class="aim"></span></div>`
}
function legendExtra(j){
 if(j.id===5)return '<span class="editionCount"></span>'+btn('selectPhotos','Edit selection','lineLink')
 return `<div class="magnify">${j.id===6?btn('mask','Hide mask','lineLink'):''}
 ${circleButton('pan',icon('M2 12h20M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',16),'Pan photo')}
 ${circleButton('less',icon('M4 12h16',16),'Zoom out')}${btn('fit','','zoomValue','Fit photo')}${circleButton('more',plusIcon(),'Zoom in')}</div>`
}
function composer(j,row){
 const gallery=j.id===5
 const access=gallery&&direction!=='clients'?
  `<label class="access">${icon('M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4',16)}<select aria-label="Access"><option>View only</option><option>View and download</option></select>${icon('m6 9 6 6 6-6',15)}</label>`:''
 const recipient=gallery?
  `<label class="recipient"><span>To</span><input type="email" required placeholder="Client email" autocomplete="off" aria-label="Recipient" maxlength="180">${pencil()}</label>${access}`:
  '<div class="recipient"><span>To</span>Sam <small>Photographer</small></div>'
 return `<div class="composer ${gallery?'envelope':'message'}">
  <div class="address">${recipient}</div>
  <textarea rows="3" aria-label="${gallery?'Gallery message':'Request to Sam'}" placeholder="Write a message…" spellcheck="true"></textarea>
  ${gallery?btn('previewLink','','previewLink','Preview private gallery link'):''}
  ${row}</div>`
}
function toolsForExtra(j){
 const guide=j.id===3?'Pin each person to remove.':j.id===4?'Pin each detail to retouch.':''
 return `${guide?'<p class="direction">'+guide+'</p>':''}
 <div class="pinList" role="group" aria-label="Photo marks"></div>`
}
function consequenceExtra(j){
 if(j.id===5){
  const d=state.delivery,n=d.photos.length
  if(d.editing)return n===4?'Check the client preview before sending.':n<4?'Choose '+(4-n)+' more.':'Remove one photo.'
  if(!d.message.trim())return 'Write a message before sending the gallery.'
  if(!validDelivery())return 'Enter a valid email address for the recipient.'
  if(d.held)return 'Send releases this gallery '+(d.access==='View only'?'for viewing only.':'with downloads enabled.')
  return 'Only the recipient below can '+(d.access==='View only'?'view these four photos. Downloads are off.':'view and download these four photos.')
 }
 const m=state.marks[j.id],n=m.pins.length
 if(j.id===3)return !n?'Continue without pins to keep everyone.':n===1?'Only the pinned person will be removed.':'Only the '+n+' pinned people will be removed.'
 if(j.id===4)return !n?'':n===1?'Only the pinned detail will be retouched.':'Only the '+n+' pinned details will be retouched.'
 return 'One retry on this edge only. If it fails, the original and your marks go to a retoucher. Delivery stays blocked.'
}
function validDelivery(){
 const d=state.delivery
 return d.message.trim()&&d.recipient.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.recipient.trim())&&$('.envelope input')?.validity.valid
}
function syncExtra(j,send){
 if(j.id===5){
  const d=state.delivery
  send.disabled=d.sent||d.editing||!d.checked||d.photos.length!==4||!validDelivery()
  $('[data-do=hold]').hidden=d.held
  return
 }
 const m=state.marks[j.id]
 send.disabled=j.id!==3&&!m.pins.length
 const guide=$('.toolbox .direction')
 if(guide)guide.hidden=!!m.pins.length
}
function paintPhoto(){
 const id=state.current,m=state.marks[id],[w,h]=sources[id]
 const layer=$('.negativeSpace'),z=m.zoom
 m.center=m.center.map((v,i)=>clamp(v,sources[id][i]/(2*z),sources[id][i]*(1-.5/z)))
 layer.style.transform=`translate(${50-m.center[0]*z/w*100}%,${50-m.center[1]*z/h*100}%) scale(${z})`
 layer.style.setProperty('--inverse',1/z)
 layer.classList.toggle('hiddenMask',!m.mask)
 $('.canvas').classList.toggle('panning',m.pan)
 $('.zoomValue').textContent=Math.round(z*100)+'%'
 $('.zoomValue').disabled=z===1
 $('[data-do=pan]').disabled=$('[data-do=less]').disabled=z===1
 $('[data-do=pan]').setAttribute('aria-pressed',m.pan)
 $('[data-do=more]').disabled=z>=5
 if(id===6)$('[data-do=mask]').textContent=m.mask?'Hide mask':'Show mask'
}
function magnify(factor,fx=.5,fy=.5){
 const m=state.marks[state.current],old=m.zoom
 m.zoom=clamp(Math.round(old*factor*100)/100,1,5)
 m.center=m.center.map((v,i)=>v+([fx,fy][i]-.5)*sources[state.current][i]*(1/old-1/m.zoom))
 if(m.zoom===1)m.pan=false
 paintPhoto()
}
function revealPinEditor(list){
 const row=list.querySelector('.selected')
 if(row)list.scrollLeft=clamp(list.scrollLeft,row.offsetLeft+row.offsetWidth-list.clientWidth,row.offsetLeft)
}
function paintMarks(active){
 const m=state.marks[state.current],[w,h]=sources[state.current]
 m.active=m.pins.length?clamp(active??m.active,0,m.pins.length-1):-1
 $('.pins').innerHTML=m.pins.map((p,i)=>{
  const [x,y]=p.points[0]
  const type=p.kind
  return `<button data-do="jump" data-n="${i}" class="pin ${type}" aria-label="Pin ${i+1} · ${type}" style="left:${100*x/w}%;top:${100*y/h}%">${i+1}</button>`
 }).join('')
 $('.paths').innerHTML=m.pins.filter(p=>p.points.length>1).map(p=>'<polyline points="'+p.points.join(' ')+'"/>').join('')
 const list=$('.pinList')
 // Use source pixels so the sample is independent of zoom and panning.
 list.innerHTML=m.pins.map((p,i)=>{
  const [x,y]=p.points[0]
  const crop=`<svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="${clamp(x-40,0,w-80)} ${clamp(y-40,0,h-80)} 80 80"><image href="${photoUrl(jobs[state.current].photo)}" width="${w}" height="${h}"/></svg>`
  const type=p.kind
  const preview=btn('jump',crop+'<span class="pinNumber '+type+'">'+(i+1)+'</span>','markSample','Locate mark '+(i+1)+' · '+type)
  const edit=i===m.active?`<input maxlength="220" placeholder="Add note" aria-label="Note for mark ${i+1}">
   ${circleButton('delete',icon('M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',18),'Delete mark '+(i+1))}`:''
  return `<div class="pinRow${edit?' selected':''}" data-n="${i}">${preview}${edit}</div>`
 }).join('')
 const input=list.querySelector('input')
 if(input){
  const pin=m.pins[m.active]
  input.value=pin.note
  input.oninput=()=>pin.note=input.value
  revealPinEditor(list)
  $('.pins').children[m.active].setAttribute('aria-current','true')
 }
 sync()
}
function bindExtra(j){
 if(j.id===5)return bindDelivery()
 const m=state.marks[j.id],canvas=$('.canvas'),layer=$('.negativeSpace'),[w,h]=sources[j.id]
 const list=$('.pinList')
 const resize=new ResizeObserver(()=>revealPinEditor(list))
 resize.observe(list)
 dispose=()=>resize.disconnect()
 let drag
 const point=e=>{
  const r=layer.getBoundingClientRect()
  return [Math.round(w*clamp((e.clientX-r.x)/r.width,0,1)),Math.round(h*clamp((e.clientY-r.y)/r.height,0,1))]
 }
 const add=points=>{
  const kind=j.id===3?'Remove':j.id===4?'Retouch':'Protect'
  m.pins.push({kind,points,note:''})
  paintMarks(m.pins.length-1)
  if(!reduced){
   $('.pins').lastElementChild.animate([{scale:'.55',opacity:0},{scale:'1.12',opacity:1,offset:.6},{scale:'1'}],{duration:240})
   $('.pinRow.selected').animate([{opacity:0,translate:'-8px 0'},{}],{duration:230})
  }
 }
 canvas.onwheel=e=>{
  if(e.ctrlKey)return
  e.preventDefault()
  const r=canvas.getBoundingClientRect()
  magnify(Math.exp(clamp(-e.deltaY*.002,-.4,.4)),(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height)
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,points:[point(e)],center:[...m.center],pan:m.pan||e.shiftKey}
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.pan&&j.id===6){
   const p=point(e),last=drag.points.at(-1)
   if(Math.hypot(p[0]-last[0],p[1]-last[1])<1)return
   drag.points.push(p)
   $('.paths .draft')?.remove()
   $('.paths').insertAdjacentHTML('beforeend','<polyline class="draft" points="'+drag.points.join(' ')+'"/>')
  }else if(drag.pan||Math.hypot(dx,dy)>5){
   drag.pan=true
   m.center=[drag.center[0]-dx*w/(canvas.clientWidth*m.zoom),drag.center[1]-dy*h/(canvas.clientHeight*m.zoom)]
   paintPhoto()
  }
 }
 canvas.onpointerup=()=>{if(drag&&!drag.pan)add(drag.points);drag=null}
 canvas.onpointercancel=()=>{drag=null;$('.paths .draft')?.remove()}
 let aim=[.5,.5]
 canvas.onkeydown=e=>{
  if(e.target!==canvas)return
  if(e.key==='Enter'){
   const r=canvas.getBoundingClientRect()
   add([point({clientX:r.left+r.width*aim[0],clientY:r.top+r.height*aim[1]})])
  }else if(e.key.startsWith('Arrow')){
   const step=e.shiftKey?.05:.01
   aim=[clamp(aim[0]+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),0,1),clamp(aim[1]+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')),0,1)]
   $('.aim').style.cssText='left:'+aim[0]*100+'%;top:'+aim[1]*100+'%'
  }else return
  e.preventDefault();e.stopPropagation()
 }
 paintPhoto();paintMarks()
}
function bindDelivery(){
 const d=state.delivery
 for(const [key,tag] of [['recipient','input'],['message','textarea'],['access','select']]){
  const field=$('.envelope '+tag)
  if(!field)continue
  field.value=d[key]
  field.oninput=()=>{d[key]=field.value;sync()}
 }
 renderEdition()
}
function renderEdition(){
 const d=state.delivery,collection=$('.collection')
 const link=$('.previewLink')
 link.hidden=d.editing
 const preview=direction==='clients'?'Preview gallery':'Street color'
 link.innerHTML='<span>'+d.photos.slice(0,3).map(p=>photo(p)).join('')+'</span>'+preview+' · 4 photos '+diag
 collection.classList.toggle('picking',d.editing)
 collection.innerHTML=(d.editing?editions:d.photos).map(p=>{
  const on=d.photos.includes(p)
  return `<button data-do="edition" data-photo="${p}" aria-label="${d.editing?on?'Exclude':'Include':'Inspect'} ${p}" class="${on?'included':''}">
  ${photo(p)}${d.editing?'<span>'+(on?checkIcon():plusIcon())+'</span>':''}</button>`
 }).join('')
 const change=$('[data-do=selectPhotos]')
 change.textContent=d.editing?'Check preview':'Edit selection'
 change.disabled=d.editing&&d.photos.length!==4
 const edition=$('.editionCount')
 edition.textContent=d.editing?d.photos.length+' / 4':direction!=='clients'?'Client view · 4 photos':d.access==='View and download'?'Downloads on':''
 edition.hidden=!edition.textContent
 $('.question .status').outerHTML=status(jobs[5])
 $('.qbody h2').textContent=d.editing?'Which four go in?':jobs[5].question
 sync()
}
function inspectPrint(index){
 if(direction==='clients')return inspectClient(clientFor(5),state.delivery.photos[index],true)
 const photos=state.delivery.photos,n=photos.length
 panel.className='inspect'
 panel.setAttribute('aria-label','Client gallery')
 panel.removeAttribute('aria-labelledby')
 const show=i=>{
  index=(i+n)%n
  panel.innerHTML=`<div class="panelHead">Street color ${btn('close',cross,'circle','Close photo')}</div>
  ${photo(photos[index])}<div class="inspectNav">${btn('printPrev',left,'circle','Previous photo')}${index+1} / ${n}${btn('printNext',right,'circle','Next photo')}</div>`
  $('[data-do=printPrev]').onclick=()=>show(index-1)
  $('[data-do=printNext]').onclick=()=>show(index+1)
 }
 panel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}}
 panel.onclose=()=>{panel.onkeydown=null;panel.removeAttribute('aria-label')}
 show(index)
 panel.showModal()
}
function holdGallery(){
 const d=state.delivery
 if(d.held)return
 d.held=true
 recordDecision({id:5,held:true,outcome:'Delivery paused. The gallery stayed private pending your approval.'})
}
function handleStudioAction(a,b){
 if(a==='views'){
  panel.className='views'
  panel.setAttribute('aria-labelledby','panelTitle')
  panel.innerHTML=`<div class="panelHead">Proof ${btn('close',cross,'circle','Close')}</div><h2 id="panelTitle">Studio</h2>
  <div class="viewChoices"><a href="#clients">Clients ${diag}</a><a href="#clients-3d">3D clients ${diag}</a><a href="#live">Live studio ${diag}</a><a href="#hybrid">3D gallery ${diag}</a>
  <a href="#decisions">Original gallery ${diag}</a><a href="#album">Flipbook ${diag}</a>
  ${btn('reset','Reset studio '+icon('M4 9a8.5 8.5 0 1 1 1 9M4 3v6h6'))}</div>`
  panel.querySelectorAll('a').forEach(link=>link.onclick=()=>panel.close())
  panel.showModal()
  return true
 }
 if(state.current===5){
  const d=state.delivery
  if(a==='previewLink')inspectPrint(0)
  else if(a==='selectPhotos'){
   if(!d.editing){holdGallery();d.editing=true;d.checked=false}
   else if(d.photos.length===4){d.editing=false;d.checked=true}
   renderEdition()
  }else if(a==='edition'){
   const p=b.dataset.photo
   if(!d.editing)inspectPrint(d.photos.indexOf(p))
   else{
    d.photos=d.photos.includes(p)?d.photos.filter(t=>t!==p):[...d.photos,p]
    renderEdition()
   }
  }else if(a==='hold'){
   holdGallery()
   if(exploring)deferReview()
   else if(count()>1)step(1)
   else renderEdition()
   notify('Street color is on hold. Only you can release it.')
  }else return false
  return true
 }
 const m=state.marks[state.current]
 if(!m)return false
 const n=+b.closest('[data-n]')?.dataset.n
 if(a==='less'||a==='more'||a==='fit')magnify(a==='fit'?0:a==='more'?1.5:1/1.5)
 else if(a==='mask'){m.mask=!m.mask;paintPhoto()}
 else if(a==='pan'){m.pan=!m.pan;paintPhoto()}
 else if(a==='delete'){
  const keyboard=b.matches(':focus-visible')
  m.pins.splice(n,1)
  paintMarks()
  if(keyboard)($('.pinRow.selected [data-do=delete]')||$('.canvas')).focus({preventScroll:true})
 }
 else if(a==='jump'){
  const fromPhoto=b.classList.contains('pin'),keyboard=b.matches(':focus-visible')
  paintMarks(n)
  const pin=$('.pins').children[n]
  if(!fromPhoto){m.center=[...m.pins[n].points[0]];paintPhoto()}
  if(keyboard)(fromPhoto?pin:$('.pinRow.selected .markSample')).focus({preventScroll:true})
  if(!reduced)pin.animate([{scale:'1'},{scale:'1.3'},{scale:'1'}],{duration:360})
 }else return false
 return true
}
// Demo quality check. A protected point inside the damaged band is enough.
// A miss routes the untouched source and guide to a human with no further retry.
function coversEdge(pin){
 return pin.points.some(([x,y])=>x>=286&&x<=375&&Math.abs(y-(102+.019*(x-329)**2))<14)
}
function finishException(j){
 if(!state.queue.includes(j.id))return
 const m=state.marks[j.id],d=state.delivery
 if($('[data-do=confirm]').disabled)return
 let outcome,message,retoucher=false
 if(j.id===5){
  if(d.sent||!validDelivery()||!d.checked||d.photos.length!==4)return
  d.held=false
  d.sent=new Date()
  outcome='Private link sent to '+d.recipient.trim()+'. '+(d.access==='View only'?'The client can view all four photos. Downloads are off.':'The client can view and download all four photos.')
  message=d.message
 }else{
  const n=m.pins.length
  if(j.id===3)outcome=n?'The agent will remove only '+n+' marked '+(n===1?'person':'people')+'.':'Everyone stays in the photo. The agent can continue.'
  if(j.id===4)outcome='The agent will lightly retouch '+(n===1?'the marked detail':n+' marked details')+' and leave the dog’s glasses untouched.'
  if(j.id===6){
   const ok=m.pins.some(coversEdge)
   retoucher=!ok
   outcome=ok?'Hairline check passed after one repair. The agent can resume editing.':'The edge repair failed. The retoucher has the original, your marks and all three attempts. The damaged photo stays out of delivery. No retries remain.'
  }
 }
 recordDecision({id:j.id,outcome,message,retoucher})
 step(1,true)
 notify(outcome)
}
