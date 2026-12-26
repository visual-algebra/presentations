const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1360,height:960},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  const url=process.argv[2]||pathToFileURL('dist/Group presentations.html').href;
  const shot=async name=>page.screenshot({path:'/private/tmp/pres-'+name+'.png'});
  const click=selector=>page.locator(selector).first().click();
  const dir=()=>click('nav [data-action=groups]');
  const idle=async()=>{await page.waitForSelector('#group b');await page.waitForSelector('#plot svg')};
  await page.goto(url);await dir();
  assert.equal(await page.locator('.all-groups button').count(),104);
  await click('#show-triples');
  assert.equal(await page.locator('#triples a').count(),47);
  const previews=await page.locator('#triples a').evaluateAll(cards=>cards.map(card=>[
   card.querySelector('small').textContent,card.querySelectorAll('.vertex').length]));
  for(const [caption,n] of previews)assert.ok(caption.startsWith('Order '+n+' · '),caption);
  await shot('all3');
  await page.locator('#triples a').nth(15).scrollIntoViewIfNeeded();await shot('more3');
  await page.locator('#triples a').last().scrollIntoViewIfNeeded();await shot('last3');
  for(const [id,n,rank,index] of [['c3',3,1],['agl15',20,2],['c30',30,2],['c6',6,2,2],
    ['dic6',12,3,5],['dq8',16,3,8],['c22',22,2],['torus',12,2],['c25',25,2],['c8xv4',32,3],['c3x3',27,3],['d3xv4',24,3],['dq16',32,3],['c3rtd3',18,3]]){
   if(id!=='c3')await dir();
   await click('dialog [data-key="'+id+'"]');
   await shot('choose-'+id);
   if(id==='dq8')assert.equal(await page.locator('dialog .sequence-choice').count(),13);
   await click(index?'dialog a[href="#player/'+id+'/'+index+'"]':'dialog .sequence-choice');
   if(id==='c30')assert.equal(new URL(page.url()).hash,'#player/c30/5');
   await page.waitForFunction(id=>document.querySelector('#choices button')?.dataset.key===id,id);await idle();
   assert.equal(await page.locator('#legend span').count(),rank);
   await click('#view-final');
   assert.equal(await page.locator('#plot .vertex').count(),n);
   if(rank===1)assert.equal(await page.locator('#plot [data-edge]').count(),3);
   if(id==='c22')assert.equal(await page.locator('#plot [data-edge$=",2"]').count(),11);
   await shot('dir-'+id);
   if(['dic6','dq8','dq16','c3','c22','c3x3'].includes(id)){
    await click('#view-final');
    const count=await page.locator('#rules .seq-row').count();
    for(let i=0;i<count;i++){await click('#actions [data-action=next]');await idle()}
    assert.equal(await page.locator('#plot .vertex').count(),n);
    assert.match(await page.innerText('#message'),/Complete/);
    await page.check('#color-nodes');assert.equal(await page.locator('#color-key button').count(),n);
    await page.uncheck('#color-nodes');
   }
  }
  await dir();
  await page.fill('#find-group','DQ16');assert.equal(await page.locator('#triples a').count(),7);
  assert.deepEqual(errors,[]);console.log('Verified 104 groups, 47 triple diagrams, cyclic choices and new playback on '+url);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
