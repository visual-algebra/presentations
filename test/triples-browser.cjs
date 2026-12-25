const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:930},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(5000);
  const url=pathToFileURL(process.argv[2]||'dist/Group presentations.html').href;
  const shot=name=>p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
  const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
  const idle=async()=>{await p.waitForSelector('#group b');await p.waitForSelector('#plot svg')};
  const visit=async()=>{await btn('groups');await p.waitForSelector('#triples a')};
  await p.goto(url);await visit();await shot('triples');
  assert.equal(await p.locator('#triples a').count(),4);
  await p.fill('#find-group','nauru');
  assert.equal(await p.locator('#triples a:visible').count(),1);
  assert.equal(await p.locator('.all-groups .group-choice:visible').count(),1);
  await p.fill('#find-group','');
  for(const [name,n] of [['cube',8],['permutahedron',24],['nauru',24],['octahedral',48]]){
   const ix=['cube','permutahedron','nauru','octahedral'].indexOf(name);
   if(ix)await visit();
   await p.locator('#triples a').nth(ix).click();await p.waitForSelector('#group b:has-text("F₃")');
   await idle();
   assert.match(await p.innerText('#group'),/F₃/);
   assert.equal(await p.locator('#legend span').count(),3);
   assert.equal(await p.locator('#walk [data-action=step]').count(),6);
   if(!ix){
    await shot('three-start');await btn('more');await p.waitForSelector('#depth:has-text("Radius 3")');
    assert.ok(await p.locator('[data-action=more]').isDisabled());
    await btn('less');await p.waitForSelector('#depth:has-text("Radius 2")');await btn('down');
    await p.check('#color-nodes');assert.equal(await p.locator('#color-key button').count(),n);
    await p.uncheck('#color-nodes');
   }
   const count=await p.locator('#rules .seq-row').count();
   for(let i=0;i<count;i++){
    await btn('next');await idle();
    if(i===count-2&&name==='nauru'){assert.match(await p.innerText('#group'),/∞/);await shot('tiling')}
   }
   await p.waitForSelector('#message:has-text("Complete")');
   assert.equal(await p.locator('#plot .vertex').count(),n);
   assert.equal(await p.locator('#plot [data-edge]').count(),3*n/2);
   await shot('three-'+name);
   if(n===48){
    for(const layout of ['Hexagon','Square','3D']){
     await p.selectOption('#layout',layout);await shot('view-'+layout);
     assert.equal(await p.locator('#plot .vertex').count(),48);
    }
    const before=await p.locator('#plot .vertex[data-index="0"]').getAttribute('transform');
    const {x,y,width,height}=await p.locator('#plot svg').boundingBox();
    await p.mouse.move(x+width/2,y+height/2);await p.mouse.down();
    await p.mouse.move(x+width/2+130,y+height/2+55,{steps:10});await p.mouse.up();
    assert.notEqual(await p.locator('#plot .vertex[data-index="0"]').getAttribute('transform'),before);
    await btn('reset-angle');
    assert.equal(await p.locator('#plot .vertex[data-index="0"]').getAttribute('transform'),before);
    await btn('expand');await shot('three-expanded');await btn('expand');
   }
   await p.check('#animate-move');
   await p.click('#walk [data-index="3"]');await p.waitForSelector('.traveler');
   await p.waitForTimeout(580);
   assert.match(await p.innerText('#walk .path'),/Path [cu]/);
   await p.click('#walk [data-index="-3"]');await btn('previous');await idle();
   assert.equal(await p.isVisible('#rotation'),false);
   await btn('next');await idle();
   assert.equal(await p.locator('#plot .vertex').count(),n);
   for(const width of [320,390,760,1360]){
    await p.setViewportSize({width,height:930});
    if(width===390&&n===48)await shot('three-mobile');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+width);
   }
  }
  // Replay the complete collapse into the solid, with the 3D choice retained.
  await btn('rewind');await p.waitForSelector('#group b:has-text("F₃")');
  await p.check('#animate-merge');await btn('auto');await p.selectOption('#speed','1600');
  await btn('autoplay');await p.waitForSelector('#plot .morph');
  await p.waitForSelector('#message:has-text("Complete")',{timeout:15000});
  await p.waitForSelector('#plot .morph',{state:'detached'});
  assert.equal(await p.isVisible('#rotation'),true);
  assert.equal(await p.locator('#plot .vertex').count(),48);
  await p.goto(url+'#free');await p.waitForSelector('#group b:has-text("F₂")');await idle();
  assert.match(await p.innerText('#group'),/F₂/);
  assert.equal(await p.locator('#walk [data-action=step]').count(),4);
  assert.equal(await p.isVisible('#rotation'),false);
  assert.deepEqual(errors,[]);
  console.log('Guided triples, walks, layouts, rotation, undo and two-generator Free play passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
