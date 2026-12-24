// Client rolls are working copies. Only the checked edition can be previewed
// from a delivery link, even if the board has other work for the same client.
function inspectClient(client,name,edition=false){
 const names=edition?state.delivery.photos:workingRoll(client)
 let index=Math.max(0,names.indexOf(name))
 panel.className='clientPreview'
 panel.removeAttribute('aria-labelledby')
 panel.setAttribute('aria-label',client.name+(edition?' private gallery':' working photos'))
 panel.innerHTML=`<div class="previewHeader"><strong>${client.name}</strong>
  <span>${edition?'Street color':'Studio proofs'}</span>
  ${edition?'<label class="downloads"><input type="checkbox"> Allow downloads</label>':''}
  ${btn('close',cross,'circle','Close preview')}</div>
  <button class="inspectFace" aria-label="Zoom photo" aria-pressed="false"></button>
  <div class="inspectStrip">${btn('printPrev',left,'','Previous photo')}
   ${names.map((p,i)=>btn('pickPrint',photo(p),'','Photo '+(i+1))).join('')}
   ${btn('printNext',right,'','Next photo')}</div>
  <div class="inspectCaption" aria-live="polite"></div>`
 if(edition){
  const downloads=panel.querySelector('.downloads input')
  downloads.checked=state.delivery.access==='View and download'
  downloads.onchange=()=>{
   state.delivery.access=downloads.checked?'View and download':'View only'
   renderEdition()
  }
 }
 const face=panel.querySelector('.inspectFace')
 const choices=panel.querySelectorAll('[data-do=pickPrint]')
 const caption=panel.querySelector('.inspectCaption')
 function show(i){
  index=(i+names.length)%names.length
  const name=names[index]
  const id=client.ids.find(id=>jobs[id].photo===name)
  const ready=!edition&&id!=null&&!state.queue.includes(id)
  face.innerHTML=ready?finishedPhoto(id):photo(name)
  face.setAttribute('aria-pressed','false')
  face.style.removeProperty('--origin')
  const image=face.firstElementChild
  const info=()=>{if(image.parentElement===face)caption.querySelector('small').textContent=image.naturalWidth+' × '+image.naturalHeight+' px'}
  choices.forEach((c,n)=>c.setAttribute('aria-pressed',n===index))
  let action=''
  if(ready)action=decisionLabel(state.history.find(h=>h.id===id))
  else if(!edition&&id!=null)action=state.current===id?btn('close','Return to review') :openBtn(id,jobs[id].title+right,'inspectReview')
  caption.innerHTML='<span>'+(index+1)+' / '+names.length+'</span><small></small>'+action
  if(image.tagName==='IMG'){
   if(image.complete)info()
   else image.onload=info
  }else caption.querySelector('small').textContent=sizeText()
  if(!reduced)image.animate([{opacity:.42,scale:'.985'},{}],{duration:280})
 }
 function center(e){
  const r=face.getBoundingClientRect()
  if(e.clientX||e.clientY)face.style.setProperty('--origin',100*(e.clientX-r.x)/r.width+'% '+100*(e.clientY-r.y)/r.height+'%')
 }
 face.onclick=e=>{center(e);face.setAttribute('aria-pressed',face.matches('[aria-pressed=false]'))}
 face.onpointermove=e=>{if(face.matches('[aria-pressed=true]'))center(e)}
 choices.forEach((b,i)=>b.onclick=()=>show(i))
 panel.querySelector('[data-do=printPrev]').onclick=()=>show(index-1)
 panel.querySelector('[data-do=printNext]').onclick=()=>show(index+1)
 panel.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
 }
 panel.onclose=()=>{panel.onkeydown=null;panel.removeAttribute('aria-label');panel.onclose=null}
 show(index)
 panel.showModal()
}

