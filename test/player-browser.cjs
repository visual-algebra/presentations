const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1360,height:900},reducedMotion:'no-preference'});
 const errors=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.setDefaultTimeout(4500);
 const url=pathToFileURL(process.argv[2]||'dist/Group presentations.html').href;
 const shot=async name=>p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
 const click=q=>p.locator(q).first().click(),btn=x=>click('[data-action="'+x+'"]:visible');
 const idle=async()=>{await p.waitForSelector('#group b');await p.waitForSelector('#plot svg')};
 const fits=async()=>{
  for(const width of [320,390,760,820,1024,1360]){
   await p.setViewportSize({width,height:900});if(width===390)await shot('mobile-'+(await p.locator('#landing').isVisible()?'home':'play'));
   const dx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert.ok(dx<=1,p.url()+' overflow at '+width+' by '+dx);
  }
 };
 await p.goto(url);await p.waitForSelector('#landing');await shot('home');await fits();
 await btn('groups');assert.equal(await p.locator('.all-groups .group-choice').count(),111);
 await click('dialog [data-key=dic6]');await shot('choose');await click('a[href="#player/dic6/0"]');
 await idle();await shot('player');await fits();
 await click('[data-action=down][data-index="0"]');
 assert.match(await p.innerText('.seq-row:first-of-type, .seq-row[data-pos="0"]'),/s⁴/);
 await p.locator('[data-pos="0"]').dragTo(p.locator('[data-pos="1"]'));
 assert.match(await p.innerText('.seq-row[data-pos="0"]'),/r⁶/);
 await btn('next');await idle();await p.waitForSelector('#plot .morph');
 await btn('previous');await idle();assert.match(await p.innerText('#group'),/F₂/);
 await btn('auto');await p.locator('#speed').fill('500');await btn('autoplay');await idle();
 await btn('autoplay');await p.waitForTimeout(1830);assert.match(await p.innerText('#rules'),/Step 1/);
 await btn('autoplay');await p.waitForSelector('#message:has-text("Complete")',{timeout:9000});await p.waitForTimeout(1250);await shot('end');
 await btn('previous');await idle();assert.match(await p.innerText('#group'),/24/);
 await btn('manual');await btn('expand');await click('#expanded-player [data-action=next]');await idle();await btn('expand');
 await btn('step');await p.waitForSelector('.traveler');await p.waitForTimeout(550);
 await click('#home-link');await p.waitForSelector('#landing');await click('a.launch[href="#free"]');await idle();await shot('free2');
 await btn('step');await p.waitForSelector('#plot .morph');await p.waitForTimeout(260);await shot('shift');
 await p.waitForTimeout(600);await shot('moved');
 assert.equal(await p.locator('#plot .vertex[data-index="0"] circle:last-of-type').getAttribute('fill'),'#b5f1dc');
 await p.uncheck('#animate-move');await btn('step');await p.waitForSelector('#walk .path:has-text("a²")');assert.equal(await p.locator('.morph').count(),0);
 await click('#home-link');await p.waitForSelector('#landing');assert.equal(await p.locator('.featured [data-key=dq8] .vertex').count(),16);
 assert.equal(await p.locator('.featured [data-key=d3]').count(),0);
 await btn('groups');await click('dialog [data-key=d3]');await click('[href="#player/d3/4"]');await idle();
 await btn('next');await idle();await btn('next');await idle();assert.match(await p.innerText('#group'),/D₃/);
 assert.deepEqual(errors,[]);console.log('Player, animation and home checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
