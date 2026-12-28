const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:920},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6000);
  const click=s=>p.locator(s).first().click();
  const idle=async()=>{await p.waitForSelector('#group b');await p.waitForSelector('#plot svg')};
  const shot=async id=>{if(process.env.SCREENSHOTS)await p.screenshot({path:'/private/tmp/pres-'+id+'.png'})};
  const go=async h=>{
   await p.evaluate(h=>location.hash=h,h);
   await p.waitForFunction(h=>document.querySelector('#activity h2, #choices .minor')?.innerText.includes(h),h.includes('dic6')?'Dic₆':h==='build/torus'?'C₁₂':'C₆');
   await idle();
  };
  const next=async()=>{await click('[data-action=next]:visible');await idle()};
  const read=()=>p.locator('#plot .vertices .vertex').evaluateAll(v=>v.map(a=>[a.dataset.image,a.querySelector('circle:last-of-type').getAttribute('fill'),a.querySelector('title').textContent]));
  await p.goto(process.argv[2]||pathToFileURL('dist/Group presentations.html').href);
  await p.waitForSelector('#home-link');
  await click('nav [data-action=groups]');
  for(const [k,name] of [['v4','V₄'],['torus','C₁₂'],['c6','C₆']])assert.equal(await p.innerText('dialog [data-key="'+k+'"] b'),name);
  for(const k of ['d3','c6','d12','dic10']){
   const selector='dialog [data-key="'+k+'"]';
   const stats=await p.locator(selector+' [data-edge]').evaluateAll(edges=>edges.map(g=>[
    g.dataset.edge.split(',')[2],g.querySelector('path').getAttribute('d').includes(' A'),
    g.querySelector('path').getAttribute('d').includes(' 0 0 0 '),!!g.querySelector('path[fill]:not([fill=none])')
   ]));
   for(const [color,arc,ccw,directed] of stats){
    assert.equal(directed,color==='1'||k==='dic10');
    if(color==='1'){assert.ok(arc);if(k==='c6')assert.ok(ccw)}
   }
   if(k==='d3')assert.equal(stats.filter(([c,,ccw])=>c==='1'&&ccw).length,3);
  }
  await click('dialog [data-key=d3]');await click('a[href="#player/d3/0"]');await idle();
  await p.check('#color-nodes');
  let nodes=await read();
  assert.equal(nodes.length,53);
  const colors=new Map(nodes);
  assert.equal(colors.size,6);
  assert.equal(new Set(nodes.map(v=>v[1])).size,6);
  assert.ok(nodes.some(v=>v[2]==='r⁻¹ → r²'&&v[1]==='#ffba72'));
  assert.ok(nodes.some(v=>v[2]==='fr → r²f'&&v[1]==='#8fe491'));
  await p.check('#original-words');
  assert.match(await p.innerText('#plot'),/r⁻¹/);
  await click('#color-key button');assert.ok(await p.locator('#plot [data-image][opacity]').count()>0);
  await click('#color-key button');await p.uncheck('#original-words');
  await p.check('#animate-merge');await next();
  await p.waitForSelector('#plot .morph [data-image]');
  await p.uncheck('#animate-merge');
  await next();await next();
  nodes=await read();assert.equal(nodes.length,6);
  for(const [id,fill] of nodes)assert.equal(fill,colors.get(id));
  await click('[data-action=previous]:visible');await idle();
  await p.uncheck('#color-nodes');assert.equal(await p.locator('#plot [data-image]').count(),0);
  await go('build/c6');
  assert.equal(await p.inputValue('#layout'),'Rings');
  for(const style of ['Grid','Circle','Rings']){
   await p.selectOption('#layout',style);
   assert.equal((await read()).length,6);
   await shot('c6-'+style);
  }
  await go('build/torus');assert.equal(await p.inputValue('#layout'),'Grid');await shot('c12-Grid');
  await p.selectOption('#layout','Circle');assert.equal((await read()).length,12);await shot('c12-Circle');
  await go('player/dic6/0');await next();await next();await next();
  assert.match(await p.innerText('#history'),/C₆ ⋊ C₄/);await shot('order24b');
  await click('#home-link');await p.waitForSelector('#landing');
  await click('[data-key=dic6]');await click('a[href="#player/dic6/4"]');await idle();await next();await next();
  assert.match(await p.innerText('#history'),/C₃ ⋊ C₈/);await shot('order24a');
  await click('nav [data-action=free]');await p.waitForSelector('#entry');await idle();
  await p.check('#color-nodes');
  await p.fill('#relation','ab=ba');await click('#submit');await idle();
  assert.match(await p.innerText('#color-caption'),/fails/);assert.equal(await p.locator('#plot [data-image]').count(),0);
  await p.selectOption('#color-group','c6');
  assert.ok(await p.locator('#plot [data-image]').count()>6);
  await click('[data-action=undo]');await idle();await p.selectOption('#color-group','a5');
  for(const width of [320,390,540,760,820,1024,1191,1240,1360]){
   await p.setViewportSize({width,height:920});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
   if(width===390)await shot('color-key-mobile');
  }
  assert.deepEqual(errors,[]);
  console.log('Passed previews, quotient colors, animation, layouts, navigation, both order-24 groups and free play.');
 }finally{await browser.close()}
})();
