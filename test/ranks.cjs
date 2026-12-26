const A=global.Algebra=require('../algebra'),D=require('../graph'),assert=require('node:assert/strict');
function inspect(rank,text,radius){
 const names=[...'abc'].slice(0,rank),rows=text?A.parse(text,names):[];
 const model=A.inspect({rows,names,radius}),G=model.graph;
 assert.equal(G.rank,rank);
 assert.doesNotMatch(D.draw(G,names).html,/NaN|undefined|Infinity/);
 for(const [i,p] of G.nodes.entries()){
  for(const [c,j] of Object.entries(p.next))assert.equal(G.nodes[j].next[-c],i);
  if(G.full)for(const r of rows)if(!r.rel.big)assert.equal(r.rel.reduce((v,c)=>G.nodes[v].next[c],i),i);
 }
 return model;
}
for(const [text,size] of [['',Infinity],['a6',6],['a12,a8',4],['a5=a^-2',7],['a^50000000,a^1050',50],['a,1',1]]){
 const m=inspect(1,text);assert.equal(m.size,size);
}
assert.equal(inspect(1,'',16).graph.nodes.length,33);
assert.deepEqual(inspect(1,'a^4,a^6').tests.map(t=>t.status),['Needed','Needed']);
assert.deepEqual(inspect(1,'a^4,a^8').tests.map(t=>t.status),['Needed','Redundant']);
assert.equal(inspect(3,'').graph.nodes.length,187);
for(const [text,size] of [['a,b,c',1],['b,c,a8',8],['b,c',Infinity],['a^10000000,b,c',10000000],
 ['a2,b2,c2,ab=ba,bc=cb,ac=ca',8],['a3,b4,c2,ab=ba,bc=cb,ac=ca',24],['a=b,b=c,c3',3],
 ['a2,b2,c2,(ab)4,(bc)3,(ac)2',48],['a^10000,ab=bc',null]]){
 const m=inspect(3,text);assert.equal(m.size,size,text);
}
console.log('Single-generator periods, three-generator actions and bounded mixed inputs passed.');
