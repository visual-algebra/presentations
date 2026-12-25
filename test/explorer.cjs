// Optional cross-check using a sibling checkout of the Small Groups Explorer.
const assert=require('node:assert/strict'),A=require('../algebra');
const E=require('../../small-groups/groups'),models=require('../../small-groups/algebra');
const directory=require('../sequences')(require('../catalog'));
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
 if(!pair){assert.ok(!entry,key);excluded.push(key);continue}
 assert.ok(entry,key);
 const [a,b]=pair;
 const table=A.tableModel(g.elements.map(x=>Object.fromEntries([a,b,g.inverse(a),g.inverse(b)].map((y,i)=>[A.dirs[i],g.mul(x,y)]))));
 assert.ok(A.isomorphic(A.target(entry),table),key);
 checked.add(entry.id);
}
assert.deepEqual(directory.filter(t=>!checked.has(t.id)).map(t=>t.id),['a5']);
console.log(checked.size,'Explorer groups verified. No generating pair:',excluded.join(', '));

// Test every marked generating pair, allowing a swap of the two colors.
// Evaluating the defining relations gives a surjection of equal-size groups.
const s4=E.create('S4'),rules=directory.find(t=>t.id==='s4').options.map(t=>A.parse(t.rules.join(','),t.names));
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
