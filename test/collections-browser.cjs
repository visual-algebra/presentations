const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:960},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  p.setDefaultTimeout(5500);
  const url=process.argv[2]||pathToFileURL('dist/Group presentations.html').href;
  const shot=async name=>p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
  const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
  const idle=async()=>{await p.waitForSelector('#group b');await p.waitForSelector('#plot svg')};
  await p.goto(url);await btn('groups');
  assert.match(await p.innerText('#content'),/All groups/);
  assert.equal(await p.innerText('[data-key=dic8] b'),'Q₁₆');
  const dots=await p.evaluate(()=>['c8xc4','c29','c31'].map(key=>document.querySelector('.all-groups [data-key='+key+'] .vertex:last-child circle:last-child')?.getBoundingClientRect().width));
  assert.ok(dots.every(x=>x>0&&Math.abs(x-dots[0])<.05),String(dots));
  await p.locator('.all-groups [data-key=d4xc3]').scrollIntoViewIfNeeded();await shot('stars');
  await p.locator('.all-groups [data-key=c31]').scrollIntoViewIfNeeded();await shot('largecards');
  await p.keyboard.press('Escape');await btn('explore');await btn('polyhedra');
  const cards=p.locator('dialog .task');
  const orders=async()=>assert.ok(await cards.evaluateAll(list=>list.every(a=>
    a.querySelector('small').textContent.startsWith('Order '+a.querySelectorAll('.vertex').length+' · '))));
  await orders();
  assert.equal(await cards.count(),59);
  const groups=await cards.evaluateAll(list=>list.map(a=>a.hash.split('/')[1]));
  assert.equal(new Set(groups).size,45);await shot('solids');
  await cards.nth(14).scrollIntoViewIfNeeded();await shot('solids2');
  await cards.last().scrollIntoViewIfNeeded();await shot('prisms');
  await p.click('dialog [data-action=cabley]');assert.equal(await cards.count(),4);await shot('tribute');
  await btn('diquaternion');assert.equal(await cards.count(),26);await orders();await shot('compare');
  await p.locator('dialog a[href="#player/dq16/5"]').click();await idle();
  await btn('next');await idle();await p.waitForSelector('.morph');
  await p.waitForSelector('.morph',{state:'detached'});
  await btn('previous');await idle();await p.waitForSelector('.morph.split');
  await p.waitForTimeout(500);await shot('reverse');
  await p.waitForSelector('.morph',{state:'detached'});
  await btn('redo');await idle();await p.waitForSelector('.morph:not(.split)');
  await p.uncheck('#animate-merge');await btn('previous');await idle();
  assert.equal(await p.locator('.morph').count(),0);
  for(const id of ['s4/9','s4/10','a5/4','a5/5','sl23/6','sl23/7','heis3/0','d3xv4/3','a4xc2/5','d3xc4/0','d4xc3/0','dq8/0']){
   await p.goto(url+'#player/'+id+'/graph');await p.waitForSelector('#board h2:has-text("Final graph")');await idle();
   if(id.startsWith('d3xc4')||id.startsWith('d4xc3')){
    const labels=await p.locator('#plot .vertex text').allTextContents();
    assert.ok(labels.includes('a¹¹b')&&labels.includes('a¹¹')&&labels.includes('1'));
   }
   await shot(id.replace('/','-'));
   if(id==='heis3/0'){
    await p.selectOption('#layout','Center');await shot('heisCenter');
   }
   if(id.startsWith('s4/')||id.startsWith('a5/')){
    assert.equal(await p.locator('#plot .portrait').count(),0);
    await btn('portrait');await p.waitForSelector('#plot .portrait');
    assert.equal(await p.locator('#plot .vertex').count(),id.startsWith('s4/')?24:60);
    await btn('step');await p.waitForSelector('#plot .traveler');
    if(id.startsWith('s4/')){
     await btn('product');await p.waitForSelector('#plot .traveler');
    }
    await btn('portrait');assert.ok(await p.locator('#plot .vertex text').count());
   }
  }
  await p.goto(url+'#explore/cabley');await p.waitForSelector('dialog[open] .portraits');
  await p.click('dialog a[href="#player/s4/9/graph"]');await idle();
  for(const part of [2,3,4]){
   await btn('tour-next');await p.waitForSelector('#portrait-tour strong:has-text("Part '+part+' of 4")');await idle();
   assert.match(await p.innerText('#rules'),/Step 0 of/);
   assert.match(await p.innerText('#activity p'),/^Add all the relations to see/);
   assert.doesNotMatch(await p.innerText('#board h2'),/Final graph/);
  }
  await btn('tour-back');await p.waitForSelector('#portrait-tour strong:has-text("Part 3 of 4")');await idle();assert.match(await p.innerText('#portrait-tour'),/Part 3 of 4/);
  await p.click('#view-final');await p.check('#animate-merge');
  for(let i=0;i<7;i++){await btn('next');await idle()}
  await p.waitForSelector('#plot .morph',{state:'detached'});
  assert.equal(await p.locator('#plot .vertex').count(),60);
  assert.equal(await p.locator('#plot .portrait').count(),0);
  await btn('portrait');await p.waitForSelector('#plot .portrait');await btn('portrait');
  await btn('previous');await idle();await p.waitForSelector('.morph.split');
  assert.deepEqual(errors,[]);console.log('Collections, diagram links, labels, reverse animation and redo passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
