// Shared proofs. The crop stays in source pixels, including when a page turns.
const initialCrop=()=>({x:0,y:5,w:384})
const pencil=()=>icon('M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',16)
const isAdjusted=()=>state.crop.x!==0||state.crop.y!==5||state.crop.w!==384
const sizeText=()=>state.crop.w+' × '+state.crop.w*1.25+' px'
function cropStyle({x,y,w}){
 const h=w*1.25
 return '--cx:'+x/7.35+'%;--cy:'+y/4.9+'%;--cw:'+w/7.35+'%;--ch:'+h/4.9+'%;--zoom:'+490/h+
  ';--dx:'+((.5-(x+w/2)/735)*490/h*100)+'%;--dy:'+((.5-(y+h/2)/490)*490/h*100)+'%'
}
function evidence(j){
 if(j.id>2)return evidenceExtra(j)
 if(j.id===0)return `<button class="lookImage" aria-label="Hold to see the original">${photo('bus','look'+state.look)}<span class="tag">${looks[state.look]}</span></button>`
 if(j.id===1)return `<button class="compare" style="${cropStyle(state.crop)}" data-do="compare">
  <span>${photo('toronto')}${corners}</span><span class="tag"></span></button>`
 return `<div class="contact" role="img" aria-label="9 selections. Slots 10, 11 and 12 are empty.">${Array.from({length:promised},(_,i)=>i<selectionCount?photo(selection[i]):`<span>${i+1}</span>`).join('')}</div>`
}
const cropBox=({x,y,w})=>[x,y,w,w*1.25].join(' ')
function toolsFor(j){
 if(j.id>2)return toolsForExtra(j)
 if(j.id===0)return `<div class="looks">${looks.slice(1,4).map((name,i)=>btn('look'+(i+1),
  '<span class="sample">'+photo('bus','look'+(i+1))+'</span><span>'+name+'</span><small>'+['Warm color','Soft contrast','Black & white'][i]+'</small>',state.look===i+1?'picked':'')).join('')}</div>`
 if(j.id===1){
  const preview=`<svg class="proofCrop" viewBox="${cropBox(state.crop)}" aria-hidden="true"><image href="${photoUrl('toronto')}" width="735" height="490"/></svg>`
  const proof=(action,image,label)=>btn(action,'<span class="sample">'+image+'</span><span>'+label+diag+'</span>','proof')
  return `<div class="proofs">${proof('showcrop',preview,'<span class="cropLabel">Crop · 4:5</span>')}${proof('original',photo('toronto'),'Full frame · 3:2')}</div>`
 }
 return `<label class="message"><span>To Sam <small>Photographer</small>${pencil()}</span><textarea rows="4" aria-label="Request to Sam" spellcheck="true"></textarea></label>`
}
// Landmarks measured on the Toronto sample, in the same source pixels
// as the frame. Only the demo photo has these annotations.
function framingNote({x,w}){
 const edge=x+w
 if(x>=223){
  if(edge>=676)return 'The man on the right is now in frame. The woman is outside the crop, and the traffic light stays in.'
  if(edge>597)return 'The crop cuts through the man’s face and leaves the woman out. The traffic light stays in.'
  return 'The crop centers on the pedestrians and traffic light. Both foreground faces are outside the frame.'
 }
 if(x>140)return 'The left edge cuts through her face. The traffic light is still visible above the crossing.'
 if(edge>=478)return 'The traffic light is back in the picture. The left edge now cuts into her hair.'
 if(edge>405)return 'The right edge catches part of the traffic light. Move the frame left to leave it out.'
 if(direction==='clients')return 'The crop removes the traffic light, the man on the right and most of the crossing.'
 return jobs[1].body
}
function consequence(j){
 if(direction==='clients')return clientConsequence(j)
 if(j.id>2)return consequenceExtra(j)
 if(j.id===0&&state.look===4)return 'The agent will match the attached reference on the bus portrait only.'
 if(j.id===0)return state.look?looks[state.look]+' will apply only to the bus portrait.':'No reference was attached. Skip if you’re unsure.'
 if(j.id===1)return state.preview==='full'?'You’re viewing the full frame. Approve saves the crop.':'Both options keep the other edits on frame 018.'
 if(mode===1)return state.message.trim()?'Sam marked 9 of 12 photos complete. Editing continues on those nine. Delivery waits for the last three.':'Write a request to Sam before sending.'
 return 'Only Sam gets this request. Editing continues on the nine photos.'
}
function actions(j){
 if(mode===1){
  const symbol=j.action==='Send'?icon('M12 20V4m-7 7 7-7 7 7',19):j.action==='Approve'?checkIcon():right
  const alt=j.id===5?btn('hold','Hold','secondary'):j.id===1?btn('keep','Keep original','secondary'):''
  const skip=count()>1||direction==='clients'?btn('skip','Skip','skip'):''
  const row=`<div class="actions">${skip}${alt}${btn('confirm',j.action+symbol,'solid')}</div>`
  if(j.action==='Send')return `<div class="decision">${composer(j,row)}</div>`
  return `<div class="decision"><p class="effect" aria-live="polite">${consequence(j)}</p>${row}</div>`
 }
 return `<div class="decision"><p class="effect" aria-live="polite">${consequence(j)}</p>
 <div class="actions">${btn('confirm',j.action,'solid')}${j.id===5?btn('hold','Hold','secondary'):j.id===1?btn('keep','Keep original','secondary'):''}${btn('skip','Skip','skip')}</div></div>`
}
function content(j){
 const info=`<div class="topline">${status(j)}<small>Due ${j.id===2?'June 18, ':''}${j.time}</small></div>`
 const project=mode===2?`<p class="project">${j.project} <b>·</b> ${j.set}</p>`:''
 const sending=mode===1&&j.action==='Send'
 const help=sending?'<p class="context effect" aria-live="polite">'+consequence(j)+'</p>':'<p class="context">'+j.body+'</p>'
 const question=`<div class="qbody">${project}<h2 tabindex="-1">${j.question}</h2>
 ${[0,3,4].includes(j.id)?'<div class="source">Client note</div>':''}${help}</div>`
 const tools=sending?'':'<div class="toolbox">'+toolsFor(j)+'</div>'
 const page=`<section class="question issue${j.id}">${info}${question}${tools}${actions(j)}</section>`
 if(mode===2){
  const reset=j.id===1?btn('reframe','Reset crop','reframe'):''
  return `<div class="evidence issue${j.id}">${evidence(j)}${reset}</div>`+page
 }
 const details=[
  '<span class="tone">'+looks[state.look]+'</span>',
  btn('reframe','Reset crop','reframe')+'<span class="hint"></span>',
  '<span>3 missing</span>'
 ]
 return `<div class="evidence"><div class="mount">
  <h1>${j.project}</h1>${evidence(j)}
  <div class="legend"><span>${j.set}</span>${details[j.id]??legendExtra(j)}</div>
 </div></div>`+page
}
function workstation(j){
 const tabs=state.queue.map(id=>{
  const job=jobs[id]
  const held=id===5&&state.delivery.held
  const peek=mode===1&&j.id!==id?`<span class="peek" aria-hidden="true">
   ${photo(job.photo)}<span>${held?'On hold':job.title}</span><small>${direction==='clients'?clientFor(id).name:job.project} · ${job.time}</small>
  </span>`:''
  return openBtn(id,photo(job.photo)+peek,'switch'+(id===j.id?' here':'')+(held?' held':''))
 }).join('')
 if(mode===1){
  const rail=count()>1?btn('prev',left,'','Previous decision')+tabs+btn('next',right,'','Next decision'):tabs
  if(direction==='clients')return clientReview(j,rail)
  return `<div class="workstation studioReview issue${j.id}">
  <div class="pager">
   ${btn('back',left+'<span>Live studio</span>','return','Back to live studio')}
   <div class="rail" role="group" aria-label="Open reviews">${rail}</div>
   <div class="reviewTools"><span>${count()} open</span>${btn('activity',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',18)+'<span>Activity</span>','','Activity')}</div>
  </div>
  <div class="spread">${content(j)}</div></div>`
 }
 return `<div class="workstation issue${j.id}">
 <div class="pager">${btn('back',left+names[mode],'return')}
 <div class="rail">${count()>1?btn('prev',left,'','Previous decision')+tabs+btn('next',right,'','Next decision'):''}</div>
 ${btn('activity',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',18)+'Activity')}</div>
 <div class="spread">${content(j)}</div></div>`
}
function sync(){
 const send=$('main [data-do=confirm]')
 if(!send)return
 const j=jobs[state.current],effect=$('main .effect')
 if(effect.textContent!==consequence(j))effect.textContent=consequence(j)
 if(j.id>2)return syncExtra(j,send)
 send.disabled=j.id===0?!state.look:j.id===2&&!state.message.trim()
 if(j.id===0){
  $('main .refChoice')?.setAttribute('aria-pressed',state.look===4)
  document.querySelectorAll('main .looks button').forEach((b,i)=>{
   b.classList.toggle('picked',i+1===state.look)
   b.setAttribute('aria-pressed',i+1===state.look)
  })
  return
 }
 if(j.id!==1)return
 const compare=$('main .compare'),edit=state.preview==='edit',crop=state.preview==='crop'
 compare.style.cssText=cropStyle(state.crop)
 compare.classList.toggle('cropped',crop)
 compare.classList.toggle('unmasked',state.preview==='full')
 compare.setAttribute('aria-label',edit?'Drag to reframe or click to preview the crop':'Return to crop editor')
 const hint=edit?'Drag to reframe':(crop?'4:5 crop':'Full frame')+' · Click to reframe'
 compare.querySelector('.tag').textContent=hint
 $('main .proofCrop').setAttribute('viewBox',cropBox(state.crop))
 $('main .cropLabel').textContent=isAdjusted()?'Your crop':'Crop · 4:5'
 document.querySelectorAll('main .proof').forEach((b,i)=>b.setAttribute('aria-pressed',!edit&&(i===0)===crop))
 const context=$('main .context')
 const resolution=$('main .resolution p')
 if(resolution)resolution.textContent=sizeText()+' remaining. The digital preview needs 360 × 450 px. At 300 ppi, this file prints up to '+(state.crop.w/300).toFixed(2)+' × '+(state.crop.w/240).toFixed(2)+' in.'
 const summary=framingNote(state.crop)
 if(context.textContent!==summary)context.textContent=summary
 $('main .reframe').hidden=!isAdjusted()
 if(mode!==2){
  $('.hint').textContent=hint
  $('.legend>span').textContent='Frame 018 · '+(state.preview==='full'?'735 × 490 px':sizeText())
 }
}
function showTone(i){
 const image=$('main .lookImage img')
 if(!image)return
 image.className='look'+i
 const text=i===4?'Original · Reference attached':looks[i]+(i&&mode!==2?' · Hold photo to compare':'')
 document.querySelectorAll('main .tone, main .lookImage .tag').forEach(el=>el.textContent=text)
}
function updateLook(i){
 state.look=i
 showTone(i)
 sync()
}
function bindReview(){
 const current=$('.rail .here')
 if(current)current.setAttribute('aria-current','true')
 if(state.current>2)return bindExtra(jobs[state.current])
 const options=$('main .looks')
 if(options){
  const portrait=$('main .lookImage')
  showTone(state.look)
  portrait.onpointerdown=e=>{
   if(e.button!==0||turning||mode===2)return
   portrait.setPointerCapture(e.pointerId)
   showTone(0)
  }
  if(mode===2){
   // A stationary hold compares the grade. A swipe still turns the page.
   let hold
   portrait.onpointerdown=e=>{
    if(e.button!==0||turning)return
    portrait.setPointerCapture(e.pointerId)
    hold=setTimeout(()=>{if(!turning&&portrait.isConnected)showTone(0)},170)
   }
   portrait.onlostpointercapture=portrait.onblur=()=>{clearTimeout(hold);if(!turning)showTone(state.look)}
  }else portrait.onlostpointercapture=portrait.onblur=()=>showTone(state.look)
  portrait.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();showTone(0)}}
  portrait.onkeyup=()=>showTone(state.look)
  options.querySelectorAll('button').forEach((b,i)=>{
   b.onpointerenter=e=>{if(!turning&&e.pointerType==='mouse')showTone(i+1)}
   b.onpointerleave=()=>showTone(state.look)
  })
 }
 const compare=$('main .compare')
 if(!compare)return
 // A drag shifts the frame. A click toggles the proof. Bound the size to
 // 4:5 multiples that clear the requested digital preview.
 const frame=compare.firstElementChild
 let start
 compare.onpointerdown=e=>{
  if(turning||state.preview!=='edit'||e.button!==0)return
  const resize=e.target.closest('.cropLines i')
  start={...state.crop,px:e.clientX,py:e.clientY,k:735/frame.getBoundingClientRect().width,
    corner:resize?[...resize.parentElement.children].indexOf(resize):-1}
  compare.setPointerCapture(e.pointerId)
 }
 compare.onpointermove=e=>{
  if(!start||!e.buttons)return
  const {x,y,w,px,py,k,corner}=start
  if(!start.moved&&Math.hypot(e.clientX-px,e.clientY-py)<3)return
  start.moved=true
  const dx=(e.clientX-px)*k,dy=(e.clientY-py)*k
  let width=w,nx=x+dx,ny=y+dy
  if(corner>=0){
   const l=corner===0||corner===2,t=corner<2
   const drift=Math.abs(dx)>Math.abs(dy)?(l?-dx:dx):(t?-dy:dy)*.8
   const max=Math.min(l?x+w:735-x,t ? .8*y+w : .8*(490-y))
   width=clamp(Math.round((w+drift)/4)*4,360,4*Math.floor(max/4))
   nx=x+(l?w-width:0);ny=y+(t?(w-width)*1.25:0)
  }
  state.crop={x:clamp(Math.round(nx),0,735-width),y:clamp(Math.round(ny),0,490-width*1.25),w:width}
  sync()
 }
 compare.onpointercancel=()=>{start=null}
 compare.onpointerup=()=>{
  if(start?.moved){
   const block=e=>e.stopPropagation()
   compare.addEventListener('click',block,{once:true})
   setTimeout(()=>compare.removeEventListener('click',block),0)
  }
  start=null
 }
 compare.onkeydown=e=>{
  if(state.preview!=='edit'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const crop=state.crop,n=e.shiftKey?10:1
  crop.x=clamp(crop.x+n*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),0,735-crop.w)
  crop.y=clamp(crop.y+n*((e.key==='ArrowDown')-(e.key==='ArrowUp')),0,490-crop.w*1.25)
  sync()
 }
}