function clientConsequence(j){
 switch(j.id){
  case 0:return state.look===4?'Match this reference on the bus portrait.':''
  case 1:return state.preview==='full'?'Approve saves the crop.':''
  case 2:return state.message.trim()?'Sam marked the set complete. Delivery needs all 12 photos.':'Write a request before sending.'
  case 3:return state.marks[3].pins.length?'':'Continue without pins to keep everyone.'
  case 4:return ''
  case 5:{
   const d=state.delivery
   if(d.editing||!validDelivery())return consequenceExtra(j)
   return d.held?'Sending releases the hold.':''
  }
  case 6:return 'One more try on this edge. If it fails, a retoucher takes over.'
 }
}
function clientReview(j,rail){
 const c=clientFor(j.id)
 const browse=btn('browse',c.roll.slice(0,3).map(p=>photo(p)).join(''),'browseRoll','Browse '+c.name+' proofs')
 const info=`<div class="proofTitle">${browse}<h1>${c.name}</h1><span>${j.project}</span>
  ${btn('expand',icon('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',18),'','Enlarge proof')}</div>`
 const legend=['<span class="tone"></span>',btn('reframe','Reset crop','reframe')+'<span class="hint"></span>',''][j.id]??legendExtra(j)
 const send=j.action==='Send'
 const copy=[
  '“Use the vintage look we chose on set.”',j.body,'',
  '“Remove the passersby. Keep the couple and their reflection.”',
  '“A light touch-up on the rider, please. Leave the dog’s glasses untouched.”','',
  'Two attempts clipped the hair in red. Pin or trace the strands to keep.'
 ][j.id]
 const prompt=`<div class="qbody"><h2 tabindex="-1">${j.question}</h2>
  ${send?'<p class="context effect" aria-live="polite">'+consequence(j)+'</p>':'<p class="context">'+copy+'</p>'}</div>`
 const extra=[
  '<div class="refLine">'+btn('look4','<img alt=""><span></span>','refChoice')+'<label class="reference">'+plusIcon()+'<span>Add client reference</span><input type="file" accept="image/jpeg,image/png,image/webp"></label></div>',
  '<details class="resolution"><summary>'+checkIcon()+'<span>Preview resolution passed</span>'+icon('m6 10 6 6 6-6',15)+'</summary><p></p></details>'
 ][j.id]||''
 const tools=send?'':'<div class="toolbox">'+toolsFor(j)+extra+'</div>'
 const live='<button class="reviewLive"></button>'
 return `<div class="workstation studioReview clientReview issue${j.id} tone${clientStatus(j.id)}">
  <div class="pager">
   ${btn('back',left+'<span>Clients</span>','return','Back to clients')}
   <div class="rail" role="group" aria-label="Open reviews">${rail}</div>
   <div class="reviewTools">${live}${btn('activity',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',18)+'<span>Activity</span>','','Activity')}</div>
  </div>
  <div class="spread">
   <div class="evidence"><div class="mount">${info}${evidence(j)}
    <div class="legend"><span>${j.set}</span>${legend}</div>
   </div></div>
   <aside class="answerDesk"><section class="question issue${j.id}">
    <div class="topline">${status(j)}<small>Due ${j.id===2?'June 18, ':''}${j.time}</small></div>
    <div class="reviewBody">${prompt}${tools}</div>
    ${actions(j)}
   </section></aside>
  </div></div>`
}

function bindClientReview(){
 const j=jobs[state.current],c=clientFor(j.id)
 const root=$('.clientReview')
 const enlarge=root.querySelector('[data-do=expand]')
 root.querySelector('.browseRoll').onclick=()=>inspectClient(c,j.photo)
 enlarge.onclick=()=>{
  const large=root.classList.toggle('fullProof')
  enlarge.title=large?'Show decision':'Enlarge proof'
  enlarge.setAttribute('aria-label',enlarge.title)
  if(large)root.scrollIntoView()
 }
 if(j.id===0){
  const input=root.querySelector('.reference input')
  const label=input.previousElementSibling
  const choice=root.querySelector('.refChoice')
  let url
  function displayFile(){
   choice.hidden=!state.reference
   if(choice.hidden)return
   if(url)URL.revokeObjectURL(url)
   url=URL.createObjectURL(state.reference)
   choice.querySelector('img').src=url
   choice.querySelector('span').textContent=state.reference.name
   label.textContent='Replace'
  }
  displayFile()
  dispose=()=>{if(url)URL.revokeObjectURL(url)}
  input.onchange=async()=>{
   const file=input.files[0]
   if(!file)return
   input.value=''
   try{
    const image=await createImageBitmap(file)
    image.close()
    if(!input.isConnected)return
    state.reference=file
    displayFile()
    updateLook(4)
   }catch{label.textContent='Choose a valid image'}
  }
 }
 root.querySelector('.reviewLive').onclick=()=>$('.playEdits').click()
}

