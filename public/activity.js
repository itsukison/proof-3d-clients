// Each recorded print has a short caption on the sheet and a full caption in focus.
function decisionLabel(h){
 const n=h.pins?.length
 switch(h.id){
  case 0:return looks[state.look]+' selected'
  case 1:return !state.approved?'Original kept':isAdjusted()?'Adjusted crop approved':'Crop approved'
  case 2:return 'Waiting on Sam'
  case 3:return !n?'Everyone kept':n===1?'1 removal requested':n+' removals requested'
  case 4:return n===1?'1 touch-up requested':n+' touch-ups requested'
  case 5:return !h.held?'Gallery sent':state.delivery.sent?'Held before release':'Delivery paused'
  case 6:return h.retoucher?'With retoucher':'Hairline repaired'
 }
}
function activityPhoto(h){
 if(h.id===5)return '<span class="printSet">'+h.photos.map(name=>photo(name)).join('')+'</span>'
 if(h.id===2)return '<span class="printSet incomplete">'+selection.map(name=>photo(name)).join('')+'<i>10</i><i>11</i><i>12</i></span>'
 if(h.id===1&&state.approved)return '<span class="printPair">'+photo('toronto')+finishedPhoto(1)+'</span>'
 if(!h.pins?.length)return finishedPhoto(h.id)
 const [w,height]=sources[h.id]
 const marks=h.pins.map(({points},i)=>{
  const [x,y]=points[0]
  const stroke=points.length>1?'<svg viewBox="0 0 '+w+' '+height+'"><polyline points="'+points.join(' ')+'"/></svg>':''
  return stroke+'<span class="printPin" style="left:'+100*x/w+'%;top:'+100*y/height+'%">'+(i+1)+'</span>'
 }).join('')
 return finishedPhoto(h.id)+marks
}
function recentPrint(h,i){
 const j=jobs[h.id],label=decisionLabel(h)
 const time=h.at.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',second:h.access?'2-digit':undefined})
 const notes=h.pins?.map((p,n)=>p.note.trim()?'<li><span class="printPin">'+(n+1)+'</span><span data-note="'+n+'"></span></li>':'').join('')
 const details=notes?'<ul>'+notes+'</ul>':h.message&&!h.pins?'<div class="sentCopy"></div>':''
 const summary=h.id===2?'Message to Sam':h.id===5?'Gallery message':h.id===0?'Reference file':'Pin notes'
 return `<article class="record issue${h.id}" tabindex="-1" data-entry="${i}">
   <span class="activityPrint" aria-hidden="true">${activityPhoto(h)}</span>
   <div class="caption">
    <div class="printMeta"><span>${h.access||j.set}</span><time datetime="${h.at.toISOString()}">${time}</time></div>
    <strong>${j.project}</strong><span class="result">${label}</span>
    <p></p>
    ${details?'<details><summary>'+summary+'</summary>'+details+'</details>':''}
   </div>
   <button class="enlarge" aria-label="Inspect ${j.project} · ${label}"></button>
  </article>`
}
function pendingPrint(id){
 const j=jobs[id]
 const detail=j.title
 const image=id===5&&state.delivery.photos.length!==4?photo(j.photo)
  :activityPhoto({id,photos:state.delivery.photos,pins:state.marks[id]?.pins})
 return openBtn(id,`<span class="activityPrint">${image}${status(j)}</span>
   <span class="caption"><strong>${j.project}${diag}</strong><span class="result">${detail} <time>${j.time}</time></span></span>`,
   'awaiting issue'+id+(id===5&&state.delivery.held?' held':''))
}
function studioActivity(){
 const history=state.history
 const stack=state.queue.slice(0,3).map(id=>photo(jobs[id].photo)).join('')
 const shortcut=history.length&&count()?`<button class="jumpToOpen"><span aria-hidden="true">${stack}</span>${count()} open${icon('M12 4v16m-7-7 7 7 7-7',17)}</button>`:''
 panel.className='activity contactSheet'
 panel.setAttribute('aria-labelledby','panelTitle')
 panel.innerHTML=`<div class="sheetTop"><h2 id="panelTitle">Activity</h2>
  ${count()?shortcut:'<span>All caught up</span>'}${btn('close',cross,'circle','Close activity')}</div>
  ${history.length?'<section><h3>Recent decisions</h3><div class="printGrid records">'+history.map(recentPrint).join('')+'</div></section>':''}
  ${count()?'<section><h3>'+count()+' awaiting review</h3><div class="printGrid openPrints">'+state.queue.map(pendingPrint).join('')+'</div></section>':''}
  <small class="disclaimer">Simulated session · No messages leave this preview.</small>`
 const jump=panel.querySelector('.jumpToOpen')
 if(jump)jump.onclick=()=>{
  const group=panel.querySelector('.openPrints').parentElement
  panel.scrollTo({top:group.offsetTop-panel.querySelector('.sheetTop').offsetHeight,behavior:reduced?'instant':'smooth'})
  group.querySelector('button').focus({preventScroll:true})
 }
 const records=[...panel.querySelectorAll('.record')]
 function select(record){
  const before=records.map(el=>el.firstElementChild.getBoundingClientRect())
  for(const el of records){
   el.firstElementChild.getAnimations().forEach(anim=>anim.cancel())
   el.classList.toggle('featured',el===record)
   el.querySelector('details')?.removeAttribute('open')
  }
  panel.scrollTop=0
  record.focus({preventScroll:true})
  if(reduced)return
  // Move the original prints between the contact sheet and the enlargement.
  const after=records.map(el=>el.firstElementChild.getBoundingClientRect())
  records.forEach((el,i)=>{
   const print=el.firstElementChild,a=before[i],b=after[i]
   const x=a.left-b.left,y=a.top-b.top
   if(!x&&!y&&a.width===b.width)return
   const from=`translate(${x}px,${y}px) scale(${a.width/b.width},${a.height/b.height})`
   print.animate([{transform:from},{transform:'none'}],{duration:530,easing:'cubic-bezier(.18,1,.28,1)'})
   el.querySelector('.caption').animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],
    {duration:280,delay:140,fill:'backwards'})
  })
 }
 records.forEach((el,i)=>{
  const h=history[i]
  el.querySelector('p').textContent=h.held&&state.delivery.sent?
   'Delivery paused. You later approved and sent the gallery.':h.outcome
  const copy=el.querySelector('.sentCopy')
  if(copy)copy.textContent=h.message
  el.querySelectorAll('[data-note]').forEach(note=>note.textContent=h.pins[note.dataset.note].note)
  if(!i)el.classList.add('featured')
  el.querySelector('button').onclick=()=>select(el)
 })
 panel.onkeydown=e=>{
  if(e.target.closest('.awaiting')||records.length<2||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const i=records.indexOf(panel.querySelector('.featured'))
  select(records[(i+(e.key==='ArrowLeft'?-1:1)+records.length)%records.length])
 }
 panel.onclose=()=>{panel.onkeydown=null}
 panel.showModal()
 panel.scrollTop=0
 if(!reduced)panel.querySelectorAll('.record,.awaiting').forEach((el,i)=>{
  el.animate([{opacity:0,translate:'0 24px',rotate:(i%2?2:-2)+'deg'}, {opacity:1,translate:'0 0',rotate:'0deg'}],
   {duration:440,delay:80+i*34,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
 })
}
