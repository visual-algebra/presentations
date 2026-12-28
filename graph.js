// Layout is separate from the algebra. Coordinates never determine equality.
const Diagram=(()=>{
  const triples=typeof module==='undefined'?Triples:require('./triples');
  const portraits=typeof module==='undefined'?Portraits:require('./portraits');
  const colors=['','#df2621','#163ff1','#259403'], tau=2*Math.PI;
  let rtl=false,identity='e';
  const xy=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];
  function orbit(nodes,g,i=0){
    const out=[];
    while(i!==undefined&&!out.includes(i)){out.push(i);i=nodes[i].next[g]}
    return i===out[0]?out:[];
  }
  // Independent generators of coprime orders. Only the placement changes.
  function layouts(G){
    const P=G.nodes,N=P.length;
    if(G.shape==='heisenberg')return ['Triangles','Center'];
    if(G.sites&&G.shape==='octahedral')return ['Octagon','Hexagon','Square','3D'];
    if(!G.full||G.xy||G.rank!==2)return [];
    const n=orbit(P,1).length,m=orbit(P,2).length;
    if(n*m!==N||Math.min(n,m)<2||P[P[0].next[1]].next[2]!==P[P[0].next[2]].next[1])return [];
    if(n===6&&m===2)return ['Rows','Rings'];
    // Only coprime periods yield a single cycle through all mn sites.
    for(let d=2;d<=Math.min(n,m);d++)if(n%d===0&&m%d===0)return [];
    if(n===2&&m===3)return ['Rings','Circle','Grid'];
    if(n===3&&m===4)return ['Grid','Circle','Rings'];
    return n>=m&&m<=5?['Rings','Circle','Grid']:[];
  }
  function layout(G){
    const {nodes:P,edges:E,full}=G,N=P.length;
    for(const p of P){delete p.grid;delete p.cycle;delete p.rim;delete p.layer;delete p.solid;delete p.product;delete p.star;delete p.normal}
    const put=(i,x,y,r=21)=>Object.assign(P[i],{x,y,r});
    const ring=(ids,R,r,offset=0)=>ids.forEach((i,j)=>put(i,...xy(R,offset-tau*j/ids.length),r));
    const n=orbit(P,1).length,m=orbit(P,2).length;
    const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    // Fix one face of a spherical triangle group, then relax its interior.
    function polyhedron(g){
      if(!g){
        // Two directed cycles meet at each vertex. Their alternating
        // squares close in one of the two orientations of generator b.
        const closes=b=>[1,b,1,b].reduce((v,c)=>P[v].next[c],0)===0;
        if(!closes(2)&&!closes(-2))return false;
        return embed(orbit(P,n>m?1:2),[1,-1,2,-2]);
      }
      const boundary=[];
      let i=0;
      do{
        boundary.push(i);i=P[i].next[g];boundary.push(i);i=P[i].next[3-g];
      }while(i&&boundary.length<=10);
      if(i||new Set(boundary).size!==boundary.length)return false;
      const k=boundary.length/2;
      const turn=g===1?m:n;
      if(![[3,3,12],[3,4,24],[4,3,24],[3,5,60],[5,3,60]].some(([a,b,h])=>turn===a&&k===b&&h===N))return false;
      return embed(boundary,[g,3-g,g-3]);
    }
    function embed(boundary,steps){
      P.forEach(p=>p.solid=true);
      const border=new Set(boundary);
      if(boundary.length>=6)for(const v of border)P[v].rim=true;
      P.forEach((_,i)=>put(i,0,0));
      ring(boundary,260,19,Math.PI/boundary.length);
      for(let iter=0;iter<300;iter++)for(const [j,p] of P.entries())if(!border.has(j)){
        const vs=steps.map(c=>P[p.next[c]]);
        for(const key of ['x','y'])p[key]=vs.reduce((a,v)=>a+v[key],0)/vs.length;
      }
      const radii=P.map(p=>Math.round(Math.hypot(p.x,p.y)));
      const bands=[...new Set(radii)].sort((a,b)=>a-b);
      P.forEach((p,i)=>{
        const j=bands.indexOf(radii[i]),r=(j+1.5)*300/(bands.length+.5);
        put(i,...xy(r,Math.atan2(p.y,p.x)),N>30?13:N>12?21:25);
      });
      return true;
    }
    // Left multiplication by a rotates six octagons simultaneously.
    // Each row gives a coset representative, radius and offset in eighth-turns.
    function binaryOctahedral(){
      if(N!==48||n!==8||![3,4,6].includes(m))return false;
      const walk=(i,w)=>w.reduce((v,c)=>P[v].next[c],i);
      const z=walk(0,[1,1,1,1]);
      if(walk(0,Array(m===4?3:2).fill([1,2]).flat())!==z||
        (m!==3&&walk(0,Array(m/2).fill(2))!==z))return false;
      const rows=m===4?
        [[[2],448,2.931],[[2,1],356,3.078],[[2,-1],264,2.087],[[2,1,1],172,3.975],[[2,1,1,2],80,.33]]:
        m===3?
        [[[2],448,.339],[[-2],356,-.698],[[2,-1],264,.97],[[-2,1],80,6.28],[[2,-1,2],172,1.537]]:
        [[[2],448,.171],[[-2],356,5.283],[[2,-1],264,5.994],[[-2,1],172,6.259],[[2,-1,2],80,5.903]];
      const red=orbit(P,1);
      const sites=[[[],540,0],...rows].flatMap(([w,R,t])=>red.map((v,j)=>[walk(v,w),R,t+j]));
      if(new Set(sites.map(s=>s[0])).size!==N)return false;
      red.forEach((v,j)=>P[v].normal=Array(j).fill(1));
      for(const [v,R,t] of sites){
        // Turn the innermost octagon slightly so the curved blue chords
        // cross the opposite red arcs halfway between their endpoints.
        const turn=R===80?({6:.15,4:-.15,3:0})[m]:0;
        put(v,...xy(R,-tau*t/8+turn),R===80?21:24);
        P[v].solid=true;
        P[v].cycle=1;
      }
      for(const e of E){
        const radius=i=>Math.round(Math.hypot(P[i].x,P[i].y));
        if(e.c===2&&radius(e.i)+radius(e.j)===252)e.bend=28;
        else e.bend=0;
      }
      return true;
    }
    function finite(){
      if(binaryOctahedral())return;
      if(N===1){put(0,0,0,32);return}
      if(N===2){put(0,-90,0,26);put(1,90,0,26);return}
      if(N===4&&n===4&&m===2){
        ring([0,P[0].next[1],P[0].next[2]],173,25,-Math.PI/2);
        put(P[0].next[-1],0,0,25);
        P.forEach(p=>p.solid=true);
        return;
      }
      // Antiprisms with the long zigzag as the first generator.
      if(n===N&&m===N/2&&m>=3&&P[P[0].next[1]].next[1]===P[0].next[2]){
        const ids=orbit(P,2);
        ring(ids,Math.max(200,m*12+94),23);
        ring(ids.map(i=>P[i].next[1]),Math.max(96,m*12),23,-tau/N);
        P.forEach(p=>p.cycle=2);
        return;
      }
      // Arrange the right b-edges by the words a^i b^j. Check the
      // complete action so the same views work for typed presentations.
      const layers=N/n;
      if(((n===4||n===5)&&layers===4&&m===4)||(n===9&&layers===3&&(m===3||m===9))||(n===6&&layers===2&&(m===2||m===6)&&G.style!=='Rings')){
        const rows=[orbit(P,1)];
        while(rows.length<layers)rows.push(rows.at(-1).map(v=>P[v].next[2]));
        const step=rows[1].indexOf(P[rows[1][0]].next[1]);
        // If b has been shifted by a power of a, distribute the closing
        // offset over the layers so even that version has short blue edges.
        const shift=rows[0].indexOf(P[rows.at(-1)[0]].next[2]);
        const turn=!shift?0:shift===layers?1:shift===n-layers?-1:0;
        const validStep=n===5?step===2:step===1||(n===4&&step===3)||(n===9&&step===4);
        if(validStep&&(shift===0||turn)&&new Set(rows.flat()).size===N&&
          rows.every((row,j)=>row.every((v,i)=>P[v].next[1]===row[(i+step**j)%n]))){
          rows.forEach((row,j)=>{
            if(step===2)ring(row,329-82*j,23,-tau*.25/5);
            else if(step===4||turn)ring(row,(n===6?[215,110]:[289,117,203])[j],23,-turn*j*tau/n);
            row.forEach((v,i)=>{
              if(step===2){
                P[v].product='affine';P[v].layer=j;
              }else if(step===4||turn){
                if(!j||step===1)P[v].cycle=1;
                P[v].product='rings';
                P[v].wrap=j===0&&n===9?(turn?turn*19:76):0;
              }else{
                const gap=n===4?92:104;
                put(v,(i-(n-1)/2)*gap,(j-(m-1)/2)*(n===6?260:n===9?216:92),23);
                P[v].grid=true;P[v].product=n===4?'square':'tall';
              }
              P[v].normal=Array(i).fill(1).concat(Array(j).fill(2));
            });
          });
          return;
        }
      }
      const choices=layouts(G);
      // In a prime-power cycle the blue generator can advance one layer
      // at a time, returning one red step further around after a full turn.
      const root=Number.isInteger(layers)&&layers>=2&&layers<=5&&n>=3&&m===N&&
        orbit(P,2)[layers]===P[0].next[1];
      const concentric=choices.length&&(choices.includes(G.style)?G.style:choices[0])==='Rings';
      if(root||concentric&&(m>2||n>12)){
        let row=orbit(P,1);
        for(let j=0;j<layers;j++){
          ring(row,Math.max(93,12*n)+85*(layers-j-1),23,root?-tau*j/N:0);
          row.forEach((v,i)=>{
            P[v].cycle=1;
            P[v].normal=Array(i).fill(1).concat(Array(j).fill(2));
            P[v].product=n===2?'pairs':'rings';
            P[v].wrap=layers>2&&j===layers-1?(root?-60:Math.max(78,36*(layers-1))):0;
          });
          row=row.map(i=>P[i].next[2]);
        }
        return;
      }
      if(choices.length){
        const style=choices.includes(G.style)?G.style:choices[0];
        if(style!=='Rings'){
          orbit(P,2).forEach((v,j)=>orbit(P,1,v).forEach((u,i)=>{
            if(style==='Grid'){put(u,120*i,-120*j,23);P[u].grid=true}
            else put(u,...xy(210,-tau*(i/n+j/m)),24);
          }));
          return;
        }
      }
      if((n===2&&m>=3||m===2&&n>=3)&&polyhedron(n===2?1:2))return;
      if(Math.min(n,m)===3&&({3:12,4:24,5:60})[Math.max(n,m)]===N&&polyhedron(0))return;
      if(n===2&&m===2){
        const ids=[0];while(ids.length<N)ids.push(P[ids.at(-1)].next[ids.length%2?1:2]);
        ring(ids,185,Math.min(25,460/N),Math.PI/N);return;
      }
      const g=n>=m?1:2,h=3-g,a=orbit(P,g),k=a.length;
      // The two order-24 stages of Dic₆. Use the actual permutation of
      // each coset so that, for example, multiplication by s² advances
      // three places on the 12-cycle in the second diagram.
      if(N===24&&n===6&&m===4&&P[P[P[0].next[1]].next[2]].next[1]===P[0].next[2]){
        let row=a;
        for(const [j,R] of [332,250,168,86].entries()){
          ring(row,R,25);
          row.forEach((v,i)=>{
            P[v].cycle=1;P[v].layer=j;
            P[v].normal=Array(i).fill(1).concat(Array(j).fill(2));
          });
          row=row.map(i=>P[i].next[2]);
        }
        return;
      }
      if(N===24&&n===12&&m===8&&P[P[0].next[2]].next[2]===a[3]){
        const inner=a.map(i=>P[i].next[2]);
        ring(a,235,23);ring(inner,132,21,-Math.PI/4);
        a.forEach((v,i)=>{
          P[v].cycle=1;P[v].normal=Array(i).fill(1);
          P[inner[i]].normal=P[v].normal.concat(2);
        });
        return;
      }
      if(k===N){
        ring(a,185,Math.min(26,460/N),-Math.PI/2);
        P.forEach(p=>p.cycle=g);return;
      }
      // With b a b⁻¹ = a⁵ or a⁷ the inner star has opposite orientations.
      const conjugate=P[P[P[0].next[2]].next[1]].next[-2];
      if(N===24&&n===12&&[5,7].includes(a.indexOf(conjugate))){
        const inner=a.map(i=>P[i].next[2]);
        ring(a,288,20);ring(inner,157,20);
        a.forEach((v,i)=>{
          P[v].cycle=1;P[v].normal=Array(i).fill(1);
          P[inner[i]].normal=Array(i).fill(1).concat(2);
          P[inner[i]].star=true;
        });
        return;
      }
      if(k*2===N){
        ring(a,215,Math.min(25,520/k));ring(a.map(i=>P[i].next[h]),110,Math.min(24,245/k));
        P.forEach(p=>p.cycle=g);return;
      }
      if(P[P[0].next[1]].next[2]===P[P[0].next[2]].next[1]&&n*m===N){
        orbit(P,2).forEach((v,j)=>orbit(P,1,v).forEach((u,i)=>{
          put(u,120*i,-120*j,23);P[u].grid=true;
        }));return;
      }
      if(k*3===N&&orbit(P,h).length===3){
        let row=a;
        for(const R of [305,210,115]){
          ring(row,R,Math.min(20,260/k));
          row.forEach(i=>{P[i].band=R;P[i].cycle=g});
          row=row.map(i=>P[i].next[h]);
        }
        return;
      }
      const used=new Set();let j=0;
      for(const [i,p] of P.entries())if(!used.has(i)){
        const ids=orbit(P,g,i);
        ids.forEach((u,l)=>{used.add(u);put(u,l*84,j*108,19)});j++;
      }
    }
    const treeStep=202;
    function tree(verticalStep=treeStep){
      // Matching directions keep the same color and reading direction
      // throughout the free tree. Outer levels become points.
      for(const [i,p] of P.entries()){
        let x=0,y=0;
        p.local.forEach((c,j)=>{
          const scale=Math.sign(c)*.426**j;
          if(Math.abs(c)===1)x+=treeStep*scale;
          else y-=verticalStep*scale;
        });
        put(i,x,y,[26,23,18,5.1,2.7,1.5][p.local.length]||1.5);
        p.tree=true;
      }
    }
    // Consecutive colors bound regular 2m-gons. Reflect the three
    // incident directions across each traversed edge. This is exact on
    // the honeycomb and gives a planar starting point for open faces.
    function mirrors(){
      const angles=G.periods.map(m=>m?Math.PI*(1-1/m):0);
      const gap=(tau-angles.reduce((a,b)=>a+b))/Math.max(1,angles.filter(x=>!x).length);
      const rays=[0,angles[0]||gap,(angles[0]||gap)+(angles[1]||gap)];
      for(const [i,p] of P.entries()){
        let x=0,y=0,turn=0,sign=1;
        for(const c of p.local){
          const a=sign*rays[Math.abs(c)-1];
          x+=92*Math.cos(turn+a);y+=92*Math.sin(turn+a);
          turn+=2*a+Math.PI;sign=-sign;
        }
        put(i,x,y,21);
        p.rays=rays.map(a=>turn+sign*a);
      }
    }
    function spread(){
      // A bounded relaxation for irregular neighborhoods. Begin in a
      // deterministic breadth-first layout with the two signed axes.
      const count=Math.min(160,Math.ceil(2400000/(N*N)));
      // Preserve the wider starting layout for irregular quotients only.
      if(G.periods)mirrors();else tree(156);
      for(const [i,p] of P.entries()){
        p.tree=false;p.r=N>200?5:N>85?10:p.local.length>2?12:19;
        p.x+=Math.cos(i*4.2)*.1;p.y+=Math.sin(i*4.2)*.1;
      }
      put(0,0,0,N>85?13:22);
      for(let j=0;j<count;j++){
        for(const p of P){p.dx=-p.x*.018;p.dy=-p.y*.035}
        for(let i=0;i<N;i++)for(let l=i+1;l<N;l++){
          const p=P[i],q=P[l],dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy+.01;
          const t=25000/d2/Math.sqrt(d2);
          p.dx-=dx*t;p.dy-=dy*t;q.dx+=dx*t;q.dy+=dy*t;
        }
        for(const e of E){
          const p=P[e.i],q=P[e.j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,t=(d-69)*.26/d;
          p.dx+=t*dx;p.dy+=t*dy;q.dx-=t*dx;q.dy-=t*dy;
        }
        for(const p of P.slice(1)){
          const t=Math.min(.6,(14-13*j/count)/(Math.hypot(p.dx,p.dy)||1));
          p.x+=p.dx*t;p.y+=p.dy*t;
        }
      }
    }
    // Generalized Petersen G(24,5). Verify the full marked action so
    // unrelated groups of order 48 keep their own layouts. Index mod 8
    // agrees with the rim and spokes of the DQ₈ quotient.
    function pauliCover(){
      if(N!==48||!full)return false;
      const outer=[0];
      for(let i=1;i<24;i++)outer.push(P[outer[i-1]].next[i%2?2:1]);
      const inner=outer.map(v=>P[v].next[3]);
      if(new Set([...outer,...inner]).size!==48)return false;
      for(let i=0;i<24;i++){
        const c=i%2?1:2;
        for(const [v,w,k] of [[outer[i],outer[(i+1)%24],c],
          [inner[i],inner[(i+5)%24],c],[outer[i],inner[i],3]]){
          if(P[v].next[k]!==w||P[w].next[k]!==v)return false;
        }
      }
      ring(outer,420,28);ring(inner,305,28);
      outer.forEach(v=>P[v].rim=true);
      P.forEach(p=>p.solid=true);
      return true;
    }
    if(!G.xy&&G.rank===2)triples.placePair(G);
    if(G.sites){
      G.xy=triples.project(G);
      const r={cube:24,nauru:28,permutahedron:32,octahedral:G.depth?20:27}[G.shape]||23;
      G.xy.forEach(([x,y],i)=>put(i,x,y,r));
      if(['affineSeven','affineReverse','linearThree','linearThreeProduct','binaryIcosahedral','binaryIcosahedralProduct'].includes(G.shape)){
        P.forEach(p=>p.cycle=1);
        orbit(P,1).forEach((v,i)=>P[v].normal=Array(i).fill(1));
      }
      if(['quaternionNine','Q8rtC9'].includes(G.shape)){
        P.forEach(p=>p.cycle=G.rank);
        for(const e of E)if(e.c!==G.rank){
          const a=P[e.i],b=P[e.j],d=Math.hypot(a.x-b.x,a.y-b.y);
          if(d>100)e.curve=(e.c===1?1:-1)*Math.min(155,d*.38);
        }
      }
      if(G.shape==='heisenberg')for(const [i,v] of G.sites.entries()){
        const word=Array(v%3).fill(1).concat(Array(Math.floor(v/3)%3).fill(2),Array(Math.floor(v/9)).fill(3));
        P[i].central=true;P[i].normal=word;
      }
      if(['DQ8','DQ16','prism8','prism12'].includes(G.shape)){
        const outer=Math.hypot(P[0].x,P[0].y);
        P.forEach(p=>p.rim=Math.abs(Math.hypot(p.x,p.y)-outer)<.01);
      }
      if(['C6xV4','C8xV4','D3xV4'].includes(G.shape)||G.shape.startsWith('dq16')&&orbit(P,1).length===8)P.forEach(p=>p.cycle=1);
      // In the Pauli group all fourth-order generators share a square.
      // Count it only once when writing a positive-power normal form.
      const lengths=G.rank===3?[1,2,3].map(c=>orbit(P,c).length):[];
      if(G.rank===3&&G.shape.startsWith('dq')&&lengths[0]>=4)lengths[1]=lengths[2]=2;
      if(lengths.reduce((a,b)=>a*b,1)===N){
        const forms=new Map();
        orbit(P,1).forEach((x,a)=>orbit(P,2,x).slice(0,lengths[1]).forEach((y,b)=>
          orbit(P,3,y).slice(0,lengths[2]).forEach((z,c)=>
            forms.set(z,Array(a).fill(1).concat(Array(b).fill(2),Array(c).fill(3))))));
        if(forms.size===N)forms.forEach((w,i)=>P[i].normal=w);
      }else if(G.shape==='binaryTriangle'){
        // Keep a and b visible and use powers of c around the outer ring.
        orbit(P,3).forEach((v,i)=>{
          const w=Array(i).fill(3);
          P[v].normal=w;
          P[P[v].next[1]].normal=i===1?[2]:w.concat(1);
        });
        P.forEach(p=>p.cycle=3);
      }
    }else if(G.xy){
      G.xy.forEach(([x,y],i)=>{
        put(i,x,y,N===20?14:N===12?17:22);
        if(G.roundRings||(G.roundOuter&&i<N/2))P[i].rim=true;
      });
    }else if(G.rank===1){
      if(full){
        if(N<=2)finite();
        else {
          const ids=orbit(P,1);
          ring(ids,Math.max(174,N*10),24);
          ids.forEach((v,i)=>{P[v].cycle=1;P[v].normal=Array(i).fill(1)});
        }
      }else P.forEach((p,i)=>put(i,Math.sign(p.local[0]||0)*p.local.length*96,0,25));
    }else if(G.rank===3){
      if(full){
        if(N<=2)finite();
        else if(!pauliCover())ring(P.map((_,i)=>i),174,24,-Math.PI/2);
      }else if(G.periods?.every(m=>m===3))mirrors();
      else if(G.kind==='tree3'){
        put(0,0,0,23);
        function branch(i,theta,angle,depth){
          const children=[...new Set(Object.values(P[i].next))].filter(j=>P[j].local.length===depth);
          children.forEach((j,k)=>{
            const t=theta+angle*((k+.5)/children.length-.5);
            const [x,y]=xy([0,151,72,27][depth],t);
            put(j,P[i].x+x,P[i].y+y,[0,19,11,3.6][depth]);
            P[j].ray=t;
            branch(j,t,depth===1?3.15:2.6,depth+1);
          });
        }
        branch(0,Math.PI/2,tau,1);
      }else spread();
    }else if(full)finite();
    else if(G.kind==='free'&&G.orders.every(x=>!x))tree();
    else if(n===2&&m===2){
      P.forEach((p,i)=>put(i,(p.local[0]===2?-1:1)*p.local.length*90,0,23));
    }else if(n===1||m===1){
      P.forEach((p,i)=>put(i,Math.sign(p.local[0]||1)*p.local.length*110,0,23));
    }else if(G.kind==='abelian'&&P.every(p=>{
      const a=p.next[1],b=p.next[2];
      return a===undefined||b===undefined||P[a].next[2]===P[b].next[1];
    })){
      P.forEach((p,i)=>put(i,p.local.reduce((x,c)=>x+(Math.abs(c)===1?c:0),0)*104,
        p.local.reduce((x,c)=>x+(Math.abs(c)===2?-c/2:0),0)*90,21));
    }else spread();
    if(G.depth)return {x:0,y:0,width:1010,height:1010};
    if(G.rank===1&&full&&N>=3){
      const span=2*(Math.max(174,N*10)+47);
      return {x:0,y:0,width:span,height:span};
    }
    for(const [i,p] of P.entries()){
      for(let j=0;j<i;j++){
        const q=P[j],d=dist(p,q);
        if(!p.tree){p.r=Math.min(p.r,d*.39);q.r=Math.min(q.r,d*.39)}
      }
    }
    const bounds=P.reduce((b,p,i)=>{
      const gap=p.r+((p.next[1]===i||p.next[2]===i||p.next[3]===i)?88:p.tree?[0,0,50,35,26,18][G.radius]:p.grid?70:full?23:45);
      return [Math.min(b[0],p.x-gap),Math.min(b[1],p.y-gap),Math.max(b[2],p.x+gap),Math.max(b[3],p.y+gap)];
    },[Infinity,Infinity,-Infinity,-Infinity]);
    const [x,y,X,Y]=bounds;
    return {x:(x+X)/2,y:(y+Y)/2,width:Math.max(X-x,330),height:Math.max(Y-y,280)};
  }
  const rnd=v=>Math.round(v*100)/100;
  function path(d,c,width,dash=false){
    return '<path d="'+d+'" stroke="'+colors[c]+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" '+(dash?'stroke-dasharray="'+width*1.45+' '+width*2+'" opacity=".63"':'')+'/>';
  }
  function arrow(x,y,t,s,c){
    return '<path d="M0 0 L-'+s+' -'+s*.48+' L-'+s*.78+' 0 L-'+s+' '+s*.48+' Z" transform="translate('+rnd(x)+' '+rnd(y)+') rotate('+rnd(t*360/tau)+')" fill="'+colors[c]+'"/>';
  }
  function line(p,q,c,two,bend=0,dash=false,tip=0,mini=false){
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
    if(d<.01)return '';
    const mx=(q.x+p.x)/2-dy*bend/d,my=(q.y+p.y)/2+dx*bend/d;
    const a=Math.atan2(my-p.y,mx-p.x),b=Math.atan2(q.y-my,q.x-mx);
    const x=rnd(q.x-(q.r+.8)*Math.cos(b)),y=rnd(q.y-(q.r+.8)*Math.sin(b));
    const w=Math.min(2.7,Math.max(.7,d*.063),dash?1.7:3);
    const D='M'+rnd(p.x+(p.r+.8)*Math.cos(a))+' '+rnd(p.y+(p.r+.8)*Math.sin(a))+' Q'+rnd(mx)+' '+rnd(my)+' '+x+' '+y;
    if(mini&&!two){
      // Center thumbnail arrows on the visible segment, away from the dots.
      const sx=p.x+(p.r+.8)*Math.cos(a),sy=p.y+(p.r+.8)*Math.sin(a);
      const len=Math.hypot(x-sx,y-sy),size=Math.min(tip,len*.85);
      const t=Math.atan2(y-sy,x-sx);
      return path(D,c,w,dash)+arrow((sx+2*mx+x)/4+.48*size*Math.cos(t),
        (sy+2*my+y)/4+.48*size*Math.sin(t),t,size,c);
    }
    return path(D,c,w,dash)+(two?'':arrow(x,y,b,tip||Math.min(w*3.65,Math.max(2,(d-p.r-q.r)*.48)),c));
  }
  function loop(p,c,rank,mini=false){
    const sign=c===1?1:-1,r=p.r,x=p.x,y=p.y;
    const d='M'+(x+r*.68)+' '+(y-sign*r*.74)+' C'+(x+r*2.9)+' '+(y-sign*r*3.6)+' '+(x-r*2.9)+' '+(y-sign*r*3.6)+' '+(x-r*.68)+' '+(y-sign*r*.74);
    const content=path(d,c,2.7)+arrow(x-r*.68,y-sign*r*.74,sign*.91,mini?24:10,c);
    return rank===3?'<g transform="rotate('+[0,0,-60,60][c]+' '+x+' '+y+')">'+content+'</g>':content;
  }
  // Verify the marked action before using the two aligned cosets.
  // This also works in free play and avoids guessing from the order alone.
  function alignedRings(G){
    const P=G.nodes,n=P.length/2;
    if(!G.full||G.xy||G.rank!==2||P[0].cycle!==1||n<3||n>16||!Number.isInteger(n))return false;
    const outer=orbit(P,1),inner=outer.map(i=>P[i].next[2]);
    if(outer.length!==n||new Set([...outer,...inner]).size!==2*n)return false;
    const shift=P[inner[0]].next[2]===0?0:n/2;
    if(!Number.isInteger(shift))return false;
    const step=P[inner[0]].next[1]===inner[1]?1:-1;
    if(!inner.every((v,k)=>P[v].next[1]===inner[(k+n+step)%n]&&P[v].next[2]===outer[(k+shift)%n]))return false;
    if(shift===0||shift===n/2&&step===-1)outer.forEach((v,k)=>{
      // Keep shortest paths intact for the walk and collapse animations.
      P[v].normal=Array(k).fill(1);
      P[inner[k]].normal=P[v].normal.concat(2);
    });
    return true;
  }
  function vertexLabel(p,names,home=false){
    if(home)return identity;
    const w=p.normal||Algebra.reduce(p.w);
    if(!w.length)return identity;
    return Algebra.format(rtl?w.slice().reverse():w,p.central?names.concat('c'):names);
  }
  function preview(G,names){return draw(G,names,false,true)}
  function ringArc(p,q,c,tip,mini,two,angle){
    const R=Math.hypot(p.x,p.y),sign=Math.sign(p.x*q.y-p.y*q.x);
    const t=Math.atan2(q.y,q.x)-sign*2*Math.asin((q.r+2)/(2*R));
    const [x,y]=xy(R,t);
    const d=path('M'+p.x+' '+p.y+' A'+R+' '+R+' 0 0 '+Number(sign>0)+' '+x+' '+y,c,3);
    if(two)return d;
    tip=Math.min(tip,.88*(R*angle-p.r-q.r));
    const theta=mini?Math.atan2(q.y,q.x)-sign*(angle/2-tip*.48/R):t;
    return d+arrow(R*Math.cos(theta),R*Math.sin(theta),theta+sign*(Math.PI/2-tip*.35/R),tip,c);
  }
  function draw(G,names,labels=true,mini=false){
    const {nodes:P,edges:E,missing}=G;
    const box=layout(G),parallel=new Set(E.map(e=>[Math.min(e.i,e.j),Math.max(e.i,e.j),e.c].join()));
    if(portraits[G.shape]&&G.style==='Portrait'&&!G.paint)
      return portraits.render(G,portraits[G.shape],mini,labels,box,p=>vertexLabel(p,names));
    const octagonal=P.length===48&&P[0].solid&&P[0].cycle===1;
    const aligned=alignedRings(G),tip=mini?Math.max(26,box.height*(portraits[G.shape]||octagonal||P.length>=42&&G.sites ? .032 : .071)):13;
    if(aligned){
      Object.assign(box,{x:0,y:0,width:510,height:510});
      for(const p of P){
        if(Math.hypot(p.x,p.y)<150){
          const scale=P.length>12?1.15:107.5/110;
          p.x*=scale;p.y*=scale;
        }
        p.r=Math.min(29,Math.max(16.4,445/P.length));
      }
    }
    // One apparent dot size per thumbnail. Keep even the crowded inner
    // cycle clear, with a little over six pixels per dot at card size.
    if(mini&&G.full&&(!G.xy||G.sites)&&P.length>=12){
      // Match the small dots on C₈ × C₄ for the two long prime cycles.
      const ratio=G.rank===1&&[29,31].includes(P.length) ? .0255:.032;
      const r=Math.min(box.height*ratio,...P.map(p=>p.r));
      P.forEach(p=>p.r=r);
    }
    let extraX=0,extraY=0;
    // Draw blue first so red cycles remain continuous at crossings.
    const edges=octagonal?[...E].sort((a,b)=>b.c-a.c):E;
    const arcs=edges.map(edge=>{
      const {i,j,c,two}=edge;
      const p=P[i],q=P[j];
      if(G.shape==='pyritohedron'&&i===1&&j===5){
        // Route the blue seam around the outside of the square projection.
        extraX=Math.max(extraX,54);extraY=Math.max(extraY,54);
        return '<g data-edge="1,5,2">'+path('M'+p.x+' '+p.y+' v-25 q0 -24 24 -24 h181 q24 0 24 24 v410 q0 24 -24 24 h-181 q-24 0 -24 -24 v-25',c,3)+'</g>';
      }
      if(i===j)return '<g data-edge="'+i+','+j+','+c+'">'+loop(p,c,G.rank,mini)+'</g>';
      const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
      let bend=0;
      if((p.cycle===c&&q.cycle===c)||(p.rim&&q.rim)){
        const angle=Math.abs(Math.atan2(p.x*q.y-p.y*q.x,p.x*q.x+p.y*q.y));
        if(angle>0&&angle<=tau/3+.001&&Math.abs(Math.hypot(p.x,p.y)-Math.hypot(q.x,q.y))<.01){
          edge.bend=(p.x*q.y-p.y*q.x<0?1:-1)*d*Math.tan(angle/4);
          return '<g data-edge="'+i+','+j+','+c+'">'+ringArc(p,q,c,tip,mini,two,angle)+'</g>';
        }
      }
      if(p.star&&c===1){
        // A straight star polygon makes the ±5 steps comparable.
        if(mini){
          const t=Math.atan2(dy,dx),s=tip*.82;
          return '<g data-edge="'+i+','+j+','+c+'">'+path('M'+p.x+' '+p.y+' L'+q.x+' '+q.y,c,2.8)+
            arrow(q.x-(q.r+8)*dx/d,q.y-(q.r+8)*dy/d,t,s,c)+'</g>';
        }
      }else if(p.product==='pairs'){
        // In C₂ × C₃ each red orbit is a single undirected edge.
        bend=c===1?-dx*.8:Math.sign(dx)*p.wrap;
      }else if(p.product==='affine'){
        // Bend the red star on the second ring and the blue return arrows.
        if((c===1&&p.layer===1)||(c===2&&p.layer===3))bend=76;
      }else if(p.product==='rings'){
        if(c===2)bend=p.wrap;
      }else if(p.product==='square'||p.product==='tall'){
        // Put wraparounds on the outside of each row and column.
        if(!dy&&Math.abs(dx)>105)bend=Math.sign(dx)*(p.y<0?-1:1)*(p.product==='square'?98:Math.max(112,Math.abs(dx)*.23));
        if(!dx&&Math.abs(dy)>(p.product==='square'?270:300))bend=Math.sign(dy)*(p.x<0?1:-1)*98;
      }else if(p.layer!==undefined){
        if(c===2&&p.layer===3)bend=112;
      }else if(aligned){
        if(!two&&Math.hypot(p.x,p.y)<150)bend=P.length>12?112:98;
      }else if(G.xy){
        bend=G.shape==='heisenberg'?0:edge.curve||0;
        if(G.shape==='cross'&&c===1&&d>200)bend=i===3?134:-134;
        if(['petersen','seven2','seven3'].includes(G.shape)&&i<P.length/2&&c===1)bend=d*(G.shape==='petersen'?.26:.10);
      }else if(G.rank===3&&E.some(e=>e.c!==c&&Math.min(e.i,e.j)===Math.min(i,j)&&Math.max(e.i,e.j)===Math.max(i,j))){
        const same=E.filter(e=>Math.min(e.i,e.j)===Math.min(i,j)&&Math.max(e.i,e.j)===Math.max(i,j));
        bend=(i<j?1:-1)*(same.findIndex(e=>e.c===c)-(same.length-1)/2)*100;
      }else if(octagonal){
        // Preserve the layout’s clearance instead of using a generic detour.
        bend=edge.bend;
      }else if(p.band&&q.band!==p.band)bend=d>150?94:0;
      else if(p.band===210&&d>250)bend=Math.sign(dx*p.y-dy*p.x)*62;
      else if(parallel.has([Math.min(i,j),Math.max(i,j),3-c].join()))bend=(i<j?1:-1)*(c===1?1:-1)*Math.min(63,d*.42);
      else if(!p.tree&&P.some(v=>v!==p&&v!==q&&Math.abs((v.x-p.x)*dy-(v.y-p.y)*dx)<(v.r+6)*d&&(v.x-p.x)*(v.x-q.x)+(v.y-p.y)*(v.y-q.y)<0)){
        bend=p.grid?88:Math.min(147,d*.5);
        if(dx===0||dy===0){
          const vx=(p.x+q.x)/2-box.x,vy=(p.y+q.y)/2-box.y;
          if(vy*dx-vx*dy<0)bend*=-1;
        }
      }else if(!p.solid&&G.full&&d>180&&P.length>4&&c===2&&!two)bend=44;
      edge.bend=bend;
      // Curved wrap-around edges can extend past the extreme nodes.
      if(bend&&!aligned){
        extraX=Math.max(extraX,Math.max(Math.abs(p.x-box.x),Math.abs(q.x-box.x))+Math.abs(dy*bend/d)*.6+14-box.width/2);
        extraY=Math.max(extraY,Math.max(Math.abs(p.y-box.y),Math.abs(q.y-box.y))+Math.abs(dx*bend/d)*.6+14-box.height/2);
      }
      const rear=G.depth&&G.depth[i]+G.depth[j]<0?' class="rear"':'';
      return '<g data-edge="'+i+','+j+','+c+'"'+rear+'>'+line(p,q,c,two,bend,false,mini||aligned?tip:0,mini)+'</g>';
    }).join('');
    box.width+=2*extraX;box.height+=2*extraY;
    const ends=missing.map(({i,c})=>{
      const p=P[i],g=Math.abs(c),two=P[0].next[g]===P[0].next[-g]&&P[0].next[g]!==undefined;
      if(two&&c<0)return '';
      const others=missing.filter(e=>e.i===i&&!(e.c<0&&P[0].next[-e.c]===P[0].next[e.c]));
      const idx=others.findIndex(e=>e.c===c);
      let t=(p.ray??Math.atan2(p.y-box.y,p.x-box.x))+(idx-(others.length-1)/2)*.85;
      if(p.rays)t=p.rays[g-1];
      if(p.tree||G.kind==='abelian'&&P[0].next[1]!==0&&P[0].next[2]!==0)t=-Algebra.dirs.indexOf(c)*tau/4;
      const h=p.r+(p.tree?[0,0,35,20,9,5][G.radius]:p.ray!==undefined?10:32),q={x:p.x+h*Math.cos(t),y:p.y+h*Math.sin(t),r:0};
      return '<g data-tail="'+i+'">'+line(c>0?p:q,c>0?q:p,g,two,0,true)+'</g>';
    }).join('');
    const dots=P.map((p,i)=>{
      const original=p.number?String(p.number):vertexLabel(p,names,i===G.home);
      const image=G.paint?.(p.w);
      const label=image&&!image.original?image.label:original;
      const title=image?original+' → '+image.label:original;
      const attr=image?' data-image="'+image.id+'"'+(image.dim?' opacity=".23"':''):'';
      const size=Math.min(p.r*1.04,3.35*p.r/Math.max(label.length,1));
      const here=!mini&&i===G.here,home=i===G.home;
      const ink='#162e3a';
      const text=labels&&p.r>=4?'<text class="'+(p.r<8||size<5?'fine':'')+'" text-anchor="middle" y="'+rnd(size*.32)+'" font-size="'+rnd(size)+'" fill="'+ink+'">'+label+'</text>':'';
      const fill=image?.fill||(home?'#fff1b2':here?'#b5f1dc':'#dfe1e3');
      const dot='<circle r="'+p.r+'" stroke-width="'+Math.min(home||here?3.3:1.8,p.r*.36)+'" stroke="'+(home?'#edb20f':here?'#00776a':'#21404c')+'" fill="'+fill+'"/>';
      const rear=G.depth&&G.depth[i]<0&&!here?' rear':'';
      return '<g class="vertex'+rear+'" data-index="'+i+'"'+attr+' transform="translate('+rnd(p.x)+' '+rnd(p.y)+')"><title>'+title+'</title>'+
        (here?'<circle r="'+(p.r+5)+'" fill="none" stroke="#007a68" stroke-width="2.4"/>':'')+dot+text+'</g>';
    });
    const order=P.map((_,i)=>i);
    if(G.depth)order.sort((i,j)=>G.depth[i]-G.depth[j]);
    return {box,html:'<g class="edges">'+arcs+ends+'</g><g class="vertices">'+order.map(i=>dots[i]).join('')+'</g>'};
  }
  return {setIdentity(value){identity=value},setDirection(value){rtl=value},vertexLabel,preview,draw,layout,layouts,line,loop};
})();
if(typeof module!=='undefined')module.exports=Diagram;
