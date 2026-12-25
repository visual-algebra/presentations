const assert=require('node:assert/strict'),A=require('../algebra'),C=require('../catalog'),groups=require('../sequences')(C);
let count=0;
for(const g of groups){
 assert.ok(g.options.length>=3);
 for(const t of g.options){
  const rows=A.parse(t.rules.join(','),t.names),m=A.solve(rows.map(r=>r.rel),t.names);
  assert.equal(m.size,t.order,t.id);
  assert.ok(A.isomorphic(A.asTable(m),A.target(g)),t.id);
  count++;
 }
}
console.log('Verified',count,'presentations for',groups.length,'group choices.');
