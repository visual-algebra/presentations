// Match vertices by word equality, not by their positions in the SVG.
// A walk moves the shared neighborhood, while a quotient can collect
// several old words at a single destination.
const Motion=(()=>{
  function element(tag,parent){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    parent.append(el);return el;
  }
  const ease=u=>u*u*(3-2*u);
  function frame(svg,layer,duration,update,done,hold=0,sequencePause=null,presentation=null){
    const begin=performance.now();
    function tick(now){
      if(!svg.isConnected||!layer.isConnected)return;
      const u=Math.min(1,Math.max(0,(now-begin-hold)/duration));
      if(u===1){layer.remove();done?.();return}
      update(ease(u),u);requestAnimationFrame(tick);
    }
    tick(begin);
    AnimationExport.watch('Cayley graph',()=>{
      const shot=AnimationExport.snapshot(document.querySelectorAll('#plot figure > svg'));
      if(shot&&presentation)shot.presentation=presentation;
      return shot;
    },duration+hold+100+(sequencePause||0),sequencePause!==null);
  }
  function anchors(G,indices){
    const queue=[],result=indices.slice();
    result.forEach((v,i)=>{if(v>=0)queue.push(i)});
    for(const i of queue)for(const j of Object.values(G.nodes[i].next)){
      if(result[j]<0){result[j]=result[i];queue.push(j)}
    }
    return result;
  }
  function morph(plot,old,names,labels,walking=false,highlight=false,sequencePause=null){
    if(!plot||!old)return;
    const {svg,G,b}=plot;
    const split=!walking&&G.split;
    const map=split||G.map;if(!map.some(i=>i>=0))return;
    old.paint=G.paint;
    const prior=Diagram.draw(old,names,labels),a=prior.box;
    const fit=svg.clientWidth&&svg.clientHeight?Math.max(b.width/svg.clientWidth,b.height/svg.clientHeight)/
      Math.max(a.width/svg.clientWidth,a.height/svg.clientHeight):1;
    const original=old.nodes.map(p=>({x:b.x+(p.x-a.x)*fit,y:b.y+(p.y-a.y)*fit,r:p.r*fit}));
    const reverse=(split?old:G).nodes.map(()=>-1);
    map.forEach((j,i)=>{if(j>=0&&reverse[j]<0)reverse[j]=i});
    const to=anchors(split?G:old,map),from=anchors(split?old:G,reverse);
    svg.querySelector('.morph')?.remove();
    const layer=element('g',svg);layer.classList.add('morph');
    const edges=element('g',layer),points=element('g',layer);
    const temp=document.createElementNS(svg.namespaceURI,'svg');temp.innerHTML=prior.html;
    // A rotating solid paints rear vertices first, independently of word order.
    const indexed=root=>[...root.querySelectorAll('.vertices .vertex')].sort((a,b)=>a.dataset.index-b.dataset.index);
    const prev=indexed(temp),next=indexed(svg);
    const tracks=[];
    function track(el,p,q,base,enter,exit){
      const node=el.cloneNode(true);
      node.removeAttribute('class');node.removeAttribute('data-index');
      points.append(node);
      tracks.push({p,q,base,enter,exit,node,opacity:Number(el.getAttribute('opacity')||1)});
      return tracks.length-1;
    }
    // As in the n-gon neighborhood slider, shared vertices carry their
    // destination artwork throughout the walk. Only departing branches
    // retain old artwork. The collapse animation still needs every source.
    let lines,source;
    if(split){
      layer.classList.add('split');
      // Give every preimage its own track starting at the same vertex.
      // Crossfade the original quotient edges as its copies separate.
      G.nodes.forEach((q,i)=>track(next[i],original[to[i]]||original[0],q,q.r,map[i]<0,false));
      lines=G.edges;
      source=element('g',layer);
      source.setAttribute('transform','translate('+b.x+' '+b.y+') scale('+fit+') translate('+(-a.x)+' '+(-a.y)+')');
      source.innerHTML=prior.html;
      for(const node of source.querySelectorAll('.vertex')){
        node.removeAttribute('data-index');node.classList.remove('vertex');
      }
    }else if(walking){
      const visible=el=>el?.querySelector(svg.classList.contains('detail')?'text':'text:not(.fine)');
      G.nodes.forEach((q,j)=>{
        const i=reverse[j],enter=i<0;
        const k=track(next[j],original[from[j]]||original[0],q,q.r,enter,false);
        const v=tracks[k];
        if(enter)return;
        const before=visible(prev[i]),after=visible(v.node);
        if(before&&!after){
          v.fadeOut=before.cloneNode(true);
          v.fadeOut.setAttribute('transform','scale('+q.r/old.nodes[i].r+')');
          v.node.append(v.fadeOut);
        }else if(!before&&after)v.fadeIn=after;
      });
      const ids=map.map((j,i)=>j>=0?j:track(prev[i],original[i],G.nodes[to[i]]||G.nodes[0],old.nodes[i].r,false,true));
      lines=G.edges.map(e=>({...e,traced:svg.querySelector('[data-edge="'+[e.i,e.j,e.c].join()+'"]')?.classList.contains('traced')}));
      for(const e of old.edges)if(map[e.i]<0||map[e.j]<0)lines.push({...e,i:ids[e.i],j:ids[e.j]});
      for(const tail of svg.querySelectorAll('[data-tail]')){
        const v=tracks[+tail.dataset.tail],copy=tail.cloneNode(true);
        copy.setAttribute('transform','translate('+(-v.q.x)+' '+(-v.q.y)+')');
        v.node.prepend(copy);
      }
    }else{
      const oldIds=original.map((p,i)=>track(prev[i],p,G.nodes[to[i]]||G.nodes[0],old.nodes[i].r,false,map[i]<0));
      const newIds=G.nodes.map((p,i)=>reverse[i]>=0?oldIds[reverse[i]]:track(next[i],original[from[i]]||original[0],p,p.r,true,false));
      // Keep one label per image as the preimages converge. The other
      // copies still contribute their edges until the vertices meet.
      map.forEach((j,i)=>{
        if(j>=0&&reverse[j]!==i)tracks[oldIds[i]].duplicate=true;
      });
      const bends=new Map();
      for(const e of G.edges){
        bends.set([e.i,e.j,e.c].join(),e.bend||0);
        if(e.two)bends.set([e.j,e.i,e.c].join(),-(e.bend||0));
      }
      lines=old.edges.map(e=>({...e,i:oldIds[e.i],j:oldIds[e.j],
        endBend:bends.get([map[e.i],map[e.j],e.c].join())||0}));
      for(const e of G.edges)if(reverse[e.i]<0||reverse[e.j]<0)lines.push({...e,i:newIds[e.i],j:newIds[e.j],bend:0,endBend:e.bend||0});
    }
    // Use only proved images in this step. The animation also has
    // nearest-neighbor anchors for offscreen vertices, which aren't merges.
    let hold=0;
    if(highlight&&!walking){
      const buckets=new Map();
      map.forEach((j,i)=>{
        if(j<0)return;
        if(!buckets.has(j))buckets.set(j,[]);
        buckets.get(j).push(i);
      });
      let k=0;
      for(const [j,sources] of buckets)if(sources.length>1){
        const fill='hsl('+Math.round(k++*137.508%360)+' 91% 71%)';
        for(const i of sources){
          const node=tracks[i].node;
          node.setAttribute('data-merge',j);
          const dot=node.querySelector('circle:last-of-type,polygon,rect');
          dot.setAttribute('fill',fill);
          dot.setAttribute('stroke','#243845');
        }
        if(!split)hold=480;
      }
    }
    const actual=[svg.querySelector(':scope>.edges'),svg.querySelector(':scope>.vertices')];
    const duration=walking?620:1050;
    // A crossfade between two different positions looks like a jump.
    // Finish the motion first, then blend labels and exact curve artwork
    // at coincident centers. Walk already carries its destination artwork.
    const landing=.84;
    frame(svg,layer,duration,(progress,u)=>{
      const t=walking?progress:ease(Math.min(1,u/landing));
      const reveal=walking?0:ease(Math.max(0,(u-landing)/(1-landing)));
      actual[0].style.opacity=reveal;
      actual[1].style.opacity=walking||t<1?0:1;
      layer.style.opacity=1-reveal;
      if(source){
        const fade=Math.min(1,t/.24);
        source.style.opacity=1-fade;
        edges.style.opacity=points.style.opacity=fade;
      }
      for(const v of tracks){
        const {p,q}=v;
        v.x=p.x+(q.x-p.x)*t;v.y=p.y+(q.y-p.y)*t;
        v.r=p.r*(v.enter?0:1-t)+q.r*(v.exit?0:t);
        v.alpha=v.enter?t:v.exit?1-t:1;
        v.node.setAttribute('transform','translate('+v.x+' '+v.y+') scale('+v.r/v.base+')');
        const copyFade=v.duplicate?ease(Math.max(0,(t-.84)/.16)):0;
        v.node.setAttribute('opacity',v.alpha*v.opacity*(1-copyFade));
        v.fadeOut?.setAttribute('opacity',1-t);
        v.fadeIn?.setAttribute('opacity',t);
      }
      edges.innerHTML=lines.map(({i,j,c,two,bend,endBend=0,traced})=>{
        const p=tracks[i],q=tracks[j];
        if(i!==j&&Math.hypot(p.x-q.x,p.y-q.y)<p.r+q.r+(walking?0:4))return '';
        const d=i===j?Diagram.loop(p,c,G.rank):Diagram.line(p,q,c,two,(bend||0)*(walking?1:split?t:fit*(1-t))+endBend*t);
        return '<g '+(traced?'class="traced" ':'')+'opacity="'+Math.min(p.alpha,q.alpha)+'">'+d+'</g>';
      }).join('');
    },()=>actual.forEach(el=>el.style.opacity=''),hold,sequencePause,
      walking?null:{before:old.presentation,after:G.presentation});
    return duration+hold;
  }
  // On a complete graph the layout stays fixed and the marker follows
  // the actual drawn curves, including inverse moves and loops.
  function travel(plot,origin,letters,product){
    if(!plot||!letters.length)return;
    const {svg,G}=plot;
    let p=origin;
    const arcs=[];
    // A double transposition in a cabley diagram may be a short word
    // in the chosen generators. Follow its own edge in the portrait.
    for(const c of product?[product]:letters){
      const q=product?letters.reduce((v,h)=>G.nodes[v].next[h],p):G.nodes[p].next[c],k=Math.abs(c),[i,j]=c>0?[p,q]:[q,p];
      const edge=(v,w)=>svg.querySelector('[data-edge="'+[v,w,k].join()+'"] path');
      const direct=edge(i,j),path=direct||edge(j,i);
      if(!path)return;
      arcs.push({path,back:direct?c<0:c>0,len:path.getTotalLength(),p:G.nodes[p],q:G.nodes[q]});p=q;
    }
    const marker=element('circle',svg);
    marker.classList.add('traveler');
    const duration=Math.min(2700,540*arcs.length);
    frame(svg,marker,duration,t=>{
      const u=t*arcs.length,arc=arcs[Math.min(arcs.length-1,Math.floor(u))];
      const {path,back,len,p,q}=arc,f=u%1;
      // Include the portions concealed by the endpoint discs. Otherwise
      // the traveler jumps across a vertex between successive edges.
      const offset=path.closest('.portrait')?f*len:f*(len+p.r+q.r)-p.r;
      const d=Math.max(0,Math.min(len,offset));
      const point=path.getPointAtLength(back?len-d:d);
      const local=point.matrixTransform(svg.getScreenCTM().inverse().multiply(path.getScreenCTM()));
      const center=offset<0?p:q;
      const weight=Math.abs(offset-d)/center.r;
      marker.setAttribute('cx',local.x+(center.x-local.x)*weight);
      marker.setAttribute('cy',local.y+(center.y-local.y)*weight);
      marker.setAttribute('r',Math.min(10,Math.max(4,Math.min(p.r,q.r)*.46)));
    });
  }
  return {morph,travel};
})();
