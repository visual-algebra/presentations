// The Small Groups Explorer layouts, centered at (0,0). Use each vertex's
// word so that changing the order of the relations never moves a site.
const Triples=(()=>{
  const explorer=typeof module==='undefined'?ExplorerSites:require('./explorer-sites');
  const portraits=typeof module==='undefined'?Portraits:require('./portraits');
  const point=(angle,r)=>[r*Math.cos(angle),-r*Math.sin(angle)];
  const nauru=['4321','3142','2314','1432','4213','3421','2143','1324','4132','3214','2431','1243',
    '2341','1342','4312','3412','2413','1423','4123','3124','2134','1234','4231','3241'];
  function step(shape,x,g){
    if(shape==='cube')return x^(1<<(g-1));
    const y=x.slice();
    if(shape==='octahedral'){
      // Right multiplication acts on the columns of a signed permutation.
      if(g===1)y[0]=-y[0];
      else [y[g-2],y[g-1]]=[y[g-1],y[g-2]];
    }else{
      const [i,j]=shape==='nauru'?[0,4-g]:[y.indexOf(4-g),y.indexOf(5-g)];
      [y[i],y[j]]=[y[j],y[i]];
    }
    return y;
  }
  const pairs=Object.keys(explorer).filter(key=>explorer[key].moves.length===2);
  function placePair(G){
    return G.full&&G.rank===2&&pairs.some(shape=>place(G,shape));
  }
  function place(G,shape){
    const plan=explorer[shape]||portraits[shape];
    if(plan.moves.length!==G.rank||plan.sites.length!==G.nodes.length)return false;
    // Extend the identity map along positive edges, checking consistency
    // wherever two paths lead to the same vertex.
    const sites=[plan.origin||0],queue=[0];
    for(const i of queue)for(let c=1;c<=G.rank;c++){
      const j=G.nodes[i].next[c],v=plan.moves[c-1][sites[i]];
      if(sites[j]===undefined){sites[j]=v;queue.push(j)}
      if(sites[j]!==v||G.nodes[j].next[-c]!==i)return false;
    }
    if(new Set(sites).size!==plan.sites.length)return false;
    G.sites=sites;G.shape=shape;
    for(const e of G.edges){
      const i=sites[e.i],j=sites[e.j],reverse=e.two&&i>j;
      e.curve=(reverse?-1:1)*(plan.bends?.[(e.c-1)+','+(reverse?j:i)]||0);
    }
    return true;
  }
  function mark(G,t){
    const portrait=t?.portrait||t?.shape;
    if(portraits[portrait])return G.full&&place(G,portrait);
    if(!t?.shape||!G.full||G.rank!==3||G.nodes.length!==t.order)return false;
    if(explorer[t.shape])return place(G,t.shape);
    const {shape}=t,origin=shape==='cube'?0:shape==='octahedral'?[1,2,3]:[1,2,3,4];
    const sites=G.nodes.map(p=>p.w.reduce((v,c)=>step(shape,v,Math.abs(c)),origin));
    // Check the entire colored action before naming the group or placing it.
    if(new Set(sites.map(String)).size!==t.order||!G.nodes.every((p,i)=>
      [1,2,3].every(c=>p.next[c]===p.next[-c]&&String(step(shape,sites[i],c))===String(sites[p.next[c]]))))return false;
    G.shape=shape;
    G.sites=sites;
    return true;
  }
  function project(G){
    const {shape,style,sites}=G;
    G.depth=null;
    if(portraits[shape])return sites.map(v=>portraits[shape].sites[v]);
    if(shape==='heisenberg'&&style==='Center')return sites.map(v=>explorer[shape].center[v]);
    if(explorer[shape])return sites.map(v=>explorer[shape].sites[v]);
    if(shape==='cube')return sites.map(x=>point(([0,1,3,2][x%4]+.5)*Math.PI/2,x<4?195:91));
    if(shape==='nauru')return sites.map(w=>{
      const i=nauru.indexOf(w.join(''));
      return point((i%12-9)*Math.PI/6,i<12?164:308);
    });
    if(shape==='permutahedron')return sites.map(([a,b,c,d])=>
      point(Math.atan2(a-b,c-d),[78,155,238,313,442][a+b-3]));
    if(style==='3D')G.depth=[];
    return sites.map(columns=>{
      const xyz=[];
      columns.forEach((c,i)=>xyz[Math.abs(c)-1]=Math.sign(c)*(1+i*(style==='3D'||style==='Square'||style==='Hexagon'?Math.SQRT2:1)));
      const [x,y,z]=xyz;
      if(style==='3D'){
        const yaw=G.yaw*Math.PI/180,pitch=G.pitch*Math.PI/180;
        const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
        G.depth.push(v*Math.cos(pitch)+z*Math.sin(pitch));
        return [96*u,-96*(z*Math.cos(pitch)-v*Math.sin(pitch))];
      }
      if(style==='Square'||style==='Hexagon'){
        const u=(x-y)/Math.SQRT2;
        const [v,w]=style==='Square'?[z,(x+y)/Math.SQRT2]:[(x+y-2*z)/Math.sqrt(6),(x+y+z)/Math.sqrt(3)];
        const r=204*Math.atan2(Math.hypot(u,v),w);
        return point(Math.atan2(v,u),r>540?(style==='Square'?776:610):r);
      }
      return point(Math.atan2(y,x),[535,450,360,276,190,91][[-3,-2,-1,1,2,3].indexOf(z)]);
    });
  }
  return {mark,project,placePair};
})();
if(typeof module!=='undefined')module.exports=Triples;
