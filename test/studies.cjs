const A=global.Algebra=require('../algebra'),C=require('../catalog'),S=require('../studies'),D=require('../graph'),assert=require('node:assert/strict');
const counts=[[10,10,5,5,5,5],[8,8,2,4,2],[14,14,7,7],[14,14,7,7],[12,12,12,4],[20,20,20,20],[20,20,20,4,4,4],[20,20,20,4,4,4]];
const sizes=[2,2,2,2,4,20,1,1];
for(const [i,g] of [...S.graphs,...S.mysteries].entries()){
 const rows=A.parse(g.rules.join(','),g.names);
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
    if(g.next){assert.ok(S.projection(g,G));assert.equal(m.size===g.next.length,g.valid)}
    else assert.equal(m.name,g.answer);
  }
 }
}
console.log('All study subsets, graph transitions and quotient maps passed.');