// Match the two measured frames. Animate the crop inside the frame separately
// so an already zoomed-in feature (e.g. the hairline) comes into focus in place.
function travelClientPrint(id,small,large,zoom){
 const frame=document.createElement('div')
 frame.className='flight clientFlight'
 frame.setAttribute('aria-hidden','true')
 frame.innerHTML=photo(jobs[id].photo)
 main.append(frame)
 const bounds=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 const timing={duration:650,easing:'cubic-bezier(.2,.74,.16,1)',fill:'both'}
 frame.animate([{...bounds(small),borderRadius:'6px'},{...bounds(large),borderRadius:'13px'}],timing).onfinish=()=>frame.remove()
 if(zoom)frame.firstChild.animate([{transform:'none'}, {transform:zoom}],timing)
 frame.animate([{opacity:1},{opacity:1,offset:.63},{opacity:0}],{...timing,easing:'linear',fill:'none'})
}
function enterClientProof(box){
 if(reduced)return
 const proof=$(proofSelector)
 const visible=box&&box.width&&box.right>0&&box.left<innerWidth&&box.bottom>0&&box.top<innerHeight
 if(visible){
  travelClientPrint(state.current,box,proof.getBoundingClientRect(),proof.querySelector('.negativeSpace')?.style.transform)
 }
 const timing={duration:390,fill:'backwards',easing:'cubic-bezier(.18,.8,.28,1)'}
 proof.animate([{opacity:0},{opacity:1}],{...timing,delay:visible?355:0,duration:160})
 for(const el of document.querySelectorAll('.clientReview :is(.pager,.proofTitle,.legend,.answerDesk)')){
  el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{...timing,delay:el.matches('.pager')?0:165})
 }
}
function landClientPrint(id,print,rect,target){
 const ease='cubic-bezier(.22,.72,.22,1)'
 // The actual proof keeps its crop, pins and zoom as it leaves the desk.
 const frame=document.createElement('div')
 frame.className='flight clientFlight mount returningProof'
 frame.inert=true
 frame.style.cssText='left:'+rect.x+'px;top:'+rect.y+'px;width:'+rect.width+'px;height:'+rect.height+'px'
 frame.innerHTML=photo(jobs[id].photo)
 frame.append(print)
 main.append(frame)
 frame.animate([{transform:'none'},{transform:'translate('+(target.x-rect.x)+'px,'+(target.y-rect.y)+'px) scale('+
  target.width/rect.width+','+target.height/rect.height+')'}],{duration:490,easing:ease}).onfinish=()=>frame.remove()
 print.animate([{opacity:1},{opacity:0}],{delay:160,duration:285,fill:'both'})
}
function returnClientProof(id,box,rect,dest,print){
 if(rect.bottom<0||rect.top>innerHeight||box.bottom<0)return
 landClientPrint(id,print,box,rect)
 dest.animate([{opacity:0},{opacity:1}],{delay:385,duration:130,fill:'backwards'})
 for(const el of document.querySelectorAll('.clientGroup:not([hidden])')){
  el.animate([{transform:'translate(var(--rest-x),var(--rest-y)) scale(var(--rest-scale))',opacity:.36},{transform:'none',opacity:1}],
   {duration:510,easing:'cubic-bezier(.32,.65,.22,1)'})
 }
}

// Dissolve the previous proof over the next one in the same mount. Only
// entering or leaving review moves a print between the desk and the board.
function handoffClientProof({print,positions}){
 const root=$('.clientReview'),proof=$(proofSelector)
 const easing='cubic-bezier(.22,.72,.22,1)'
 const duration=280
 print.inert=true
 print.setAttribute('aria-hidden','true')
 print.style.cssText+=';position:absolute;left:0;top:'+proof.offsetTop+'px;pointer-events:none;z-index:1'
 proof.after(print)
 const fade=print.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-in-out',fill:'forwards'})
 const targets=root.querySelectorAll('.evidence,.actions button:not(.skip)')
 for(const el of targets)el.inert=true
 fade.onfinish=()=>{
  print.remove()
  for(const el of targets)el.inert=false
 }
 for(const tab of root.querySelectorAll('.switch')){
  const start=positions.get(tab.dataset.id),end=tab.getBoundingClientRect()
  const dx=start.x-end.x+(start.width-end.width)/2
  tab.animate([{translate:dx+'px 0',scale:start.width/end.width+' 1'},{translate:'0 0',scale:'1 1'}],{duration,easing})
 }
 for(const part of root.querySelectorAll('.proofTitle,.legend,.question>*')){
  part.animate([{opacity:0,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration,easing})
 }
}
