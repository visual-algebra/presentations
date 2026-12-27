// Vertex indices in these diagrams are positions, never group elements.
const Studies=(()=>{
  function diagram(id,title,xy,cycles,names=['r','s']){
    const next=xy.map(()=>({}));
    cycles.forEach((list,j)=>{
      for(const cycle of list)cycle.forEach((v,i)=>{
        const u=cycle[(i+1)%cycle.length];
        next[v][j+1]=u;next[u][-j-1]=v;
      });
    });
    return {id,title,xy,next,names};
  }
  const range=n=>Array.from({length:n},(_,i)=>i);
  function star(n,k){
    const ring=R=>range(n).map(i=>[R*Math.cos(2*Math.PI*i/n),-R*Math.sin(2*Math.PI*i/n)]);
    return diagram(n===5?'petersen':'seven'+k,n===5?'Petersen graph':'Seven spokes · step '+k,
      [...ring(235),...ring(126)],[[range(n),range(n).map(i=>n+i*k%n)],range(n).map(i=>[i,i+n])]);
  }
  const graphs=[
    star(5,2),
    diagram('cross','Crossed square rows',range(8).map(i=>[i%4*126,Math.floor(i/4)*160]),
      [[[0,1,2,3],[4,5,6,7]],[[0,4],[1,5],[2,7],[3,6]]],['r','f']),
    star(7,2),star(7,3),
    diagram('tetra','Truncated tetrahedron',
      [[-40,0],[40,0],[0,70],[0,130],[-40,200],[40,200],[-170,230],[-90,230],[-130,295],[90,230],[170,230],[130,295]],
      [[[0,1],[2,3],[4,5],[6,7],[8,11],[9,10]],
       [[0,2],[1,10],[3,5],[4,7],[6,8],[9,11]],
       [[0,6],[1,2],[3,4],[5,9],[7,8],[10,11]]],['a','b','c']),
    diagram('squares','Five tangled squares',
      [[330,151],[354,223],[242,215],[303,260],[440,151],[416,223],[528,215],[467,260],[208,319],[284,319],[242,423],[303,378],[561,319],[486,319],[528,423],[467,378],[330,487],[354,415],[440,487],[416,415]],
      [range(5).map(i=>range(4).map(j=>4*i+j)),[[0,4],[1,13],[2,8],[3,17],[5,9],[6,12],[7,19],[10,16],[11,15],[14,18]]]),
    diagram('dodeca','Dodecahedron',
      [[946,131],[1139,271],[1065,497],[828,497],[754,271],[946,198],[999,260],[1075,291],[1032,361],[1026,442],[946,423],[867,442],[861,361],[819,291],[894,260],[973,297],[989,347],[946,378],[904,347],[920,297]],
      [[[0,1],[2,3],[4,13],[5,14],[6,7],[8,9],[10,11],[12,18],[15,19],[16,17]],
       [[0,4],[1,2],[3,11],[5,6],[7,8],[9,10],[12,13],[14,19],[15,16],[17,18]],
       [[0,5],[1,7],[2,9],[3,4],[6,15],[8,16],[10,17],[11,12],[13,14],[18,19]]],['a','b','c']),
    diagram('pyritohedron','Pyritohedron',
      [[0,0],[180,0],[360,0],[360,180],[360,360],[180,360],[0,360],[0,180],
       [60,60],[300,60],[300,300],[60,300],[120,120],[180,120],[240,120],[240,180],[240,240],[180,240],[120,240],[120,180]],
      [[[0,1],[2,9],[3,4],[5,6],[7,19],[8,12],[10,16],[11,18],[13,17],[14,15]],
       [[0,7],[1,5],[2,3],[4,10],[6,11],[8,9],[12,19],[13,14],[15,16],[17,18]],
       [[0,8],[1,2],[3,15],[4,5],[6,7],[9,14],[10,11],[12,13],[16,17],[18,19]]],['a','b','c'])
  ];
  const end=(g,v,w)=>w.reduce((i,x)=>g.next[i][x],v);
  const details={
    petersen:['r5,s2,rs=sr3,r2s=sr,r3s=sr4,r4s=sr2',
      'From an outer vertex, sr moves two spokes along the inner star, so sr = r²s. From an inner vertex, sr advances one spoke on the outside, but r²s advances four.',
      'If s² = e and srs = r², conjugating twice gives r = r⁴. Together with r⁵ = e this forces r = e. Only the two layers survive.'],
    cross:['r4,f2,rf=fr,r2f=fr,rf=fr3',
      'The first two vertical edges respect a one-step shift. Across the crossed pair, the same paths disagree. A single failure rules out this coloring.',
      'Imposing rf = fr and r²f = fr together forces r = r², hence r = e. The two rows survive.'],
    seven2:['r7,s2,r2s=sr,rs=sr4',
      'Each inner red step advances two spokes. Four such steps advance one spoke modulo seven.',
      'Conjugating r by s twice would give r = r⁴. Its order divides both 3 and 7, so r = e. The two layers survive.'],
    seven3:['r7,s2,r3s=sr,rs=sr5',
      'Each inner red step advances three spokes. Five such steps advance one spoke modulo seven.',
      'Conjugating twice gives r = r⁹, so the order of r divides both 8 and 7. Only the two layers survive.'],
    tetra:['a2,b2,c2,abc',
      'Reading a, b, c around a triangle returns to the start at exactly four vertices. Try the same colors from a neighboring vertex. This coloring fails even though another decoration of the skeleton gives A₄.',
      'If abc = e everywhere, then c = ba. Since c² = e, ab = ba. The two independent involutions give V₄. Each resulting vertex collects three of the original twelve.'],
    squares:['r4,s2,(r2s)5,r3s=(r2s)2r',
      'This is a genuine Cayley graph. Put x = r²s. Check x⁵ = e and rx = x²r at all twenty starts. The red cycles have length four.',
      'Because s = r²x, every word reduces to xⁱrʲ with at most 5 × 4 possibilities. The equations hold everywhere and the graph is connected, so at least 20 are needed. The group is C₅ ⋊ C₄ with doubling action.'],
    pyritohedron:['a2,b2,c2,ababc,abcac,abcbc',
      'The long blue edge joins the top and bottom. Follow a pentagon, then repeat its colors from another vertex. The pyritohedron has the same edges and vertices as the dodecahedron, with different face angles.',
      'The first pentagon gives c = (ab)². Since c² = e, c commutes with a and b. The second pentagon reduces to b = e, hence c = e. The third forces a = e.'],
    dodeca:['a2,b2,c2,ababc,abcac,abcbc',
      'All three colors are involutions. Each five-letter word goes around a pentagon from four starts, but fails to close from the other sixteen.',
      'The first pentagon gives c = (ab)², a central involution since (ab)⁴ = e. The second gives ab = cac = a, so b = e and then c = e. The last forces a = e. Try the three pentagons before the involutions instead.']
  };
  for(const g of graphs){
    const [rules,...proof]=details[g.id];
    Object.assign(g,{rules:rules.split(','),proof,valid:g.id==='squares',prompt:(g.id==='squares'?'A Cayley graph for comparison.':'This coloring fails the Cayley test.')+' Select a count to compare starts. Check an equation to impose it everywhere.'});
  }
  function analyze(g,row){
    const pairs=g.next.map((_,i)=>[end(g,i,row.l),end(g,i,row.r)]);
    const pass=[],fail=[];
    pairs.forEach(([x,y],i)=>(x===y?pass:fail).push(i));
    return {pairs,pass,fail};
  }
  function source(g){
    const nodes=g.next.map((next,i)=>({w:[],next,number:i+1})),edges=[];
    nodes.forEach(({next},i)=>g.names.forEach((_,k)=>{
      const c=k+1,j=next[c],two=nodes[j].next[c]===i;
      if(!two||i<j)edges.push({i,j,c,two});
    }));
    return {nodes,edges,full:true,missing:[],home:-1,here:-1,xy:g.xy,shape:g.id};
  }
  // Propagate the image of vertex 1 along every colored edge, checking
  // consistency on revisits. This is stronger than comparing two orders.
  function projection(g,G){
    if(!G.full)return null;
    const map=[0],queue=[0];
    for(const v of queue)for(let c=1;c<=g.names.length;c++){
      const u=g.next[v][c],j=G.nodes[map[v]].next[c];
      if(map[u]===undefined){map[u]=j;queue.push(u)}
      else if(map[u]!==j)return null;
    }
    return queue.length===g.next.length&&new Set(map).size===G.nodes.length?map:null;
  }
  const mysteries=[
    ['twins','The two commutators','ab=b3a,ba=a3b','What changes if you replace both squares in Conjugate squares by cubes?','Q₈',8,
      'The commutators are inverses, so b² = a⁻². This common power is central. Conjugating b² by a gives b⁶ = b², hence b⁴ = e. Similarly a⁴ = e.',
      'Now a² = b² and conjugation inverts the other generator. These are the quaternion relations. The eight vertices distinguish the eight normal forms.'],
    ['swap','Swapped powers','a2=b3,a3=b2','Try dividing the two equations without assuming commutativity.','C₅',5,
      'Compute a³(a²)⁻¹ = b²b⁻³, so a = b⁻¹. Substitution gives b⁵ = e.',
      'Conversely, a generator b of C₅ and its inverse a satisfy both equations.'],
    ['braidflip','One short braid','aba=bab,a2','Can one involution turn a braid into a finite group?','D₃',6,
      'Conjugation by ab takes a to b, so b² = e too. The braid equation now gives (ab)³ = e.',
      'Two reflections of a triangle realize these relations and generate all six symmetries.'],
    ['shared','Three paths to one vertex','a2=b3,(ab)2=a2','A common power hides the relation that reverses a rotation.','Dic₆',12,
      'Cancelling a on the left of abab = a² gives bab = a. Thus conjugating b by a inverts it.',
      'But b³ = a² is fixed by this conjugation. Hence b⁶ = a⁴ = e. With r = b and s = a, these are the Dic₆ relations.'],
    ['doubling','Three doublings','ba=a2b,b3','One generator has no explicit order. How long is its cycle?','C₇ ⋊ C₃',21,
      'Conjugating a by b three times gives a = a⁸, so a⁷ = e. Move every b to the right to get at most 21 words.',
      'On integers modulo 7 let a translate by one and b multiply by two, composing functions right to left. These maps satisfy the relations and generate 21 distinct maps.'],
    ...[3,4,5].map((n,i)=>['hidden'+n,'Hidden triangles '+['I','II','III'][i],'(ab)2,(ab2)3,(abab2)'+n,'Can you find a more familiar generating pair among these words?',['A₄','S₄','A₅'][i],[12,24,60][i],
      'Set x = ab and y = ab². This is a reversible change of generators since b = x⁻¹y and a = xb⁻¹.',
      'The relations become x² = y³ = (xy)'+['³','⁴','⁵'][i]+' = e. These are the triangle relations for the rotations of the '+['tetrahedron','cube','icosahedron'][i]+'. The table verifies the order and isomorphism.'])
  ].map(([id,title,rules,prompt,answer,order,...proof])=>({id,title,rules:rules.split(','),names:['a','b'],prompt,answer,order,proof}));
  return {graphs,end,source,analyze,projection,mysteries};

})();
if(typeof module!=='undefined')module.exports=Studies;
