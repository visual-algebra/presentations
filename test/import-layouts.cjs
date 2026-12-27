// Regenerate the standalone site data from a sibling Small Groups Explorer.
// The player still solves each presentation and verifies all colored moves.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('../../small-groups/groups'),geometry=require('../../small-groups/geometry');
const polar=(i,n,r)=>[270+r*Math.cos(i*2*Math.PI/n),196-r*Math.sin(i*2*Math.PI/n)];
const rounded=n=>Math.round(n*1e6)/1e6;
// Additional marked sets use the same multiplication tables.
const extra={Q8rtC9:[1,4,8],tetrahedron:[1,2,3],prism12:[3,10,12],prism8:[4,5,8],D3xV4:[7,3,12],slTriangle:[10,19,4],slQuaternion:[1,4,8],
 dq16Quaternion:[1,8,16],dq16Fixed:[1,8,24],dq16PhaseQ:[1,8,26],
 dq16PhaseD:[1,16,26],dq16PhaseXY:[23,16,26],dq16Split:[1,16,24],binaryTriangle:[6,7,1],dqQuaternion:[1,4,8],dqFixed:[1,4,12],
 dqPhaseQ:[1,4,13],dqPhaseD:[1,8,13],dqPhaseXY:[8,11,13],dqSplit:[1,8,12]};
