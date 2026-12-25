// Layout is separate from the algebra. Coordinates never determine equality.
const Diagram=(()=>{
  const colors=['','#df2621','#163ff1','#259403'], tau=2*Math.PI;
  let rtl=false;
  const xy=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];
  function orbit(nodes,g,i=0){
    const out=[];
    while(i!==undefined&&!out.includes(i)){out.push(i);i=nodes[i].next[g]}
    return i===out[0]?out:[];
  }
  function layout(G){
    const {nodes:P,edges:E,full}=G,N=P.length;
    const put=(i,x,y,r=21)=>Object.assign(P[i],{x,y,r});
    const ring=(ids,R,r,offset=0)=>ids.forEach((i,j)=>put(i,...xy(R,offset-tau*j/ids.length),r));
    const n=orbit(P,1).length,m=orbit(P,2).length;
    const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    // Planar embedding of the (2,3,k) graphs. Fix one alternating face.
    function polyhedron(g){
      const boundary=[];
      let i=0;
      do{
        boundary.push(i);i=P[i].next[g];boundary.push(i);i=P[i].next[3-g];
      }while(i&&boundary.length<=10);
      if(i||new Set(boundary).size!==boundary.length)return false;
      const k=boundary.length/2;
      if(![[3,12],[4,24],[5,60]].some(([j,h])=>j===k&&h===N))return false;
      const border=new Set(boundary);
      P.forEach((_,i)=>put(i,0,0));
      ring(boundary,260,19,Math.PI/k/2);
      for(let iter=0;iter<300;iter++)for(const [j,p] of P.entries())if(!border.has(j)){
        const vs=[p.next[g],p.next[3-g],p.next[g-3]].map(i=>P[i]);
        for(const key of ['x','y'])p[key]=vs.reduce((a,v)=>a+v[key],0)/3;
      }
      const radii=P.map(p=>Math.round(Math.hypot(p.x,p.y)));
      const bands=[...new Set(radii)].sort((a,b)=>a-b);
      P.forEach((p,i)=>{
        const j=bands.indexOf(radii[i]),r=(j+1.5)*300/(bands.length+.5);
        put(i,...xy(r,Math.atan2(p.y,p.x)),N>30?13:N>12?21:25);
      });
      return true;
    }
    function finite(){
      if(N===1){put(0,0,0,32);return}
      if(N===2){put(0,-90,0,26);put(1,90,0,26);return}
      if((n===2&&m===3||n===3&&m===2)&&polyhedron(n===2?1:2))return;
      if(n===2&&m===2){
        const ids=[0];while(ids.length<N)ids.push(P[ids.at(-1)].next[ids.length%2?1:2]);
        ring(ids,185,Math.min(25,460/N),Math.PI/N);return;
      }
      const g=n>=m?1:2,h=3-g,a=orbit(P,g),k=a.length;
      if(k===N){ring(a,185,Math.min(26,460/N),-Math.PI/2);return}
      if(k*2===N){
        ring(a,215,Math.min(25,520/k));ring(a.map(i=>P[i].next[h]),110,Math.min(24,245/k));return;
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
          row.forEach(i=>P[i].band=R);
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
    function tree(){
      // Matching directions keep the same color and reading direction
      // throughout the free tree. Outer levels become points.
      for(const [i,p] of P.entries()){
        let x=0,y=0;
        p.local.forEach((c,j)=>{
          const d=.426**j;
          if(Math.abs(c)===1)x+=Math.sign(c)*202*d;
          else y-=Math.sign(c)*156*d;
        });
        put(i,x,y,[26,23,18,5.1,2.7,1.5][p.local.length]||1.5);
        p.tree=true;
      }
    }
    function spread(){
      // A bounded relaxation for irregular neighborhoods. Begin in a
      // deterministic breadth-first layout with the two signed axes.
      const count=Math.min(160,Math.ceil(2400000/(N*N)));
      tree();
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
    if(G.xy){
      G.xy.forEach(([x,y],i)=>put(i,x,y,N===20?14:N===12?17:22));
    }else if(G.rank===3){
      if(full){
        if(N<=2)finite();
        else ring(P.map((_,i)=>i),174,24,-Math.PI/2);
      }else if(G.kind==='tree3'){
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
  function line(p,q,c,two,bend=0,dash=false,tip=0){
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
    if(d<.01)return '';
    const mx=(q.x+p.x)/2-dy*bend/d,my=(q.y+p.y)/2+dx*bend/d;
    const a=Math.atan2(my-p.y,mx-p.x),b=Math.atan2(q.y-my,q.x-mx);
    const x=rnd(q.x-(q.r+.8)*Math.cos(b)),y=rnd(q.y-(q.r+.8)*Math.sin(b));
    const w=Math.min(2.7,Math.max(.7,d*.063),dash?1.7:3);
    const D='M'+rnd(p.x+(p.r+.8)*Math.cos(a))+' '+rnd(p.y+(p.r+.8)*Math.sin(a))+' Q'+rnd(mx)+' '+rnd(my)+' '+x+' '+y;
    return path(D,c,w,dash)+(two?'':arrow(x,y,b,tip||Math.min(w*3.65,Math.max(2,(d-p.r-q.r)*.48)),c));
  }
  function loop(p,c,rank){
    const sign=c===1?1:-1,r=p.r,x=p.x,y=p.y;
    const d='M'+(x+r*.68)+' '+(y-sign*r*.74)+' C'+(x+r*2.9)+' '+(y-sign*r*3.6)+' '+(x-r*2.9)+' '+(y-sign*r*3.6)+' '+(x-r*.68)+' '+(y-sign*r*.74);
    const content=path(d,c,2.7)+arrow(x-r*.68,y-sign*r*.74,sign*.91,10,c);
    return rank===3?'<g transform="rotate('+[0,0,-60,60][c]+' '+x+' '+y+')">'+content+'</g>':content;
  }
  // Verify the marked action before using the two aligned cosets.
  // This also works in free play and avoids guessing from the order alone.
  function alignedRings(G){
    const P=G.nodes,n=P.length/2;
    if(!G.full||G.xy||G.rank===3||![3,4,6].includes(n))return false;
    const outer=orbit(P,1),inner=outer.map(i=>P[i].next[2]);
    if(outer.length!==n||new Set([...outer,...inner]).size!==2*n)return false;
    const shift=P[inner[0]].next[2]===0?0:n/2;
    if((shift===0&&n===6)||!Number.isInteger(shift))return false;
    if(!inner.every((v,k)=>P[v].next[1]===inner[(k+n-1)%n]&&P[v].next[2]===outer[(k+shift)%n]))return false;
    if(n===6)outer.forEach((v,k)=>{
      // Keep shortest paths intact for the walk and collapse animations.
      P[v].normal=Array(k).fill(1);
      P[inner[k]].normal=P[v].normal.concat(2);
    });
    return true;
  }
  function vertexLabel(p,names,home=false){
    if(home&&!p.normal)return 'e';
    const w=p.normal||Algebra.reduce(p.w);
    if(p.normal&&!w.length)return '1';
    return Algebra.format(rtl?w.slice().reverse():w,names);
  }
  function preview(G,names){return draw(G,names,false,true)}
  function ringArc(p,q,tip){
    const R=Math.hypot(p.x,p.y),sign=Math.sign(p.x*q.y-p.y*q.x);
    const t=Math.atan2(q.y,q.x)-sign*2*Math.asin((q.r+2)/(2*R));
    const [x,y]=xy(R,t);
    return path('M'+p.x+' '+p.y+' A'+R+' '+R+' 0 0 '+Number(sign>0)+' '+x+' '+y,1,3)
      +arrow(x,y,t+sign*(Math.PI/2-tip*.35/R),tip,1);
  }
  function draw(G,names,labels=true,mini=false){
    const {nodes:P,edges:E,missing}=G;
    const box=layout(G),parallel=new Set(E.map(e=>[Math.min(e.i,e.j),Math.max(e.i,e.j),e.c].join()));
    const aligned=alignedRings(G),tip=mini?19:13;
    if(aligned){
      Object.assign(box,{x:0,y:0,width:510,height:510});
      for(const p of P){
        if(names[1]==='f'&&Math.hypot(p.x,p.y)<150){p.x*=107.5/110;p.y*=107.5/110}
        p.r=29;
      }
    }
    let extraX=0,extraY=0;
    const arcs=E.map(edge=>{
      const {i,j,c,two}=edge;
      const p=P[i],q=P[j];
      if(i===j)return '<g data-edge="'+i+','+j+','+c+'">'+loop(p,c,G.rank)+'</g>';
      const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
      let bend=0;
      if(aligned){
        if(c===1){
          edge.bend=(p.x*q.y-p.y*q.x<0?1:-1)*d*Math.tan(Math.PI/P.length);
          return '<g data-edge="'+i+','+j+','+c+'">'+ringArc(p,q,tip)+'</g>';
        }
        if(!two&&Math.hypot(p.x,p.y)<150)bend=98;
      }else if(G.xy){
        if(G.shape==='cross'&&c===1&&d>200)bend=i===3?134:-134;
        if(['petersen','seven2','seven3'].includes(G.shape)&&i<P.length/2&&c===1)bend=d*(G.shape==='petersen'?.26:.10);
      }else if(G.rank===3&&E.some(e=>e.c!==c&&Math.min(e.i,e.j)===Math.min(i,j)&&Math.max(e.i,e.j)===Math.max(i,j))){
        const same=E.filter(e=>Math.min(e.i,e.j)===Math.min(i,j)&&Math.max(e.i,e.j)===Math.max(i,j));
        bend=(i<j?1:-1)*(same.findIndex(e=>e.c===c)-(same.length-1)/2)*100;
      }else if(p.band&&q.band!==p.band)bend=d>150?94:0;
      else if(p.band===210&&d>250)bend=Math.sign(dx*p.y-dy*p.x)*62;
      else if(parallel.has([Math.min(i,j),Math.max(i,j),3-c].join()))bend=(i<j?1:-1)*(c===1?1:-1)*Math.min(63,d*.42);
      else if(!p.tree&&P.some(v=>v!==p&&v!==q&&Math.abs((v.x-p.x)*dy-(v.y-p.y)*dx)<(v.r+6)*d&&(v.x-p.x)*(v.x-q.x)+(v.y-p.y)*(v.y-q.y)<0)){
        bend=p.grid?88:Math.min(147,d*.5);
        if(dx===0||dy===0){
          const vx=(p.x+q.x)/2-box.x,vy=(p.y+q.y)/2-box.y;
          if(vy*dx-vx*dy<0)bend*=-1;
        }
      }else if(G.full&&d>180&&P.length>4&&c===2&&!two)bend=44;
      edge.bend=bend;
      // Curved wrap-around edges can extend past the extreme nodes.
      if(bend&&!aligned){
        extraX=Math.max(extraX,Math.max(Math.abs(p.x-box.x),Math.abs(q.x-box.x))+Math.abs(dy*bend/d)*.6+14-box.width/2);
        extraY=Math.max(extraY,Math.max(Math.abs(p.y-box.y),Math.abs(q.y-box.y))+Math.abs(dx*bend/d)*.6+14-box.height/2);
      }
      return '<g data-edge="'+i+','+j+','+c+'">'+line(p,q,c,two,bend,false,aligned?tip:0)+'</g>';
    }).join('');
    box.width+=2*extraX;box.height+=2*extraY;
    const ends=missing.map(({i,c})=>{
      const p=P[i],g=Math.abs(c),two=P[0].next[g]===P[0].next[-g]&&P[0].next[g]!==undefined;
      if(two&&c<0)return '';
      const others=missing.filter(e=>e.i===i&&!(e.c<0&&P[0].next[-e.c]===P[0].next[e.c]));
      const idx=others.findIndex(e=>e.c===c);
      let t=(p.ray??Math.atan2(p.y-box.y,p.x-box.x))+(idx-(others.length-1)/2)*.85;
      if(p.tree||G.kind==='abelian'&&P[0].next[1]!==0&&P[0].next[2]!==0)t=-Algebra.dirs.indexOf(c)*tau/4;
      const h=p.r+(p.tree?[0,0,35,20,9,5][G.radius]:p.ray!==undefined?10:32),q={x:p.x+h*Math.cos(t),y:p.y+h*Math.sin(t),r:0};
      return line(c>0?p:q,c>0?q:p,g,two,0,true);
    }).join('');
    const dots=P.map((p,i)=>{
      const label=p.number?String(p.number):vertexLabel(p,names,i===G.home);
      const size=Math.min(p.r*1.04,3.35*p.r/Math.max(label.length,1));
      const here=i===G.here,home=i===G.home;
      const ink='#162e3a';
      const text=labels&&p.r>=4?'<text class="'+(p.r<8||size<5?'fine':'')+'" text-anchor="middle" y="'+rnd(size*.32)+'" font-size="'+rnd(size)+'" fill="'+ink+'">'+label+'</text>':'';
      const dot='<circle r="'+p.r+'" stroke-width="'+Math.min(home||here?3.3:1.8,p.r*.36)+'" stroke="'+(home?'#edb20f':here?'#00776a':'#21404c')+'" fill="'+(home?'#fff1b2':here?'#b5f1dc':'#dfe1e3')+'"/>';
      return '<g class="vertex" data-index="'+i+'" transform="translate('+rnd(p.x)+' '+rnd(p.y)+')"><title>'+label+'</title>'+
        (here?'<circle r="'+(p.r+5)+'" fill="none" stroke="#007a68" stroke-width="2.4"/>':'')+dot+text+'</g>';
    }).join('');
    return {box,html:'<g class="edges">'+arcs+ends+'</g><g class="vertices">'+dots+'</g>'};
  }
  return {setDirection(value){rtl=value},vertexLabel,preview,draw,layout,line,loop};
})();
if(typeof module!=='undefined')module.exports=Diagram;
