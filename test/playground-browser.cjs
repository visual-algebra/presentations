const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:930},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(7000);
  const base=process.argv[2]||pathToFileURL('dist/Group presentations.html').href;
  const shot=async name=>p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
  const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
  const idle=async()=>{await p.waitForSelector('#group b');await p.waitForSelector('#plot svg')};
  const rank=async n=>{
    await p.click('#rank-picker [data-index="'+n+'"]');
    await p.waitForFunction(n=>document.querySelectorAll('#legend span').length===n,n);await idle()
  };
  const type=async r=>{await p.fill('#relation',r);await p.press('#relation','Enter');await idle()};
  const count=()=>p.locator('#plot .vertices .vertex').count();
  const fits=async()=>{
    for(const width of [320,390,720,941,1360]){
     await p.setViewportSize({width,height:930});
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url()+' overflow '+width);
    }
  };
  await p.goto(base+'#free');await idle();
  assert.ok(!await p.isChecked('#highlight-merges'));
  await rank(1);assert.match(await p.innerText('#group'),/ℤ/);
  assert.equal(await count(),7);assert.equal(await p.locator('#walk [data-action=step]').count(),2);
  await p.check('#color-nodes');assert.equal(await p.locator('#color-key button').count(),6);
  await p.check('#highlight-merges');await type('a6');
  await p.waitForSelector('.morph [data-merge]');
  const fills=await p.locator('.morph [data-merge] circle:last-of-type').evaluateAll(els=>els.map(e=>e.getAttribute('fill')));
  assert.equal(fills.length,2);assert.equal(new Set(fills).size,1);
  await p.waitForSelector('.morph',{state:'detached'});
  assert.equal(await count(),6);await shot('line6');await fits();
  await p.uncheck('#color-nodes');await p.uncheck('#animate-merge');
  await type('a4');assert.equal(await count(),2);
  await type('a3');assert.equal(await count(),1);
  await btn('undo');await idle();assert.equal(await count(),2);
  await rank(3);await shot('free3');assert.equal(await count(),37);await fits();
  await p.check('#color-nodes');assert.equal(await p.locator('#color-key button').count(),8);
  await type('a2,b2,c2,ab=ba,ac=ca,bc=cb');assert.equal(await count(),8);
  await shot('freecube');
  assert.equal(await p.locator('#group .scripts').count(),1);
  await p.uncheck('#color-nodes');
  await rank(1);assert.equal(await count(),2);await rank(2);assert.equal(await count(),53);
  await rank(3);assert.equal(await count(),8);await btn('restart');await idle();
  await type('a2,b2,c2,(ab)4,(bc)3,(ac)2');
  assert.equal(await count(),48);await p.selectOption('#layout','3D');
  assert.ok(await p.isVisible('#rotation'));
  for(const [key,n] of [['c6xc2/0',12],['c9xc3/0',27],['c4rtc4/0',16],['c9rtc3/0',27],['s4/8',24],['s4xc2/3',48]]){
   await p.goto(base+'#player/'+key);
   await p.waitForFunction(k=>document.querySelector('#choices button')?.dataset.key===k,key.split('/')[0]);
   await idle();
   await btn('view-final');assert.equal(await count(),n);
   assert.ok((await p.innerText('#rules')).includes('Step 0'));
   if(key==='s4/8'){
    const loc=await p.locator('#plot .vertex[data-index="0"]').getAttribute('transform');
    assert.match(loc,/translate\(308 0\)/);
    await btn('auto');await p.locator('#speed').fill('0');await fits();await shot('nauru-preview');await btn('manual');
   }
   if(key==='c9rtc3/0'){
    assert.doesNotMatch(await p.innerText('#plot'),/⁻/);
    assert.match(await p.innerText('#plot'),/a⁸/);
   }
   if(n===48){
    await p.selectOption('#layout','3D');await btn('expand');await shot('online-3d');
    const pos=()=>p.locator('#plot .vertex[data-index="0"]').getAttribute('transform');
    const start=await pos();
    await p.locator('#yaw').fill('65');assert.notEqual(await pos(),start);
    await btn('step');await btn('expand');
   }
   await shot(key.replace('/','-'));
   await btn('view-final');assert.match(await p.innerText('#group'),/F[₂₃]/);
   assert.equal(await count(),n===48||key==='s4/8'?37:53);
  }
  await p.goto(base+'#player/s4xc2/3/3d');
  await p.waitForSelector('#rotation');
  assert.equal(await count(),48);
  assert.equal(await p.inputValue('#layout'),'3D');
  assert.match(await p.innerText('#rules'),/Step 0/);
  await btn('view-final');assert.equal(await count(),37);
  await p.goto(base+'#player/c2x3/0');
  await p.waitForSelector('#activity .scripts');
  const indices=await p.locator('#activity .scripts span').evaluateAll(els=>els.map(el=>{
    const b=el.getBoundingClientRect();return b.x+b.width/2;
  }));
  assert.ok(Math.abs(indices[0]-indices[1])<.5);
  await p.check('#highlight-merges');
  await btn('auto');await p.locator('#speed').fill('0');await btn('autoplay');
  await p.waitForSelector('#plot .morph [data-merge]');await shot('highlight');
  await p.waitForSelector('#message:has-text("Complete")',{timeout:15000});
  assert.equal(await count(),8);
  assert.deepEqual(errors,[]);
  console.log('Passed Free play ranks, merge highlighting, coloring, graph preview, layouts and 3D on '+base);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
