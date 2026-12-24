const curvedClients=()=>!location.hash||location.hash==='#clients-3d'

// A working sheet contains full photos and close details from the same roll.
// Keep the larger slots for originals and avoid placing a crop by its source.
function curvedSamples(c){
 const photos=supportingPhotos(c)
 const pair=c.ids.length===2
 const order=pair?[0,1,2,3,4,~3,~4,~2,~0,~1]:[0,1,2,3,~3,~1,~2,~0]
 return order.map((i,index)=>({
  name:photos[i<0?~i:i],
  treatment:i>=0?'':index%2?'detailRight mono':'detailLeft insetDetail'
 }))
}

// Measure on the surface of the wall, before perspective. Fit each print
// by its own aspect ratio, with the seams nearest the review kept flush.
function curvedSheet(heroes,prints,width,height,k,factor=()=>1,closeUp=0){
 const positions=new Map(),pair=heroes.length===2
 const gap=Math.min(width*.016,height*.026)
 const mirror=k===2||k===3
 const ratio=p=>p.photoRatio||1.5
 function put(p,x,y,w,h){
  positions.set(p,{x:mirror?-x:x,y,w,h})
 }
 // Pending checks and returned decisions share the smaller scale. During
 // playback the two proofs on a paired sheet can grow independently.
 // Taller groups in a filtered view have extra space above and below.
 const span=pair?.354:.504+clamp((height/width-.69)*.4,0,.12)*(1-closeUp)
 const proofs=heroes.map(p=>{
  const returned=p.dataset.job!==undefined
  const size=returned?.4:factor(p)
  // Keep a single developing proof legible when zoomed in on a phone.
  const shrink=pair||returned?.63:.63-.49*closeUp
  const scale=1+(size-1)*(size<1?shrink:.34)
  const w=Math.min(width*span,height*(pair?.53:.638)*ratio(p))*scale
  return {p,w,h:w/ratio(p)}
 })
 let x=-(proofs.reduce((sum,b)=>sum+b.w,0)+(pair?gap:0))/2
 proofs.forEach(({p,w,h},i)=>{
  const y=pair?(i?1:-1)*(k===0?-.044:.041)*height:[0,-.016,.035,0,-.028][k]*height
  put(p,x+w/2,y,w,h)
  x+=w+gap
 })
 // Lay a short row or column out from a shared inside corner. Vary the
 // perimeter, allowing the original portrait and landscapes to coexist.
 function strip(items,x,y,dx,dy,vertical=false){
  const room=vertical?height/2-dy*y:width/2-dx*x
  // Reserve space for the projected lower corner of the portrait.
  const margin=k===3&&dy>0?.06:0
  const depth=vertical?width/2-dx*x:height*(.5-margin)-dy*y
  const sizes=items.map(([i,share])=>{
   const p=prints[i],aspect=vertical?1/ratio(p):ratio(p)
   const length=Math.min(width*share*(1+.46*(factor(p)-1)),depth*aspect,
    vertical?height*(pair?.23:.265):Infinity)
   return {p,length,aspect}
  })
  const fit=Math.min(1,(room-gap*(items.length-1))/sizes.reduce((sum,s)=>sum+s.length,0))
  for(const {p,length,aspect} of sizes){
   const along=length*fit,across=along/aspect
   const w=vertical?across:along,h=vertical?along:across
   put(p,x+dx*w/2,y+dy*h/2,w,h)
   if(vertical)y+=dy*(h+gap)
   else x+=dx*(w+gap)
  }
 }
 const bounds=({p,w,h})=>{
  const b=positions.get(p),x=mirror?-b.x:b.x
  return {left:x-w/2-gap,right:x+w/2+gap,top:b.y-h/2-gap,bottom:b.y+h/2+gap}
 }
 const a=bounds(proofs[0])
 if(pair){
  const b=bounds(proofs[1])
  strip([[0,.19],[5,.134]],a.right-gap,a.top,-1,-1)
  strip([[6,Math.min(.195,proofs[1].w/width)]],b.left+gap,b.top,1,-1)
  strip([[7,Math.min(.204,proofs[0].w/width)]],a.right-gap,a.bottom,-1,1)
  strip([[4,.176],[9,.14]],b.left+gap,b.bottom,1,1)
  strip([[1,.133],[8,.104]],a.left,a.top+gap,-1,1,true)
  strip([[3,.127],[2,.111]],b.right,b.bottom-gap,1,-1,true)
 }else{
  strip([[0,k===1?.237:.204],[4,.173]],a.right-gap,a.top,-1,-1)
  strip([[3,k===4?.19:.238],[7,.165]],a.left+gap,a.bottom,1,1)
  strip([[1,k===4?.132:.165],[6,.117]],a.left,a.top+gap,-1,1,true)
  strip([[2,k===2?.144:.168],[5,.125]],a.right,a.bottom-gap,1,-1,true)
 }
 const extent=Math.max(...[...positions.values()].map(b=>b.h/2-b.y))
 return {positions,extent}
}