function finishedPhoto(id){
 if(id!==1||!state.approved)return photo(jobs[id].photo,id===0?'look'+state.look:'')
 return `<svg aria-label="Approved crop" role="img" class="finishedCrop" viewBox="${cropBox(state.crop)}" preserveAspectRatio="xMidYMin slice"><image href="${photoUrl('toronto')}" width="735" height="490"/></svg>`
}
function recordDecision(entry){
 const {id}=entry
 const record={...entry,title:jobs[id].project,at:new Date()}
 // The held selection can be edited before release. Preserve each version.
 if(id===5){
  record.photos=[...state.delivery.photos]
  if(!entry.held){
   record.at=state.delivery.sent
   record.access=state.delivery.access
  }
 }
 if(state.marks?.[id])record.pins=structuredClone(state.marks[id].pins)
 state.history.unshift(record)
}
function modal(action){
 if(mode===1&&action==='activity')return studioActivity()
 const reset=action==='reset',index=action==='queue'
 panel.className=action
 panel.setAttribute('aria-labelledby','panelTitle')
 const heading=reset?'Reset '+names[mode].replace(' ','&nbsp;')+'?':index?'Index':'Activity'
 const open=state.queue.map((i,rank)=>{
  const j=jobs[i]
  return openBtn(i,`<span class="folio">0${rank+1}</span>${photo(j.photo)}<span>${j.project}<small>${j.title} · ${reviewStatus(j)} · ${j.time}</small></span>${diag}`,'item issue'+i)
 }).join('')
 const activity=state.history.map((h,i)=>`<article>${finishedPhoto(h.id)}<div>
 <strong>${h.title}</strong><p>${h.outcome}</p>${h.message?'<details><summary>'+(h.id===2?'Message to Sam':h.id===5?'Delivery details':'Instructions')+'</summary><div data-record="'+i+'"></div></details>':''}</div></article>`).join('')
 let body
 if(reset)body=`<p>Restore the ${mode===1?'seven decisions and clear drafts and activity in all studio views':'three decisions and clear drafts and activity in this view'}.</p>
 <div class="resetActions">${btn('restart','Reset','solid')}${btn('close','Cancel','secondary')}</div>`
 else if(index)body=open
 else{
  const pending=`<h3>${count()?count()+' awaiting review':'All caught up'}</h3>${open}`
  const recent=activity?'<h3>Recent decisions</h3>'+activity:''
  body=pending+recent
  if(state.queue.includes(2))body+='<h3>In progress</h3><article>'+photo('boat')+'<div><strong>Daily life</strong><p>The agent is editing 9 photos. Delivery needs 3 more selections.</p></div></article>'
  body+='<small class="disclaimer">Simulated session · No messages leave this preview.</small>'
 }
 panel.innerHTML=`<div class="panelHead">${names[mode]}${btn('close',cross,'circle','Close')}</div><h2 id="panelTitle">${heading}</h2>${body}`
 panel.querySelectorAll('[data-record]').forEach(el=>el.textContent=state.history[el.dataset.record].message)
 panel.showModal()
 panel.scrollTop=0
}
function enterProof(box,dir=1){
 if(reduced)return
 const target=$('.mount> :is(.lookImage,.compare,.contact,.canvas,.collection)')
 const dest=target.getBoundingClientRect()
 const opts={duration:680,easing:'cubic-bezier(.16,1,.3,1)'}
 const from=`translateX(${dir*8}%)`
 if(box&&box.width&&box.right>0&&box.left<innerWidth){
  // Interpolate the actual print bounds so the subject keeps its proportions.
  const flying=document.createElement('div')
  flying.className='flight'
  flying.innerHTML=photo(jobs[state.current].photo,state.current===0?'look'+state.look:'')
  if(state.current===1)flying.firstChild.style.objectPosition='left center'
  main.append(flying)
  const bounds=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
  flying.animate([{...bounds(box)},{...bounds(dest),opacity:1,offset:.6},{...bounds(dest),opacity:0}],opts).onfinish=()=>flying.remove()
  target.animate([{opacity:0},{opacity:1}],{duration:210,delay:350,fill:'backwards'})
 }else{
  target.animate([{transform:from,opacity:0},{transform:'none',opacity:1}],opts)
 }
 const line=$('.proofTitle')||$('.mount h1')
 line.animate([{opacity:0,translate:'0 20%'},{opacity:1,translate:'0 0'}],{...opts,delay:100,fill:'backwards'})
 document.querySelectorAll('.workstation .question>*,.legend').forEach((el,i)=>{
  el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{...opts,delay:60+i*36,fill:'backwards'})
 })
}
function returnToWall(id,finish=false){
 const mount=$('.mount')
 const proof=mount.querySelector('.lookImage,.compare,.contact,.canvas,.collection')
 const box=proof.getBoundingClientRect()
 state.current=null
 draw(finish?id:undefined)
 const dest=main.querySelector('[data-id="'+id+'"],[data-job="'+id+'"]')
 if(dest&&(!exploring||state.focus===id)&&document.activeElement===document.body&&dest.matches('button'))dest.focus({preventScroll:true})
 if(reduced||!dest)return
 const rect=dest.getBoundingClientRect()
 if(rect.width===0||rect.right<0||rect.left>innerWidth)return
 if(direction==='clients')return returnClientProof(id,box,rect,dest,proof)
 const print=mount.querySelector('img')
 if(!print)return
 print.className='returnPrint'
 print.style.cssText=`left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px`
 main.append(print)
 print.animate([{opacity:1},{left:rect.x+'px',top:rect.y+'px',width:rect.width+'px',height:rect.height+'px',opacity:0}],{duration:560,easing:'cubic-bezier(.3,.8,.24,1)'}).onfinish=()=>print.remove()
}

