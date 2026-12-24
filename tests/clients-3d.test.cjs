// Run with node tests/clients-3d.test.cjs and Playwright + Chrome.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const route='#clients-3d'
const url=process.env.PROOF_URL||pathToFileURL(__dirname+'/../public/index.html').href
async function checkFraming(groups){
 const results=await groups.evaluateAll(list=>list.map(g=>{
  // Compare the print before perspective with its file, then use the
  // projected area to check the visual priority the reviewer sees.
  const prints=[...g.querySelectorAll('.clientPrint')]
  const errors=prints.map(el=>{
   const img=el.querySelector('img')
   const ratio=img.naturalWidth/img.naturalHeight
   return Math.abs(parseFloat(el.style.width)/parseFloat(el.style.height)/ratio-1)
  })
  const area=el=>{
   const b=el.getBoundingClientRect()
   return b.width*b.height
  }
  const review=Math.min(...prints.filter(el=>el.matches('.flagged')).map(area))
  const other=Math.max(...prints.filter(el=>el.matches('.samplePrint')).map(area))
  return {name:g.getAttribute('aria-label'),error:Math.max(...errors),contrast:review/other}
 }))
 for(const {name,error,contrast} of results){
  assert(error<.04,name+' framing error '+error)
  assert(contrast>2,name+' review area ratio '+contrast)
 }
}
async function checkNavigation(browser,errors){
 const p=await browser.newPage({viewport:{width:1360,height:800}})
 p.on('pageerror',e=>errors.push(e.message))
 await p.clock.install({time:new Date('2026-01-01T12:00:00Z')})
 await p.clock.pauseAt(new Date('2026-01-01T12:00:02Z'))
 await p.goto(url+route)
 const advance=ms=>p.clock.runFor(ms)
 const click=s=>p.locator(s).evaluate(el=>el.click())
 const filter=i=>click('[data-filter="'+i+'"]')
 const name=i=>click('[data-client="'+i+'"] .clientName')
 const box=id=>p.locator('.flagged[data-id="'+id+'"]').boundingBox()
 const centered=rect=>Math.abs(rect.x+rect.width/2-680)<2
 const developing=await box(0)
 await click('.showChecks')
 await click('.playEdits')
 const widths=await p.locator('.flagged').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width))
 assert(Math.min(...widths)>120&&Math.max(...widths)<1.65*Math.min(...widths))
 // A single central client, with a distinct group in each corner.
 const centers=await p.locator('.clientGroup').evaluateAll(groups=>groups.map(g=>[g.offsetLeft/innerWidth,g.offsetTop/g.parentElement.clientHeight]))
 const [[x,y],...corners]=centers
 assert(Math.abs(x-.5)<.03&&Math.abs(y-.5)<.03)
 assert.equal(new Set(corners.map(([x,y])=>[x>.5,y>.5].join())).size,4)
 // Compare the sweep from one side of the group to the other.
 const bend=()=>p.locator('[data-client="1"] .samplePrint').evaluateAll(els=>{
  const angles=els.map(el=>{
   const m=new DOMMatrix(getComputedStyle(el).transform)
   return Math.atan2(m.m13,m.m11)
  })
  return Math.max(...angles)-Math.min(...angles)
 })
 const overviewBend=await bend()
 const start=await box(0)
 assert(start.width>developing.width*1.4)
 await name(1)
 await advance(240)
 const mid=await box(0)
 await advance(1100)
 const end=await box(0)
 assert(start.width<mid.width&&mid.width<end.width&&centered(end))
 const angles=await p.locator('[data-client="1"] .samplePrint').evaluateAll(els=>
  els.map(el=>new DOMMatrix(getComputedStyle(el).transform).m13))
 assert(Math.min(...angles)<-.1&&Math.max(...angles)>.1)
 assert(end.width>530)
 await checkFraming(p.locator('[data-client="1"]'))
 assert(await bend()>overviewBend*3)
 await click('[data-do=nextClient]')
 await advance(430)
 assert((await box(0)).x<0)
 await advance(680)
 assert(centered(await box(3)))
 await p.keyboard.press('ArrowLeft')
 await advance(1100)
 assert(centered(await box(0)))
 await click('[data-do=turnRight]')
 await advance(1100)
 assert(centered(await box(3)))
 await name(2)
 await advance(1100)
 assert(Math.abs((await box(0)).x-start.x)<1)
 await filter(0)
 await advance(230)
 const rising=await box(0)
 await advance(600)
 assert(start.height<rising.height&&rising.height<(await box(0)).height)
 await name(1)
 await advance(1100)
 assert(centered(await box(0)))
 await name(1)
 await advance(1100)
 await filter(1)
 await advance(810)
 const left=await box(1)
 await filter(2)
 await advance(180)
 const moving=await box(1)
 assert(moving.x<left.x-50)
 // Reverse before landing. Both groups should continue from that frame.
 await filter(1)
 assert(Math.abs((await box(1)).x-moving.x)<1)
 await advance(820)
 assert(Math.abs((await box(1)).x-left.x)<1)
 assert.equal(await p.locator('.clientGroup:not([hidden]) .clientName:visible').count(),1)
 await filter(-1)
 await advance(1100)
 assert.equal(await p.locator('.clientGroup:not([hidden]) .clientName:visible').count(),5)
 assert.equal(await p.locator('.clientGroup[inert]').count(),0)
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PROOF_BROWSER||'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1360,height:800},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6500)
  const el=s=>page.locator(s)
  const action=a=>el('[data-do="'+a+'"]:visible').first().click()
  const open=id=>el('.flagged[data-id="'+id+'"]').click()
  const filter=i=>el('[data-filter="'+i+'"]').click()
  const decide=async(a='confirm')=>{await page.waitForTimeout(420);await action(a)}
  const reviews=async n=>assert.equal(await el('.flagged:visible').count(),n)
  await page.goto(url)
  await el('.clients3d').waitFor()
  await reviews(7)
  assert.equal(await el('.clientGroup').count(),5)
  const photos=await el('.clientPrint').evaluateAll(buttons=>buttons.map(b=>{
   const img=b.querySelector('img')
   return img.naturalWidth&&img.src
  }))
  assert(photos.every(Boolean))
  assert.equal(new Set(photos).size,29)
  assert.equal(photos.length,51)
  const embedded=photos[0].startsWith('data:image/jpeg;base64,')
  assert(photos.every(src=>embedded?src.startsWith('data:image/jpeg;base64,'):src.endsWith('.jpg')))
  assert.deepEqual(await el('.clientGroup').evaluateAll(gs=>gs.map(g=>g.querySelectorAll('.clientPrint').length)),[12,9,9,12,9])
  for(const [width,height] of [[1360,800],[1152,560],[1024,768],[1280,720]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(90)
   assert(await page.evaluate(()=>[...document.querySelectorAll('.clientName,.flagged')].every(el=>{
    const b=el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   })))
   await checkFraming(el('.clientGroup'))
   // All prints fit inside the wall, with room between different clients.
   assert(await page.evaluate(()=>{
    const stage=document.querySelector('.clientStage').getBoundingClientRect()
    const boxes=[...document.querySelectorAll('.clientPrint')].map(el=>({
     owner:el.dataset.owner,rect:el.getBoundingClientRect()
    }))
    return boxes.every(({owner,rect:a})=>a.left>=0&&a.right<=stage.width&&
     a.top>=stage.top&&a.bottom<=stage.bottom&&boxes.every(({owner:other,rect:b})=>
      owner===other||Math.max(a.left-b.right,b.left-a.right)>=stage.width*.015||
      Math.max(a.top-b.bottom,b.top-a.bottom)>=stage.height*.05))
   }))
  }
  await el('[data-photo="doves"]:not(.mono,.insetDetail)').click()
  assert.equal(await el('.inspectFace img').getAttribute('src'),await el('[data-photo="doves"] img').first().getAttribute('src'))
  await action('close')
  await el('[data-photo="doves"].mono').click()
  assert.equal(await el('.inspectFace img').getAttribute('src'),await el('[data-photo="doves"] img').first().getAttribute('src'))
  assert.equal(await el('[data-do=pickPrint]').count(),7)
  await action('close')
  const original=await el('.flagged[data-id="0"]').evaluate(p=>p.style.transform)
  assert.match(original,/rotateY/)
  const box=await el('.flagged[data-id="0"]').boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(558,145,{steps:8})
  await page.mouse.up()
  assert.equal(await el('.detached,.clientReview').count(),0)
  const shifted=await el('.flagged[data-id="0"]').boundingBox()
  assert(shifted.x>box.x+150)
  await action('fit')
  const reset=await el('.flagged[data-id="0"]').boundingBox()
  assert(Math.abs(reset.x-box.x)<1)
  await page.mouse.move(630,350)
  await page.mouse.wheel(395,0)
  await page.waitForFunction(()=>Math.abs(state.board.x)>100)
  await page.keyboard.press('Escape')
  await page.mouse.wheel(0,-110)
  await page.waitForFunction(()=>state.board.zoom>1.1)
  await page.keyboard.press('Escape')
  // Client review is shared across layouts. Verify input, an unchanged
  // approval, an edited send and a handoff all reach the same queue.
  for(const id of [0,1,5,2]){
   const initial=await el('.flagged[data-id="'+id+'"]').boundingBox()
   await open(id)
   if(id===0)await action('look2')
   if(id===5)await el('.composer input').fill('alex@studio.example')
   await decide()
   if(await el('.clientReview').count())await action('back')
   await el('.clients3d:not([inert])').waitFor()
   const returned=el('.resultPrint[data-job="'+id+'"]')
   assert.equal(await returned.count(),1)
   const final=await returned.boundingBox()
   assert(final.width*final.height<initial.width*initial.height*.6)
  }
  await reviews(3)
  await filter(0)
  await reviews(2)
  await el('.mapViews a[href="#clients"]').click()
  await el('.clients:not(.clients3d)').waitFor()
  await reviews(2)
  await el('.mapViews a[href="#clients-3d"]').click()
  await el('.clients3d').waitFor()
  await reviews(2)
  await filter(-1)
  await reviews(3)
  for(const id of [6,3,4]){
   await open(id)
   await el('.canvas').click()
   await decide()
   if(await el('.clientReview').count())await action('back')
   await el('.clients3d:not([inert])').waitFor()
  }
  await reviews(0)
  assert.match(await el('.clientFocus').innerText(),/All caught up/)
  await action('activity')
  assert.equal(await el('.record').count(),7)
  await action('close')
  // Check a real swipe on a developing print. Camera motion must neither
  // open the print nor let the next automatic check take the camera back.
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.goto(url+route)
  await phone.locator('.pendingEdit').first().waitFor()
  const session=await phone.context().newCDPSession(phone)
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:140,y}]:[]})
  await touch('touchStart',580)
  for(let y=550;y>=190;y-=30)await touch('touchMove',y)
  await touch('touchEnd')
  await phone.waitForTimeout(600)
  const position=()=>phone.evaluate(()=>state.board.y)
  const y=await position()
  assert(y< -300)
  assert.equal(await phone.locator('.clientReview,dialog[open],.detached').count(),0)
  await phone.waitForFunction(()=>state.board.live.time>6300)
  assert.equal(await position(),y)
  await phone.locator('.restartEdits').tap()
  await phone.waitForTimeout(600)
  assert.equal(await position(),0)
  // Browsing clients is available before any decision has surfaced.
  await phone.locator('[data-client="0"] .clientName').tap()
  await phone.waitForTimeout(1100)
  await phone.locator('[data-do=nextClient]').tap()
  await phone.waitForTimeout(1100)
  const mobileProof=await phone.locator('[data-id="0"].flagged').boundingBox()
  assert(mobileProof.height>180&&Math.abs(mobileProof.x+mobileProof.width/2-195)<2)
  assert.equal(await phone.locator('[data-client="1"] .clientName').getAttribute('aria-pressed'),'true')
  await phone.close()
  await checkNavigation(browser,errors)
  assert.deepEqual(errors,[])
  console.log('Passed curved client layout, client focus, filter transitions, drag, zoom, review, shared queue and touch playback')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
