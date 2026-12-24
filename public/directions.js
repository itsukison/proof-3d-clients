// All walls share the studio session. The URL selects only its presentation.
const galleryDirections=[
 {key:'clients',name:'Clients',path:'M8 8h8v8H8zM2 3h4v4H2zM18 3h4v4h-4zM2 17h4v4H2zM18 17h4v4h-4z'},
 {key:'magnetic',name:'Magnetic',path:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v5H3zM14 15h7v5h-7z'},
 {key:'hybrid',name:'Hybrid',path:'M2 4q10 4 20 0v16q-10-4-20 0zM8 6v12M16 6v12'},
 {key:'spotlight',name:'Spotlight',path:'M6 4h12v16H6zM2 8v8M22 8v8'},
 {key:'quiet',name:'Quiet',path:'M2 5h6v8H2zM11 8h11v11H11zM2 17h6M12 4h7'},
 {key:'depth',name:'Original',path:'M2 3Q12 8 22 3V21Q12 16 2 21ZM8 5v14M16 5v14'}
]
let direction,exploring
function directionSwitcher(){
 const layouts=[...galleryDirections,{key:'live',name:'Flat',path:'M3 4h18v16H3zM3 12h18M10 4v8M15 12v8'}]
 const primary=['hybrid','depth','clients']
 const current=direction??'live'
 const link=d=>`<a href="#${d.key}" aria-current="${current===d.key?'page':'false'}">${icon(d.path,16)}${d.name}</a>`
 const others=layouts.filter(d=>!primary.includes(d.key))
 const active=others.find(d=>d.key===current)
 return `<div class="directions" role="group" aria-label="Gallery layouts">
  ${primary.map(key=>link(layouts.find(d=>d.key===key))).join('')}
  <details class="otherLayouts">
   <summary aria-label="More layouts" title="More layouts">${active?active.name+icon('m6 14 6-6 6 6',14):icon('M5 12h.1M12 12h.1M19 12h.1',19)}</summary>
   <div class="layoutList">${others.map(link).join('')}</div>
  </details></div>`
}
function dismissLayouts(e){
 const menu=document.querySelector('.otherLayouts[open]')
 if(menu&&(!menu.contains(e.target)||e.type==='click'&&e.target.closest('a')))menu.open=false
}
document.addEventListener('click',dismissLayouts)
document.addEventListener('focusin',dismissLayouts)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  const menu=document.querySelector('.otherLayouts[open]')
  if(menu){
   menu.open=false
   menu.querySelector('summary').focus()
  }
 }
})
function deferReview(){
 if(direction==='clients'&&count()>1)return step(1)
 const id=state.current
 state.focus=state.queue[(state.queue.indexOf(id)+1)%count()]
 returnToWall(id)
}

// Keep the same prints around the editor as the work advances. A resolved
// decision takes one of the outer slots, in the order it was completed.
const backgroundRoll=[10,5,12,8,14,9,0,15,11,3,2,16]
function focusWall(){
 const quiet=direction==='quiet'
 const carousel=direction==='spotlight'
 const ids=quiet?order:state.queue
 const returned=quiet?[]:state.history.filter(h=>!h.held).reverse()
 const tile=(id,body)=>`<div class="tile" data-slot="${id}">${body}</div>`
 const outer=backgroundRoll.slice(0,quiet?9:12).map((source,i)=>
  tile(~i,returned[i]?decision(returned[i].id):routine(source))).join('')
 const arrows=carousel&&count()>1?`<div class="turns">
  ${btn('turnLeft',left,'','Previous decision')}
  <span aria-live="polite"></span>
  ${btn('turnRight',right,'','Next decision')}</div>`:''
 return `<div class="wall curved study ${direction}" aria-label="${direction} gallery">
  ${outer}${ids.map(id=>tile(id,decision(id))).join('')}${arrows}</div>`
}
function ambientEdit(tile,clock){
 const el=tile.firstElementChild
 if(!el.classList.contains('routine'))return
 const i=~Number(tile.dataset.slot)
 const t=((clock/4800+i*5+0.35)%12)
 const progress=Math.min(1,t)
 if(tile.progress===progress)return
 tile.progress=progress
 renderEdit(el,Number(el.dataset.frame)%treatments.length,progress)
}

