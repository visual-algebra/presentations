const assert=require('node:assert/strict'),A=require('../algebra'),C=require('../catalog'),groups=require('../sequences')(C);
let count=0;
for(const g of groups){
 assert.ok(g.options.length>=3);
 for(const t of g.options){
  const rows=A.parse(t.rules.join(','),t.names),m=A.solve(rows.map(r=>r.rel),t.names);
  assert.equal(m.size,t.order,t.id);
  if(t.names.length===3)assert.ok(require('../triples').mark(A.graph(m),t),t.id);
  else if(t.names.length===1)assert.ok(g.cyclic&&A.graph(m).nodes.length===g.order);
  else assert.ok(A.isomorphic(A.asTable(m),A.target(g)),t.id);
  count++;
 }
}
console.log('Verified',count,'presentations for',groups.length,'group choices.');
// Each of the three relations is indispensable even though a pair suffices.
const triple=groups.find(g=>g.id==='dic6').options[4];
const rows=A.parse(triple.rules.join(','),triple.names);
assert.deepEqual(rows.map((_,i)=>A.solve(rows.filter((_,j)=>j!==i).map(r=>r.rel),triple.names).size),[Infinity,Infinity,24]);

// Different deletions give different extensions, despite having equal order.
function stage(id,count){
 const t=groups.find(g=>g.id==='dic6').options[id];
 const rows=A.parse(t.rules.slice(0,count).join(','),t.names);
 return A.asTable(A.solve(rows.map(r=>r.rel),t.names));
}
const first=stage(4,2),second=stage(0,3);
assert.equal(A.identify(first,C.targets),'C₃ ⋊ C₈');
assert.equal(A.identify(second,C.targets),'C₆ ⋊ C₄');
assert.ok(!A.isomorphic(first,second));
assert.equal(first.key([2,2,2,2,2,2,2,2]),0);
assert.notEqual(first.key([2,2,2,2]),0);
for(const {w} of A.graph(second).nodes)assert.equal(second.key(Array(12).fill(w).flat()),0);

// In each marked quotient, equal words must have the same color.
global.Algebra=A;
const projection=require('../projection'),diagram=require('../graph');
for(const t of groups.flatMap(g=>g.options)){
 const q=projection.create(t),relations=A.parse(t.rules.join(','),t.names);
 assert.equal(q.images.length,t.order);
 assert.equal(new Set(q.images.map(p=>p.fill)).size,t.order);
 assert.ok(q.compatible(relations));
 for(const {word} of q.images)for(const r of relations)
  assert.equal(q.image(word.concat(r.l)),q.image(word.concat(r.r)));
}
for(const id of ['d10','d12','dic12','a4','f21']){
 const t=groups.find(g=>g.id===id),G=A.graph(A.target(t)),{box}=diagram.preview(G,t.names);
 assert.equal(new Set(G.nodes.map(p=>p.r)).size,1);
 const radius=G.nodes[0].r*95/box.height;
 assert.ok(radius>=2.7&&radius<=3.1);
}
console.log('Verified quotient images, preview sizes and both order-24 extensions.');
for(const id of ['a4','s4']){
 const group=groups.find(t=>t.id===id);
 for(const entry of [group,group.options[0]]){
  const G=A.graph(A.target(entry));
  for(const [i,p] of G.nodes.entries()){
   assert.notEqual(p.next[1],p.next[-1]);
   assert.equal(G.nodes[G.nodes[p.next[1]].next[1]].next[1],i);
   assert.equal(p.next[2],p.next[-2]);
  }
 }
}

// A coprime C₃ factor gives three independent rings. C₆ keeps its
// triangles and also offers the swapped, undirected two-site orbits.
for(const g of groups.filter(g=>g.cyclic&&g.order>3&&g.order%3===0&&g.order%9!==0)){
 const t=g.order===6?g.options.find(t=>t.id==='c6/2'):g.options[0];
 const G=A.graph(A.target(t));
 diagram.draw(G,t.names);
 assert.equal(new Set(G.nodes.map(p=>Math.round(Math.hypot(p.x,p.y)))).size,3);
 assert.deepEqual(t.rules,['a'+g.order/3,'b3','ab=ba']);
}
for(const t of groups.flatMap(g=>g.options).filter(t=>t.shape||t.groupId==='agl15')){
 const G=A.graph(A.target(t));
 if(t.shape)assert.ok(require('../triples').mark(G,t));
 diagram.draw(G,t.names);
 for(const [i,p] of G.nodes.entries())if(p.normal)
  assert.equal(p.normal.reduce((v,c)=>G.nodes[v].next[c],0),i,t.id);
}

// The binary octahedral group has a unique involution and quotient S₄.
for(const t of groups.find(g=>g.id==='2o').options){
 const M=A.target(t),G=A.graph(M),z=[1,1,1,1];
 const involutions=G.nodes.filter(p=>p.w.length&&M.key(p.w.concat(p.w))===0);
 assert.equal(involutions.length,1);
 assert.equal(M.key(involutions[0].w),M.key(z));
 const quotient=A.target({...t,order:24,rules:t.rules.concat('a4')});
 assert.ok(A.isomorphic(quotient,A.target(groups.find(g=>g.id==='s4'))));
 const {html}=diagram.draw(G,t.names);
 assert.equal((html.match(/fill="#163ff1"/g)||[]).length,48);
 let vertex=0;
 for(let k=0;k<8;k++){
  assert.deepEqual(G.nodes[vertex].normal,Array(k).fill(1));
  vertex=G.nodes[vertex].next[1];
 }
 assert.equal(new Set(G.nodes.map(p=>[p.x,p.y].join())).size,48);
 for(const p of G.nodes){
  const q=z.reduce((v,c)=>G.nodes[v.next[c]],p);
  assert.ok(Math.hypot(p.x+q.x,p.y+q.y)<1e-6);
 }
}

// The penultimate DQ₈ step has a normal C₃, inverted by every letter.
{
 const t=groups.find(g=>g.id==='dq8').options[0];
 const rows=A.parse(t.rules.slice(0,-1).join(','),t.names);
 const m=A.solve(rows.map(r=>r.rel),t.names);
 assert.equal(m.name,'C₃ ⋊ DQ₈');
 const cover=A.graph(m);
 require('../graph').layout(cover);
 assert.equal(cover.nodes.filter(v=>v.rim).length,24);
 for(const v of cover.nodes.filter(v=>v.rim)){
  const u=cover.nodes[v.next[3]];
  assert.ok(!u.rim&&Math.abs(v.x*u.y-v.y*u.x)<1e-6);
 }
 assert.equal(m.size,48);
 const c=A.word('(yx)4',t.names);
 assert.notEqual(m.key(c),0);
 assert.equal(m.key([...c,...c,...c]),0);
 for(const i of [1,2,3])assert.equal(m.key([i,...c,i,...c]),0);
 assert.equal(A.inspect({rows:rows.reverse(),names:t.names}).name,m.name);
 const other=groups.find(g=>g.id==='s4xc2').options.find(t=>t.names.length===3);
 assert.notEqual(A.inspect({rows:A.parse(other.rules.join(','),other.names),names:other.names}).name,m.name);
}
