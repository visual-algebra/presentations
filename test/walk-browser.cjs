const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.argv[2]||require('node:url').pathToFileURL('dist/Group presentations.html').href)+'#free');
  await p.waitForSelector('#plot svg');
  await p.click('[data-action=in]');
  await p.check('#color-nodes');
  const box=await p.getAttribute('#plot svg','viewBox');
  for(const key of ['step','back']){
   await p.click('[data-action='+key+']:visible');
   await p.waitForSelector('#plot .morph',{timeout:2500});
   const result=await p.evaluate(async()=>{
    const layer=document.querySelector('#plot .morph'),svg=layer.ownerSVGElement;
    const final=svg.querySelector(':scope>.vertices'),samples=[];
    while(layer.isConnected){
     const center=layer.lastElementChild.firstElementChild;
     samples.push([+final.style.opacity,+layer.style.opacity,center.transform.baseVal.consolidate().matrix.e]);
     await new Promise(requestAnimationFrame);
    }
    return {samples,opacity:getComputedStyle(final).opacity};
   });
   assert.equal(result.opacity,'1');
   assert.ok(result.samples.length>=3);
   assert.ok(result.samples.every(([a,b])=>a===0&&b===1));
   assert.ok(Math.abs(result.samples.at(-1)[2])<5);
   assert.equal(await p.getAttribute('#plot svg','viewBox'),box);
   console.log(key,result.samples.length,'frames, last center x',result.samples.at(-1)[2]);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
