const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1380,height:910},reducedMotion:'reduce'});
  p.setDefaultTimeout(3500);
  p.on('pageerror',console.error);p.on('console',m=>console.log(m.text()));
  const url=pathToFileURL('index.html').href;
  async function shot(name){
    await p.waitForSelector('#plot svg');
    await p.waitForTimeout(150);
    await p.screenshot({path:'/private/tmp/pres-'+name+'.png'});
  }
  await p.goto(url+'#free');await shot('free');
  const enter=async s=>{await p.fill('#relation',s);await p.press('#relation','Enter');await p.waitForSelector('#group b')};
  for(const [input,name] of [['a3','cube'],['b2','product'],['ba=a^-1b','finite']]){
    await enter(input);await shot(name);
  }
  await p.click('[data-action=restart]');
  await p.waitForSelector('#group b');
  for(const s of ['build/dic6','build/a5','build/f21','build/torus','collapse/squares','trim/d3','example/plane','example/large']){
    await p.goto(url+'#'+s);await shot(s.split('/')[1]);
    if(s==='collapse/squares'){
     await p.locator('#rules input').first().click();await shot('one');
     await p.locator('#rules input').last().click();await shot('two');
    }
  }
  await p.setViewportSize({width:390,height:844});await p.goto(url+'#free');await shot('mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
