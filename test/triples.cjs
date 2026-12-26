const assert=require('node:assert/strict'),A=global.Algebra=require('../algebra');
const C=require('../catalog'),D=require('../graph'),Triples=require('../triples');
const triples=require('../sequences')(C).flatMap(g=>g.options).filter(t=>t.names.length===3);
assert.equal(new Set(triples.map(t=>t.shape)).size,47);
assert.ok(C.library.every(t=>t.names.length===2));
let total=0;
for(const t of triples){
 const T=A.target(t),rows=A.parse(t.rules.join(','),t.names),all=2**rows.length-1;
 for(let mask=0;mask<=all;mask++){
  const on=rows.filter((_,j)=>mask>>j&1);
  const m=A.inspect({rows:on,names:t.names,radius:4,checks:false}),G=m.graph;
  const marked=Triples.mark(G,t);
  assert.equal(marked,m.size===t.order);
  if(mask===all)assert.ok(marked);
  if(mask===all&&t.shape==='nauru'){
   // An order match on its own must not trigger a layout.
   assert.equal(Triples.mark(G,{...t,shape:'permutahedron'}),false);
  }
  if(t.shape==='nauru'&&[3,4,5].some(i=>mask===(all^(1<<i))))assert.ok(marked);
  if(mask===63&&t.shape==='nauru'){
   assert.equal(m.size,Infinity);
   assert.equal(G.nodes.length,31);
   assert.ok(G.exact);
  }
  assert.doesNotMatch(D.draw(G,t.names).html,/NaN|undefined|Infinity/);
  for(const [i,p] of G.nodes.entries()){
   for(const [c,j] of Object.entries(p.next)){
    assert.equal(G.nodes[j].next[-c],i);
    assert.equal(T.key(p.w.concat(+c)),T.key(G.nodes[j].w));
   }
   for(const r of on){
    const end=r.rel.reduce((v,c)=>G.nodes[v]?.next[c],i);
    if(end!==undefined||G.full)assert.equal(end,i);
   }
  }
  total++;
 }
}
console.log('Verified',total,'subsets of the guided triples.');
