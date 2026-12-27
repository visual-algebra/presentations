const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
  const url=process.argv[2]||pathToFileURL('dist/Group presentations.html').href;
  await p.goto(url);
  await p.waitForSelector('.experiments a');
  await p.locator('.experiments').screenshot({path:'/private/tmp/experiments.png'});
  for(const t of require('../catalog').examples){
   await p.click('.experiments a[href="#example/'+t.id+'"]');
   await p.waitForSelector('#group b');
   assert.equal(await p.innerText('#activity h2'),t.title);
   await p.click('#home-link');
  }
  await btn('regular');
  assert.equal(await p.locator('.experiment-links a').count(),5);
  const links=await p.locator('dialog .task').evaluateAll(es=>es.map(a=>a.hash));
  await p.click('dialog .task');
  const check=async i=>{
   await p.waitForSelector('#portrait-tour strong:text-is("Example '+(i+1)+' of '+links.length+'")');
   assert.equal(new URL(p.url()).hash,links[i]);
  };
  await check(0);
  await p.locator('#rules input').first().check();
  for(let i=1;i<links.length;i++){await btn('tour-next');await check(i)}
  assert.ok(await p.isDisabled('[data-action=tour-next]'));
  await p.setViewportSize({width:375,height:812});
  for(let i=links.length-2;i>=0;i--){await btn('tour-back');await check(i)}
  assert.ok(await p.locator('#rules input').first().isChecked());
  await btn('tour-back');await p.waitForSelector('dialog .task');
  await p.click('.experiment-links a');
  await p.waitForSelector('#activity h2:has-text("From a tree")');
  assert.deepEqual(errors,[]);
  console.log('Experiments, navigation, and saved relations passed');
 }finally{await browser.close()}
})()
