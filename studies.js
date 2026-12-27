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
  // In Figs. 6 and 9 use r for Wedd's directed k and s for his involution r.
  function wedd(number,title,xy,bridges,cycles){
    return {...diagram('wedd'+number,title,xy,[cycles,bridges]),figure:number,walks:['rs','rs']};
  }
  const circle=(n,r,angle,cx=0,cy=0)=>range(n).map(i=>{
    const t=angle+2*Math.PI*i/n;
    return [cx+r*Math.cos(t),cy+r*Math.sin(t)];
  });
  function hexagons(){
    // Turn by 30° for a flat rim, then reflect to put the outer arrows CCW.
    const xy=circle(6,330,-Math.PI/3);
    for(const [x,y] of circle(3,131,Math.PI*7/6)){
      xy.push(...circle(6,79,Math.PI*5/3,x,y).reverse());
    }
    return xy.map(([x,y])=>[-x,y]);
  }
  function tollSquare(figure,mod,tolls){
    const id='wedd'+figure,title=figure===7?'One toll station':'Four toll stations';
    // Top left, top right, bottom left, bottom right. An orange triangle
    // adds one on the indicated traversal only. Inverses undo the toll.
    const square=diagram(id,title,[[-128,-128],[128,-128],[-128,128],[128,128]],
      [[[0,1],[2,3]],[[0,2],[1,3]]],['r','k']);
    const next=range(4*mod).map(()=>({})),xy=[];
    for(const [v,p] of next.entries())for(const c of [1,2]){
      const i=v%4,j=square.next[i][c],add=tolls.some(([a,b])=>a===i&&b===j);
      const u=j+4*((Math.floor(v/4)+Number(add))%mod);
      p[c]=u;next[u][-c]=v;
    }
    if(mod===2){
      // Two copies of the square, joined by the lifted left edge.
      for(const x of [-155,155]){
        const d=Math.sign(x)*86;
        const y=Math.sign(x)*80;
        xy.push([x,y],[x+d,y],[x,-y],[x+d,-y]);
      }
    }else{
      for(const first of [0,2]){
        const ring=circle(8,first?145:285,0);
        let v=first;
        for(const [x,y] of ring){xy[v]=[x,-y];v=next[v][1]}
      }
    }
    return {id,title,figure,mod,tolls,square,next,xy,names:square.names};
  }
  // Count angular steps counterclockwise, starting on the right.
  // Red advances one position outside, innerStep inside. Blue always
  // changes rings, advancing blueStep positions on either crossing.
  function doubleRing(id,title,n,innerStep,blueStep,offset=0){
    const points=r=>range(n).map(i=>{
      const angle=offset+2*Math.PI*i/n;
      return [r*Math.cos(angle),-r*Math.sin(angle)];
    });
    const xy=[...points(n===16?360:246),...points(n===16?202:114)];
    const next=xy.map((_,i)=>{
      const ring=Math.floor(i/n),step=ring?innerStep:1;
      const move=(layer,d)=>layer*n+(i+n+d)%n;
      return {1:move(ring,step),'-1':move(ring,-step),
        2:move(1-ring,blueStep),'-2':move(1-ring,-blueStep)};
    });
    return {id,title,xy,next,names:['r','s'],blueStep,innerStep};
  }
  function alternatingHexagons(){
    const xy=[245,124].flatMap(r=>circle(6,r,Math.PI/3).reverse());
    const squares=[0,2,4].map(i=>[i,i+1,i+7,i+6]);
    const links=[0,6].flatMap(i=>[[i+1,i+2],[i+3,i+4],[i+5,i]]);
    return diagram('sectors','Three red squares',xy,[squares,links]);
  }
  function tenTriangles(){
    // A reconstruction from the return counts. A vertex is (layer,i,t)
    // in Z₂ × Z₅ × Z₃. The bridge at corner t shifts i by 0, −1 or 1.
    const xy=[],red=[],blue=[];
    for(const layer of [0,1]){
      const centers=circle(5,340-182*layer,0);
      centers.forEach(([x,y],i)=>{
        const v=xy.length;
        xy.push(...circle(3,55,2*Math.PI*i/5+(layer?0:Math.PI),x,y));
        red.push([v,v+1,v+2]);
        if(!layer)[0,-1,1].forEach((d,t)=>blue.push([v+t,15+3*((i+d+5)%5)+t]));
      });
    }
    // Reflect the drawing so a runs counterclockwise in SVG coordinates.
    // Keeping the numbered transitions preserves both example walks.
    for(const point of xy)point[1]*=-1;
    return {...diagram('wedd10','One lap or five?',xy,[red,blue],['a','b']),
      figure:10,walks:['ba2ba2baba','ba2ba']};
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
       [[0,8],[1,2],[3,15],[4,5],[6,7],[9,14],[10,11],[12,13],[16,17],[18,19]]],['a','b','c']),
    wedd(6,'Hexagonal prism',
      [[190,-190],[-190,-190],[-190,190],[190,190],[-144,58],[-144,-58],
       [-28,-58],[-28,58],[28,58],[28,-58],[144,-58],[144,58]],
      [[0,10],[1,5],[2,4],[3,11],[6,9],[7,8]],range(3).map(i=>range(4).map(j=>4*i+j))),
    tollSquare(7,2,[[2,0]]),
    tollSquare(8,4,[[2,0],[3,1],[0,1],[3,2]]),
    wedd(9,'Truncated octahedron',hexagons(),
      [[0,17],[1,16],[2,21],[3,20],[4,7],[5,6],[11,12],[10,13],[14,23],[15,22],[8,19],[9,18]],
      range(4).map(i=>range(6).map(j=>6*i+j))),
    tenTriangles(),
    doubleRing('octagram','Octagon and inner star',8,3,1,Math.PI/8),
    doubleRing('petals','Eight petals',8,-1,1),
    doubleRing('weave3','Crossing rings · step 3',16,-1,3),
    doubleRing('weave2','Crossing rings · step 2',16,-1,2),
    alternatingHexagons(),
    doubleRing('spokes3','Sixteen spokes · step 3',16,3,0),
    doubleRing('spokes5','Sixteen spokes · step 5',16,5,0)
  ];
  const end=(g,v,w)=>w.reduce((i,x)=>g.next[i][x],v);
  const details={
    octagram:['r8,s8,s2=r2,s2=r6,sr=r3s',
      'Two blue steps advance two positions on either ring. Two red steps advance two outside but six inside. From the inside, six red steps advance eighteen positions, the same as two.',
      'Equating r² and r⁶ forces r⁴ = e. Now s² = r² and s reverses r. This gives Q₈, with opposite vertices of each octagon identified.'],
    petals:['r8,s8,s2=r2,s2=r6,sr=r7s',
      'Blue always advances one position and changes rings. Two red steps agree with two blue steps outside. Inside, red runs backward, so it takes six red steps to match two blue ones.',
      'The two equations for s² force r⁴ = e. The remaining rules give s² = r² and sr = r⁻¹s, the quaternion group Q₈.'],
    weave3:['r16,s16,s2=r6,s2=r10,sr=r15s',
      'Blue advances three positions per crossing. Two crossings advance six. That takes six red steps outside and ten inside, where red runs backward.',
      'The two descriptions of s² force r⁴ = e. Then s² = r², and s reverses r. The resulting group is Q₈. Each vertex collects four starts.'],
    weave2:['r16,s8,s2=r4,s2=r12,sr=r15s',
      'Blue advances two positions per crossing. Two crossings advance four. That takes four red steps outside but twelve inside.',
      'Equating r⁴ and r¹² forces r⁸ = e. Now s² = r⁴ and s reverses r. This gives Q₁₆, with opposite vertices identified.'],
    sectors:['r4,s2,(rs)2,(rs)3',
      'Start at vertex 1 and alternate red and blue around the outer hexagon. Now start at vertex 2. The same colors take you around a square instead.',
      'Imposing both return times gives rs = e. Since s² = e, both colors act by the same flip. Six vertices merge into each vertex of C₂.'],
    spokes3:['r16,s2,sr=r3s,sr=r11s',
      'From the outside, a blue step followed by red advances three spokes. Starting inside, try eleven red steps before crossing. They advance 33 spokes, equivalent to one.',
      'Imposing both equations gives r⁸ = e. Conjugation by s now cubes r. The group is SD₈ of order 16, with opposite spokes identified.'],
    spokes5:['r16,s2,sr=r5s,sr=r13s',
      'From the outside, a blue step followed by red advances five spokes. Inside, thirteen red steps advance 65 spokes, equivalent to one.',
      'Imposing both equations gives r⁸ = e. Conjugation by s now raises r to its fifth power. The group is SA₈ of order 16, with opposite spokes identified.'],
    wedd6:['r4,s2,(rs)2,(rs)3',
      'Take a red step followed by a blue step. From vertex 2 this pair returns you home after two repetitions. From vertex 1 it takes three. Each behavior occurs at six vertices.',
      'Imposing both (rs)² = e and (rs)³ = e forces rs = e. Then r = s, since s² = e. Both colors now swap the same two vertices, giving C₂.'],
    wedd7:['r2,k4,k2,(rk)2',
      'A state is a corner and a bean count. The orange triangle adds a bean only when you travel upward on the left. Two beans reset the count to zero.',
      'Start at 1 with zero beans and take two blue steps. You return to 1 with one bean. At 2 the same steps return you to 2 with zero beans. Thus k² fixes only half the states.',
      'Imposing k² = e merges the two counts at each corner. The two commuting flips of the square give V₄.'],
    wedd8:['r8,k8,rkrk3,r2=k2',
      'Each orange triangle adds one bean in its pointing direction. Four beans reset the count to zero. The square has four corners, each with four possible counts.',
      'Trace rkrk³ from 1. The counts after each step are 1, 1, 2, 3, 3, 0. From 2 they are 0, 0, 0, 1, 1, 2. Both walks return to their corners, but only the first restores the count.',
      'Both r² and k² add one bean. Imposing rkrk³ = e everywhere identifies counts two apart. Algebraically, r² = k² is central and rkr⁻¹ = k⁻⁵. Conjugating k² gives k² = k⁻¹⁰. With k⁸ = e this forces k⁴ = e. Now r inverts k and shares its square, giving Q₈.'],
    wedd9:['r6,s2,(rs)2,(rs)3',
      'The red arrows form four hexagons. Repeat a red step followed by a blue step. Starting at vertex 1 takes you around a square. Starting at vertex 2 takes you around a hexagon. Twelve starts give each result.',
      'The two return times force rs = e when imposed everywhere. With s² = e this gives r = s. Both colors swap the two vertices of C₂.'],
    wedd10:['a3,b2,ba2ba2baba,(ba2ba)5',
      'The red arrows a trace triangles. Each blue edge b swaps two vertices. Trace ba²ba²baba from vertex 2. It closes in one pass at this corner of each triangle. From vertex 1 it visits all five outer triangles before returning.',
      'Set x = ba²ba. From any start the 30 words xⁱaʲbᵐ with 0 ≤ i < 5, 0 ≤ j < 3 and 0 ≤ m < 2 reach distinct vertices. Their return times are 1, 2, 3, 5 and 6 with counts 1, 5, 10, 4 and 10, matching Wedd’s second clue. Different words reaching the same vertex can have different return times.',
      'Let u = ba²b. Since a³ = b² = e, we have u³ = e. Imposing ba²ba²baba = e everywhere gives ua²u⁻¹a = e, so u commutes with a.',
      'Now (ua)³ = e. The last equation says (ua)⁵ = e, so ua = e. Thus b commutes with a. The two independent moves of orders 3 and 2 give C₆. Each vertex collects five corresponding corners.'],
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
    if(g.mod)g.prompt='Follow an orange triangle to add a bean. At '+g.mod+' beans the count resets. Trace from corners 1 and 2. Do both the corner and the count return?';
    else if(g.figure)g.prompt='Try vertices 1 and 2. How many times must you repeat the same walk to get back? Select a count to compare starts.';
  }
  // Follow a whole word repeatedly, recording only the end of each pass.
  function orbit(g,start,word){
    const path=[start];
    do{path.push(end(g,path.at(-1),word))}while(path.at(-1)!==start);
    return path;
  }
  function analyze(g,row){
    const pairs=g.next.map((_,i)=>[end(g,i,row.l),end(g,i,row.r)]);
    const pass=[],fail=[];
    pairs.forEach(([x,y],i)=>(x===y?pass:fail).push(i));
    return {pairs,pass,fail};
  }
  function source(g){
    const nodes=g.next.map((next,i)=>({w:[],next,number:g.mod?(i%4+1)+'·'+Math.floor(i/4):i+1})),edges=[];
    nodes.forEach(({next},i)=>g.names.forEach((_,k)=>{
      const c=k+1,j=next[c],two=nodes[j].next[c]===i;
      if(!two||i<j)edges.push({i,j,c,two});
    }));
    if(g.blueStep&&g.innerStep===-1)for(const e of edges){
      if(e.c===2)e.curve=g.blueStep===3?130:80;
    }
    return {nodes,edges,full:true,missing:[],home:-1,here:-1,xy:g.xy,shape:g.id,
      roundRings:g.id==='sectors'||g.innerStep===-1,roundOuter:g.blueStep===0};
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
  return {graphs,end,orbit,source,analyze,projection,mysteries};

})();
if(typeof module!=='undefined')module.exports=Studies;
