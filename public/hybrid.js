// Agent requests stay in order on the curved wall. Only a reviewer
// changing the selection or finishing a decision swaps two proofs.
function hybridLayout(queue,initial,previous){
 const slots=previous?.slots.slice()??order.slice()
 // Sample once per request so pausing never changes a check in progress.
 // Most agents follow up quickly, with occasional longer stretches of work.
 const driftMs=1500,returnMs=1600,foldMs=240,selectMs=1050
 const checks=new Map()
 function schedule(after){
  checks.clear()
  for(const id of slots){
   if(queue.includes(id)&&!state.revealed.has(id)){
    const first=after===0
    const gap=first?0:Math.random()**2*1750
    const duration=480+Math.random()*(first?320:820)
    const arrival=after+gap+duration
    checks.set(id,{arrival,duration})
    after=arrival+driftMs
   }
  }
 }
 let displayed=previous?.cells,from,elapsed=0,returning=false
 let instant=reduced||state.paused
 function select(id){
  const index=slots.indexOf(id)
  if(index<=0)return
  slots[index]=slots[0]
  slots[0]=id
  returning=false
  instant=reduced||state.paused
  from=displayed
  elapsed=0
  if(displayed)schedule(state.paused?0:selectMs)
 }
 select(initial)
 if(previous){from=displayed;returning=true}
 schedule(previous?foldMs+returnMs:0)
 function check(id){
  const task=checks.get(id)
  return task?1+(elapsed-task.arrival)/task.duration:1
 }
 function paint(w,h,work,dt){
  const cells=new Map()
  const portrait=w<h*.96||w<660
  if(!document.hidden&&!panel.open&&!state.paused)elapsed+=Math.min(dt,80)
  const gather=id=>!queue.includes(id)?0:!checks.has(id)?1:
   smooth(clamp((elapsed-checks.get(id).arrival)/driftMs,0,1))
  const [hero,ne,nw,west,sw,east,se]=slots
  const busy=i=>work.get(~i)
  function put(id,x0,y0,x1,y1){
   cells.set(id,{x:(x0+x1)/2,y:(y0+y1)/2,width:x1-x0,height:y1-y0,pull:gather(id)})
  }
  const offset=queue.length?1-gather(hero):0
  if(portrait){
   // Across a narrow lens the six side prints pair above and below the
   // main image. Stagger the joins to avoid a regular contact sheet.
   const top=-.177-.047*offset
   const bottom=.093-.091*offset+.01*(busy(4)-busy(1))
   put(hero,.166-.036*offset,top+.024,.834-.14*offset,bottom-.008)
   const pairs=[[nw,ne,-.44,top,.545],[west,east,bottom,.271,.457],[sw,se,.271,.445,.52]]
   for(let i=0;i<3;i++){
    const [a,b,y0,y1,join]=pairs[i]
    const left=.142-.092*(1-gather(a)),right=.858+.092*(1-gather(b))
    const seam=join+.05*(gather(a)-gather(b))
    put(a,left,y0,seam,y1)
    put(b,seam,y0,right,y1)
    const y=i===1?top:y0
    put(~i,0,y,left,y1)
    put(~(i+3),right,y,1,y1)
   }
   put(~6,.17,-.60,.46,-.44)
   put(~7,.46,-.59,.825,-.44)
   put(~8,.235,.445,.72,.61)
  }else{
   // As on the original wall, the four boundaries of the middle print
   // continue in different directions. Editing activity shifts each join.
   const left=.315+.018*(gather(west)+gather(sw))-.014*offset+.012*(busy(2)-busy(1))
   const right=.685-.018*(gather(ne)+gather(east))-.016*offset-.013*(busy(5)-busy(6))
   const top=-.243-.034*offset+.018*busy(1)
   const bottom=.236-.163*offset-.017*busy(6)
   const high=-.442,low=.442
   const eastJoin=-.112+.024*(busy(4)-busy(5))
   const westJoin=.096+.022*(busy(2)-busy(3))
   put(hero,left,top,right,bottom)
   // The top and bottom rows slide along the roll as the request emerges.
   const north=.106+.112*gather(nw)+.022*(busy(0)-busy(1))
   const south=.642-.165*gather(se)+.018*(busy(6)-busy(7))
   put(~0,0,-.515,north,top)
   put(nw,north,high,north+.244,top)
   put(~1,north+.244,-.49,right,top)
   put(~6,left,bottom,south,.49)
   put(se,south,bottom,south+.241,low)
   const join=(south+.241+1)/2+.012*(busy(7)-busy(8))
   put(~7,south+.241,bottom,join,.49)
   put(~8,join,bottom,1,.53)
   // Open the seam toward the center and let the outer edit fill in
   // behind the request. No print has to fly over another to get there.
   function side(id,edit,y0,y1,edge,sign,extent){
    const inset=.038*(1-gather(id))
    const start=edge+sign*inset
    const end=start+sign*(extent-.022*busy(edit))
    put(id,Math.min(start,end),y0,Math.max(start,end),y1)
    put(~edit,sign<0?0:end,y0,sign<0?end:1,y1)
   }
   side(ne,4,high,eastJoin,right,1,.173)
   side(east,5,eastJoin,bottom,right,1,.188)
   side(west,2,top,westJoin,left,-1,.195)
   side(sw,3,westJoin,low,left,-1,.168)
  }
  // Once caught up, let an ordinary edit occupy the center again.
  if(!queue.length){
   const edit=portrait?~7:~1
   const center=cells.get(hero)
   cells.set(hero,cells.get(edit))
   cells.set(edit,center)
  }
  // A review replaces the DOM. Reconnect every moving cell to its last
  // position, allowing the full-size proof to fold back before it departs.
  if(from){
   const t=instant?1:clamp((elapsed-(returning?foldMs:0))/(returning?returnMs:selectMs),0,1)
   const depart=smooth(t)
   for(const [id,to] of cells){
    const start=from.get(id)
    if(!start)continue
    const incoming=id===hero&&queue.length
    const cell=glide(start,to,depart,incoming?1:-1)
    if(returning)cell.depart=depart
    cells.set(id,cell)
   }
   if(t===1)from=null
  }
  displayed=cells
  return cells
 }
 function glide(a,b,t,depth){
  const dx=b.x-a.x,dy=b.y-a.y
  const arc=Math.sin(Math.PI*t)
  const scale=1+depth*arc*Math.min(.045,Math.hypot(dx,dy)*.2)
  return {x:a.x+dx*t-dy*.065*arc,y:a.y+dy*t+dx*.065*arc,pull:a.pull+(b.pull-a.pull)*t,
   width:(a.width+(b.width-a.width)*t)*scale,height:(a.height+(b.height-a.height)*t)*scale}
 }
 return {select,paint,check,snapshot:()=>({slots,cells:displayed})}
}
