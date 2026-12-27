const assert=require('node:assert/strict');
const A=global.Algebra=require('../algebra'),D=require('../graph'),C=require('../catalog');
const inspect=(s,names=['a','b'])=>A.inspect({rows:A.parse(s,names),names,library:C.targets});
const rs=s=>A.parse(s).map(r=>r.rel);
// Every branch of F₂ has the same step length at a given depth.
for(let radius=2;radius<=5;radius++){
 const G=A.graph(A.solve([]),radius),points=G.nodes;
 const box=D.layout(G);
 assert.equal(box.width,box.height);
 for(const [i,p] of points.entries()){
  const children=Object.values(p.next).map(j=>points[j]).filter(q=>q.local.length>p.local.length);
  const lengths=children.map(q=>Math.hypot(p.x-q.x,p.y-q.y));
  for(const length of lengths)assert.ok(Math.abs(length-lengths[0])<1e-8);
  for(let j=0;j<i;j++){
   const q=points[j];
   assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>p.r+q.r);
  }
 }
}
assert.deepEqual(A.word('(ab^-1)^-2'),[2,-1,2,-1]);
assert.equal(A.parse('a²=b³=e').length,2);
assert.deepEqual(A.parse('a²=b³=e').map(x=>x.rel),[[1,1],[2,2,2]]);
assert.deepEqual(A.word('a^{-1}b⁻²a0'),[-1,-2,-2]);
assert.deepEqual(A.word(A.format([-1,-2,2,-1,1,1])),[-1,-2,2,-1,1,1]);
for(const s of ['a+','ab=','((a)','((ab)^128)^128','a^100000000000','c^3','a**b','a=,b','a^','a^{x}','a^1000=b^2','<b>','*a'])assert.throws(()=>A.parse(s),Error,s);
for(const [s,n,name] of [
 ['ab=b2a',Infinity,'BS(1, 2)'],['ab=b2a,ba=a2b',1,'{e}'],['a^10000000,b',10000000],['a^10000000,b=a2',10000000],
 ['a^50000000,b^50000000,ab=ba',2500000000000000],['a^2=b^3',Infinity],['a^6,b^4,a^3=b^2',Infinity],
 ['a^6,b^4,a^3=b^2,aba=b',12,'Dic₆'],['a^6,b^4,aba=b',24],['a^3=b^2,aba=b',12,'Dic₆'],
 ['a^2,b^3,(ab)^5',60,'A₅'],['a^2,b^3,(ab)^4',24,'S₄'],['a^2,b^3,(ab)^3',12,'A₄'],
 ['a^2,b^3,(ab)^7',null],['a^2,b^2,(ab)^7',14,'D₇'],['a^2,b^2',Infinity,'D∞'],['a^2,b^3',Infinity],
 ['ab=ba',Infinity,'ℤ × ℤ'],['a6,a4,b5,ab=ba',10,'C₁₀'],['a3,b3,ab=ba',9,'C₃ × C₃'],
 ['a^2=b^2,aba=b',8,'Q₈'],['b2,ab=ba2',6,'D₃'],['b2,ab=ba^-1',Infinity,'D∞'],['a4,b4,aba=b',16],
 ['a2=b3,b2=a3',5,'C₅'],['a^3,b^6,ba=a^-1b',18],['ab=ba^2,b3',21],['b3,ba=a2b',21]
]){
 const M=inspect(s);assert.equal(M.size,n,s);if(name)assert.equal(M.name,name,s);
 assert.ok(M.graph.nodes.length<=128);
 assert.doesNotMatch(D.draw(M.graph,['a','b']).html,/NaN|undefined/);
}
for(const t of C.targets){
 const m=A.target(t),G=A.graph(m);assert.equal(m.size,t.order);assert.ok(G.full);
 assert.equal(G.nodes.length,t.order);
 for(const [i,p] of G.nodes.entries()){
  for(const c of A.dirs)assert.equal(G.nodes[p.next[c]].next[-c],i);
  for(const s of t.rules)for(const r of A.parse(s,t.names))assert.equal(m.key(r.rel,m.key(p.w)),m.key(p.w));
 }
 const result=A.inspect({rows:A.parse(t.rules.join(','),t.names),names:t.names,goal:t,library:C.targets});
 assert.ok(result.match,t.name);assert.doesNotMatch(D.draw(G,t.names).html,/NaN|undefined/);
}
function subsets(t){
 const rows=A.parse(t.rules.join(','),t.names);
 return Array.from({length:1<<rows.length},(_,i)=>rows.filter((_,j)=>i>>j&1));
}
for(const t of C.puzzles){
 const seq=subsets(t),all=seq.map(rows=>A.inspect({rows,names:t.names,library:C.targets}));
 assert.equal(all.at(-1).size,1,t.id);
 for(const m of all)assert.doesNotMatch(D.draw(m.graph,t.names).html,/NaN|undefined/);
}
for(const t of C.trims){
 const goal=C.targets.find(g=>g.id===t.id),sets=subsets(t);
 const results=sets.map(rows=>A.inspect({rows,names:t.names,goal,library:C.targets}));
 const good=sets.filter((r,i)=>results[i].match);
 assert.equal(Math.min(...good.map(r=>r.length)),t.min,t.id);
 for(const [i,m] of results.entries())if(m.match){
  for(const [j,test] of m.tests.entries()){
   const sub=sets[i].filter((_,k)=>k!==j);
   const removal=results[sets.findIndex(r=>r.length===sub.length&&r.every(x=>sub.includes(x)))];
   if(test.status==='Needed')assert.ok(!removal.match,t.id);
   if(test.status==='Redundant')assert.ok(removal.match,t.id);
  }
 }
 if(t.id==='d3')assert.deepEqual(sets.filter((_,i)=>results[i].match&&results[i].tests.every(t=>t.status==='Needed')).map(r=>r.length).sort(),[2,3]);
}
// Cross-check the optimized cyclic extensions against independent enumeration.
for(let n=2;n<10;n++)for(let q=2;q<=5;q++)for(let k=-3;k<=3;k++)if(k!==0){
 for(const s of ['a'+n+',b'+q+',ba=a^'+k+'b','a'+n+',b'+q+',ab=ba^'+k]){
  const rels=rs(s),m=A.solve(rels),table=A.enumerate(rels);
  assert.equal(m.size,table.size,s);
  const g=A.graph(m);assert.equal(g.nodes.length,m.size,s);
  for(const p of g.nodes)for(const c of A.dirs)assert.equal(table.key(p.w.concat(c)),table.key(g.nodes[p.next[c]].w),s);
 }
}
for(const s of ['a^6,b^4,a^3=b^2','a^-2=b^3','a^4=b^-2,a^8','b^3=a^2','a^2=b^3,a^4,b^9']){
 const rels=rs(s),M=A.solve(rels),g=A.graph(M);
 for(const p of g.nodes)for(const r of rels)assert.equal(M.key(p.w.concat(r)),M.key(p.w),s);
}
console.log('Passed algebra, layout, all target tables, puzzle subsets and trim minima.');
// Seeded robustness check. Include arbitrary words and freely cancelling
// inputs. Only assert facts the engine claims to have established.
let seed=4392;
function random(n){seed=seed*16807%2147483647;return seed%n}
for(let i=0;i<350;i++){
  const letters=['a','b','a^-1','b^-1'];
  const s=Array.from({length:random(6)+1},()=>Array.from({length:random(12)+1},()=>letters[random(4)]).join('')).join(',');
  const M=A.inspect({rows:A.parse(s),names:['a','b']});
  const G=M.graph;
  if(M.size!==null&&M.size<=128)assert.equal(G.nodes.length,M.size,s);
  if(G.exact)for(const [i,p] of G.nodes.entries())for(const c of A.dirs)
    if(p.next[c]!==undefined)assert.equal(G.nodes[p.next[c]].next[-c],i,s);
}
console.log('Passed 350 seeded presentations.');