// Keep the actual proof (including zoom, masks and framing) until it folds
// into its cover image. The old slot is still measured when a decision closes.
const proofSelector='.spread .mount > :is(.lookImage,.compare,.contact,.canvas,.collection)'
function captureProof(){
 const positions=new Map()
 for(const tab of document.querySelectorAll('.rail [data-id]')){
  positions.set(tab.dataset.id,tab.getBoundingClientRect())
 }
 const print=$(proofSelector)
 return {positions,print,title:$('.proofTitle')||$('.mount h1'),thumbnail:$('.rail .here img'),rect:print.getBoundingClientRect(),id:String(state.current),
  stock:getComputedStyle($('.evidence')).backgroundColor}
}
function movePrint(print,rect,small,thumbnail,side,incoming,closed,stock){
 if(!small||!rect.width||rect.bottom<0)return
 const layer=document.createElement('div')
 layer.className='travellingPrint mount'
 layer.inert=true
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText=`left:${rect.x}px;top:${rect.y}px;width:${rect.width}px;height:${rect.height}px;--stock:${stock}`
 const face=print.cloneNode(true)
 const cover=thumbnail.cloneNode()
 layer.append(face,cover)
 $('.studioReview').append(layer)

 // Opposing arcs let two photographs pass each other in depth. Sample
 // a continuous curve so both ends meet their measured bounds exactly.
 const dx=small.x+small.width/2-rect.x-rect.width/2
 const dy=small.y+small.height/2-rect.y-rect.height/2
 const bow=Math.min(145,rect.width*.23)*side*(incoming&&side>0 ? .72 : 1)
 const frames=Array.from({length:33},(_,i)=>{
  const t=i/32
  const u=incoming?(1-t)**3*(1+3*t):t*t*(3-2*t)
  const bend=Math.sin(Math.PI*u)
  const x=u*dx+bow*bend,y=u*dy+Math.abs(bow)*.42*bend
  const sx=1+(small.width/rect.width-1)*u,sy=1+(small.height/rect.height-1)*u
  return {transform:`translate3d(${x}px,${y}px,0) perspective(1100px) rotateZ(${side*bend*9}deg) rotateY(${side*bend*31}deg) rotateX(${-bend*18}deg) scale(${sx},${sy})`}
 })
 const timing={duration:incoming?526:400,delay:incoming?112:0,fill:'both'}
 const flight=layer.animate(frames,timing)
 layer.animate([{boxShadow:'none'},{boxShadow:'0 18px 44px #251a1733',offset:.5},{boxShadow:'none'}],timing)
 cover.animate(incoming?[{opacity:1},{opacity:0,offset:.26},{opacity:0}]:
  [{opacity:0},{opacity:0,offset:.55},{opacity:1}],timing)
 if(incoming){
  print.animate([{opacity:0},{opacity:0}],{duration:timing.duration+timing.delay,fill:'backwards'})
  print.animate([{pointerEvents:'none'},{pointerEvents:'none'}],{duration:510})
 }
 flight.onfinish=()=>{
  if(closed&&layer.isConnected){
   layer.animate([{translate:'0 0',opacity:1},{translate:'0 -36px',opacity:0}],
    {duration:175,easing:'ease-in'}).onfinish=()=>layer.remove()
  }else layer.remove()
 }
}
function exchangeProof({positions,stock,print,title,thumbnail,rect,id},dir){
 const easing='cubic-bezier(.16,1,.3,1)'
 const board=$('.evidence'),next=$(proofSelector),nextRect=next.getBoundingClientRect()
 const current=$('.rail .here'),prior=$('.rail [data-id="'+id+'"]')
 const tabs=[...document.querySelectorAll('.rail [data-id]')]
 const boxes=new Map(tabs.map(tab=>[tab,tab.getBoundingClientRect()]))
 const target=prior?boxes.get(prior):positions.get(id)
 const source=positions.get(current.dataset.id)
 // After a mobile scroll the old header may have left the viewport.
 const inRail=({x,width,height})=>({x,width,height,y:boxes.get(current).y})
 const endStock=getComputedStyle(board).backgroundColor
 movePrint(print,rect,inRail(target),thumbnail,-dir,false,!prior,stock)
 movePrint(next,nextRect,inRail(source),current.firstElementChild,dir,true,false,endStock)
 for(const tab of tabs){
  const start=positions.get(tab.dataset.id),end=boxes.get(tab)
  const x=start.left+start.width/2-end.left-end.width/2
  tab.animate([{translate:x+'px 0',scale:start.width/end.width+' 1'},{translate:'0 0',scale:'1 1'}],
   {delay:prior?105:385,duration:prior?285:300,easing,fill:'backwards'})
  if(tab===prior||tab===current)tab.firstElementChild.animate([{opacity:.18},{opacity:1}],
   {duration:230,delay:tab===prior?375:260,fill:'backwards'})
 }
 board.animate([{backgroundColor:stock},{backgroundColor:endStock}],{duration:530})
 const newTitle=$('.proofTitle')||$('.mount h1')
 // Pass both titles through the same opening, like a rolling caption.
 title.style.cssText='position:absolute;inset:0 auto auto 0'
 newTitle.after(title)
 title.inert=true
 title.setAttribute('aria-hidden','true')
 title.animate([{clipPath:'inset(0 0 -25% 0)',translate:'0 0'},{clipPath:'inset(110% 0 0 0)',translate:'0 -40%'}],
  {duration:210,easing:'ease-in',fill:'forwards'}).onfinish=()=>title.remove()
 newTitle.animate([{clipPath:'inset(0 0 100% 0)',translate:'0 35%'},{clipPath:'inset(0 0 -25% 0)',translate:'0 0'}],
  {duration:435,delay:185,easing,fill:'backwards'})
 for(const [i,el] of [...document.querySelectorAll('.question>*,.legend')].entries()){
  el.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:380,delay:i*32,easing,fill:'backwards'})
 }
}
function completedStudio(){
 const prints=state.history.filter(h=>!h.held)
 const handoff=prints.some(h=>h.retoucher)?' A retoucher is handling First light.':''
 const strip=prints.map((h,i)=>`<div style="--i:${i-3}">${finishedPhoto(h.id)}</div>`).join('')
 return `<section class="wrapup${direction==='clients'?' clientWrap':''}"><div class="finalPrints" aria-hidden="true">${strip}</div>
 <h1 tabindex="-1">All caught up</h1>
 <p>Sam has the request for three more photos. Editing continues on the other nine.${handoff}</p>
 <div>${btn('back',left+(direction==='clients'?'Clients':'Live studio'))}${btn('activity','Activity'+diag,'solid')}</div></section>`
}
