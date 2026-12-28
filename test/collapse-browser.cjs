const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const btn=x=>p.locator('[data-action="'+x+'"]:visible').first().click();
  await p.goto(require('node:url').pathToFileURL('dist/Group presentations.html').href+'#player/dq8/0');
  await p.waitForSelector('#plot svg');await p.check('#show-relations');
  for(let i=1;i<=6;i++){
   await btn('next');await p.waitForSelector('#plot .morph');
   const stats=await p.evaluate(async()=>{
    const layer=document.querySelector('#plot .morph'),svg=layer.ownerSVGElement;
    const final=svg.querySelector(':scope>.vertices'),edges=svg.querySelector(':scope>.edges');
    const centers=[...final.children].map(n=>n.transform.baseVal.getItem(0).matrix);
    let landing=0,moving=0,maxError=0;
    while(layer.isConnected){
     if(+final.style.opacity||+edges.style.opacity){
      landing++;
      for(const n of layer.children[1].children){
       if(+n.getAttribute('opacity')<.01)continue;
       const {e,f}=n.transform.baseVal.getItem(0).matrix;
       maxError=Math.max(maxError,Math.min(...centers.map(c=>Math.hypot(c.e-e,c.f-f))));
      }
     }else moving++;
     await new Promise(requestAnimationFrame);
    }
    return {moving,landing,maxError,vertices:centers.length};
   });
   console.log(i,stats);assert.ok(stats.moving>0&&stats.landing>0&&stats.maxError<.02);
   if(i===6)assert.equal(stats.vertices,16);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