function markedSites(key,g,[a,b,c]){
 if(key==='Q8rtC9')return geometry(g,polar).cayley({gens:g.gens,layout:'auto'}).pts;
 if(key==='binaryTriangle')return g.elements.map(x=>polar(x%6+(x<6?0:1),6,x<6?240:111));
 const pts=[];
 if(key==='tetrahedron')return g.elements.map(x=>x===3?[270,196]:polar(x+.25,3,174));
 if(key==='prism12'||key==='prism8'){
  let x=0;
  for(let i=0;i<g.size/2;i++){
   pts[x]=polar(i,g.size/2,252);
   pts[g.step(x,c)]=polar(i,g.size/2,131);
   x=g.step(x,i%2?b:a);
  }
  return pts;
 }
 if(key==='slTriangle')return rotate(g,10,[[0,.895,-.71],[1,1.301,2.693],[4,-1.732,.26],[5,2.779,-3.534]],90);
 if(key==='slQuaternion')return rotate(g,1,[[0,1.981,.306],[4,1.835,-.804],[8,1.088,-.143],
  [12,1.203,-1.566],[16,3.307,-.403],[20,4.345,-.844]],96);
 if(key==='dq16PhaseXY'||key==='dqPhaseXY'){
  let v=0;
  const n=g.size/2;
  for(let i=0;i<n;i++){
   pts[v]=polar(i,n,n===8?250:362);
   pts[g.step(v,c)]=polar(i+n/4,n,n===8?128:210);
   v=g.step(v,i%2?b:a);
  }
 }else if(key==='D3xV4'||key.startsWith('dq16')){
  // A Gray code for the two coset exponents keeps the involutions
  // between neighboring rings except for the outside return edge.
  const n=g.order(a),offset=x=>g.order(x)===4?n/4:0;
  let x=0;
  for(let i=0;i<n;i++){
   const y=g.step(x,b),u=g.step(x,c);
   pts[x]=polar(i,n,380);
   pts[y]=polar(i+offset(b),n,294);
   pts[u]=polar(i+offset(c),n,122);
   pts[g.step(y,c)]=polar(i+offset(c)+offset(b),n,208);
   x=g.step(x,a);
  }
 }else if(g.order(b)===4||key==='dqPhaseD'){
  // Four squares. Quarter-turn offsets split the shared half-turn
  // evenly between the outgoing and returning arrows.
  let x=0;
  for(let i=0;i<4;i++){
   const y=g.step(x,b),u=g.step(x,c);
   const db=g.order(b)===4?1:0,dc=g.order(c)===4?1:0;
   pts[x]=polar(i+.5,4,354);
   pts[y]=polar(i+db+.5,4,261);
   pts[u]=polar(i+dc+.5,4,90);
   pts[g.step(y,c)]=polar(i+db+dc+.5,4,174);
   x=g.step(x,a);
  }
 }else{
  // For dqSplit, red and green stay on the same octagon.
  [b,c]=[c,b];
  let x=0;
  for(let i=0;i<4;i++){
   const y=g.step(x,b);
   for(const [v,angle] of [[x,2*i],[y,2*i+1]]){
    pts[v]=polar(angle,8,250);
    pts[g.step(v,c)]=polar(angle,8,128);
   }
   x=g.step(x,a);
  }
 }
 assert.equal(pts.filter(Boolean).length,g.size);
 return pts;
}
const data={};
for(const t of require('../sequences')(require('../catalog')).flatMap(g=>g.options)){
 const key=t.shape;
 if(!key||data[key]||require('../portraits')[key]||['cube','permutahedron','nauru','octahedral'].includes(key))continue;
 const g=key==='binaryTriangle'?require('../../small-groups/algebra').dicyclic(6):
   E.create(({tetrahedron:'V4',prism12:'D3xV4',prism8:'D4xC2'})[key]||(key.startsWith('dq16')?'DQ16':key.startsWith('dq')?'DQ8':key.startsWith('sl')?'SL23':key==='prism'?'S4xC2':key));
 // Match Explorer's color order for the three involutions. In D3 × V4
 // combine r and one central flip, forming four six-cycles.
 const gens=extra[key]||({DQ8:[11,8,12],DQ16:[23,16,24],prism:g.alternate})[key]||
   (g.gens.length===3?g.gens:g.alternate);
 assert.equal(g.closure(gens).length,t.order,key);
 const geo=geometry(g,polar);
 const pts=extra[key]?markedSites(key,g,gens):geo.cayley({gens,layout:key==='prism'?'prism':'auto'}).pts;
 const sites=pts.map(([x,y])=>[rounded(x-270),rounded(y-196)]);
 const moves=gens.map(h=>g.elements.map(x=>g.step(x,h)));
 const bends={};
 for(const [c,h] of gens.entries())for(const x of g.elements){
   const y=moves[c][x],two=g.order(h)===2;
   if(two&&x>y)continue;
   const bend=key==='prism'?0:geo.bend(pts,x,y,23);
   if(bend)bends[c+','+x]=bend;
 }
 data[key]={gens,sites,moves,bends};
}
// For a pair, use the same action check as for a triple. Index by
// multiplication-table element, independently of the solver's BFS order.
function pair(key,g,gens,pts){
 const geo=geometry(g,polar),bends={};
 const moves=gens.map(h=>g.elements.map(x=>g.step(x,h)));
 for(const [c,row] of moves.entries())for(const [x,y] of row.entries()){
  if(row[y]===x&&x>y)continue;
  const bend=geo.bend(pts,x,y,22);
  if(bend)bends[c+','+x]=bend;
 }
 data[key]={gens,sites:pts.map(([x,y])=>[rounded(x-270),rounded(y-196)]),moves,bends};
}
// Left multiplication rotates each orbit without changing any right edge.
function rotate(g,h,seeds,scale){
 const pts=[],phase=Math.atan2(seeds[0][2],seeds[0][1]),n=g.order(h);
 for(const [v,x,y] of seeds){
  let u=v;
  for(let i=0;i<n;i++,u=g.mul(h,u))
   pts[u]=polar(i+n*(Math.atan2(y,x)-phase)/(2*Math.PI),n,Math.hypot(x,y)*scale);
 }
 assert.equal(pts.filter(Boolean).length,g.size);
 return pts;
}
const cube=E.create('A4xC2'),sl=E.create('SL23'),heis=E.create('Heis3');
pair('truncatedCube',cube,cube.gens,geometry(cube,polar).cayley({gens:cube.gens,layout:'auto'}).pts);
pair('fourHexagons',sl,sl.alternate,geometry(sl,polar).cayley({gens:sl.alternate,layout:'matrix'}).pts);
// Each of the twelve outer edges completes a monochromatic triangle
// with an inner site. Reversing blue gives the other marked pair.
const rings=[],order=[0,8,23,7,11,19,2,10,21,5,9,17,16,4,15,22,3,12,18,6,13,20,1,14];
order.forEach((x,i)=>rings[x]=polar(i+(i>=12?.5:0),12,i<12?300:152));
pair('twelve',sl,[8,17],rings);
pair('twelveReverse',sl,[8,sl.inverse(17)],rings);
const six=rotate(sl,10,[[0,.179,1.233],[1,.472,-3.698],[4,1.259,1.435],[5,-2.423,1.196]],94);
pair('twoSixes',sl,[10,13],six);
pair('twoSixesReverse',sl,[10,sl.inverse(13)],six);
pair('fourThree',sl,[1,8],rotate(sl,1,[[0,-.7,.996],[4,3.816,-1.993],[8,-1.379,.294],[12,2.533,.171],[16,-1.94,1.113],[20,2.778,-1.655]],95));
pair('heisenberg',heis,heis.gens,rotate(heis,4,[[0,2.199,1.279],[1,.292,2.370],[2,.650,1.438],
 [3,2.679,-.225],[5,-.342,1.398],[8,-.640,.195],[9,-3.416,-.824],[10,-1.281,-3.542],[12,-1.249,.988]],104));

