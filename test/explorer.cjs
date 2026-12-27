// Optional cross-check using a sibling checkout of the Small Groups Explorer.
const assert=require('node:assert/strict'),A=require('../algebra');
const E=require('../../small-groups/groups'),models=require('../../small-groups/algebra');
const all=require('../sequences')(require('../catalog'));
const directory=all.filter(t=>t.names.length===2);
const ids={C1:'trivial',C9:'cyclic9',C12:'torus',C3xC3:'c9',Q16:'dic8',C7rtC3:'f21'};
const checked=new Set(),excluded=[];
for(const {key} of [...E.entries,...['D3','D4','D5','D6','Q8','Dic6'].map(key=>({key}))]){
 const g=key==='Q8'?models.dicyclic(4):key==='Dic6'?models.dicyclic(6):/^D[3456]$/.test(key)?models.dihedral(+key[1]):E.create(key);
 const entry=directory.find(t=>t.id===(ids[key]||key.toLowerCase()));
 let pair;
 for(const x of g.elements){
  const y=g.elements.find(y=>g.closure([x,y]).length===g.size);
  if(y!==undefined){pair=[x,y];break}
 }
 if(!pair){
  assert.ok(!entry,key);
  if(!all.some(t=>t.key===key)){
   for(const x of g.elements)for(const y of g.elements)for(const z of g.elements)
    assert.ok(g.closure([x,y,z]).length<g.size,key);
   excluded.push(key);
  }
  continue;
 }
 assert.ok(entry,key);
 const [a,b]=pair;
 const table=A.tableModel(g.elements.map(x=>Object.fromEntries([a,b,g.inverse(a),g.inverse(b)].map((y,i)=>[A.dirs[i],g.mul(x,y)]))));
 assert.ok(A.isomorphic(A.target(entry),table),key);
 checked.add(entry.id);
}
assert.deepEqual(directory.filter(t=>!checked.has(t.id)).map(t=>t.id),[]);
assert.deepEqual(excluded.sort(),['C2x4','C2x5','C4xC2x3']);
console.log(checked.size,'Explorer groups verified. No generating triple:',excluded.join(', '));

// Test every marked generating pair, allowing a swap of the two colors.
// Evaluating the defining relations gives a surjection of equal-size groups.
const s4=E.create('S4'),rules=directory.find(t=>t.id==='s4').options.filter(t=>t.names.length===2).map(t=>A.parse(t.rules.join(','),t.names));
function fits(x,y){
 const step={1:x,2:y,'-1':s4.inverse(x),'-2':s4.inverse(y)};
 return rules.some(rows=>rows.every(r=>r.rel.reduce((i,c)=>s4.mul(i,step[c]),0)===0));
}
let pairs=0;
for(const x of s4.elements)for(const y of s4.elements)if(s4.closure([x,y]).length===24){
 assert.ok(fits(x,y)||fits(y,x),[x,y].join());
 pairs++;
}
console.log('Verified',pairs,'ordered generating pairs of S₄ up to swapping colors.');

// All three generator colors, all sites, and each view of the solid.
const geometry=require('../../small-groups/geometry'),triples=require('../triples');
const polar=(i,n,r)=>[270+r*Math.cos(i*2*Math.PI/n),196-r*Math.sin(i*2*Math.PI/n)];
for(const t of all.flatMap(t=>t.options).filter(t=>t.shape)){
 if(require('../portraits')[t.shape])continue; // verified separately in portraits.cjs
 const plan=require('../explorer-sites')[t.shape];
 const key={prism:'S4xC2',cube:'C2x3',permutahedron:'S4',nauru:'S4',octahedral:'S4xC2'}[t.shape]||t.shape;
 const custom=key==='binaryTriangle'||key.startsWith('dq')||key.startsWith('sl')||['D3xV4','tetrahedron','prism8','prism12'].includes(key);
 const g=key==='binaryTriangle'?models.dicyclic(6):E.create(({tetrahedron:'V4',prism12:'D3xV4',prism8:'D4xC2'})[key]||(key.startsWith('dq16')?'DQ16':key.startsWith('dq')?'DQ8':key.startsWith('sl')?'SL23':key)),gens=plan?.gens||{permutahedron:[12,16,13],nauru:[19,22,13]}[t.shape]||g.gens;
 const G=A.graph(A.target(t)),sites=G.nodes.map(p=>p.w.reduce((v,c)=>g.step(v,c>0?gens[c-1]:g.inverse(gens[-c-1])),0));
 assert.ok(triples.mark(G,t));
 assert.equal(new Set(sites).size,g.size);
 for(const [i,p] of G.nodes.entries())for(const [j,h] of gens.entries())assert.equal(sites[p.next[j+1]],g.step(sites[i],h));
 if(custom){
  assert.equal(new Set(triples.project(G).map(String)).size,g.size);
  continue;
 }
 const views=t.shape==='octahedral'?{Octagon:'auto',Square:'squareFace',Hexagon:'hexFace','3D':'solid'}:{default:t.shape==='prism'?'prism':plan?'auto':t.shape};
 for(const [style,layout] of Object.entries(views)){
  Object.assign(G,{style,yaw:22,pitch:16});
  const points=triples.project(G),{pts,depth}=geometry(g,polar).cayley({gens,layout});
  for(const [i,v] of sites.entries()){
   // Rotate the Explorer's Nauru graph from six o'clock to three.
   const [x,y]=t.shape==='nauru'?[pts[v][1]-196,270-pts[v][0]]:[pts[v][0]-270,pts[v][1]-196];
   assert.ok(Math.hypot(points[i][0]-x,points[i][1]-y)<1e-6,t.shape+' '+style+' '+i);
   if(depth)assert.ok(Math.abs(depth[v]-G.depth[i])<1e-8);
  }
 }
 if(!plan)console.log(t.label,'matches Explorer.');
}

