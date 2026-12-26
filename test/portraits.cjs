const assert=require('node:assert/strict'),A=global.Algebra=require('../algebra');
const C=require('../catalog'),D=require('../graph'),T=require('../triples'),portraits=require('../portraits');
const choices=require('../sequences')(C).flatMap(g=>g.options);
for(const id of ['s4/9','s4/10','a5/4','a5/5']){
 const t=choices.find(x=>x.id===id),G=A.graph(A.target(t));
 assert.ok(T.mark(G,t));
 const plan=portraits[G.shape];
 assert.equal(new Set(plan.sites.map(String)).size,t.order);
 const step=(v,w)=>w.reduce((i,c)=>G.nodes[i].next[c],v);
 const expected=plan.symbols?90:id==='s4/9'?72:60;
 for(const style of ['Portrait','Words']){
  G.style=style;
  const {html}=D.draw(G,t.names);
  assert.doesNotMatch(html,/NaN|undefined/);
  assert.equal(html.match(/data-edge=/g).length,style==='Portrait'?expected:G.edges.length);
 }
 if(plan.symbols){
  // Distinguish the two conjugacy classes of order five. No two classes
  // share a symbol, and no symbol changes under conjugation.
  const classes=new Map();
  for(const [i,p] of G.nodes.entries()){
   const symbol=plan.symbols[G.sites[i]],n={e:1,r:2,t:3,s:5,p:5}[symbol];
   let v=0;
   for(let k=1;k<=n;k++){v=step(v,p.w);assert.equal(!v,k===n)}
   const conjugates=new Set(G.nodes.map(({w})=>step(0,A.inv(w).concat(p.w,w))));
   assert.deepEqual(new Set([...conjugates].map(j=>plan.symbols[G.sites[j]])),new Set([symbol]));
   classes.set(symbol,conjugates.size);
  }
  assert.deepEqual(Object.fromEntries(classes),{e:1,r:15,t:20,s:12,p:12});
  const decagons=G.shape==='decagons',n=decagons?10:3;
  for(let i=0;i<60;i+=n){
   const ends=plan.moves.at(-1).slice(i,i+n).map(j=>Math.floor(j/n));
   assert.equal(new Set(ends).size,decagons?5:3);
   assert.ok(ends.every(j=>j!==i/n&&ends.filter(k=>k===j).length===(decagons?2:1)));
  }
 }else{
  // The three moves within each quartet must give the complete K₄.
  const V=[[3],[2,3,2],[3,2,3,2]];
  for(const [i,p] of G.nodes.entries()){
   const coset=[i,...V.map(w=>step(i,w))];
   assert.equal(new Set(coset).size,4);
   for(const v of coset)for(const w of V)assert.ok(coset.includes(step(v,w)));
   for(const c of [1,2]){
    const directions=coset.map(v=>{
     const [x,y]=plan.sites[G.sites[v]],[a,b]=plan.sites[G.sites[step(v,[c])]];
     return Math.atan2(b-y,a-x);
    });
    assert.ok(directions.every(t=>Math.cos(t-directions[0])>.99));
   }
  }
 }
}
console.log('Verified the four portraits, both Klein-four cable systems and all A₅ conjugacy symbols.');
