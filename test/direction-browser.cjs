const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(5000);
  const click=s=>p.locator(s).first().click();
  const idle=()=>p.waitForSelector('#group b');
  if(process.argv[2]){
   await p.goto(process.argv[2]);
   await click('a.launch[href="https://visual-algebra.github.io/presentations/"]');
  }else await p.goto(pathToFileURL('dist/Group presentations.html').href);
  await click('a.launch[href="#free"]');await idle();
  for(const i of [1,2]){
   await click('[data-action=step][data-index="'+i+'"]');
   await p.waitForSelector('#walk .path:has-text("'+(i===1?'Path a':'Path ab')+'")');
  }
  const vertex=()=>p.locator('.vertex:has(circle[fill="#b5f1dc"])').getAttribute('data-index');
  const v=await vertex();
  await p.fill('#relation','ab^2=a');
  await click('#direction');
  assert.equal(await vertex(),v);
  assert.match(await p.innerText('#walk .path'),/Path ba/);
  assert.equal(await p.inputValue('#relation'),'b²a = a');
  await p.fill('#relation','ba=b');await click('#submit');await idle();
  assert.match(await p.innerText('#history'),/Added ba = b/);
  await click('#direction');
  assert.match(await p.innerText('#history'),/Added ab = b/);
  assert.match(await p.innerText('#formula'),/ab = b/);
  await click('#direction');await click('#go-back');await p.waitForSelector('#landing');
  await click('[data-key=d3]');await click('a[href="#player/d3/0"]');await idle();
  assert.match(await p.innerText('#rules'),/fr = r⁻¹f/);
  await click('#direction');
  assert.match(await p.innerText('#rules'),/rf = fr⁻¹/);
  await p.evaluate(()=>location.hash='build/dic6');
  await p.waitForSelector('#plot .vertex:has-text("r⁵s")');
  const labels=await p.locator('#plot .vertex text').allTextContents();
  assert.deepEqual(labels.sort(),['1','r','r²','r³','r⁴','r⁵','s','rs','r²s','r³s','r⁴s','r⁵s'].sort());
  assert.equal(await p.locator('#plot [data-edge] path[d*=" A"]').count(),12);
  await click('[data-action=step][data-index="-2"]');
  await p.waitForSelector('#walk .path:has-text("s⁻¹ = r³s")');
  await click('[data-action=capture]');
  assert.equal(await p.inputValue('#relation'),'s⁻¹ = r³s');
  await click('#direction');
  assert.equal(await p.inputValue('#relation'),'s⁻¹ = sr³');
  assert.deepEqual(errors,[]);
  console.log('Back, direction, walk, draft, history and player checks passed.');
 }finally{await browser.close()}
})();
