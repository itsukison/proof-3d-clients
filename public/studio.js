const $=s=>document.querySelector(s)
const main=$('main'), panel=$('#panel'), notice=$('#notice')
const keys=['decisions','live','album']
const names=['Gallery','Live studio','Flipbook']
const roll=['rail','market','flowers','train','kiosk','boat','paris','scooter','window']
const selection=['nets','boat','market','flowers','scooter','window','kiosk','train','paris']
const selectionCount=selection.length,promised=12
const jobs=[
 {id:0,project:'In transit',title:'Choose a look',status:'Needs input',photo:'bus',time:'11:30 AM',set:'Bus portrait',question:'Which look did they choose?',body:'“For the bus portrait, can we use that vintage look we picked on set?”',action:'Continue'},
 {id:1,project:'Toronto',title:'Check the crop',status:'Needs approval',photo:'toronto',time:'2:00 PM',set:'Frame 018',question:'Keep the tighter crop?',body:'The crop brings her profile forward and removes the traffic light. It also cuts out the man on the right and most of the crossing.',action:'Approve'},
 {id:2,project:'Daily life',title:'Request 3 photos',status:'Failed',photo:'nets',time:'5:00 PM',set:'9 of 12 selected',question:'Ask Sam for 3 more photos?',body:'Sam marked the set complete at 9 of 12 photos. Delivery is on hold until all 12 are selected.',action:'Send'},
 {id:3,project:'Paris',title:'Mark bystanders',status:'Needs input',photo:'paris',time:'12:00 PM',set:'Frame 024',question:'Who should we remove?',body:'“Keep the couple and the reflection. Can we take out the passersby we talked about?”',action:'Continue'},
 {id:4,project:'Sidecar',title:'Direct touch-ups',status:'Needs input',photo:'scooter',time:'1:30 PM',set:'Frame 009',question:'Where should we retouch?',body:'“Just a light touch-up on the rider. Leave the dog’s glasses exactly as they are.”',action:'Continue'},
 {id:5,project:'Street color',title:'Send gallery',status:'Needs approval',photo:'kiosk',time:'4:00 PM',set:'Private gallery',question:'Ready to send?',body:'Check the four photos against the client’s selection. Only the recipient below can open the link.',action:'Send'},
 {id:6,project:'First light',title:'Repair mask',status:'Failed',photo:'market',time:'10:45 AM',set:'Frame 032',question:'Protect the hairline?',body:'Two attempts cut away the hair marked in red. Pin or trace the strands to keep.',action:'Continue'}
]
const draft="Hi Sam, could you select 3 more photos for Daily life? We have 9 of 12 and the gallery is due June 18 at 5 pm."
const looks=['Original','Amber','Faded','Silver','Client reference']
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const fresh=(live=false)=>({...(live?studioSession():{queue:[0,1,2]}),history:[],look:0,crop:initialCrop(),preview:'edit',message:draft,paused:reduced,focus:-1,current:null})
const sessions=keys.map((_,i)=>fresh(i===1))
let depth=false
// The portable build embeds the same photos for offline use.
const photoUrl=name=>window.proofPhotos?.[name]??'photos/'+name+'.jpg'
// Decode the common photographs once, before a sheet can expose its reverse.
const prints=[...roll,...jobs.map(j=>j.photo)].map(p=>{
 const image=new Image()
 image.src=photoUrl(p)
 image.decode().catch(()=>{})
 return image
})
let mode,state,turning=false,noticeTimer,serial=0
const icon=(d,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${d}"/></svg>`
const right=icon('M4 12h16m-7-7 7 7-7 7'),left=icon('M20 12H4m7-7-7 7 7 7'),diag=icon('M5 19 19 5M6 5h13v13'),cross=icon('m6 6 12 12M6 18 18 6')
const photo=(p,cls='')=>`<img src="${photoUrl(p)}" decoding="sync" draggable="false" alt="" class="${cls}">`
const btn=(act,html,cls='',label='')=>`<button data-do="${act}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${html}</button>`
const reviewStatus=j=>j.id===5&&state.delivery?.held?'On hold':j.status
const openBtn=(id,html,cls,style='')=>`<button data-do="open" data-id="${id}" class="${cls}" style="${style}" aria-label="${jobs[id].title} · ${jobs[id].project} · ${reviewStatus(jobs[id])}">${html}</button>`
const status=j=>`<span class="status s${[0,1,2,0,0,1,2][j.id]}"><i></i>${reviewStatus(j)}</span>`
const count=()=>state.queue.length
const reviewLink=act=>btn(act,'Review'+icon('M4 12h16m-7-7 7 7-7 7',16),'solid','Review · '+count()+' open')
const pauseBtn=()=>btn('pause',state.paused?icon('M7 4 20 12 7 20Z'):icon('M8 5v14m8-14v14'),'circle',(state.paused?'Resume ':'Pause ')+(mode?'live edits':'gallery motion'))
const corners='<span class="cropLines"><i></i><i></i><i></i><i></i></span>'
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const taskCaption=j=>`<span class="shade"></span><span class="glint"></span>${status(j)}
 <span class="taskname"><span>${j.title}<small>${j.project} · ${j.time}</small></span>${diag}</span>`
const empty=()=>`<div class="empty"><div class="doneStack">${['paris','toronto','nets'].map(p=>photo(p)).join('')}</div>
 <h1>All caught up</h1><p>Sam has the request for 3 more photos. Editing continues on the other 9.</p>${btn('activity','Activity','solid')}</div>`

// A single curved wall. Each column is tangent to the same cylinder.
function desk(){
 if(!count())return empty()
 const pieces=roll
 const columns=Array.from({length:9},(_,i)=>{
  const j=jobs[i-3],live=j&&state.queue.includes(j.id)
  const sheet=k=>`<div class="still" style="--ratio:${[1.45,.86,1.05,.73,1.25][(i*3+k)%5]}">${photo(pieces[(i*5+k+Math.floor(i/3)*7)%pieces.length])}</div>`
  const face=live?openBtn(j.id,photo(j.photo)+(j.id===1?corners:'')+taskCaption(j),'enlargement'):sheet(2)
  return `<div class="column ${live?'priority':''}" style="--stagger:${[-4,9,-8,4,-4,2,-7,9,4][i]}vh">
   <div class="above">${sheet(0)+sheet(1)}</div>${face}<div class="below">${sheet(3)+sheet(4)}</div></div>`
 }).join('')
 return `<div class="arc">${columns}</div><div class="console">
 ${pauseBtn()}${reviewLink('next')}
 <span>${count()} open · Scroll to review</span></div>`
}
let dispose=()=>{}
function galleryMotion(){
 const arc=$('.arc'),cols=[...arc.children]
 let x=0,y=0,tx=0,ty=0,stop=false,frame,previous=performance.now(),clock=0
 function tick(t){
  const dt=Math.min(50,t-previous);previous=t
  const w=arc.clientWidth
  if(!state.paused&&!stop&&!panel.open){
   clock+=dt/1000
   const rate=1-Math.exp(-dt/310)
   x+=(tx+Math.sin(clock*.56)*.27-x)*rate
   y+=(ty+Math.sin(clock*.77)*.034-y)*rate
  }
  const pitch=Math.max(.182*w,165),radius=w*.92
  cols.forEach((c,i)=>{
   const angle=(i-4+x)*pitch/radius
   c.style.transform=`translate3d(${radius*Math.sin(angle)-c.offsetWidth/2}px,${arc.clientHeight*y}px,${radius*(1-Math.cos(angle))}px) rotateY(${-angle}rad)`
  })
  frame=requestAnimationFrame(tick)
 }
 arc.onpointermove=e=>{
  if(state.paused)return
  tx=(.5-e.clientX/arc.clientWidth)*1.85
  ty=(.5-e.clientY/innerHeight)*.44
  const el=e.target.closest('.enlargement')
  stop=!!el
  if(el){const box=el.getBoundingClientRect();el.style.setProperty('--shine',((e.clientX-box.left)/box.width*130-15)+'%')}
 }
 arc.onpointerleave=()=>{stop=false;tx=ty=0}
 arc.onwheel=e=>{
  if(e.ctrlKey||turning||Math.abs(e.deltaY)<4)return
  e.preventDefault()
  const id=e.target.closest('.enlargement')?.dataset.id
  choose(id!=null?+id:state.queue.reduce((a,b)=>Math.abs(a-1+x)<Math.abs(b-1+x)?a:b))
 }
 tick(previous)
 dispose=()=>cancelAnimationFrame(frame)
}
function reader(){
 const j=jobs[state.current],index=state.queue.indexOf(state.current)
 if(!j)return empty()
 if(mode!==2)return workstation(j)
 return `<div class="reader album"><div class="spread">${content(j)}</div>
 ${count()>1?'<div class="gesture">'+(reduced?'Use ← →':'Drag a page or use ← →')+'</div>':''}
 <div class="pager">${btn('cover','Cover')}
 <div class="navArrows">${count()>1?btn('prev',left,'circle','Previous decision'):''}<span>${index+1} / ${count()}</span>${count()>1?btn('next',right,'circle','Next decision'):''}</div>
 ${btn('queue','Index '+icon('M4 5h16M4 12h16M4 19h16'))}</div></div>`
}
function draw(returning){
 dispose();dispose=()=>{}
 serial++
 document.body.dataset.mode=keys[mode]
 document.querySelectorAll('nav a').forEach((a,i)=>a.setAttribute('aria-current',i===mode?'page':'false'))
 main.className=state.paused?'paused':''
 if(mode===2&&state.current===null)state.current=state.queue[0]??null
 const reviewing=state.current!==null
 const complete=mode===1&&state.complete
 if(direction==='clients'&&reviewing){
  // The review sits above the original running canvas. Insert it first so
  // shared controls (e.g. zoom) resolve to the foreground, even via keyboard.
  if(!clientCanvas){
   main.innerHTML=clientWall()
   bindClients()
  }
  main.querySelectorAll('.clientFlight').forEach(el=>el.remove())
  main.querySelector('.clientReview')?.remove()
  main.insertAdjacentHTML('afterbegin',reader())
  clientCanvas.review(state.current)
 }else{
  clientCanvas?.dispose()
  clientCanvas=null
  main.innerHTML=complete?completedStudio():reviewing||mode===2?reader():mode===1?wall():desk()
 }
 if(complete){
  $('.wrapup h1').focus({preventScroll:true})
  return
 }
 if($('.message textarea'))$('.message textarea').value=state.message
 sync()
 if(reviewing){
  bindReview()
  if(direction==='clients')bindClientReview()
  if(mode!==2)$('.workstation h2').focus({preventScroll:true})
 }
 if(mode===2&&reviewing)bindTurn()
 if(mode===0&&!reviewing&&count())galleryMotion()
 if(mode===1&&!reviewing)studioMotion(returning)
}
function changeMode(){
 const previousWall=$('.wall')
 turning=false;notice.classList.remove('shown');notice.textContent=''
 // Both client projections use the same queue, playback clock and review tools.
 direction=curvedClients()?'clients':galleryDirections.find(d=>'#'+d.key===location.hash)?.key
 if(clientCanvas&&previousWall?.classList.contains('clients3d')!==curvedClients()){
  clientCanvas.dispose()
  clientCanvas=null
 }
 depth=!!direction
 exploring=depth&&direction!=='depth'
 mode=depth?1:location.hash?Math.max(0,keys.indexOf(location.hash.slice(1))):1
 state=sessions[mode]
 panel.close()
 draw()
 if(direction==='magnetic'&&!reduced&&!state.paused&&$('.magnetic')){
  // Gather the prints once on entry. Keeping hover motion-free gives the
  // reviewer stable click targets while scanning the group.
  for(const [i,el] of main.querySelectorAll('.request').entries()){
   const rect=el.getBoundingClientRect()
   const dx=(rect.left+rect.width/2-innerWidth/2)*.18
   const dy=(rect.top+rect.height/2-$('.wall').clientHeight/2)*.24
   el.animate([{translate:dx+'px '+dy+'px',scale:.83,opacity:.42},{translate:'0px 0px',scale:1,opacity:1}],
    {duration:previousWall?480:650,delay:i*24,fill:'backwards',easing:'cubic-bezier(.18,.74,.2,1)'})
  }
 }
 if(mode===2&&count())coverOpen()
}
function notify(msg){
 notice.textContent=msg
 // In the studio the filmstrip and Activity already reflect each decision.
 // Keep the status announcement available to screen readers.
 if(mode===1&&(direction==='clients'||!exploring||!$('.wall')||state.current!==null))return
 notice.classList.add('shown')
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.classList.remove('shown'),4200)
}
function choose(id,direction,origin){
 if(state.current===id||!state.queue.includes(id))return
 if(mode===1){state.focus=id;(state.revealed??=new Set()).add(id);if(!depth)state.queue.forEach(i=>state.revealed.add(i))}
 const old=$('.spread'),oldId=state.current
 const boxBefore=old?null:(origin??main.querySelector('[data-id="'+id+'"]'))?.getBoundingClientRect()
 notice.classList.remove('shown')
 const dir=direction??(state.queue.indexOf(id)>state.queue.indexOf(oldId)?1:-1)
 const previous=mode===1&&old&&!reduced?captureProof():null
 const arc=$('.arc')
 state.current=id
 draw()
 window.scrollTo(0,0)
 if(mode===2){if(!reduced)turn(old,dir);return}
 if(arc&&!reduced){
  arc.classList.add('depart');arc.inert=true;main.prepend(arc)
  arc.querySelector('[data-id="'+id+'"]').style.visibility='hidden'
  for(const column of arc.children){
   const sign=column.getBoundingClientRect().left<innerWidth/2?-1:1
   column.animate([{translate:'0px',opacity:1},{translate:sign*52+'vw',opacity:0}],{duration:670,easing:'cubic-bezier(.19,1,.27,1)',fill:'both'}).onfinish=()=>arc.remove()
  }
 }
 if(!old&&$('.clientReview'))enterClientProof(boxBefore)
 else if(previous&&$('.clientReview'))handoffClientProof(previous)
 else if(previous)exchangeProof(previous,dir)
 else enterProof(boxBefore,dir)
}
function step(delta,finish=false){
 const old=$('.spread'),n=count(),i=state.queue.indexOf(state.current),previous=state.current
 if(i<0)return choose(state.queue[0])
 if(finish)state.queue.splice(i,1)
 if(mode===1){
  if(direction==='clients'&&finish){
   const live=state.board.live
   if(!reduced)(live.returns??=new Map()).set(previous,live.time)
   if(!count()){
    delete state.board.offsets[$('.lifted').dataset.key]
    state.focus=-1
    return returnToWall(previous,true)
   }
   // Follow the selected filter, prioritizing checks that have surfaced.
   const queue=[...state.queue.slice(i),...state.queue.slice(0,i)]
   const ready=readyChecks(),filtered=clientQueue()
   const next=queue.find(id=>ready.includes(id))??queue.find(id=>filtered.includes(id))??queue[0]
   return choose(next,1)
  }
  if(!count()&&direction==='hybrid'){
   state.focus=-1
   return returnToWall(previous,true)
  }
  if(!count()){
   state.current=null
   state.focus=-1
   state.complete=true
   draw()
   window.scrollTo(0,0)
  }else if(exploring&&finish){
   state.focus=state.queue[i%count()]
   returnToWall(previous,true)
  }else if(finish||n>1)choose(state.queue[(i+(finish?0:delta)+count())%count()],delta)
  return
 }
 if(!finish&&n===1){if(mode!==2)returnToWall(previous);notify('Still open for review');return}
 if(finish&&mode!==2){
  return returnToWall(previous,true)
 }
 const next=count()?state.queue[(i+(finish?0:delta)+count())%count()]:null
 if(mode!==2)return choose(next)
 state.current=next
 draw()
 if(count()&&!reduced)turn(old,delta)
}
// Slice the printed leaf along the spine. Integrate successive tangents so
// adjacent strips share an edge even when the free end is curled.
function makeLeaf(book,old,dir){
 const f=dir>0, width=book.clientWidth/2, height=book.clientHeight
 const previous=old.children[f?1:0], reverse=book.children[f?0:1]
 const fixed=document.createElement('div')
 fixed.className='holdPage '+(f?'left':'right')
 fixed.append(old.children[f?0:1])
 fixed.inert=true
 book.append(fixed)
 const strips=[],N=12,dx=width/N
 for(let i=0;i<N;i++){
  const part=document.createElement('div')
  part.className='slice'
  part.inert=true
  part.style.cssText=`width:${dx+1}px;height:${height}px;transform-origin:${f?0:dx}px center;left:calc(50% - ${f?0:dx}px)`
  for(const [back,page] of [[false,previous],[true,reverse]]){
   const copy=page.cloneNode(true)
   copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
   const x=(back===f?N-1-i:i)*dx
   copy.style.cssText=`width:${width}px;height:${height}px;left:${-x}px;`
   const face=document.createElement('div')
   face.className=back?'backprint':'frontprint'
   face.append(copy);part.append(face)
  }
  book.append(part);strips.push(part)
 }
 book.classList.add('turning')
 function paint(p){
  const bend=Math.sin(p*Math.PI)
  let x=0,z=0
  for(let i=0;i<N;i++){
   const u=(i+.5)/N
   const theta=p*Math.PI+bend*((u-.5)*.88-.14*Math.cos(p*Math.PI))
   const part=strips[i]
   part.style.transform=`translate3d(${dir*x}px,0,${z+.5}px) rotateY(${-dir*theta}rad)`
   for(const edge of ['l','r']){
    const v=(edge==='l'?i:i+1)/N
    const pos=dir>0?v:1-v
    part.style.setProperty('--'+edge,(.27*Math.exp(-Math.pow((pos-p*1.48+.24)*5,2))*bend).toFixed(3))
    part.style.setProperty('--d'+edge,(.24*bend*(1-pos)).toFixed(3))
   }
   x+=Math.cos(theta)*dx;z+=Math.sin(theta)*dx
  }
  fixed.style.setProperty('--cast',.43*bend)
 }
 function clear(){fixed.remove();strips.forEach(el=>el.remove());book.classList.remove('turning')}
 paint(0)
 return {paint,clear}
}
function settle(leaf,start,end,done,cover=false){
 const stamp=serial,duration=(cover?1480:940)*Math.max(.34,Math.abs(end-start)**.6)
 turning=true
 let time
 function play(t){
  time??=t
  if(serial!==stamp)return
  let k=clamp((t-time)/duration,0,1)
  // Briefly hold the closed cover, then expose discrete poses like the Reel.
  if(cover)k=Math.max(0,(k-.35)/.65)
  const eased=.5-.5*Math.cos(k*Math.PI)
  const fraction=start===0?Math.round(eased*16)/16:eased
  leaf.paint(start+(end-start)*fraction)
  if(k<1)requestAnimationFrame(play)
  else{leaf.clear();turning=false;done?.()}
 }
 requestAnimationFrame(play)
}
function turn(old,dir){
 if(!old||innerWidth<=800)return
 settle(makeLeaf($('.spread'),old,dir),0,1)
}
function coverOpen(){
 if(reduced||innerWidth<=800)return
 const old=document.createElement('div')
 old.innerHTML=`<div class="black"></div><div class="cover"><strong>Proof</strong>
 <span>Studio edition <em>June 18</em></span>${photo(jobs[state.current].photo)}
 <span>Photographic review <em>№ 01</em></span></div>`
 settle(makeLeaf($('.spread'),old,1),0,1,null,true)
}
function bindTurn(){
 const book=$('.spread')
 let grab=null
 book.ondragstart=e=>e.preventDefault()
 book.onpointerdown=e=>{
  if(reduced||turning||count()<2||innerWidth<=800||e.button!==0||e.target.closest('button:not(.lookImage),input,textarea,summary,label'))return
  const rect=book.getBoundingClientRect()
  grab={x:e.clientX,w:rect.width/2}
 }
 book.onpointermove=e=>{
  if(!grab||!e.buttons)return
  const dx=grab.x-e.clientX
  if(!grab.leaf){
   if(Math.abs(dx)<7)return
   const dir=dx>0?1:-1
   const next=state.queue[(state.queue.indexOf(state.current)+dir+count())%count()]
   const old=document.createElement('div')
   book.setPointerCapture(e.pointerId)
   old.append(...book.children)
   book.innerHTML=content(jobs[next])
   if($('.message textarea'))$('.message textarea').value=state.message
   Object.assign(grab,{next,dir,leaf:makeLeaf(book,old,dir)})
   turning=true
  }
  grab.p=clamp(dx*grab.dir/(grab.w*1.45),0,1)
  grab.leaf.paint(grab.p)
 }
 function release(e){
  if(!grab)return
  const {leaf,p,next}=grab
  grab=null
  if(!leaf)return
  const complete=e.type==='pointerup'&&p>.18
  settle(leaf,p,complete?1:0,()=>{if(complete)state.current=next;draw()})
 }
 book.onpointerup=book.onpointercancel=release
 book.onpointerleave=()=>{if(!turning)grab=null}
 book.onwheel=e=>{
  if(e.ctrlKey||e.target.closest('textarea')||count()<2||Math.abs(e.deltaY)<12||innerWidth<=800)return
  e.preventDefault()
  if(!turning)step(e.deltaY>0?1:-1)
 }
}
function resolve(keep=false){
 if(state.current===null||turning)return
 const j=jobs[state.current]
 if((j.id===0&&!state.look)||(j.id===2&&!state.message.trim()))return
 if(j.id>2)return finishException(j)
 if(j.id===1)state.approved=!keep
 const outcome=[
 `${looks[state.look]} selected. The agent will edit only the bus portrait.`,
 `${keep?'Original framing kept':(isAdjusted()?'Adjusted crop approved':'Crop approved')+' ('+sizeText()+')'}. Other edits stay in place.`,
 'Request sent to Sam. The agent keeps editing 9 photos. Delivery waits for 3 more.'
 ][j.id]
 recordDecision({id:j.id,outcome,message:j.id===2?state.message:j.id===0&&state.look===4?state.reference.name:''})
 step(1,true)
 notify(outcome)
}
// Two quick taps in the same spot must not authorize the next decision.
let lastDecision=-Infinity
document.addEventListener('click',e=>{
 if(turning)return
 if(e.target===panel){const box=panel.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close();return}
 const b=e.target.closest('[data-do]')
 if(!b)return
 const a=b.dataset.do
 if(mode===1&&['confirm','keep','hold','skip'].includes(a)){
  if(e.detail&&performance.now()-lastDecision<400)return
  lastDecision=performance.now()
 }
 if(a==='open'){
  if(direction==='spotlight'&&b.closest('.wall')&&state.focus!==+b.dataset.id){
   spotlight(+b.dataset.id)
   return
  }
  panel.close();choose(+b.dataset.id,undefined,b.closest('.curved')?b:null);return}
 if(mode===1&&handleStudioAction(a,b))return
 if(a==='back')return exitReview()
 if(a==='summary'&&!count()){state.complete=true;draw();return}
 if(['activity','reset','queue'].includes(a))modal(a)
 if(a==='restart'){panel.close();state=sessions[mode]=fresh(mode===1);changeMode()}
 if(a==='close')panel.close()
 if(a==='pause'){
   state.paused=!state.paused
   main.classList.toggle('paused',state.paused)
   b.outerHTML=pauseBtn()
   if(mode){
    $('.runLabel').textContent=state.paused?'Paused':'Agents editing'
    if(direction!=='hybrid'&&state.paused&&state.revealed.size<count())spotlight(state.focus<0?state.queue[0]:state.focus,false)
   }
 }
 if(a==='replay'){
  dispose();dispose=()=>{}
  Object.assign(state,{sequence:null,camera:null,clock:0,focus:-1,paused:false,revealed:new Set()})
  notice.classList.remove('shown')
  draw()
 }
 if(a==='cover')coverOpen()
 if(a==='locate'||a.startsWith('find')){
  if(a==='locate')choose(state.queue.includes(state.focus)?state.focus:state.queue[0])
  else spotlight(+a.slice(-1))
 }
 if(a==='turnLeft'||a==='turnRight')return moveStudio(a==='turnLeft'?-1:1)
 if(a==='prev')step(-1)
 if(a==='next'||a==='skip'){
  if(a==='skip'&&exploring){
   deferReview()
   notify('Skipped · Still open for review')
   return
  }
  if(a==='next'&&mode===1&&count()===1)return
  step(1)
 }
 if(a==='confirm'||a==='keep')resolve(a==='keep')
 if(a.startsWith('look'))updateLook(+a.slice(-1))
 if(a==='reframe'){state.crop=initialCrop();state.preview='edit';sync()}
 if(['compare','showcrop','original'].includes(a)){
   const view=a==='original'?'full':'crop'
   state.preview=(a==='compare'&&state.preview!=='edit')||state.preview===view?'edit':view
   sync()
 }
})
document.addEventListener('input',e=>{
 if(e.target.matches('.message textarea')){state.message=e.target.value;sync()}
})
function exitReview(){
 notice.classList.remove('shown')
 if(state.complete){state.complete=false;draw();return}
 returnToWall(state.current)
}
document.addEventListener('keydown',e=>{
 if(panel.open||turning||e.target.matches('textarea,input,select')||e.target.closest('.otherLayouts[open]')||e.key==='Enter'&&e.target.matches('summary')||e.metaKey||e.altKey||e.ctrlKey)return
 if(state.complete){
  if(e.key==='Escape')exitReview()
 }else if(state.current!==null){
  if(mode===1&&count()===1&&e.key.startsWith('Arrow'))return
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='Escape'&&$('.fullProof'))$('.fullProof [data-do=expand]').click()
  else if(e.key==='Escape'&&mode!==2)exitReview()
 }else if(mode===1&&['ArrowLeft','ArrowRight','Enter'].includes(e.key)&&(e.key!=='Enter'||!e.target.closest('button,a'))){
  if(e.key==='Enter')choose(state.queue.includes(state.focus)?state.focus:state.queue[0])
  else{
   const next=e.key==='ArrowRight'
   const clientsNav=$('.clientArrows:not([hidden])')
   if(clientsNav)clientsNav.querySelector(next?'[data-do=nextClient]':'[data-do=prevClient]').click()
   else moveStudio(next?1:-1)
   e.target.closest('button,a')?.blur()
  }
 }else if(/^[1-7]$/.test(e.key)&&state.queue[+e.key-1]!=null)choose(state.queue[+e.key-1])
})
window.onhashchange=changeMode
changeMode()
