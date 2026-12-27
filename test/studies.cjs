const A=global.Algebra=require('../algebra'),C=require('../catalog'),S=require('../studies'),D=require('../graph'),assert=require('node:assert/strict');
const counts=[[10,10,5,5,5,5],[8,8,2,4,2],[14,14,7,7],[14,14,7,7],[12,12,12,4],[20,20,20,20],[20,20,20,4,4,4],[20,20,20,4,4,4],[12,12,6,6],[8,8,4,4],[16,16,8,16],[24,24,12,12],[30,30,10,30],[16,16,8,8,16],[16,16,8,8,16],[32,32,16,16,32],[32,32,16,16,32],[12,12,6,6],[32,32,16,16],[32,32,16,16]];
const sizes=[2,2,2,2,4,20,1,1,2,4,8,2,6,8,8,8,16,2,16,16];
for(const [i,g] of [...S.graphs,...S.mysteries].entries()){
 const rows=A.parse(g.rules.join(','),g.names);
 if(g.id==='wedd10'){
  for(const [i,[x,y]] of g.xy.entries()){
   const [u,v]=g.xy[g.next[i][1]],[a,b]=g.xy[g.next[i][-1]];
   assert.ok((u-x)*(b-y)-(v-y)*(a-x)<0,'CCW triangle in SVG');
  }
  const edges=S.source(g).edges;
  assert.equal(edges.filter(e=>e.c===1&&!e.two).length,30);
  assert.equal(edges.filter(e=>e.c===2&&e.two).length,15);
 }
 if(g.next){
  for(const [v,p] of g.next.entries())for(let c=1;c<=g.names.length;c++)assert.equal(g.next[p[c]][-c],v);
  assert.deepEqual(rows.map(r=>S.analyze(g,r).pass.length),counts[i]);
 }
 for(let mask=0;mask<2**rows.length;mask++){
  const on=rows.filter((_,j)=>mask>>j&1);
  const m=A.inspect({rows:on,names:g.names,library:C.targets,checks:false}),G=m.graph;
  assert.doesNotMatch(D.draw(G,g.names).html,/undefined|NaN/);
  for(const [k,p] of G.nodes.entries()){
   for(const [c,j] of Object.entries(p.next))assert.equal(G.nodes[j].next[-c],k);
   if(G.full)for(const r of on)assert.equal(r.rel.reduce((v,c)=>G.nodes[v].next[c],k),k);
  }
  if(on.length===rows.length){
    assert.equal(m.size,g.order||sizes[i],g.title);
    if(g.id==='wedd10'){
  for(const [i,[x,y]] of g.xy.entries()){
   const [u,v]=g.xy[g.next[i][1]],[a,b]=g.xy[g.next[i][-1]];
   assert.ok((u-x)*(b-y)-(v-y)*(a-x)<0,'CCW triangle in SVG');
  }
  const edges=S.source(g).edges;
  assert.equal(edges.filter(e=>e.c===1&&!e.two).length,30);
  assert.equal(edges.filter(e=>e.c===2&&e.two).length,15);
 }
 if(g.next){assert.ok(S.projection(g,G));assert.equal(m.size===g.next.length,g.valid)}
    else assert.equal(m.name,g.answer);
  }
 }
}
console.log('All study subsets, graph transitions and quotient maps passed.');

for(const g of S.graphs.filter(g=>g.walks)){
 const walk=A.word(g.walks[0],g.names);
 const periods=g.next.map((_,i)=>S.orbit(g,i,walk).length-1);
 const [short,long]=g.figure===10?[1,5]:[2,3];
 assert.equal(periods.filter(n=>n===short).length,g.figure===10?10:g.xy.length/2);
 assert.ok(periods.every(n=>n===short||n===long));
 if(g.figure!==10){
  const [x,y]=g.xy[0],[u,v]=g.xy[g.next[0][1]];
  assert.ok(x*v-y*u<0,'Outer red arrows run counterclockwise');
 }
 if(g.figure===9){
  for(const [i,j] of [[0,5],[2,3]])assert.ok(Math.abs(g.xy[i][1]-g.xy[j][1])<1e-8);
 }
 if(g.figure!==10)continue;
 for(const start of g.next.keys()){
  const seen=new Set(),counts={};
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)for(let l=0;l<2;l++){
   const w=A.word(('rk2rk'.repeat(i)+'k'.repeat(j)+'r'.repeat(l))||'e',g.names);
   const n=S.orbit(g,start,w).length-1;
   counts[n]=(counts[n]||0)+1;
   seen.add(S.end(g,start,w));
  }
  assert.equal(seen.size,30);
  assert.deepEqual(counts,{1:1,2:5,3:10,5:4,6:10});
 }
}

for(const g of S.graphs.filter(g=>g.mod)){
 const row=A.parse(g.rules[2],g.names)[0];
 const counts=[0,1,2,3].map(i=>Math.floor(S.end(g,i,row.l)/4));
 assert.deepEqual(counts,g.mod===2?[1,0,1,0]:[0,2,2,0]);
}