// Lay out rectangles in visible screen coordinates, then map their edges
// back to the cylinder. This keeps outer cards readable despite perspective.
function wallRect(x,y,width,height,w,r,arc){
 const a=Math.atan((x-.5-width/2)*w/r)
 const b=Math.atan((x-.5+width/2)*w/r)
 const scale=Math.min(Math.cos(a),Math.cos(b))
 return {x:.5+(a+b)*r/(2*arc),y:(y-.5)*scale,width:(b-a)*r/arc,height:height*scale}
}
function magneticLayout(ids,w,h){
 const cells=new Map()
 const portrait=w<h*.94
 const n=ids.length
 if(!n)return cells
 const cols=portrait?Math.min(n,2):n<=3?n:Math.ceil(n/2)
 const rows=Math.ceil(n/cols)||1
 const dx=Math.min(portrait ? .92/cols : .80/cols,portrait ? .76 : n===1 ? .42 : .29)
 const dy=Math.min((portrait ? .81 : .72)/rows,portrait ? .36 : n===1 ? .58 : .46)
 const gap=clamp(w*.014,13,28)
 ids.forEach((id,i)=>{
  const row=Math.floor(i/cols)
  const across=Math.min(cols,n-row*cols)
  cells.set(id,[.5+dx*(i%cols-(across-1)/2),.5+(row-(rows-1)/2)*dy,dx-gap/w,dy-gap/h])
 })
 return cells
}
function reviewLayout(w,h,r,arc,returning,ready,work){
 const result=new Map()
 const put=(id,...rect)=>result.set(id,wallRect(...rect,w,r,arc))
 const quiet=direction==='quiet'
 const portrait=w<h*.94
 if(quiet&&!portrait){
  // Use the original mosaic, frozen at the same boundaries even after
  // handoffs. Quiet prints stay in the place where the editor left them.
  const fixed=mosaicLayout(jobs.map(()=>1),jobs.map(()=>0),new Map([...work.keys()].map(id=>[id,0])),0)
  for(const [id,c] of fixed){
   const scale=id<0 ? .79 : state.queue.includes(id) ? 1 : .63
   put(id,c.x,.5+c.y,(c.width-.016)*scale,(c.height-.056)*scale)
  }
  return result
 }
 if(quiet){
  // A staggered contact sheet leaves room for captions on narrow screens.
  order.forEach((id,i)=>{
   const col=i%2,row=Math.floor(i/2)
   const scale=state.queue.includes(id)?1:.65
   put(id,col ? .75 : .25,col ? .20+row*.3 : .14+row*.24,(col ? .44 : .45)*scale,(col ? .25 : .203)*scale)
  })
  for(let i=0;i<9;i++){
   const bottom=i>=5
   put(~i,(bottom ? .56 : .04)+(i%5)*.096,bottom ? 1.02 : -.021,.082,.063)
  }
  return result
 }
 const ambient=!count()
 // The perimeter remains outside the central group as the queue contracts.
 for(let i=0;i<12;i++){
  if(ambient){
   const cols=portrait?3:4,rows=12/cols
   put(~i,(i%cols+.5)/cols,(Math.floor(i/cols)+.5)/rows,.86/cols,.87/rows)
  }else if(i<8){
   const col=i%4
   const edge=col===0||col===3
   const shift=portrait ? -.017 : edge ? -.025 : .004
   put(~i,(col+.5)/4,i<4 ? shift : 1-shift,.208,portrait ? .116 : .166)
  }else{
   put(~i,i%2 ? 1.006 : -.006,i<10 ? .307 : .693,portrait ? .054 : .173,.31)
  }
 }
 const group=magneticLayout(state.queue,w,h)
 const t=ready[returning]||0
 const before=t>.001?magneticLayout(order.filter(id=>id===returning||group.has(id)),w,h):null
 for(const [id,rect] of group){
  const start=before?.get(id)
  put(id,...(start?rect.map((v,k)=>v+(start[k]-v)*t):rect))
 }
 return result
}

