// The four portraits are marked actions. Each site is assigned by following
// generators from the identity and checked against every edge by Triples.place.
const Portraits=(()=>{
  // Douglas Hofstadter's two cabley diagrams. Products act from left to right.
  const products=[[2,3,2],[3,2,3,2]];
  const names=['e','(12)(34)','(13)(24)','(14)(23)','(243)','(142)','(123)','(134)','(234)','(132)','(143)','(124)',
    '(34)','(12)','(1423)','(1324)','(23)','(1342)','(1243)','(14)','(24)','(1432)','(13)','(1234)'];
  const perms=names.map(label=>[...'1234'].map(d=>{
    const cycle=label.split(/[()]/).find(t=>t.includes(d));
    return cycle?cycle[(cycle.indexOf(d)+1)%cycle.length]:d;
  }).join(''));
  const step=g=>perms.map(p=>perms.indexOf([...p].map(d=>perms[g][d-1]).join('')));
  const cables={
    sites:[[422,174],[460,74],[386,31],[364,84],[74,411],[197,308],[225,396],[248,345],[687,331],[628,379],[590,305],[725,406],
      [248,927],[225,986],[197,900],[74,1003],[628,973],[687,921],[725,995],[590,898],[386,624],[364,681],[422,766],[460,665]],
    moves:[9,22,1].map(step),names
  };
  const wheel={
    sites:[[372,93],[372,131],[408,43],[340,40],[76,465],[111,520],[144,465],[176,447],[573,460],[603,482],[675,483],[635,542],
      [177,246],[148,224],[116,164],[77,225],[372,617],[372,580],[407,665],[337,663],[637,165],[674,232],[607,230],[572,248]],
    moves:[13,22,1].map(step),names
  };
  // Francisco Lara-Dammer's decagons. Number vertices clockwise from the
  // upper left edge, starting with the top decagon, then the center last.
  const centers=[[0,-416],[396,-128],[245,337],[-245,337],[-396,-128],[0,0]];
  const decagons={origin:57,sites:[],moves:[[],[],[]],
    symbols:'tsrtttpspr tsrrtsptpt ttrttsprps trrsttptps ttrstrpspt rsrsrprerp'.replaceAll(' ','')};
  for(let i=0;i<60;i++){
    const ring=Math.floor(i/10),j=i%10,[x,y]=centers[ring],theta=(j-3)*Math.PI/5;
    decagons.sites.push([x+128*Math.cos(theta),y+128*Math.sin(theta)]);
    const red=(j+Number(ring===5))%2===1;
    decagons.moves[0][i]=10*ring+(j+(red?1:9))%10;
    decagons.moves[1][i]=10*ring+(j+(red?9:1))%10;
  }
  function join(row,pairs){for(const [i,j] of pairs){row[i]=j;row[j]=i}}
  join(decagons.moves[2],[[0,25],[1,36],[2,35],[3,19],[4,10],[5,50],[6,51],[7,41],[8,42],[9,26],
    [11,38],[12,37],[13,48],[14,47],[15,21],[16,22],[17,52],[18,53],[20,55],[23,40],[24,49],
    [27,33],[28,34],[29,54],[30,46],[31,56],[32,57],[39,45],[43,58],[44,59]]);
  // Twenty oriented triangles. Number sites apex first, in arrow order.
  const triangles={origin:24,sites:[[610,48],[43,1031],[1182,1031]],moves:[[],[]],
    symbols:'rrr rss rtt rtt stp spt rpp rpp ett rtt spt stp rtt stp rpp spt rss rtt rtt rss'.replaceAll(' ','')};
  const apexes=[[610,218],[496,414],[719,414],[555,512],[663,512],[500,608],[720,608],[614,741],
    [324,710],[444,710],[776,710],[891,710],[495,800],[616,794],[727,800],[217,900],[438,900],[785,900],[1002,900]];
  for(const [i,[x,y]] of apexes.entries()){
    const d=i===7?-1:1;
    triangles.sites.push([x,y],[x+28*d,y+48*d],[x-28*d,y+48*d]);
  }
  for(let i=0;i<60;i++)triangles.moves[0][i]=i%3===2?i-2:i+1;
  const pairs=['00 10','01 162','02 191','12 20','11 30','22 90','21 40','32 50','31 120','42 60','41 52','51 70',
    '62 100','61 81','72 82','71 110','80 140','92 160','91 102','101 130','112 150','111 122','121 190',
    '132 170','131 142','141 152','151 180','161 172','171 182','181 192'];
  join(triangles.moves[1],pairs.map(pair=>pair.split(' ').map(s=>3*Number(s.slice(0,-1))+Number(s.at(-1)))));
  cables.colors=['#dd2043','#8eae16','#d84657'];
  wheel.colors=['#8151ba','#e9864a','#d62444'];
  decagons.colors=['#ff3566','#21acf4','#fff'];
  triangles.colors=['#e2e5ee','#60ff28'];
  function symbol(type,r,home){
    if(type==='e')return '<circle r="'+r+'" fill="'+(home?'#fff':'#ffe463')+'"/>';
    if(type==='r')return '<rect x="'+(-r)+'" y="'+(-.66*r)+'" width="'+(2*r)+'" height="'+(1.32*r)+'" fill="'+(home?'#ff10f5':'#fa69ad')+'"/>';
    const n={s:10,p:5,t:3}[type],fill={s:'#ffe233',p:'#ff2337',t:'#1daaff'}[type];
    const points=Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n,R=r*(type==='s'&&i%2 ? .45 : 1.19);
      return [R*Math.sin(a),-R*Math.cos(a)].join(',');
    });
    return '<polygon fill="'+fill+'" points="'+points.join(' ')+'"/>';
  }
  // The extra two colors within each Klein four are products of the
  // chosen generators. Draw only the verified moves bcb and c(bcb).
  function render(G,plan,mini,labels,box,labelFor){
    const {nodes,sites}=G,dark=!!plan.symbols,isWheel=plan===wheel;
    const edges=[],dots=[],radius=dark?(plan===decagons?15:12):isWheel?16:17;
    function edge(i,j,c,two){
      const p=nodes[i],q=nodes[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
      let bend=0;
      if(isWheel&&c>=3){
        const centers=[0,6,9,13,16,22].map(x=>wheel.sites[x]);
        const center=centers.find(([x,y])=>Math.hypot(p.x-x,p.y-y)<80&&Math.hypot(q.x-x,q.y-y)<80);
        if(center&&![p,q].some(v=>v.x===center[0]&&v.y===center[1]))
          bend=Math.sign(dx*(p.y-center[1])-dy*(p.x-center[0]))*d*.52;
      }
      if(plan===decagons&&Math.abs(dx)>900)bend=dy*dx<0?45:-45;
      const ink=plan.colors[c-1]||(c===4?'#0fad66':'#148fe5');
      const mx=(p.x+q.x)/2-dy*bend/d,my=(p.y+q.y)/2+dx*bend/d;
      const width=dark?2.6:c>=3?(isWheel?4:2):isWheel?2.5:4;
      const dash=plan===cables&&c>=3?' stroke-dasharray="5 6"':'';
      let body='<path fill="none" stroke="'+ink+'" stroke-width="'+width+'"'+dash+' d="M'+p.x+' '+p.y+' Q'+mx+' '+my+' '+q.x+' '+q.y+'"/>';
      if(!two){
        const a=Math.atan2(dy,dx)*180/Math.PI;
        body+='<path d="M10 0 -8 -7 -5 0 -8 7Z" fill="'+ink+'" transform="translate('+mx+' '+my+') rotate('+a+')"/>';
      }
      edges.push('<g data-edge="'+[i,j,c].join()+'">'+body+'</g>');
    }
    for(const e of G.edges)edge(e.i,e.j,e.c,e.two);
    if(!dark)for(const [i,p] of nodes.entries())for(const [k,w] of products.entries()){
      const j=w.reduce((u,c)=>nodes[u].next[c],i);
      if(i<j)edge(i,j,k+4,true);
    }
    for(const [i,p] of nodes.entries()){
      const v=sites[i],label=dark?labelFor(p):plan.names[v],here=!mini&&G.here===i;
      const r=p.r=radius*(mini?1.2:1),color=dark?"":v===0?'#754a06':v<4?'#145db5':v<12?'#c4213d':plan.names[v].length===4?'#067d51':'#7044a1';
      const fill=i===G.home?'#fff3be':'#fff';
      const halo=here?'<circle r="'+(r+6)+'" stroke="'+(dark?'#fff':'#009a77')+'" stroke-width="3" fill="none"/>':'';
      const art=dark?symbol(plan.symbols[v],r,plan===triangles):
        '<circle r="'+r+'" stroke="'+color+'" stroke-width="2" fill="'+fill+'"/>'+
        (labels&&!mini?'<text text-anchor="middle" font-size="'+(label.length>6?9:label.length>4?11:13)+'" y="4" fill="'+color+'">'+label+'</text>':'');
      dots.push('<g class="vertex" data-index="'+i+'" transform="translate('+p.x+' '+p.y+')"><title>'+label+'</title>'+halo+art+'</g>');
    }
    const sky=dark?'<rect x="-5000" y="-5000" width="10000" height="10000" fill="#10131c"/>':'';
    return {box,html:'<g class="edges portrait">'+sky+edges.join('')+'</g><g class="vertices">'+dots.join('')+'</g>'};
  }
  return {cables,wheel,decagons,triangles,render,products};
})();
if(typeof module!=='undefined')module.exports=Portraits;