// A second view rotates by the central commutator. A third of a turn
// advances one element in a coset with the same first two coordinates.
const central=rotate(heis,9,[[0,-.972,2.502],[1,-1.939,3.065],[2,.573,3.265],
 [3,-.213,.942],[4,-2.087,1.129],[5,.760,1.131],[6,.002,2.287],[7,-2.984,.694],[8,1.740,.285]],108);
data.heisenberg.center=central.map(([x,y])=>[rounded(x-270),rounded(y-196)]);

// Match each marked pair to Explorer's table, including the reverse
// affine step and the alternate choices using products as generators.
for(const [key,shape] of [['C7rtC6','affineSeven'],['GL23','linearThree'],['Q8rtC9','quaternionNine'],
 ['S5','symmetricFive'],['A5xC2','fullIcosahedral'],['2I','binaryIcosahedral']]){
 const g=E.create(key),[a,b]=g.gens;
 const layout=geometry(g,polar).cayley({gens:g.gens,layout:'auto'});
 pair(shape,g,g.graphGens||g.gens,layout.pts);
 if(g.graphGens){
   pair('affineReverse',g,g.gens,layout.pts);
   for(const plan of [data.affineSeven,data.affineReverse])for(const x of g.elements){
     plan.bends['0,'+x]=layout.affineRings[x];
     const y=plan.moves[1][x];
     plan.bends['1,'+x]=Math.abs(Math.hypot(...plan.sites[x])-Math.hypot(...plan.sites[y]))>400?
       (plan===data.affineSeven?174:-174):0;
   }
 }
 if(key==='GL23'||key==='2I')pair(shape+'Product',g,[a,g.mul(a,b)],layout.pts);
 if(key==='S5')pair(shape+'Product',g,[g.mul(a,b),b],layout.pts);
 if(key==='A5xC2')pair(shape+'Product',g,g.alternate,layout.pts);
}
const file=path.resolve(__dirname,'../explorer-sites.js');
const out='// Generated by test/import-layouts.cjs from Small Groups Explorer.\nconst ExplorerSites={\n'+
 Object.entries(data).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')+'\n};\n'+
 "if(typeof module!=='undefined')module.exports=ExplorerSites;\n";
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),out);
else fs.writeFileSync(file,out);
console.log(Object.keys(data).length,'Explorer layouts.');