// A continuous position, measured in decisions, lets a swipe wrap across
// either end of the queue without a discontinuity in the middle.
function bindSpotlight(sheet){
 const ids=state.queue,n=ids.length
 const prints=[...sheet.querySelectorAll('.tile')]
 const counter=sheet.querySelector('.turns span')
 let lastPosition,lastWidth,lastHeight
 let target=ids.indexOf(state.focus),position=target,drag,wheelAt=-Infinity
 const nearest=(v,size)=>size<3?v:v-size*Math.round(v/size)
 function locate(id){
  const index=ids.indexOf(id)
  if(index<0)return
  target+=nearest(index-target,n)
  if(counter)counter.textContent=(index+1)+' / '+n
 }
 locate(state.focus)
 sheet.onpointerdown=e=>{
  if(n<2||!e.isPrimary||e.button!==0||e.target.closest('.turns'))return
  drag={id:e.pointerId,x:e.clientX,start:position}
 }
 sheet.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const d=drag.x-e.clientX
  if(!drag.active&&Math.abs(d)<6)return
  if(!drag.active){
   drag.active=true
   sheet.setPointerCapture(e.pointerId)
   sheet.classList.add('grabbing')
  }
  position=drag.start+clamp(d/(sheet.clientWidth*.42),-1,1)
 }
 function release(e){
  if(drag?.id!==e.pointerId)return
  if(drag.active&&e.type==='pointerup'&&Math.abs(position-drag.start)>.16){
   moveStudio(Math.sign(position-drag.start))
  }
  sheet.classList.remove('grabbing')
  drag=null
 }
 sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=release
 sheet.onwheel=e=>{
  if(n<2||e.ctrlKey||panel.open)return
  e.preventDefault()
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  const now=performance.now()
  if(now-wheelAt>340&&Math.abs(d)>3)moveStudio(Math.sign(d))
  if(Math.abs(d)>2)wheelAt=now
 }
 function paint(dt,clock){
  const w=sheet.clientWidth,h=sheet.clientHeight
  const mobile=w<h*.94
  const r=Math.max(.57*w,370),arc=2*r*Math.atan(w/(2*r))
  if(!drag?.active)position+=(target-position)*(reduced?1:1-Math.exp(-dt/115))
  if(Math.abs(target-position)<.0001)position=target
  const reposition=position!==lastPosition||w!==lastWidth||h!==lastHeight
  lastPosition=position
  lastWidth=w
  lastHeight=h
  for(const tile of prints){
   const id=+tile.dataset.slot
   if(id<0)ambientEdit(tile,clock)
   if(!reposition)continue
   let rect
   if(id<0){
    const i=~id
    const cols=n?6:mobile?3:4,rows=12/cols
    const row=Math.floor(i/cols)
    rect=[(i%cols+.5)/cols,n ? (row ? .995 : .012) : (row+.5)/rows,.87/cols,n ? .18 : .83/rows]
   }else{
    const d=nearest(ids.indexOf(id)-position,n)
    const distance=Math.abs(d)
    tile.hidden=distance>=1.65
    if(tile.hidden)continue
    const front=1-smooth(Math.min(1,distance))
    const center=mobile ? .775 : .444,side=mobile ? .39 : .228
    const step=(center+side)/2+(mobile ? .04 : .035)
    rect=[.5+d*step,.475,side+(center-side)*front,(mobile ? .34 : .432)+.177*front]
    tile.style.opacity=.73+.27*front
   }
   const c=wallRect(...rect,w,r,arc)
   // At rest the main proof faces the editor head-on. Draw it at native
   // pixel size so the browser doesn't resample its lettering in 3D.
   if(id>=0&&id===state.focus&&position===target){
    tile.style.width=Math.round(rect[2]*w)+'px'
    tile.style.transform='translateX(-50%)'
    tile.firstElementChild.style.top=Math.round((rect[1]-.5-rect[3]/2)*h)+'px'
    tile.firstElementChild.style.height=Math.round(rect[3]*h)+'px'
    continue
   }
   const a=(c.x-.5)*arc/r,half=c.width*arc/(2*r),radius=r*Math.cos(half)
   tile.style.width=2*r*Math.sin(half)+'px'
   tile.style.transform=`translateX(-50%) translate3d(${radius*Math.sin(a)}px,0,${r-radius*Math.cos(a)}px) rotateY(${-a}rad)`
   const frame=tile.firstElementChild
   frame.style.top=(c.y-c.height/2)*h+'px'
   frame.style.height=c.height*h+'px'
  }
 }
 paint(0,state.clock||0)
 return {paint,locate,save(){}}
}
