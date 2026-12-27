const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const S=require('../studies');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(4000);
 const url=process.argv[2]?.startsWith('https://')?process.argv[2]:pathToFileURL(process.argv[2]||'dist/Group presentations.html').href;
 const shot=async name=>p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
 const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
 const idle=async()=>p.waitForSelector('#group b');
 await p.goto(url);await p.waitForSelector('#landing');await btn('regular');await shot('gallery');
 assert.equal(await p.locator('a[href="#regular/squares"]').count(),0);
 for(const g of S.graphs.filter(g=>!g.valid)){
  await p.locator('a[href="#regular/'+g.id+'"]').click();
  await p.waitForFunction(t=>document.querySelector('#activity h2')?.innerText===t,g.title);
  await idle();await p.waitForSelector('#plot .original');
  if(g.mod){
   assert.equal(await p.locator('.original .vertex').count(),4);
   await btn('fail');await btn('trace');
   await p.waitForSelector('.bean-meter:has-text("'+(g.mod===2?'1 bean':'2 beans')+'")');
   await btn('unfold');
  }
  assert.equal(await p.locator('.original .vertex').count(),g.xy.length);
  if(!g.valid){await btn('fail');assert.match(await p.innerText('#walk'),/Different/);await btn('pass')}
  if(g.walks){
   assert.match(await p.innerText('#caption'),/After each pass/);
   await btn('fail');
   assert.equal((await p.innerText('#caption')).split('→').length-1,g.figure===10?5:3);
   await btn('pass');
  }
  if(g.id==='petersen'){
   await btn('trace');await p.waitForSelector('.probe:has-text("Step 1")');
   await p.waitForSelector('.probe:has-text("Same endpoint")');
   await p.locator('.original .vertex[data-index="5"]').click();
   assert.match(await p.innerText('#walk'),/Different/);
  }
  await shot(g.id);
  for(let j=0;j<g.rules.length;j++){
   await p.locator('#rules input').nth(j).click();await idle();
   if(g.id==='dodeca'&&j===3)await shot('pentagon');
  }
  assert.match(await p.innerText('#message'),/These relations define/);
  if(g.id==='petersen')assert.match(await p.innerText('#message'),/C₂/);
  await btn('fibers');await shot(g.id+'-end');
  assert.match(await p.innerText('#walk'),/vertices/);
  await btn('proof');await btn('close');
  await btn('expand');await btn('expand');
  await btn('undo');await idle();await btn('redo');await idle();
  for(const width of [320,390,820,1360]){
   await p.setViewportSize({width,height:910});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),g.id+' '+width);
  }
  await btn('regular');
 }
 await btn('mystery');await p.locator('a[href="#mystery/twins"]').click();await p.waitForSelector('#activity h2:text("commutators")');await idle();
 for(let i=0;i<2;i++){await p.locator('#rules input').nth(i).click();await idle()}
 assert.match(await p.innerText('#group'),/Q₈/);await shot('twins');await btn('proof');
 assert.match(await p.innerText('#content'),/quaternion/);assert.deepEqual(errors,[]);
 console.log('Study browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
