const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({reducedMotion:'no-preference',viewport:{width:1280,height:940}});
  p.on('pageerror',e=>console.error(e.message));
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))});
  p.setDefaultTimeout(7000);
  const btn=k=>p.locator('[data-action="'+k+'"]:visible').first().click();
  const triple=process.argv.includes('--triple'),dq=process.argv.includes('--dq8');
  await p.goto(pathToFileURL('dist/Group presentations.html').href+(dq?'#player/dq8/0':triple?'#player/s4/8':'#player/d3/0'));
  await p.waitForSelector('#plot svg');
  assert.ok(await p.isChecked('#show-relations'));
  assert.ok(await p.isChecked('#highlight-merges'));
  const strip=p.locator('#relation-strip');
  assert.match(await strip.innerText(),/∅/);
  await btn('auto');await p.locator('#speed').fill('0');await btn('autoplay');
  for(let i=1;i<=(dq?6:triple?7:3);i++){
   await p.waitForFunction(n=>document.querySelectorAll('#relation-strip > span:not(.dq-operator)').length===n,i);
   assert.equal(await strip.locator('.added').count(),1);
   if(dq&&i===5){
     assert.match(await strip.textContent(),/≅ C3 ⋊ DQ8$/);
     assert.equal(await strip.locator('.pauli-product sub').count(),2);
   }
   console.log(await strip.innerText());
  }
  assert.ok((await strip.innerText()).endsWith('≅ '+(dq?'DQ₈':triple?'S₄':'D₃')));
  await p.waitForTimeout(1500);
  await p.click('[data-clip]');
  const option=p.locator('#include-relations');
  await option.waitFor();assert.ok(await option.isChecked());
  const save=async format=>{
   const download=p.waitForEvent('download',{timeout:45000});
   await p.click('[data-type="'+format+'"]');
   const file=await (await download).path();
   if(process.env.SAMPLE_DIR)await fs.promises.copyFile(file,require('node:path').join(process.env.SAMPLE_DIR,(dq?'DQ8':triple?'Nauru':'D3')+'-relations.'+format));
   console.log(format,fs.statSync(file).size);
   return file;
  };
  const gif=await save('gif');
  const samples=await p.evaluate(async base64=>{
   const d=new ImageDecoder({type:'image/gif',data:Uint8Array.from(atob(base64),c=>c.charCodeAt(0))});
   await d.tracks.ready;
   const c=document.createElement('canvas');c.width=960;c.height=540;
   const ctx=c.getContext('2d'),out=[];
   for(const frameIndex of [0,8,19,d.tracks.selectedTrack.frameCount-1]){
    const {image}=await d.decode({frameIndex});ctx.drawImage(image,0,0);image.close();
    const pixels=ctx.getImageData(0,420,960,120).data;
    let gold=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]>235&&pixels[i+1]>185&&pixels[i+1]<245&&pixels[i+2]<170)gold++;
    if(frameIndex===0?gold>50:gold<200)throw Error('Unexpected relation highlight at frame '+frameIndex);
    out.push(c.toDataURL().split(',')[1]);
   }
   return out;
  },fs.readFileSync(gif).toString('base64'));
  samples.forEach((data,i)=>fs.writeFileSync('/private/tmp/relations-'+i+'.png',Buffer.from(data,'base64')));
  await p.click('#close');await p.uncheck('#show-relations');await p.click('[data-clip]');
  await option.waitFor();assert.ok(!await option.isChecked());await option.check();
  if(await p.locator('[data-type="mp4"]').isVisible())await save('mp4');
 }finally{await browser.close()}
})()