function clientCylinder(board,stage,groups){
 // One island in the middle, four framing it. The two double reviews
 // get extra horizontal room, with the same depth as the single reviews.
 const slots=[[.5,.512,.348],[.158,.296,.286],[.842,.297,.286],[.16,.736,.304],[.84,.741,.295]]
 let w,h,height,r,pitch,edge,period,wrap,stacked,view,frame,grabbed
 const loop=(x,size)=>x-size*Math.round(x/size)
 const turn=z=>Math.max(1,z)
 function resize(width,screen,world,stack,n){
  stop()
  w=width;h=screen;height=world;stacked=stack
  wrap=!stack&&n===5
  period=w*1.4
  r=Math.max(.57*w,370)
  edge=Math.atan(w/(2*r))
  pitch=2*edge/w
  view=null
 }
 function slot(k,i,n,rowH,pair){
  if(stacked){
   const width=Math.min(w*.93,rowH*1.56)
   return [.5,(i+.5)/n,width,Math.min(rowH*.65,width*(pair?.49:.54))]
  }
  if(wrap){
   const [x,y,span]=slots[k]
   const short=clamp((580-h)/200,0,1)
   return [x,k===0||y>.5?y:y+.02*short,span*w,h*(.353-.047*short)]
  }
  const width=w*(n===1?1.01:n===2?.444:.304)
  return [.5+(i-(n-1)/2)*(n===2?.508:.337),.51,width,h*(n===1?.855:n===2?.625:.515)]
 }
 function focusZoom(g){
  if(stacked)return Math.max(1.26*w/g.width,Math.min(2.65,.69*h/g.height))
  return 1.01*w/g.width
 }
 // Repack as the available width and height change during a flight.
 // Return logical coordinates so drag, hover and projection share a frame.
 function sheet(g,k,factor,pose=g){
  const sx=pose.width/g.width,sy=pose.height/g.height
  const unit=r*pitch
  const closeUp=stacked?clamp((pose.width/w-1)/.56,0,1):0
  const layout=curvedSheet(g.proofs,g.prints,pose.width*unit,pose.height,k,factor,closeUp)
  for(const b of layout.positions.values()){
   b.x/=sx*unit;b.w/=sx*unit
   b.y/=sy;b.h/=sy
  }
  layout.extent/=sy
  return layout
 }
 function place(g,x,y){
  g.x=x;g.y=y;g.boxes=null
 }
 function pack(g,boxes,extent){
  g.boxes=boxes
  g.extent=extent
  g.label.style.top=(-extent-22)+'px'
  if(view)project(g)
 }
 function project(g){
  if(g.el.hidden)return
  if(stage.parentElement.inert){
   for(const [p,b] of g.boxes||g.positions)p.style.height=b.h+'px'
   return
  }
  const {x,y,z}=view
  const pose=g.pose?{
   x:g.pose.x*z+x,y:(g.pose.y+h/2)*z+y-h/2,
   width:g.pose.width*z,height:g.pose.height*z,alpha:g.pose.alpha
  }:{x:(g.x-w/2)*z+x,y:g.y*z+y-h/2,width:g.width*z,height:g.height*z,alpha:1}
  // Widen the field of view as the camera closes in. The entire arc
  // stays in view without reducing a wide monitor to a narrow column.
  if(!g.pose&&z>1&&focusZoom(g)>1.01){
   // Portrait screens need the opposite adjustment. Let the middle
   // print grow taller while keeping both side stacks within reach.
   const fit=stacked?(g.proofs.length===1?1.58:1.26)*w/g.width:.855*h/g.height
   const power=Math.min(1,Math.log(fit)/Math.log(focusZoom(g)))
   if(stacked)pose.width=g.width*z**power
   else pose.height=g.height*z**power
  }
  g.display=pose
  const sx=pose.width/g.width,sy=pose.height/g.height
  const repeat=period*turn(z)
  const center=wrap&&!g.pose?loop(pose.x,repeat):pose.x
  // Original and Clients share a single lens. A client owns an interval
  // of longitude, never its own horizon or its own vanishing point.
  const base=g.boxes||g.positions
  const {positions:boxes,extent}=sx===1&&sy===1
   ?{positions:base,extent:g.extent}
   :g.sheet(g.factor,pose)
  g.center=center
  g.el.style.perspective=r+'px'
  g.el.style.perspectiveOrigin=(w/2-g.x)+'px '+(h/2-g.y)+'px'
  for(const [p,b] of boxes){
   const angle=(center+b.x*sx)*pitch
   const half=b.w*sx*pitch/2
   if(Math.abs(angle)-half>edge+.01||Math.abs(pose.y)>h/2+pose.height){
    p.style.transform='translateX(-300vw)'
    continue
   }
   const tile=galleryChord(r,angle,half)
   const rest=base.get(p)
   const tx=tile.x-(g.x+rest.x-w/2)
   const ty=pose.y+b.y*sy-(g.y+rest.y-h/2)
   const scale=tile.width/rest.w
   p.style.height=b.h*sy/scale+'px'
   p.style.transform=`translate3d(${tx}px,${ty}px,${tile.z}px) rotateY(${-angle}rad) scale(${scale})`
   const inv=Math.cos(angle)*Math.cos(half)/scale
   p.style.setProperty('--inv',inv)
   if(p.dataset.photo===undefined){
    p.style.setProperty('--inv-x',inv)
    p.classList.toggle('compactPrint',tile.width/Math.cos(angle)**2<(p.dataset.job?150:110))
   }
  }
  const theta=clamp(center*pitch,-1.3,1.3)
  const labelY=(pose.y-extent*sy)/Math.cos(theta)-21
  g.label.style.transform=`translate3d(${w/2+r*Math.tan(theta)-g.x}px,${h/2+labelY-g.y-parseFloat(g.label.style.top)}px,0)`
 }
 // Interpolate in wall coordinates, before projection. Reuse the current
 // frames on interruption so a second filter click never resets the camera.
 let flight,lookFrame
 function finishFilter(){
  if(!flight)return
  cancelAnimationFrame(flight)
  flight=null
  for(const g of groups){
   if(!g.pose)continue
   g.el.hidden=g.el.inert
   g.el.inert=false
   g.el.style.removeProperty('opacity')
   g.pose=null
   project(g)
  }
 }
 function navigate(filter,layout){
  const previous=board.filter
  const before=new Map()
  for(const g of groups){
   if(g.el.hidden)continue
   const p=g.display
   before.set(g,{...p,x:wrap?loop(p.x,period*turn(view.z)):p.x})
  }
  finishFilter()
  Object.assign(board,{filter,x:0,y:0,zoom:1,client:null})
  layout()
  if(reduced)return
  const moves=[]
  // Move whole status views past the camera like adjacent sections
  // of the gallery. On the way to or from All, fan out from the center.
  const crossing=previous>=0&&filter>=0
  function outside(g,p,other){
   if(crossing){
    const direction=Math.sign((g.el.inert?previous:filter)-other)
    return {...p,x:p.x+direction*w*1.1,alpha:0}
   }
   const [x,y]=slots[+g.el.dataset.client]
   const dx=x-.5,dy=y-.5
   return {
    x:p.x+dx*w*1.35,y:p.y+(Math.abs(dy)<.1?h:dy*h*2.3),
    width:p.width*.8,height:p.height*.8,alpha:0
   }
  }
  for(const g of groups){
   const a=before.get(g),b=g.el.hidden?null:g.display
   if(!a&&!b)continue
   g.el.inert=!b
   g.el.hidden=false
   moves.push({g,a:a||outside(g,b,previous),b:b||outside(g,a,filter)})
  }
  const time=performance.now()
  function tick(now){
   const progress=clamp((now-time)/760,0,1)
   if(progress===1)return finishFilter()
   const t=smooth(1-(1-progress)**1.5)
   const scale=1-(crossing?.23:.032)*Math.sin(Math.PI*t)
   for(const {g,a,b} of moves){
    const mix=k=>(a[k]+(b[k]-a[k])*t)*scale
    const alpha=a.alpha+(b.alpha-a.alpha)*t
    g.pose={x:mix('x'),y:mix('y'),width:mix('width'),height:mix('height'),alpha}
    g.el.style.opacity=smooth(Math.min(1,alpha*(crossing?3:1.45)))
    project(g)
   }
   flight=requestAnimationFrame(tick)
  }
  tick(time)
 }
 function draw(next){
  view=next
  groups.forEach(project)
 }
 function stop(){
  finishFilter()
  cancelAnimationFrame(lookFrame)
  cancelAnimationFrame(frame)
  frame=null
 }
 function move(animate=true,travel=false){
  cancelAnimationFrame(lookFrame)
  cancelAnimationFrame(frame)
  frame=null
  const z=board.zoom
  const range=Math.max(0,w*(z-1)/2)+w*.15*Math.min(z,1)
  if(wrap)board.x=loop(board.x,period*turn(z))
  else if(!board.client)board.x=clamp(board.x,-range,range)
  const pad=stacked?(board.client?h*.5:0):h*.16*Math.min(z,1)
  board.y=height*z<h?(h-height*z)/2:clamp(board.y,h-height*z-pad,pad)
  const end={x:board.x,y:board.y,z}
  if(!view||!animate||reduced)return draw(end)
  const start=view
  const from=start.x/turn(start.z)
  let distance=end.x/turn(z)-from
  if(wrap)distance=loop(distance,period)
  const time=performance.now()
  const top=(h/2-start.y)/start.z
  const dy=(h/2-end.y)/z-top
  const trip=travel?Math.min(1,Math.hypot(distance/w,dy/h)*1.6):0
  const pull=trip*clamp((Math.min(start.z,z)-1)*.25,.08,.49)
  const duration=travel?730+trip*300:460
  function tick(now){
   const p=clamp((now-time)/duration,0,1)
   if(p>=1){frame=null;return draw(end)}
   const t=travel?smooth(1-(1-p)**1.24):1-(1-p)**4
   // Retreat through the surrounding prints before sweeping into the
   // destination. A lateral crossing bows toward the center client.
   const arc=Math.sin(Math.PI*t)
   const scale=start.z*(z/start.z)**t*(1-pull*arc)
   const rise=wrap?(h/2-top-dy/2)*pull*arc*1.65:0
   draw({x:(from+distance*t)*turn(scale),y:h/2-(top+dy*t+rise)*scale,z:scale})
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 // As in Original, let the lens gently follow the pointer. Leave the
 // navigation target untouched so looking around never accumulates drift.
 function look(px=w/2,py=h/2){
  if(!board.client||stacked||frame||flight||reduced)return
  cancelAnimationFrame(lookFrame)
  const x=board.x+(w/2-px)*.047,y=board.y+(h/2-py)*.03
  const start=view,time=performance.now()
  function tick(now){
   const p=clamp((now-time)/540,0,1)
   const t=1-(1-p)**3
   draw({x:start.x+(x-start.x)*t,y:start.y+(y-start.y)*t,z:start.z})
   if(p<1)lookFrame=requestAnimationFrame(tick)
  }
  lookFrame=requestAnimationFrame(tick)
 }
 function point(px,py){
  const angle=Math.atan((px-w/2)/r)
  return {x:angle/pitch,y:(py-h/2)*Math.cos(angle)}
 }
 function local(g,px,py){
  const p=point(px,py)
  return {x:(p.x-g.center)*g.width/g.display.width,y:(p.y-g.display.y)*g.height/g.display.height,z:view.z}
 }
 function zoom(z,px,py){
  const a=point(px,py)
  board.x=a.x-(a.x-board.x)*z/board.zoom
  board.y=a.y+h/2-(a.y+h/2-board.y)*z/board.zoom
  board.zoom=z
 }
 function scroll(e){
  const unit=e.deltaMode===1?18:e.deltaMode===2?h:1
  board.x-=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*unit
  if(!e.shiftKey)board.y-=e.deltaY*unit
 }
 function pointer(e){
  return point(e.clientX,e.clientY-stage.getBoundingClientRect().top)
 }
 function grab(start){
  cancelAnimationFrame(lookFrame)
  cancelAnimationFrame(frame)
  board.x=view.x;board.y=view.y;board.zoom=view.z
  const p=point(start.x,start.y-stage.getBoundingClientRect().top)
  grabbed={x:p.x-board.x,y:p.y-board.y,last:p,time:start.time,vx:0,vy:0}
 }
 function drag(e){
  const p=pointer(e),a=grabbed,dt=Math.max(8,e.timeStamp-a.time)
  board.x=p.x-a.x;board.y=p.y-a.y
  a.vx=.55*a.vx+.45*(p.x-a.last.x)/dt
  a.vy=.55*a.vy+.45*(p.y-a.last.y)/dt
  a.last=p;a.time=e.timeStamp
 }
 function release(e){
  if(reduced||e.type!=='pointerup'||e.timeStamp-grabbed.time>90)return
  board.x+=clamp(grabbed.vx*115,-w*.18,w*.18)
  board.y+=clamp(grabbed.vy*115,-h*.2,h*.2)
  move()
 }
 return {sheet,navigate,focusZoom,slot,resize,drawBackdrop:()=>groups.forEach(project),place,pack,move,look,local,zoom,scroll,grab,drag,release,stop}
}