// Match the designated group elements to Explorer independently of their
// BFS numbering. This checks the position of each labeled site and edge.
global.Algebra=A;
const D=require('../graph');
for(const key of ['C4rtC4','C9rtC3','AGL15']){
 const g=E.create(key),group=directory.find(t=>t.key===key);
 const {pts}=geometry(g,polar).cayley({layout:'auto',gens:g.gens});
 for(const [index,t] of group.options.entries()){
  const G=A.graph(A.target(t)),{html}=D.draw(G,t.names);
  assert.doesNotMatch(html,/NaN|undefined|⁻/);
  if(index===2&&key!=='AGL15')continue; // b is shifted in this presentation
  for(const p of G.nodes){
   const v=p.w.reduce((x,c)=>g.step(x,c<0?g.inverse(g.gens[-c-1]):g.gens[c-1]),0);
   assert.ok(Math.hypot(p.x+270-pts[v][0],p.y+196-pts[v][1])<1e-8,t.id);
  }
 }
}
console.log('Verified semidirect product layouts and positive powers.');

// A generating triple satisfying a presentation of order 16 gives an
// isomorphism. Test all six assignments of the three edge colors.
const dq=E.create('DQ8');
const presentations=all.find(g=>g.id==='dq8').options.map(t=>A.parse(t.rules.join(','),t.names));
let count=0;
const types=new Set();
for(const x of dq.elements)for(const y of dq.elements)for(const z of dq.elements){
 if(!(x<y&&y<z)||dq.closure([x,y,z]).length!==16)continue;
 const variants=[[x,y,z],[x,z,y],[y,x,z],[y,z,x],[z,x,y],[z,y,x]];
 const index=presentations.findIndex(rows=>variants.some(gens=>rows.every(({rel})=>
   rel.reduce((v,c)=>dq.step(v,c>0?gens[c-1]:dq.inverse(gens[-c-1])),0)===0)));
 assert.ok(index>=0,JSON.stringify([x,y,z]));
 types.add(index);
 count+=6;
}
assert.equal(types.size,7);
console.log('Verified',count,'ordered generating triples of DQ₈ in',types.size,'classes.');

// All inverse-closed generating sets of size three give cubic Cayley
// graphs. A truncated octahedron would require a simple four-cycle.
const ac=E.create('A4xC2');
let cubic=0;
for(const x of ac.elements)for(const y of ac.elements)for(const z of ac.elements){
 if(!(0<x&&x<y&&y<z))continue;
 const set=[x,y,z];
 if(!set.every(v=>set.includes(ac.inverse(v)))||ac.closure(set).length!==24)continue;
 cubic++;
 for(const a of set)for(const b of set)for(const c of set){
  const u=ac.step(a,b),v=ac.step(u,c);
  if(new Set([0,a,u,v]).size===4)assert.ok(!set.includes(v));
 }
}
assert.equal(cubic,36);
console.log('All 36 cubic A₄ × C₂ generating sets lack squares.');
for(const [key,expected] of [['SL23','fourHexagons'],['A4xC2','truncatedCube'],['Heis3','heisenberg']]){
 const group=all.find(g=>g.key===key);
 for(const t of group.options.filter(t=>!t.shape&&(key!=='A4xC2'||t.label.startsWith('Truncated cube')))){
  const G=A.graph(A.target(t));
  D.draw(G,t.names);
  if(t===group.options[0])assert.equal(G.shape,expected);
  const g=E.create(key),plan=require('../explorer-sites')[G.shape];
  for(const [i,v] of G.sites.entries())for(const [c,h] of plan.gens.entries())
   assert.equal(G.sites[G.nodes[i].next[c+1]],g.step(v,h));
  if(key==='Heis3'){
   for(const [i,p] of G.nodes.entries()){
    const w=p.normal.flatMap(c=>c===3?[-2,-1,2,1]:[c]);
    assert.equal(w.reduce((v,c)=>G.nodes[v].next[c],0),i);
   }
  }
 }
}

// Check the marked diagrams too. Equal group orders would not distinguish
// the three order-120 groups, or GL₂(ℤ₃) and the binary octahedral group.
for(const key of ['C7rtC6','GL23','Q8rtC9','S5','A5xC2','2I']){
 const g=E.create(key),group=all.find(t=>t.key===key);
 for(const t of group.options){
  const G=A.graph(A.target(t));
  if(t.shape)assert.ok(require('../triples').mark(G,t),t.id);
  assert.doesNotMatch(D.draw(G,t.names).html,/NaN|undefined|Infinity/);
  const plan=require('../explorer-sites')[G.shape];
  assert.ok(plan,t.id);
  for(const [i,v] of G.sites.entries())for(const [c,h] of plan.gens.entries())
   assert.equal(G.sites[G.nodes[i].next[c+1]],g.step(v,h),t.id);
 }
}
console.log('All six additions match Explorer on every colored edge.');
