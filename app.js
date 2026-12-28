(()=>{
  'use strict';
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const A=Algebra,C=Catalog;
  const icons={
    plus:'M12 5v14M5 12h14',minus:'M5 12h14',down:'m6 9 6 6 6-6',
    expand:'M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4',shrink:'M4 8h4V4m8 0v4h4m0 8h-4v4M8 20v-4H4',
    undo:'m9 5-6 6 6 6M3 11h11q7 0 7 8',redo:'m15 5 6 6-6 6m6-6H10q-7 0-7 8',
    reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',history:'M3 5v6h6M3 11a9 9 0 1 1 2 7m7-11v5l3 2',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1',
    close:'m6 6 12 12M18 6 6 18',label:'M3 5h12M9 5v14m-3 0h6m3-9h6m-3 0v9m-2 0h4',
    play:'M6 4v16l13-8Z',edit:'m4 16 12-12 4 4-12 12H4Zm10-10 4 4',trash:'M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15m-8 5v6m4-6v6',
    back:'M21 5H9l-7 7 7 7h12Zm-5 4-6 6m0-6 6 6'
  };
  const icon=(k,s=18)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  const btn=(action,label,cls='',attr='')=>'<button type="button" data-action="'+action+'" class="'+cls+'" '+attr+'>'+label+'</button>';
  const ic=(action,key,label,attr='')=>btn(action,icon(key,16),'','title="'+label+'" aria-label="'+label+'" '+attr);
  const operators=s=>s.replace(/C₃ ⋊ DQ₈/g,'<bdi class="pauli-product"><i>C</i><sub>3</sub> ⋊ DQ<sub>8</sub></bdi>').replace(/DQ(?=[₀-₉])/g,'<span class="dq-operator">DQ</span>');
  const groupName=s=>operators(s).replace(/C([₂₃₄])([²³])/g,'<span>C<span class="scripts"><span>$1</span><span>$2</span></span></span>');
  const math=s=>'<span class="math">'+s+'</span>';
  // Keep paths chronological in the engine, regardless of notation.
  let rtl=get('rtl')==='yes';
  const direction=()=>rtl?'right to left':'left to right';
  let identity='e';
  const fmt=(w,pair=names,unit=identity)=>w.length===0?unit:A.format(rtl&&!w.big?w.slice().reverse():w,pair);
  function eq(r,pair=names,unit=identity){
    function side(w){
      const text=fmt(w,pair,unit);
      if(pair.length!==3&&!(activity?.figure&&pair===names))return text;
      return text.replace(/^([a-z]{2,4}?|ba²ba|aba²b)\1+$/,(s,base)=>
        '('+base+')'+[...String(s.length/base.length)].map(n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]).join(''));
    }
    return side(r.l)+' = '+side(r.r);
  }
  const actionText=a=>typeof a==='string'?a:a.label+eq(a.row);
  const note=()=>rtl?'<p><b>Notation</b> The written explanation below reads products from left to right.</p>':'';
  const alternatePrompts={
    braid:'Try conjugating a by ba. What happens to the square of a?',
    flips:'Two involutions can generate an infinite group. Walk ba repeatedly. How does (ba)⁵ = e change the picture?',
    triangle:'Turn off a³ = e. Then replace ba = a²b with ba = a⁻¹b. What made the order finite?'
  };
  const promptFor=t=>rtl&&alternatePrompts[t.id]||t.prompt;
  function showDirection(){
    Diagram.setDirection(rtl);
    const button=$('#direction');
    button.textContent=rtl?'Right to left':'Left to right';
    button.title='Read products '+(rtl?'left to right':'right to left');
    button.setAttribute('aria-pressed',rtl);
  }
  function switchDirection(){
    let draft;
    if(mode!=='home'&&!$('#entry').hidden&&field.value.trim()){
      try{draft=A.parse(field.value,names,rtl)}
      catch{error('Finish or clear the current relation before changing direction.');return}
    }
    rtl=!rtl;store('rtl',rtl?'yes':'no');showDirection();
    if(mode==='home')return;
    if(activity&&alternatePrompts[activity.id])$('#activity p').textContent=promptFor(activity);
    if(draft)field.value=draft.map(r=>eq(r)).join(', ');
    $('#error').hidden=true;field.removeAttribute('aria-invalid');bad=[];
    renderEditor();history();
    if(model&&!busy){outcome();draw()}
  }
  const order=n=>n===null?'unknown':n===Infinity?'∞':n.toLocaleString('en-US');
  const active=rows=>rows.filter(r=>!r.off);
  const formula=(rows,markup=false)=>'⟨'+names.join(', ')+(markup?' <span class="bar">|</span> ':' | ')+(active(rows).map(r=>markup?'<span class="eq">'+eq(r)+'</span>':eq(r)).join(', ')||'∅')+'⟩';
  const field=$('#relation'),dialog=$('#dialog');
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memory=new Map();
  let id,mode,activity,goal,target,names,initial,log,at,rows,model,view,editing=-1,radius=3,labels=true,walk=[],targetWalk=[],bad=[],replay=null,seq=0,worker,timer;
  let zoom=1,pan=[0,0],drag,plots=[],busy=false,transfer=null;
  let inspectRow=0,start=0,fibers=false,unfold=false;
  const directory=sequences(C);
  const groupFor=key=>directory.find(t=>t.id===key);
  const sequenceList=directory.flatMap(t=>t.options);
  const featured=['cube','permutahedron','nauru','octahedral'];
  const triples=sequenceList.filter((s,i)=>s.shape&&sequenceList.findIndex(t=>t.shape===s.shape)===i)
    .sort((a,b)=>Number(featured.includes(b.shape))-Number(featured.includes(a.shape))||a.order-b.order);
  let playing=false,autoTimer,animationEnd=0,playMode='manual',dragIndex=-1;
  const speed=$('#speed'),highlight=$('#highlight-merges');
  speed.oninput=()=>{
    $('#pace output').textContent=(+speed.value/1000).toFixed(1)+' s';
    if(playing&&!busy)schedule();
  };
  const motionMoves=$('#animate-move'),motionMerge=$('#animate-merge');
  motionMoves.checked=motionMerge.checked=!reduced();
  const thumb=(G,pair)=>{
    const {box:b,html}=Diagram.preview(G,pair);
    return '<svg viewBox="'+[b.x-b.width/2,b.y-b.height/2,b.width,b.height].join(' ')+'" aria-hidden="true">'+html+'</svg>';
  };
  function preview(t){
    if(t.cyclic||['a4xc2','sl23'].includes(t.id))t=t.options[0];
    const G=A.graph(A.target(t));
    if(t.id==='c6xc2/2')G.style='Rings';
    if(t.shape||t.portrait)Triples.mark(G,t);
    return thumb(G,t.names);
  }
  const choicesFor=t=>t.options.length+(t.options.length===1?' choice':' choices');
  function groupCard(t){
    const star={d4xc3:'Inner ↻ 5',d3xc4:'Inner ↺ 5'}[t.id];
    return btn('choose-series',preview(t)+'<b>'+groupName(t.name)+'</b><small>Order '+t.order+' · '+(star||choicesFor(t))+'</small>','group-choice','data-key="'+t.id+'"');
  }
  function landing(){
    if($('#landing').childElementCount)return;
    const mini=id=>{const t=C.targets.find(t=>t.id===id);return preview(t)};
    const action=(key,title,copy,art)=>{
      const inside=art+'<span><b>'+title+'</b><small>'+copy+'</small></span><span aria-hidden="true">→</span>';
      return key==='free'?'<a class="launch" href="#free">'+inside+'</a>':btn(key,inside,'launch');
    };
    const free=thumb(A.graph(A.solve([]),2),['a','b']);
    const petersen=thumb(Studies.source(Studies.graphs[0]),['r','s']);
    $('#landing').innerHTML='<section class="panel directory"><div class="row"><h2>Choose a group</h2>'+btn('groups','All '+directory.length+' groups →','tint')+'</div>'+
      '<p>Start with the free group. Pick a presentation, arrange its relations, then apply them one at a time or animate the whole sequence.</p>'+
      '<div class="featured">'+['d4','q8','dic6','a4','dq8','s4','a5'].map(k=>groupCard(groupFor(k))).join('')+'</div></section>'+
      '<section class="panel activities"><h2>Explore</h2>'+
      action('free','Free play','Choose one, two or three generators and add your own relations.',free)+
      action('collapse','Collapse to {e}','How can two generators both disappear?',mini('trivial'))+
      action('mystery','Hidden groups','Recognize a familiar group in an unfamiliar presentation.',mini('q8'))+
      action('cabley','“Cabley” diagrams','See S₄ and A₅ through the eyes of Douglas Hofstadter and Francisco Lara-Dammer.',preview(sequenceList.find(t=>t.id==='a5/4')))+
      action('regular','Non-Cayley graphs','Where does regularity fail? What group do the resulting relations define?',petersen)+'</section>'+
      '<section class="panel activities"><h2>Challenges</h2>'+
      action('build','Build a target','Read a Cayley graph and find a minimal presentation.',mini('d5'))+
      action('trim','Remove relations','Can two minimal sets have different sizes?',mini('d3'))+'</section>'+
      '<section class="panel experiments"><h2>Experiments</h2><div>'+C.examples.map(t=>{
        const rows=A.parse(t.rules.join(','),t.names);
        const graph=A.graph(A.solve(rows.map(r=>r.rel),t.names),3);
        return '<a class="group-choice" href="#example/'+t.id+'">'+thumb(graph,t.names)+
          '<b>'+t.title+'</b><small>'+promptFor(t)+'</small></a>';
      }).join('')+'</div></section>';
  }
  function groups(){
    const sorted=directory.slice().sort((a,b)=>a.order-b.order);
    const example=s=>'<a class="group-choice" href="#player/'+s.id+'">'+preview(s)+
      '<b>'+groupName(s.title)+'</b><small>Order '+s.order+' · '+s.label+'</small></a>';
    modal('Choose a group','<div class="group-search"><input type="search" id="find-group" aria-label="Find a group" placeholder="Search by name, order or graph"><span id="matches"></span></div>'+
      '<section id="triples"><h3>Three generators<button type="button" id="show-triples" class="link" aria-expanded="false"></button></h3><div></div></section>'+
      '<h3>All groups</h3><div class="all-groups">'+sorted.map(groupCard).join('')+'</div>',true);
    const field=$('#find-group'),cards=all('.all-groups .group-choice');
    const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[×⋊]/g,'x').replace(/[^a-z0-9]/g,'');
    field.oninput=()=>{
      const q=normalize(field.value);
      let count=0;
      sorted.forEach((t,i)=>{
        const aliases={'2i':'binary icosahedral SL2Z5 double cover A5',gl23:'GL2Z3 general linear',c7rtc6:'AGL1Z7 affine',a5xc2:'full icosahedral','2o':'binary octahedral group 2O double cover S4',c4xv4:'C4xC2xC2 C4xC22',c6xv4:'C6xC2xC2 C6xC22',c8xv4:'C8xC2xC2 C8xC22',d3xv4:'D3xC2xC2 D3xC22',c3x3:'C3xC3xC3',c2x3:'C2xC2xC2',s4:'Douglas Hofstadter cabley truncated cube truncated octahedron rhombicuboctahedron',a5:'Francisco Lara-Dammer triangles decagons',a4:'truncated tetrahedron cuboctahedron',a4xc2:'truncated cube',dic6xc2:'Dic6xC2',dic8:'Dic8',q32:'Dic16',d3:'S3',sl23:'SL2Z3 binary tetrahedral'};
        const ok=!q||(+q===t.order)||(!/^\d+$/.test(q)&&[t.name,t.key,aliases[t.id],...t.options.filter(s=>s.shape||s.portrait).map(s=>s.label)].some(x=>x&&normalize(x).includes(q)));
        cards[i].hidden=!ok;if(ok)count++;
      });
      const toggle=$('#show-triples'),expanded=toggle.getAttribute('aria-expanded')==='true';
      toggle.hidden=!!q;
      toggle.textContent=expanded?'Show fewer':'All '+triples.length+' graphs →';
      const matches=q?triples.filter(s=>+q===s.order||/[a-z]/.test(q)&&
        [s.title,s.groupId,s.label].some(x=>normalize(x).includes(q))):expanded?triples:triples.slice(0,4);
      $('#triples>div').innerHTML=matches.map(example).join('');
      $('#triples').hidden=!matches.length;
      $('#matches').textContent=count+' '+(count===1?'group':'groups');
    };
    $('#show-triples').onclick=e=>{
      const b=e.currentTarget;
      b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true');
      field.oninput();
    };
    field.oninput();field.focus();

  }
  function chooseSeries(t){
    const choices=t.options.map((s,i)=>{
      const rels=s.rules.flatMap(r=>A.parse(r,s.names)).map(r=>eq(r,s.names,t.identity));
      const art=t.cyclic||s.shape||['s4','a4','a5','sl23','a4xc2','2o'].includes(t.id)?preview(s):'<span class="num">'+(i+1)+'</span>';
      return '<a href="#player/'+s.id+'" class="sequence-choice">'+art+'<span><b>'+s.label+'</b>'+math('⟨'+s.names.join(', ')+' | '+rels.join(', ')+'⟩')+'</span><span>→</span></a>';
    }).join('');
    modal(t.name+' · Choose a presentation','<div class="picker-header">'+preview(t)+'<span>Order '+t.order+' · '+choicesFor(t)+'<br>'+btn('groups','Change group','link')+'</span></div>'+choices);
  }
  AnimationExport.bind($('#board .heading .tools'));
  function pauseSequence(){
    clearTimeout(autoTimer);playing=false;
  }
  function schedule(){
    if(!playing||mode!=='player')return;
    clearTimeout(autoTimer);
    if(at===rows.length){pauseSequence();renderSequence();return}
    const remaining=animationEnd+Number(speed.value)-performance.now();
    autoTimer=setTimeout(()=>{if(playing)stepForward()},Math.max(0,remaining));
  }
  function stepForward(){
    if(busy||at>=rows.length)return;
    const i=active(rows).length;
    if(i>=rows.length)return;
    const next=rows.map((r,j)=>j===i?{...r,off:false}:r);
    commit(next,{label:'Added ',row:rows[i]},true);
  }
  function reorder(i,j){
    if(mode!=='player'||i===j||i<at||j<at||i>=rows.length||j>=rows.length||busy)return;
    pauseSequence();
    const ordered=rows.slice();
    ordered.splice(j,0,ordered.splice(i,1)[0]);
    // Only unplayed steps can move. Earlier snapshots retain their
    // mathematics while inheriting the new order of the remaining steps.
    log=log.slice(0,at+1).map((s,k)=>({...s,rows:ordered.map((r,n)=>({...r,off:n>=k}))}));
    rows=log[at].rows;renderEditor();history();
  }
  function sequenceControls(){
    const done=at===rows.length;
    const manual=playMode==='manual',wait=busy?'disabled':'';
    return '<div class="seq-buttons">'+
      btn('previous',icon('undo',16)+' Undo relation','','title="Reverse the last relation" '+(!at?'disabled':''))+
      (manual?btn('next',done?'Finished':'Next relation →','primary',done?'disabled':wait):
        btn('autoplay',playing?'Ⅱ Pause':icon('play',15)+(done?' Play again':at?' Resume':' Play'),'primary',playing?'':wait))+
      btn('rewind',icon('reset',15),'','title="Start over" aria-label="Start over" '+(!at?'disabled':''))+'</div>';
  }
  function renderSequence(){
    const manual=playMode==='manual',t=groupFor(activity.groupId);
    $('#choices').innerHTML='<p class="minor">'+groupName(t.name)+' · order '+t.order+' · '+choicesFor(t)+'</p>'+
      btn('choose-series',activity.label+icon('down'),'version','data-key="'+t.id+'"');
    $('#rules').innerHTML='<div class="row minor"><span>Relation order</span><span>Step '+at+' of '+rows.length+'</span></div>'+
      rows.map((r,i)=>'<div class="seq-row '+(i<at?'applied':i===at?'upcoming':'')+'" data-pos="'+i+'" draggable="'+(i>=at&&!playing)+'">'+
        '<span class="num">'+(i<at?'✓':i+1)+'</span>'+math(eq(r))+
        (i<at?'':btn('up','↑','','data-index="'+i+'" aria-label="Move relation '+(i+1)+' up" '+(i===at||playing?'disabled':''))+
         btn('down','↓','','data-index="'+i+'" aria-label="Move relation '+(i+1)+' down" '+(i===rows.length-1||playing?'disabled':'')))+'</div>').join('');
    $('#actions').innerHTML='<div class="seq-modes">'+btn('manual','Manual',manual?'active':'')+btn('auto','Animate',manual?'':'active')+
      '</div>'+sequenceControls();
    $('#pace').hidden=manual;
    $('#expanded-player').innerHTML='<div class="row"><span>Step '+at+' of '+rows.length+' · '+(at<rows.length?'Next '+math(eq(rows[at])):'Complete')+'</span>'+sequenceControls()+'</div>';
    $('#expanded-player').hidden=!$('#board').classList.contains('expanded');
  }
  $('#rules').addEventListener('dragstart',e=>{
    const row=e.target.closest('[data-pos]');if(!row)return;
    dragIndex=+row.dataset.pos;e.dataTransfer.setData('text/plain',dragIndex);
  });
  $('#rules').addEventListener('dragover',e=>{
    const row=e.target.closest('[data-pos]');if(!row||dragIndex<0||+row.dataset.pos<at)return;
    e.preventDefault();all('.drop').forEach(b=>b.classList.remove('drop'));row.classList.add('drop');
  });
  $('#rules').addEventListener('drop',e=>{
    e.preventDefault();const row=e.target.closest('[data-pos]');
    if(row&&dragIndex>=0)reorder(dragIndex,+row.dataset.pos);
    dragIndex=-1;
  });
  document.addEventListener('dragend',()=>{dragIndex=-1;all('.drop').forEach(b=>b.classList.remove('drop'))});
  const lists={collapse:C.puzzles,mystery:Studies.mysteries,regular:Studies.graphs,example:C.examples,build:C.targets,trim:C.trims};
  function store(key,value){try{localStorage.setItem('va.pres.'+key,value)}catch{}}
  function get(key){try{return localStorage.getItem('va.pres.'+key)}catch{return null}}
  function modal(title,html,wide=false){
    if(playing){pauseSequence();renderSequence()}
    $('#dialog-title').innerHTML=groupName(title);
    $('#content').innerHTML=html;
    dialog.classList.toggle('wide',wide);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  const regularTour=Studies.graphs.filter(g=>!g.valid);
  const tour=['s4/9','s4/10','a5/4','a5/5'];
  function tourControls(){
    const regular=mode==='regular',bar=$('#portrait-tour');
    const part=regular?regularTour.indexOf(activity):mode==='player'?tour.indexOf(activity.id):-1;
    bar.hidden=part<0;
    if(bar.hidden)return;
    if(regular){
      bar.innerHTML=btn('tour-back','← Back','','title="'+(part?'Previous example':'Return to the collection')+'"')+
        '<strong>Example '+(part+1)+' of '+regularTour.length+'</strong>'+
        btn('tour-next','Next →','',part===regularTour.length-1?'disabled':'');
      return;
    }
    $('#activity p').textContent=(view==='mine'&&at<rows.length?'Add all the relations to see ':'')+activity.hint;
    const artist=part<2?'Doug’s original drawing (Bologna, 2002)':'Francisco’s original drawing (2002)';
    bar.innerHTML=btn('tour-back','← Back','','title="'+(part?'Previous diagram':'Return to the collection')+'"')+
      '<strong>Part '+(part+1)+' of 4</strong>'+btn('tour-next','Next →','',part===3?'disabled':'')+
      btn('portrait',layoutStyle==='Portrait'?'View standard Cayley graph':'View '+artist,'tint');
  }
  function graphCollection(tab){
    const card=(id,caption)=>{
      const t=sequenceList.find(t=>t.id===id);
      return '<a class="task" href="#player/'+id+'">'+preview(t)+'<b>'+groupName(t.title)+'</b><small>'+
        (tab==='cabley'?'Part '+(tour.indexOf(id)+1)+' of 4':'Order '+t.order)+' · '+(caption||t.label)+'</small></a>';
    };
    if(tab==='cabley'){
      const pair=(left,right)=>'<div class="grid portraits">'+[left,right].map(([id,label])=>
        card(id,label).replace('#player/'+id+'"','#player/'+id+'/graph"')).join('')+'</div>';
      return '<h3>Douglas Hofstadter’s “Cabley” diagrams</h3>'+
        '<p>During his 2001–02 sabbatical in Bologna, Doug Hofstadter noticed that a whole coset could travel together along a bundle of parallel edges. He called these bundles “cables.” The discovery helped inspire his course <i>Visual Group Theory and Galois Theory</i> at Indiana University. In Doug’s first drawing, follow the twelve green strands. Then look for bundles of four in both drawings.</p>'+
        pair(['s4/9','Two triangles · A₄ and its other coset'],['s4/10','Six copies of the Klein four-group'])+
        '<h3>In memory of Francisco Lara-Dammer</h3>'+
        '<p>In Doug Hofstadter’s Fall 2002 course at Indiana University, his doctoral student Francisco Lara-Dammer drew the sixty elements of A₅ against a night sky. Pick a decagon or a triangle. Where do its edges go? The strands fan out. Since A₅ has no nontrivial proper normal subgroup, you won’t find “cables” in any of its Cayley graphs.</p>'+
        pair(['a5/4','Six decagons'],['a5/5','Twenty triangles'])+
        '<p>Open a drawing to walk its edges. Choose <b>Back to step 0</b> on a first visit to build it from the free group.</p>';
    }
    if(tab==='diquaternion'){
      const pairs=groupFor('dq8').options.map((t,i)=>card(t.id)+card('dq16/'+i)).join('');
      return '<p>Compare the two groups one row at a time. Start with the three involutions. How many red and blue steps make a half-turn? Which green moves stay the same?</p>'+
        '<div class="grid targets paired">'+pairs+'</div>';
    }
    const section=(title,examples)=>'<h3>'+title+'</h3><div class="grid targets">'+examples.map(([id,label])=>card(id,label)).join('')+'</div>';
    const solids=[
      ['c4/0','Tetrahedron'],['v4/3','Tetrahedron'],['c6/3','Octahedron'],
      ['c2x3/0','Cube'],['d4/0','Cube'],['c4xc2/0','Cube'],
      ['a4/0','Truncated tetrahedron'],['a4/1','Cuboctahedron'],['s4/4','Rhombicuboctahedron'],
      ['s4/0','Truncated cube'],['a4xc2/5','Truncated cube'],['s4/3','Truncated octahedron'],
      ['s4/7','Truncated octahedron · permutahedron'],['s4xc2/3','Truncated cuboctahedron · 3D'],
      ['a5/0','Truncated dodecahedron'],['a5/5','Truncated dodecahedron · Francisco Lara-Dammer'],['a5/1','Icosidodecahedron'],['a5/3','Truncated icosahedron']
    ];
    const prisms=[],antiprisms=[];
    for(let n=3;n<=16;n++){
      if(n!==4){
        const label=n+'-gonal prism';
        prisms.push(['d'+n+'/0',label]);
        if(n%2)prisms.push(['c'+(2*n)+'/'+(n===3?0:4),label]);
        else prisms.push(['c'+n+'xc2/'+(n===6?2:0),label]);
        if(n===8||n===12)prisms.push([n===8?'d4xc2/3':'d3xv4/3',label]);
      }
      if(n>=4)antiprisms.push([n===6?'torus/5':'c'+(2*n)+'/2',n+'-gonal antiprism']);
    }
    return '<p>Each picture uses the vertices and edges of a convex polyhedron. Choose a presentation to build it. Compare the two truncated cubes. Which triangles change direction?</p>'+
      section('Platonic and Archimedean solids',solids)+section('Prisms',prisms)+section('Antiprisms',antiprisms);
  }
  function gallery(tab){
    const collection=['polyhedra','diquaternion','cabley'].includes(tab);
    const isExplore=collection||['collapse','mystery','regular','example'].includes(tab);
    const menu=isExplore?[['collapse','Collapse to {e}'],['mystery','Hidden groups'],['regular','Non-Cayley graphs'],['cabley','“Cabley” diagrams'],['polyhedra','Polyhedra'],['diquaternion','Diquaternion groups']]:[['build','Build a target'],['trim','Remove relations']];
    const tabs='<div class="tabs">'+menu.map(([k,v])=>btn(k,v,tab===k?'active':'')).join('')+'</div>'+
      (isExplore?'<div class="experiment-links">'+C.examples.map(t=>'<a href="#example/'+t.id+'">'+t.title+'</a>').join('')+'</div>':'');
    if(collection){modal('Explore',tabs+graphCollection(tab),true);return}
    // Keep previously shared links to the valid comparison working.
    const list=tab==='regular'?regularTour:lists[tab];
    const intro={
      collapse:'Each presentation gives the trivial group. Add the equations in any order. Can you explain why both generators disappear?',
      mystery:'Which group is hiding in these relations? Try them in any order and predict the group before adding the last one.',
      regular:'Every diagram here fails the Cayley test with the colors and directions shown. <b>Where does regularity fail?</b> Find a walk that closes from one start but stays open from another. <b>What group do the relations define?</b> Impose them everywhere, then choose Show mergers to see which vertices coincide.</p>'+
        '<p>Five examples draw on <a href="https://weddslist.com/groups/building/valid.html" target="_blank" rel="noopener noreferrer">N. S. Wedd’s <i>Valid and Invalid Cayley Diagrams</i></a>. His <a href="https://weddslist.com/groups/building/tbe.html" target="_blank" rel="noopener noreferrer">toll-bean rules</a> explain the orange triangles on the two squares.',
      example:'Change one relation at a time. Predict the order before you check the graph.',
      build:'Read the colored graph, then present the same group with as few equations as you can. Each equality counts once.',
      trim:'Start with too many relations. Remove one at a time, keeping the target group. Can two minimal sets have different sizes?'
    }[tab];
    const cards=list.map(t=>{
      const key=tab+'/'+t.id,done=get('done.'+key);
      let inside='';
      if(tab==='regular'){
        const {box:b,html}=Diagram.preview(Studies.source(t.square||t),t.names);
        inside='<svg viewBox="'+[b.x-b.width/2,b.y-b.height/2,b.width,b.height].join(' ')+'" aria-hidden="true">'+html+(t.mod?tollMarks(t):'')+'</svg><b>'+t.title+'</b><small>'+t.next.length+(t.mod?' states':' vertices')+'</small>';
      }else if(tab==='build'){
        const G=A.graph(A.target(t)),{box:b,html}=Diagram.preview(G,t.names);
        inside='<svg viewBox="'+[b.x-b.width/2,b.y-b.height/2,b.width,b.height].join(' ')+'" aria-hidden="true">'+html+'</svg>'+
          '<b>'+t.name+'</b><small>Order '+t.order+' · '+t.names.join(', ')+(t.variant?' · '+t.variant:'')+'</small>';
      }else{
        inside='<b>'+t.title+'</b>'+math(t.rules.flatMap(r=>A.parse(r,t.names)).map(r=>eq(r,t.names,tab==='trim'?groupFor(t.id).identity:'e')).join(', '));
        if(tab==='example')inside+='<small>'+promptFor(t)+'</small>';
      }
      return '<a class="task" href="#'+key+'">'+(done?'<span class="done">✓ Solved</span>':'')+inside+'</a>';
    }).join('');
    modal(isExplore?'Explore':'Challenges',tabs+'<p>'+intro+'</p><div class="grid '+(['build','regular'].includes(tab)?'targets':'')+'">'+cards+'</div>',true);
  }
  function syntax(){
    const [a,b]=names;
    modal('Entering relations','<p>Use '+math(names.join(', '))+'. A word on its own is set equal to '+math(identity)+'. Read products from '+direction()+'.</p>'+
      '<h3>Accepted notation</h3><p><code>'+a+'^3 = 1</code>, <code>'+a+'3</code> and '+math(a+'³ = '+identity)+' mean the same thing. Use <code>'+a+'^-1</code> for an inverse'+(b?' or <code>('+a+b+')^4</code> for a repeated word':'')+'.</p>'+
      '<p>Use commas to enter several equations. A chain like '+math(a+'² = '+(b||a)+'³ = '+identity)+' adds two relations. The whole entry is checked before any changes are made.</p>'+
      '<p>Use up to 16 relations and 128 expanded letters per side. A single generator power equal to '+math(identity)+' can have exponent up to 50,000,000.</p>');
  }
  function limits(){
    modal('What can the app prove?', '<h3>Finite order</h3><p>Some groups have exact normal forms. For others, the app fills a table of moves, identifying vertices only when an equation or an inverse forces them together. A completed table is checked at every vertex.</p>'+
      '<h3>Infinite order</h3><p>The symbol ∞ requires a proof, such as a normal form with an unbounded coordinate or a map onto an infinite group. A large picture alone cannot establish this.</p>'+
      '<h3>Unknown order</h3><p>The search has a work limit. A partial graph shows only the identifications proved so far. Distinct dots might still merge. In general, no algorithm can always decide even whether a finite presentation gives the trivial group.</p>'+
      '<h3>How much is visible?</h3><p>For groups of order 128 or less, the app shows every vertex. Otherwise the graph shows a neighborhood of your current word, with dashed edges leading farther. Radius changes how many steps you see. Zoom changes the scale.</p>'+
      '<p>Try <a class="link" href="#example/large">Ten million vertices</a> and turn off the long relation. Watch the order as well as the graph.</p>');
  }
  function help(){
    const colors='<h3>Highlight merges</h3><p>During an animated collapse, vertices that are about to merge light up in matching colors. The colors last for one step. Use Replay to watch again.</p><h3>Color nodes</h3><p>Color each word by its endpoint in the selected group. In D₃, for example, both directions of a flip lead to the same blue vertex. Choose a color to follow the vertices that will merge. Turn on Original words to see how different paths reach that element.</p>';
    if(mode==='player'){
      modal('Play a presentation','<p>Select a presentation and drag its equations into order, or use the arrows. Manual advances one relation at a time. Animate plays the sequence. Adjust the pause above the graph without changing how fast the vertices move. View Cayley graph shows the final graph without changing your step.</p><p>Undo relation pauses playback and reverses the last step. Turn on Animate collapse to watch the vertices separate. Zoom and walk controls are independent. You can rearrange any remaining steps. Reset returns to the free group with your chosen order.</p><p>Gold marks the identity. Mint marks your current vertex. Try walking before a collapse, then follow the same word in the new graph.</p>'+colors);return;
    }
    if(mode==='regular'){
      modal('The regularity test','<p>Read products from '+direction()+'. Every colored line without an arrow goes both ways. The numbers identify vertices in the original diagram.</p>'+
        '<h3>Test a path equality</h3><p>Select a count to see where the two words agree. Choose a starting vertex or use Show a failure. Trace follows both paths one letter at a time. If one path ends first, its marker waits.</p>'+
        '<h3>Impose the equation</h3><p>A Cayley graph would have to satisfy each equality everywhere. Check the equations in any order. The original diagram stays fixed while the free group on the right collapses.</p>'+
        '<h3>Compare the vertices</h3><p>Show mergers appears when the app can map the original graph onto the computed Cayley graph preserving every colored move. Matching fills identify the vertices that coincide.</p>');
      return;
    }
    if(mode==='free'&&names.length!==2){
      modal('Free play','<p>Switch between one, two and three generators. Each has its own history in this session.</p>'+
        (names.length===1?'<p>Start on the integer line. Try a¹² = 1 and then a⁸ = 1. Why do four vertices remain?</p>':
          '<p>Try a², b² and c², then make each pair commute. The resulting graph is a cube. Larger examples may show a partial graph while the order is unknown.</p>')+
        '<p>Walk using the colored buttons or select a vertex. A line without arrows goes both ways.</p>'+colors+btn('syntax','Input guide','tint'));
      return;
    }
    modal('Group presentations','<p>Begin with the free group on two generators. In '+math('⟨a, b | ab = ba⟩')+' the bar means “subject to.” Starting anywhere, the two paths must end together. All consequences of that identification also apply.</p>'+
      '<h3>Read the graph</h3><p>Read products from '+direction()+'. Walking a then b gives '+math(rtl?'ba':'ab')+'. Use the direction button to change notation while keeping your path.</p><p>Gold marks the identity. Mint marks your current vertex. Gray vertices all have the same status. Follow a colored arrow for a generator and go against it for its inverse. A solid line without an arrow goes both ways. A loop stays at the same vertex. Select a vertex to move there, or use the four walk buttons. Drag the diagram to pan.</p>'+
      colors+'<h3>Experiment</h3><p>Switch equations off, edit them or remove them. Click any history entry to revisit that presentation. In History, choose <b>Download as a text file</b> to save your steps, the intermediate groups and the reasons for their orders.</p>'+
      '<h3>Minimal or minimum?</h3><p>A minimal set has no dispensable equation. A minimum set has the fewest equations among all presentations using these two generators. A minimum within a supplied list can be larger than the unrestricted minimum.</p>'+
      '<p>For a finite group on two formal generators you need at least two equations. One relation imposes at most one linear condition on the two exponent sums, leaving an infinite abelian quotient.</p>'+
      '<div class="tabs" style="margin:18px 0 0">'+btn('syntax','Input guide')+btn('limits','Order and limits')+btn('trim','Try removing relations')+'</div>');
  }
  function route(event){
    if(!window.history.state)window.history.replaceState({fromApp:!!event},'');
    pauseSequence();++seq;worker?.terminate();clearTimeout(timer);busy=false;
    dialog.close();
    if($('#board').classList.contains('expanded'))expand();
    $('#plot').replaceChildren();$('#walk').replaceChildren();$('#switch').replaceChildren();
    const [kind,group,index,previewMode]=location.hash.slice(1).split('/');
    const k=kind==='player'?(index?group+'/'+index:groupFor(group)?.options[0].id):group;
    const list=kind==='player'?sequenceList:lists[kind];
    const item=Array.isArray(list)&&list.find(t=>t.id===k);
    if(id)memory.set(id,{log,at});
    const home=!item&&kind!=='free';
    $('#go-back').hidden=home&&!window.history.state.fromApp;
    $('#landing').hidden=!home;$('.workspace').hidden=home;$('#home-link').setAttribute('aria-current',home?'page':'false');
    $('#expanded-player').hidden=true;
    $('#activity').hidden=true;
    window.scrollTo(0,0);
    if(home){
      id=null;activity=null;goal=null;mode='home';model=null;landing();
      all('nav button').forEach(b=>b.classList.remove('active'));
      if(kind==='explore'&&['cabley','polyhedra','diquaternion','regular'].includes(group))gallery(group);
      return;
    }
    const rank=group==='1'||group==='3'?+group:2;
    mode=item?kind:'free';id=item?kind+'/'+k:rank===2?'free':'free/'+rank;activity=item||null;
    $('#rank-picker').hidden=mode!=='free';
    for(const b of all('#rank-picker button'))b.setAttribute('aria-pressed',+b.dataset.index===rank);
    $('#view-final').hidden=mode!=='player';
    $('#pace').hidden=true;
    $('.editor').classList.toggle('player',mode==='player');
    $('#motion-tools').classList.toggle('no-walk',mode==='regular');
    names=item?item.names:['a','b','c'].slice(0,rank);
    goal=['build','trim'].includes(mode)?C.targets.find(t=>t.id===k):null;
    identity=(mode==='player'?groupFor(item.groupId):goal)?.identity||(names.length===1?'1':'e');
    Diagram.setIdentity(identity);
    target=goal?A.target(goal):mode==='player'?A.target(item):null;
    resetColors();
    if(item?.id==='c6xc2/2')layoutStyle='Rings';
    view=mode==='build'?'target':mode==='regular'?'both':'mine';
    $('#board').classList.toggle('study',mode==='regular');
    $('#board h2').textContent=mode==='regular'?'Regularity test':'Cayley graph';
    unfold=false;inspectRow=mode==='regular'?names.length:0;start=0;fibers=false;
    initial=activity&&mode!=='build'?activity.rules.flatMap(x=>A.parse(x,names)).map(r=>({...r,off:['collapse','mystery','regular','player'].includes(mode)})):[];
    if(mode==='regular')start=Studies.analyze(item,initial[inspectRow]).pass[0];
    ({log,at}=memory.get(id)||{log:[],at:-1});
    radius=names.length===3&&mode!=='regular'?null:names.length===3?2:3;walk=[];targetWalk=[];model=null;replay=null;
    all('nav button').forEach(b=>b.classList.toggle('active',b.dataset.action===(goal?'challenges':mode==='player'?'groups':item?'explore':'free')));
    $('#activity').hidden=!item;
    if(item){
      const title=mode==='player'?'':mode==='build'?'Build '+goal.name:item.title;
      const prompt=mode==='player'?item.hint||'Drag the remaining relations or use the arrows to reorder them. Choose Manual or Animate.':mode==='build'?'Find a minimal presentation for this '+goal.order+'-vertex graph. Can you do it with fewer relations?':
        mode==='trim'?'Switch off relations while keeping '+goal.name+' of order '+goal.order+'. Stop when every remaining relation is essential.':promptFor(item);
      $('#activity').innerHTML='<div class="row"><div>'+(title?'<h2>'+groupName(title)+'</h2>':'')+'<p>'+prompt+'</p></div>'+btn(mode==='player'?'groups':kind,(mode==='player'?'Change group':goal?'Change challenge':'Change example')+icon('down',16))+'</div>';
    }
    $('#rules').classList.toggle('choose',['collapse','mystery','regular'].includes(mode));
    $('#entry').hidden=['collapse','trim','mystery','regular','player'].includes(mode);
    field.placeholder='e.g. '+names[0]+'^3 = '+identity;
    $('#why').hidden=true;
    $('#legend').innerHTML=names.map((x,i)=>'<span class="math"><svg width="30" height="14" viewBox="0 0 30 14" aria-hidden="true"><path d="M1 7H26M20 2l8 5-8 5" stroke="'+['#df2621','#163ff1','#259403'][i]+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'+x+'</span>').join('');
    if(mode==='free'&&rank===2&&transfer){
      if(at<0){log=[{rows:[],action:'Free group'}];at=0}
      commit(transfer.rows,transfer.label);transfer=null;
    }else if(at<0)commit(initial,active(initial).length?'Starting presentation':'Free group');
    else restore(at);
    if(mode==='player'&&(previewMode==='graph'||previewMode==='3d')){
      view='target';
      if(previewMode==='3d'&&activity.shape==='octahedral')layoutStyle='3D';
    }
  }
  function resetInput(){
    editing=-1;bad=[];field.value='';field.removeAttribute('aria-invalid');
    $('#error').hidden=true;$('[data-action=cancel]').hidden=true;
    $('#relation-form label').textContent='Add a relation';$('#submit').innerHTML=icon('plus')+' Add';
  }
  function error(msg){
    $('#error').textContent=msg;$('#error').hidden=false;field.setAttribute('aria-invalid','true');field.focus();
  }
  function enter(text){
    let additions;
    try{additions=A.parse(text,names,rtl)}catch(e){error(e.message);return}
    if(rows.length+additions.length-(editing>=0?1:0)>16){error('Keep at most 16 relations. You can delete unused ones.');return}
    if(goal)for(const r of additions){
      const u=target.key(r.l),v=target.key(r.r);
      if(u!==v){
        const verts=A.graph(target).nodes;
        view='target';targetWalk=[];bad=[u,v].map(key=>verts.findIndex(p=>target.key(p.w)===key));draw(true);
        error(eq(r)+' fails in '+goal.name+'. From the identity the paths end at '+Diagram.vertexLabel(plots[0].G.nodes[bad[0]],names)+' and '+Diagram.vertexLabel(plots[0].G.nodes[bad[1]],names)+'. Your presentation is unchanged.');
        return;
      }
    }
    let next=rows.slice();
    const stages=[];
    if(editing>=0)next.splice(editing,1);
    let pos=editing<0?next.length:editing;
    for(const row of additions){
      const duplicate=next.findIndex(r=>eq(r)===eq(row));
      if(duplicate>=0){
        if(!next[duplicate].off){error(eq(row)+' is already active.');return}
        next[duplicate]={...next[duplicate],off:false};
      }else next.splice(pos++,0,row);
      stages.push({rows:next.slice(),action:{label:editing>=0&&stages.length===0?'Edited to ':'Added ',row}});
    }
    if(mode==='build'&&view==='target')view='mine';
    const last=stages.pop();
    commit(last.rows,last.action,editing<0,stages);
    field.focus();
  }
  $('#relation-form').onsubmit=e=>{e.preventDefault();enter(field.value)};
  field.oninput=()=>{
    $('#error').hidden=true;field.removeAttribute('aria-invalid');
    if(bad.length){bad=[];draw()}
  };
  function commit(next,action,animate=false,stages=[]){
    resetInput();
    // Entries are immutable. Restarting an exploration keeps the earlier
    // attempt available for comparison in the same log.
    log=log.slice(0,at+1);
    log.push(...stages,{rows:next,action});at=log.length-1;rows=next;
    solve(animate);
  }
  function restore(i){
    if(!log[i])return;
    pauseSequence();
    let animate=false,quotient;
    if(model&&!busy&&Math.abs(i-at)===1&&motionMerge.checked&&view!=='target'){
      const before=active(rows),after=active(log[i].rows);
      const subset=(a,b)=>a.every(r=>b.some(s=>eq(r)===eq(s)));
      if(before.length>after.length&&subset(after,before)){
        quotient={rows,walk,radius:model.graph.radius};
        animate=true;
      }else if(before.length<after.length&&subset(before,after))animate=true;
    }
    resetInput();fibers=false;at=i;rows=log[at].rows;walk=[];
    solve(animate,false,false,quotient);
  }
  function background(data,receive){
    const ticket=++seq;
    if(worker)worker.terminate();
    clearTimeout(timer);
    const fallback=()=>{
      if(ticket!==seq)return;
      worker?.terminate();worker=null;clearTimeout(timer);
      setTimeout(()=>{if(ticket===seq)receive(A.inspect(data))},0);
    };
    try{
      const source='const engine=('+makeAlgebra.toString()+')();onmessage=e=>postMessage(engine.inspect(e.data));';
      const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
      worker=new Worker(url);URL.revokeObjectURL(url);
      worker.onmessage=e=>{if(ticket===seq){clearTimeout(timer);receive(e.data);worker.terminate();worker=null}};
      worker.onerror=fallback;
      worker.postMessage(data);
      timer=setTimeout(()=>{
        if(ticket!==seq)return;
        worker.terminate();worker=null;
        if(data.checks){background({...data,checks:false,pending:[]},receive);return}
        busy=false;
        $('#group').textContent='Search stopped · order unknown';
        $('#why').textContent='The time limit was reached. Try switching off a relation.';
        $('#plot').textContent='Search stopped. Edit the presentation to try again.';
        $('#caption').textContent='No order was inferred.';$('#walk').innerHTML='';
      },4000);
    }catch{fallback()}
  }
  function solve(animate,refresh=false,moving=false,quotient){
    if(mode==='player'&&!refresh){view='mine';if(layoutStyle==='Portrait')layoutStyle=''}
    const old=model?.graph;
    const prev=(animate||moving)&&old&&!quotient?old.nodes.map(p=>p.w):[];
    busy=true;
    if(!refresh){
      $('#group').textContent='Checking presentation…';
      $('#why').textContent='';$('#message').hidden=true;$('#verdict').innerHTML='';
      renderEditor();history();
    }
    const pending=log.flatMap((entry,i)=>i!==at&&!entry.summary?[{i,rows:entry.rows}]:[]).slice(-16);
    // A radius-two ball cannot yet show a hexagon or octagon closing.
    let depth=radius;
    if(depth===null){
      depth=active(rows).length<=3?2:!activity||['octahedral','nauru'].includes(activity.shape)?4:3;
    }
    background({rows,names,walk,radius:depth,old:prev,quotient,library:C.library,goal,checks:!refresh&&(names.length!==3||mode==='free'),pending},m=>{
      busy=false;
      if(refresh&&model)m.tests=model.tests;
      if(mode==='player'&&Triples.mark(m.graph,activity))m.name=activity.title;
      if(mode==='free'&&names.length===3){
        const known=triples.find(t=>Triples.mark(m.graph,t));
        if(known)m.name=known.title;
      }
      model=m;
      log[at].summary={name:m.name,size:m.size,reason:m.reason};
      for(const {i,summary} of m.previous)log[i].summary=summary;
      if(!refresh)replay=old&&(m.graph.split||m.graph.map).some(i=>i>=0)?{old,next:m.graph}:null;
      else replay=null;
      renderEditor();outcome();history();draw(!moving);
      const duration=animate&&motionMerge.checked?play():0;
      animationEnd=performance.now()+(duration||0);
      if(moving&&old&&motionMoves.checked&&view!=='target')Motion.morph(plots[0],old,names,labels,true);
      schedule();
    });
  }
  function renderEditor(){
    const used=active(rows);
    $('#view-final').disabled=busy;
    $('#formula').innerHTML=formula(rows,true);
    $('#formula').classList.toggle('long',formula(rows).length>25);
    $('[data-action=undo]').disabled=at===0;
    $('[data-action=redo]').disabled=at===log.length-1;
    $('[data-action=restart]').disabled=at===0&&log.length===1;
    if(mode==='player'){renderSequence();return}
    const options=names.length===1?['a6','a8','a12']:names.length===3?
      ['a2','b2','c2','ab=ba','bc=cb','ac=ca']:['a^3=e','b^2=e','ba=a^-1b','ab=ba'];
    const available=mode==='free'&&options.filter(x=>!rows.some(r=>eq(r)===eq(A.parse(x,names)[0])));
    $('#choices').innerHTML=mode==='free'&&rows.length<(names.length===3?6:3)&&available.length?'<p class="minor">Try a relation</p><div class="chips">'+available.map(x=>btn('quick',math(eq(A.parse(x,names)[0])),'','data-rule="'+x+'"')).join('')+'</div>':'';
    const study=mode==='regular',puzzle=['collapse','mystery','regular'].includes(mode),trim=mode==='trim';
    let k=0;
    $('#rules').innerHTML=rows.length?'<div class="row minor"><span>'+(study?'Impose everywhere':puzzle?'Choose the next relation':trim?'Keep or remove':'Relations')+'</span><span>'+used.length+' of '+rows.length+' active</span></div>'+
      rows.map((r,i)=>{
        const test=!r.off&&!busy&&model?.tests[k],num=k;
        if(!r.off)k++;
        const show=test&&!puzzle&&!trim;
        return '<div class="rule '+(study&&i===inspectRow?'selected ':'')+(r.off?'off':'')+'"><label class="check"><input type="checkbox" data-index="'+i+'" '+(r.off?'':'checked')+'>'+math(eq(r))+'</label>'+
          (study?btn('inspect',Studies.analyze(activity,r).pass.length+' / '+activity.next.length,'tag inspect','data-index="'+i+'" title="Check this equation at every start"'):'')+
          (show?btn('test',test.status,'tag '+test.status,'data-index="'+num+'" title="See what happens without this relation"'):'')+
          (puzzle||trim?'':ic('edit','edit','Edit relation','data-index="'+i+'"')+ic('remove','trash','Delete relation','data-index="'+i+'"'))+'</div>';
      }).join(''):'';
    $('#actions').innerHTML=study?btn('proof','Explain this graph','tint'):
      mode==='mystery'?btn('proof',used.length===rows.length?'Why this group?':'Reveal the group','tint'):puzzle?btn('restart','Try another order','tint')+btn('proof','Why trivial?'):
      trim?btn('check','Check minimality','primary')+btn('proof','Solution'):
      mode==='build'?btn('hint','Hint','tint')+btn('proof','Show an answer'):'';
    if(activity&&rows.length&&names.length===2)$('#actions').insertAdjacentHTML('beforeend',btn('transfer','Open in free play','transfer'));
  }
  function outcome(){
    const {name,size,reason,match,tests}=model;
    const count=active(rows).length;
    const minimal=!!count&&tests.length===count&&tests.every(t=>t.status==='Needed');
    const finite=size!==null&&size!==Infinity;
    const title=names.length===1&&size===Infinity?'Free group F₁ ≅ ℤ':names.length===1&&size===1?'Trivial group {1}':['F₂','F₃'].includes(name)?'Free group '+name:name==='{e}'?'Trivial group {e}':name||(!finite?size===Infinity?'Infinite group':'Partial graph':'Finite group');
    $('#group').innerHTML='<b>'+groupName(title).replace(/∗\[([^\]]+)\]/,'∗<sub>$1</sub>')+'</b><small>Order '+(size===null?'unknown':'= '+order(size))+'</small>';
    $('#why').textContent=(rtl&&reason.startsWith('Substitute ')?'Left-to-right notation. ':'')+reason;
    let msg='',good=false;
    if(mode==='player'&&activity.id==='dic6/4'&&name==='C₃ ⋊ C₈'){
      msg='Here s has order 8. Its square is r³, and it inverts r⁴ of order 3. Compare the 24 vertices in “Four relations”.';
    }else if(mode==='player'&&activity.id==='dic6/0'&&name==='C₆ ⋊ C₄'){
      msg='Here s has order 4. This group is also Dic₆ × C₂. No element has order 8. Compare “Three essential relations”.';
    }else if(mode==='player'&&count===rows.length){
      good=size===activity.order;
      if(good&&activity.id==='dic6/4'){
        msg='Minimal, but not minimum. Without the order-six relation, the group is C₃ ⋊ C₈ of order 24. Dropping either other relation gives an infinite group. Compare “Two relations”.';
      }else if(good&&activity.shape==='octahedral'){
        msg='Complete · S₄ × C₂ of order 48. Choose 3D under Layout, then drag the solid to rotate it.';
      }else if(good)msg='Complete · '+activity.title+' of order '+order(size)+'. Try a different order or another presentation.';
    }else if(mode==='player'&&activity.shape&&model.graph.sites){
      msg='Already '+activity.title+' of order '+order(size)+'. Which relations can you now leave out?';good=true;
    }else if(mode==='mystery'&&count===rows.length){
      msg='You found '+activity.answer+'. Open the explanation to see why.';good=true;
    }else if(mode==='collapse'&&size===1){
      msg=count===rows.length?'You reached {e}. Can you prove why both generators vanish?':'Already trivial. Every remaining equation will be redundant.';good=true;
    }else if(mode==='build'&&match){
      good=true;
      msg='Target reached. '+(count===2?'Two equations are minimum. One always leaves an infinite abelian quotient.':
        minimal?'Every equation is needed. This is minimal. A shorter presentation may exist.':
        tests.some(t=>t.status==='Redundant')?'Can you remove a redundant equation?':'Minimality is still undetermined.');
    }else if(mode==='trim'){
      good=match&&minimal;
      msg=!match?(size===null?'The search could not confirm this subset. Try restoring a relation.':'The group has grown. Restore a relation or try a different combination.'):
        good?'Minimal with '+count+' equations. '+(count===activity.min?'This is also the smallest subset of the supplied list.':'A smaller subset of this list works too!'):'The remaining equations still give '+goal.name+'.';
      if(good&&count===2)msg+=' Two is also the unrestricted minimum.';
    }
    if(good)store('done.'+id,'yes');
    $('#message').hidden=!msg;$('#message').innerHTML=groupName(msg);
    $('#message').className=good?'success':'';
    let verdict='';
    if(!goal&&!['collapse','regular','mystery','player'].includes(mode)&&count&&minimal)verdict=count===names.length&&finite?'Minimum with these generators. Fewer relations would leave an infinite abelian quotient.':'Minimal. Removing any active equation changes the presented group with these generators.';
    if(!model.graph.exact)verdict='Partial graph. Distinct vertices may still merge. '+reason;
    $('#verdict').innerHTML=verdict?'<p class="verdict '+(model.graph.exact?'':'warning')+'">'+verdict+'</p>':'';
  }
  function history(){
    $('#history').innerHTML=log.map((s,i)=>{
      const t=s.summary;
      return btn('restore','<span class="num">'+i+'</span><span><strong>'+actionText(s.action)+'</strong>'+math(formula(s.rows))+
        (t?'<small>'+(t.name?groupName(t.name)+' · ':'')+'Order '+(t.size===null?'unknown':'= '+order(t.size))+'</small>':'')+'</span>',
        'snapshot '+(at===i?'current':''),'data-index="'+i+'" title="Revisit this step"');
    }).reverse().join('');
  }
  function save(){
    const text=['Visual Algebra · Group presentations',activity?.title||goal?.name||'Free play','Read products from '+direction()+'.',''].concat(log.flatMap((s,i)=>{
      const t=s.summary||A.inspect({rows:s.rows,names,checks:false,library:C.library,goal});
      return [i+'. '+actionText(s.action),formula(s.rows),(t.name?t.name+' · ':'')+'Order '+(t.size===null?'unknown':'= '+order(t.size)),t.reason,''];
    })).join('\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='presentations-'+id.replace('/','-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function applyView(){
    for(const {svg,b} of plots){
      const w=b.width/zoom,h=b.height/zoom;
      svg.setAttribute('viewBox',[b.x-w/2+pan[0]*b.width,b.y-h/2+pan[1]*b.height,w,h].join(' '));
      svg.classList.toggle('detail',zoom>=1.55);
    }
  }
  // A walk in the target supplies an equation when it reaches e
  // or arrives by a different word at an already labelled vertex.
  function trace(svg,G,w){
    if(!w.length||G.home===-1)return;
    let p=G.home;
    for(const c of w){
      const q=G.nodes[p].next[c];
      if(q===undefined)break;
      const [i,j]=c>0?[p,q]:[q,p];
      const link=svg.querySelector('[data-edge="'+[i,j,Math.abs(c)].join()+'"]')||
        svg.querySelector('[data-edge="'+[j,i,Math.abs(c)].join()+'"]');
      link?.classList.add('traced');p=q;
    }
  }
  const colorNodes=$('#color-nodes'),colorGroup=$('#color-group'),originalWords=$('#original-words');
  let quotient=null,pinned=null,layoutStyle='';
  const cycles=Array.from({length:128},(_,i)=>{
    const order=i+1,id='c'+order;
    return {id,order,names:['a'],identity:'1',name:'C'+[...String(order)].map(c=>'₀₁₂₃₄₅₆₇₈₉'[c]).join(''),rules:['a'+order]};
  });
  let colorTargets;
  function colorChoices(){
    const choices=names.length===1?cycles:names.length===3?triples:C.library;
    if(choices===colorTargets)return;
    colorTargets=choices;
    colorGroup.innerHTML=choices.map(t=>'<option value="'+t.id+'">'+(t.shape==='cube'?'Cube':t.shape?t.title+' · '+t.label:t.name)+(t.variant?' · '+t.variant:'')+'</option>').join('');
    if(choices===cycles)colorGroup.value='c6';
  }
  function resetColors(){
    quotient=null;pinned=null;layoutStyle='';
    $('#rotation').hidden=true;$('#yaw').value=22;$('#pitch').value=16;
    $('#layout-option').hidden=true;
    colorChoices();
    $('#color-option').hidden=$('#merge-option').hidden=mode==='regular';
    $('#color-panel').hidden=true;
  }
  function nodeColors(){
    const enabled=colorNodes.checked&&mode!=='regular';
    $('#color-panel').hidden=!enabled;
    if(!enabled)return null;
    const choose=['free','example'].includes(mode);
    const t=choose?colorTargets.find(g=>g.id===colorGroup.value):goal||activity;
    if(!quotient||quotient.source!==t){
      const marked=mode==='collapse'?{...t,order:1}:t;
      quotient={source:t,...Projection.create(marked)};
      pinned=null;
    }
    const group=choose||goal?t.name||t.title:mode==='player'?activity.title:'the final group';
    colorGroup.hidden=!choose;
    $('#color-target').innerHTML=choose?'Color by':groupName('Color by '+group);
    const ok=quotient.compatible(rows);
    originalWords.parentElement.hidden=!ok;
    $('#color-key').hidden=!ok;
    if(!ok){
      $('#color-caption').innerHTML='An active relation fails in '+groupName(group)+'. Choose another group or undo that relation to restore the colors.';
      return null;
    }
    const label=w=>w.length?fmt(w):choose?t.identity||identity:identity;
    const key=$('#color-key'),offset=key.scrollLeft;
    key.innerHTML=quotient.images.map(({id,word,fill})=>btn('pin-image',math(label(word)),'',
      'data-index="'+id+'" style="--swatch:'+fill+'" aria-pressed="'+(pinned===id)+'"')).join('');
    key.scrollLeft=offset;
    $('#color-caption').innerHTML=pinned===null?'Words with the same color end at the same element in '+groupName(group)+'. Select a color to follow it.':
      'Following '+label(quotient.images.find(x=>x.id===pinned).word)+' in '+groupName(group)+'. Select it again to show all colors.';
    const {image}=quotient;
    return w=>{
      const a=image(w);
      return {...a,label:label(a.word),original:originalWords.checked,dim:pinned!==null&&a.id!==pinned};
    };
  }
  function offerLayouts(){
    const options=plots.map(p=>Diagram.layouts(p.G)).find(list=>list.length);
    $('#layout-option').hidden=!options;
    if(!options)return;
    const field=$('#layout');
    field.innerHTML=options.map(s=>'<option>'+s+'</option>').join('');
    field.value=options.includes(layoutStyle)?layoutStyle:options[0];
  }
  const showRelations=$('#show-relations');
  showRelations.onchange=renderRelations;
  function renderRelations(){
    const strip=$('#relation-strip');
    strip.hidden=!showRelations.checked||view==='source'||(view==='target'&&mode!=='player');
    if(!model)return;
    const current=active(rows);
    // Compare occurrences, so even a redundant copy gets its own highlight.
    const previous=(replay?.old.presentationRows||current).map(r=>eq(r));
    const relations=current.map(r=>{
      const text=eq(r),i=previous.indexOf(text);
      if(i>=0)previous.splice(i,1);
      return {text,added:i<0};
    });
    model.graph.presentationRows=current;
    const known=Number.isFinite(model.size)&&model.size<=128&&model.name;
    const isomorphism=known?' ≅ '+(known==='{e}'&&identity==='1'?'{1}':known):'';
    model.graph.presentation={generators:names.join(', '),relations,isomorphism};
    if(strip.hidden)return;
    const shown=view==='target'?rows.map(r=>({text:eq(r)})):relations;
    strip.innerHTML='⟨'+names.join(', ')+' | '+(shown.map(r=>
      '<span class="'+(r.added?'added':'')+'">'+r.text+'</span>').join(', ')||'∅')+'⟩'+
      operators(view==='target'?' ≅ '+activity.title:isomorphism);
  }
  function draw(reset=false){
    if(!model)return;
    if(reset){zoom=1;pan=[0,0]}
    $('[data-action=labels]').hidden=false;
    tourControls();
    renderRelations();
    if(mode==='regular'){studyDraw();return}
    $('#switch').hidden=!goal;
    $('#switch').innerHTML=goal?[['mine','Your graph'],['target','Target · '+goal.name],['both','Both']].map(([k,v])=>btn(k,v,view===k?'active':'')).join(''):'';
    plots=[];
    const paint=nodeColors();
    function figure(G,title,isGoal){
      G.paint=paint;G.style=layoutStyle;
      if(G.sites){G.yaw=+$('#yaw').value;G.pitch=+$('#pitch').value}
      const {box:b,html}=Diagram.draw(G,names,labels);
      plots.push({b,G,isGoal});
      return '<figure>'+(view==='both'?'<figcaption>'+title+'</figcaption>':'')+
        '<svg role="img" aria-label="'+title+', '+G.nodes.length+' visible vertices">'+html+'</svg></figure>';
    }
    const mine=model.graph;
    const finalView=mode==='player'&&view==='target';
    let html=view==='target'?'':figure(mine,'Your Cayley graph',false);
    if(view!=='mine'){
      const complete=A.graph(target,3,targetWalk);
      if(finalView)Triples.mark(complete,activity);
      const title=finalView?activity.title+' · Final graph':goal.name+' · order '+goal.order;
      html+=figure(complete,title,true);
    }
    $('#plot').innerHTML=html;
    if(mode==='player'){
      $('#view-final').hidden=at===rows.length&&!finalView;
      $('#view-final').textContent=finalView?'Back to step '+at:'View Cayley graph';
      $('#view-final').setAttribute('aria-pressed',finalView);
      $('#board h2').textContent=finalView?'Final graph':'Cayley graph';
    }
    all('#plot svg').forEach((svg,i)=>{
      plots[i].svg=svg;
      trace(svg,plots[i].G,plots[i].isGoal?targetWalk:walk);
      if(plots[i].isGoal)for(const v of bad)svg.querySelector('[data-index="'+v+'"]')?.classList.add('error');
    });
    offerLayouts();applyView();
    $('#rotation').hidden=!plots[0].G.depth;
    const targetOnly=view==='target',G=plots[0].G;
    $('#radius').hidden=targetOnly||mine.full;
    $('#depth').textContent='Radius '+mine.radius;
    $('[data-action=less]').disabled=mine.radius<=2;
    $('[data-action=more]').disabled=mine.radius>=mine.maxRadius;
    $('#replay').hidden=!replay||targetOnly;
    const detail=G.full?G.nodes.length+(G.nodes.length===1?' vertex':' vertices'):
      G.nodes.length+' visible vertices · '+(G.exact?'Dashed edges continue beyond this view':'Partial graph, more vertices may merge');
    $('#caption').textContent=G.depth?'Drag to rotate · 12 squares, 8 hexagons, 6 octagons':detail;
    const w=targetOnly?targetWalk:walk;
    const here=G.nodes[G.here];
    const art=G.style==='Portrait'&&!G.paint&&Portraits[G.shape];
    const colors=art?.colors||['#df2621','#163ff1','#259403'];
    const palette=art?.symbols?['#cf2150','#0078c3','#555c69']:colors;
    const keys=art?.symbols&&G.shape==='triangles'?['#697382','#298400']:palette;
    all('#legend path').forEach((path,i)=>{
      path.setAttribute('stroke',keys[i]);
      path.setAttribute('d',art&&G.nodes[0].next[i+1]===G.nodes[0].next[-i-1]?'M1 7H28':'M1 7H26M20 2l8 5-8 5');
    });
    if(G.shape==='heisenberg')$('#caption').textContent='c = '+fmt([-2,-1,2,1])+' is central. In Center view a third turn multiplies by c.';
    $('[data-action=labels]').hidden=!!art?.symbols;
    if(art?.symbols)$('#caption').textContent='Francisco Lara-Dammer · Orders 2 (rectangle), 3 (triangle), 5 (pentagon or star) · Choose the standard graph for labels';
    if(art?.names)$('#caption').textContent='Douglas Hofstadter · The green and blue edges within each quartet show '+fmt([2,3,2])+' and '+fmt([3,2,3,2])+'.';
    const products=art?.names?Portraits.products.map((v,i)=>btn('product',math(fmt(v)),'',
      'data-index="'+i+'" style="color:'+(i?'#126cc7':'#06774a')+';background:white"')).join(''):'';
    const word=fmt(w),short=art?.names?art.names[G.sites[G.here]]:here?Diagram.vertexLabel(here,names,G.here===G.home):word;
    $('#walk').innerHTML='<h3>'+(targetOnly?'Walk target':'Walk')+'</h3><div class="walk-keys">'+names.flatMap((_,i)=>[i+1,-i-1]).map(c=>btn('step',math(fmt([c])),['red','blue','green'][Math.abs(c)-1],'data-index="'+c+'"'+(art?' style="color:'+keys[Math.abs(c)-1]+';background:white"':'' ))).join('')+
      products+ic('back','back','Undo last move',w.length?'':'disabled')+btn('home','Reset walk','',w.length?'':'disabled')+'</div>'+
      '<div class="path">'+(w.length?'Path '+math(word)+(word!==short?' = '+math(short):''):'Start at '+math(short)+' or select a vertex')+'</div>'+
      (w.length&&!$('#entry').hidden&&(!goal||targetOnly&&word!==short)?btn('capture',goal?'Use relation':'Close this path','tint'):'');
  }
  // Compare a path equality at every vertex of the fixed diagram.
  // This never supplies a decision about equality in the presented group.
  function tollMarks(g){
    return g.tolls.map(([a,b])=>{
      const [x,y]=g.square.xy[a],[u,v]=g.square.xy[b];
      const angle=Math.atan2(v-y,u-x)*180/Math.PI;
      return '<path transform="translate('+(x+u)/2+' '+(y+v)/2+') rotate('+angle+')" d="M15 0L-11 -13V13Z" fill="#ef8515" stroke="white" stroke-width="1.5"/>';
    }).join('');
  }
  const beanCount=i=>Math.floor(i/4);
  const beans=i=>beanCount(i)+' bean'+(beanCount(i)===1?'':'s');
  const stateName=i=>activity.mod?(i%4+1)+' · '+beans(i):i+1;
  function studyDraw(){
    const g=activity,G=model.graph,src=Studies.source(g),n=g.next.length;
    const r=rows[inspectRow],{pass,fail,pairs}=Studies.analyze(g,r);

    const map=Studies.projection(g,G);
    // With the valid 20-vertex coloring, the verified bijection gives
    // the same layout on both sides without assuming it in advance.
    if(map&&g.valid){
      G.xy=[];map.forEach((j,i)=>G.xy[j]=g.xy[i]);
    }
    const dataView=view!=='mine',showFibers=fibers&&map;
    const compact=g.mod&&!unfold&&!showFibers;
    if(compact)start%=4;
    const [l,h]=pairs[start],ok=l===h;
    const site=i=>compact?i%4:i;
    $('#switch').hidden=false;
    $('#switch').innerHTML=[['both','Compare'],['source','Original'],['mine','Cayley graph']].map(([k,v])=>btn(k,v,view===k?'active':'')).join('')+
      (g.mod&&dataView&&!showFibers?btn('unfold',compact?'Show '+n+' states':'Toll square','tint'):'')+
      (map?btn('fibers',showFibers?'Show paths':'Show mergers',showFibers?'active':''):'');
    plots=[];
    function figure(graph,title,original){
      const {box:b,html}=Diagram.draw(graph,names,original||labels);
      plots.push({b,G:graph,original,compact:original&&compact});
      const extra=original&&compact?tollMarks(g)+'<text class="bean-meter" y="6" text-anchor="middle" font-size="18" font-weight="600" fill="#9c4800">'+beans(start)+' at start</text>':'';
      return '<figure class="'+(original?'original':'computed')+'"><figcaption>'+title+'</figcaption><svg role="img" aria-label="'+title+'">'+html+extra+'</svg></figure>';
    }
    $('#plot').innerHTML=(dataView?figure(compact?Studies.source(g.square):src,g.mod?(compact?'Toll square · modulo '+g.mod:'States · corner and bean count'):(g.id==='wedd10'?'Two rings of triangles':'Original')+' · '+n+' vertices',true):'')+
      (view!=='source'?figure(G,'Presented group · '+(model.name||'order '+order(model.size)),false):'');
    function vertex(svg,i){return svg.querySelector('[data-index="'+site(i)+'"]')}
    function highlight(svg,w,cls){
      let p=start;
      for(const c of w){
        const q=g.next[p][c],color=Math.abs(c);
        const line=svg.querySelector('[data-edge="'+[site(p),site(q),color].join()+'"]')||svg.querySelector('[data-edge="'+[site(q),site(p),color].join()+'"]');
        line?.classList.add(cls);p=q;
      }
    }
    all('#plot svg').forEach((svg,i)=>{
      const plot=plots[i];plot.svg=svg;
      if(showFibers){
        plot.G.nodes.forEach((p,j)=>{
          const k=plot.original?map[j]:j;
          const el=vertex(svg,j);
          el.querySelector('circle:last-of-type').setAttribute('fill','hsl('+((k*137.5+153)%360)+' 68% 82%)');
          el.querySelector('text')?.setAttribute('fill','#182f3a');
          if(plot.original)el.querySelector('title').textContent=stateName(j)+' → '+fmt(G.nodes[k].w);
        });
      }else if(plot.original){
        for(const p of pass)vertex(svg,p).classList.add('agrees');
        vertex(svg,start).classList.add('origin');
        vertex(svg,l).classList.add('left-end');
        if(!ok)vertex(svg,h).classList.add('right-end');
        highlight(svg,r.l,'left-path');highlight(svg,r.r,'right-path');
      }
    });
    applyView();
    $('#radius').hidden=view==='source'||G.full;
    $('#depth').textContent='Radius '+G.radius;
    $('[data-action=less]').disabled=G.radius<=2;
    $('[data-action=more]').disabled=G.radius>=(G.exact&&G.rank===2?5:3);
    $('#replay').hidden=!replay||view==='source';
    if(showFibers){
      $('#caption').textContent='Matching colors show which vertices merge. Every colored move is preserved.';
      $('#walk').innerHTML='<b>'+n+' → '+G.nodes.length+(G.nodes.length===1?' vertex':' vertices')+'</b><span>'+ (g.valid?'Every vertex stays distinct.':'Each color collects '+(n/G.nodes.length)+' original vertices.')+'</span>'+btn('fibers','Back to paths','tint');
    }else{
      $('#caption').innerHTML=dataView?'Green fill marks the '+pass.length+' starts where '+math(eq(r))+' holds. Select any numbered vertex.':'The equations checked on the left hold at every vertex of this Cayley graph.';
      if(dataView&&g.mod)$('#caption').innerHTML=compact?'Green corners preserve the full state for '+math(eq(r))+'. Select a corner to start with zero beans.':'Each label shows corner · beans. Green marks the '+pass.length+' matching states.';
      if(dataView&&g.walks&&inspectRow>=2){
        const word=A.word(g.walks[inspectRow-2],names);
        const path=Studies.orbit(g,start,word);
        $('#caption').innerHTML+=' <br>After each pass of '+math(fmt(word))+' · <b>'+path.map(i=>i+1).join(' → ')+'</b>';
      }
      $('#walk').innerHTML='<div class="probe"><b>Start '+stateName(start)+'</b><span class="pathA">'+math(fmt(r.l))+' → '+stateName(l)+'</span><span class="pathB">'+math(fmt(r.r))+' → '+stateName(h)+'</span><strong class="'+(ok?'yes':'no')+'">'+(ok?'Same endpoint':'Different endpoints')+'</strong></div>'+
        '<div class="probe-buttons">'+btn('trace',icon('play',15)+' Trace')+btn('pass','Try a match','tint')+(fail.length?btn('fail','Show a failure','warn'):'')+'</div>';
    }
    $('#message').hidden=false;$('#message').className=map?'success':'';
    if(map&&!g.valid&&rows.every(row=>!row.off)){
      const result=model.name==='{e}'?'the trivial group {e}':model.name||'a group of order '+G.nodes.length;
      $('#message').textContent='These relations define '+result+'. '+(G.nodes.length===1?'Its one element collects ': 'Each of its '+G.nodes.length+' elements collects ')+(n/G.nodes.length)+' '+(g.mod?'states':'vertices')+'.'+(showFibers?' Matching colors show the mergers.':' Choose Show mergers to see which ones.');
      return;
    }
    $('#message').textContent=showFibers?'Each starting vertex has a unique image. Following a color before or after merging gives the same result.':map?(g.valid?'All '+n+' vertices survive. Every move agrees with the original.':n+' vertices collapse to '+G.nodes.length+'. Use Show mergers to see which ones coincide.'):
      g.mod?'The paths agree from '+pass.length+' of '+n+' states. Each state records one of four corners and a count from 0 to '+(g.mod-1)+'.':
      fail.length?'The paths agree at '+pass.length+' of '+n+' starts. In a Cayley graph, agreement at one start forces agreement everywhere.':'This equation holds at all '+n+' starts. Check another equation.';
  }
  function traceStudy(){
    if(view==='mine'){view='both';draw(true)}
    const svg=plots[0].svg,r=rows[inspectRow],words=[r.l,r.r],positions=[start,start];
    const moves=words.map(w=>[...w]),trigger=$('[data-action=trace]');
    trigger.disabled=true;
    const markers=['#853ea4','#c16602'].map((color,k)=>{
      const ring=document.createElementNS(svg.namespaceURI,'circle');
      ring.setAttribute('stroke',color);ring.setAttribute('stroke-width',4);
      ring.setAttribute('fill','none');ring.setAttribute('pointer-events','none');
      ring.setAttribute('r',plots[0].G.nodes[0].r+4+6*k);
      svg.append(ring);return ring;
    });
    const length=Math.max(...words.map(w=>w.length));
    let step=0;
    function advance(){
      if(!svg.isConnected)return;
      for(const [k,w] of moves.entries()){
        if(step&&w.length)positions[k]=activity.next[positions[k]][w.shift()];
        const pos=plots[0].compact?activity.square.xy[positions[k]%4]:activity.xy[positions[k]];
        if(!k&&plots[0].compact)svg.querySelector('.bean-meter').textContent=beans(positions[k]);
        markers[k].setAttribute('cx',pos[0]);markers[k].setAttribute('cy',pos[1]);
      }
      $('#walk .probe').innerHTML='<b>Step '+step+' / '+length+'</b>'+words.map((w,k)=>'<span class="path'+(k?'B':'A')+'">'+math(fmt(w.slice(0,step)))+' → '+stateName(positions[k])+'</span>').join('');
      if(step++<length)setTimeout(advance,520);
      else setTimeout(()=>{if(svg.isConnected)draw()},900);
    }
    advance();
    AnimationExport.watch('Compare paths',()=>AnimationExport.snapshot([svg]),520*length+380);
  }
  function inspectAt(i,choice){
    inspectRow=i;fibers=false;
    const check=Studies.analyze(activity,rows[i]);
    const options=check[choice||'pass'];
    start=options[(options.indexOf(start)+1)%options.length]??0;
    if(view==='mine')view='both';
    renderEditor();draw();
  }
  function play(){
    if(!replay||view==='target'||view==='source'||replay.next!==model.graph)return;
    const sequencePause=playing?(at<rows.length?Number(speed.value)+500:0):null;
    return Motion.morph(plots.find(p=>!p.original),replay.old,names,labels,false,highlight.checked&&mode!=='regular',sequencePause);
  }
  function move(w,isGoal=view==='target',product){
    if(w.length>128||!model)return;
    const old=isGoal?targetWalk:walk;
    const G=plots.find(p=>!!p.isGoal===isGoal)?.G;
    const origin=G?.here;
    if(isGoal)targetWalk=w;
    else{
      walk=w;
      if(!model.graph.full){solve(false,true,true);return}
      model.graph.here=w.reduce((i,c)=>model.graph.nodes[i].next[c],0);
    }
    draw();
    if(motionMoves.checked&&G?.full){
      let common=0;
      while(common<w.length&&common<old.length&&w[common]===old[common])common++;
      const letters=A.inv(old.slice(common)).concat(w.slice(common));
      Motion.travel(plots.find(p=>!!p.isGoal===isGoal),origin,letters,product);
    }
  }
  function pathTo(G,i){
    const route=new Map([[G.here,[]]]);
    for(const [v,word] of route){
      if(v===i)return word;
      for(const c of G.rank===3?[1,2,3,-1,-2,-3]:A.dirs){
        const q=G.nodes[v].next[c];
        if(q!==undefined&&!route.has(q))route.set(q,word.concat(c));
      }
    }
    return [];
  }
  function expand(){
    const board=$('#board'),on=board.classList.toggle('expanded');
    const b=$('[data-action=expand]');
    b.innerHTML=icon(on?'shrink':'expand')+(on?' Close':' Expand');
    b.setAttribute('aria-label',on?'Close expanded graph':'Expand graph');
    if(!$('#entry').hidden){
      if(on)$('#expanded-entry').append($('#entry'));
      else $('#choices').before($('#entry'));
    }
    $('#expanded-entry').hidden=!on||$('#entry').hidden;
    $('#expanded-player').hidden=!on||mode!=='player';
  }
  function changeZoom(f){zoom=Math.max(.32,Math.min(10,zoom*f));applyView()}
  // Redraw inside the same SVG so the pointer stays captured while rotating.
  function rotate(){
    const plot=plots[0];
    if(!plot?.G.depth)return;
    const {G,svg}=plot;
    G.yaw=+$('#yaw').value;G.pitch=+$('#pitch').value;
    svg.innerHTML=Diagram.draw(G,names,labels).html;
    trace(svg,G,plot.isGoal?targetWalk:walk);
  }
  $('#rotation').addEventListener('input',rotate);
  $('#plot').addEventListener('pointerdown',e=>{
    const svg=e.target.closest('svg');if(!svg||e.button!==0)return;
    const plot=plots.find(p=>p.svg===svg);
    const v=e.target.closest('[data-index]');
    drag={plot,v,x:e.clientX,y:e.clientY,start:pan,yaw:plot.G.yaw,pitch:plot.G.pitch,ptr:e.pointerId,moved:false};
    svg.setPointerCapture(e.pointerId);
  });
  $('#plot').addEventListener('pointermove',e=>{
    if(!drag||drag.ptr!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)<4&&!drag.moved)return;
    drag.moved=true;
    if(drag.plot.G.depth){
      $('#yaw').value=((drag.yaw-x*.5+180)%360+360)%360-180;
      $('#pitch').value=drag.pitch+y*.5;
      rotate();return;
    }
    const {b,svg}=drag.plot,s=svg.getScreenCTM().a;
    pan=[drag.start[0]-x/s/b.width,drag.start[1]-y/s/b.height];applyView();
  });
  $('#plot').addEventListener('pointerup',e=>{
    if(!drag||drag.ptr!==e.pointerId)return;
    const {v,moved,plot}=drag;drag=null;
    if(v&&!moved&&!busy){
      if(plot.original){start=+v.dataset.index;if(fibers&&activity.mod)unfold=true;fibers=false;draw();return}
      if(mode==='regular')return;
      const p=plot.G.nodes[+v.dataset.index];
      if(plot.isGoal&&view==='both')view='target';
      const w=plot.isGoal?targetWalk:walk;
      move(plot.G.full?w.concat(pathTo(plot.G,+v.dataset.index)):p.w,plot.isGoal);
    }
  });
  $('#plot').addEventListener('pointercancel',()=>drag=null);
  $('#plot').addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!$('#board').classList.contains('expanded'))return;
    e.preventDefault();changeZoom(e.deltaY>0?.9:1.1);
  },{passive:false});
  function explainTest(i){
    const t=model.tests[i],r=active(rows)[i];if(!t)return;
    const what='Without this equation, '+(t.name?'the group is '+t.name+' and ':'')+'the order is '+order(t.size)+'.';
    modal(eq(r)+' · '+t.status,'<p>'+what+'</p><p>'+t.reason+'</p><p>'+
      (t.status==='Needed'?'The other equations allow the two sides to end at different vertices.':
      t.status==='Redundant'?'The other equations already force these paths to end together. Remove just one equation at a time, then check again.':
      'The available tests did not decide whether this equation follows from the rest.')+'</p>');
  }
  function proof(){
    if(mode==='regular'||mode==='mystery'){
      const title=mode==='regular'?activity.title+' · '+(activity.valid?'Cayley':'Non-Cayley coloring'):activity.answer+' · order '+activity.order;
      const credit=activity.mod?'<p>Adapted from N. S. Wedd’s <a href="https://weddslist.com/groups/building/valid.html" target="_blank" rel="noopener noreferrer">Fig. '+activity.figure+'</a> and <a href="https://weddslist.com/groups/building/tbe.html" target="_blank" rel="noopener noreferrer">toll-bean rules</a>. Blue represents his black move k.</p>':activity.figure?'<p>Adapted from N. S. Wedd, <a href="https://weddslist.com/groups/building/valid.html" target="_blank" rel="noopener noreferrer">Valid and Invalid Cayley Diagrams, Fig. '+activity.figure+'</a>. '+
        (activity.figure===10?'Blue arrows represent Wedd’s black move k.':'Wedd’s black arrows are red (r) here. His red edges are blue (s).')+'</p>':'';
      modal(title,note()+credit+'<ol>'+activity.proof.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+(mode==='regular'?'<p>Each listed equation holds somewhere on the original graph. Checking it imposes it at every vertex in the presented group. A failure concerns the indicated colors and directions. The uncolored skeleton can have other decorations.</p>':''));
    }else if(mode==='collapse')modal('Why does everything collapse?',note()+'<ol>'+activity.proof.map(x=>'<li>'+x+'</li>').join('')+'</ol>');
    else if(mode==='trim')modal('Removing relations',note()+'<p>'+activity.proof+'</p><p>The smallest successful subset of this list has '+activity.min+' equations.'+(activity.min===2?' One equation would always leave an infinite abelian quotient.':' This comparison is restricted to the supplied list.')+'</p>');
    else{
      const shorter={d3:['f2','rf=fr2'],q8:['i2=j2','iji=j'],f21:['b3','ba=a2b']};
      const rules=shorter[goal.id]||(goal.id.startsWith('dic')?goal.rules.slice(2):goal.rules);
      modal('One presentation of '+goal.name,'<p>'+math(formula(rules.flatMap(r=>A.parse(r,names))))+'</p>'+
        '<p>Every equation holds in the target. The completed graph has '+goal.order+' vertices, so the natural map onto the target is an isomorphism.</p><p>'+
        (rules.length===2?'Two is minimum. One equation cannot make a two-generator free group finite.':'Try omitting each relation in turn. This example does not assert a global minimum.')+'</p>');
    }
  }
  document.addEventListener('change',e=>{
    if(e.target===highlight&&highlight.checked)motionMerge.checked=true;
    if(e.target===motionMerge&&!motionMerge.checked)highlight.checked=false;
    if(e.target.id==='color-nodes'&&colorNodes.checked&&layoutStyle==='Portrait')layoutStyle='';
    if(e.target.id==='layout'){layoutStyle=e.target.value;draw(true);return}
    if([colorGroup,colorNodes,originalWords].includes(e.target)){
      if(e.target!==originalWords)pinned=null;
      draw();return;
    }
    const input=e.target.closest('#rules input');if(!input)return;
    const i=+input.dataset.index,r=rows[i],on=input.checked;
    if(goal)view='mine';
    if(mode==='regular'){
      inspectRow=i;fibers=false;start=Studies.analyze(activity,r).pass[0];
      if(view==='source')view='both';
    }
    commit(rows.map((row,k)=>k===i?{...r,off:!on}:row),{label:on?'Enabled ':'Disabled ',row:r},on);
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('#dialog a'))dialog.close();
    const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
    const x=b.dataset.action,i=+b.dataset.index;
    if(Object.hasOwn(lists,x)||x==='polyhedra'||x==='diquaternion'||x==='cabley'){gallery(x);return}
    if(['mine','target','both','source'].includes(x)){view=x;draw(true);return}
    switch(x){
      case 'go-back':
        if(window.history.state?.fromApp)window.history.back();
        else location.hash='home';
        break;
      case 'direction-help':
        modal('How to read products',
          '<p>Start at the identity and follow '+math('a')+' first, then '+math('b')+'. How do you write that walk?</p>'+
          '<h3>Left to right'+(rtl?'':' · Current')+'</h3><p>This is the default in Visual Algebra. Write '+math('ab')+'. Each step multiplies on the right, so following '+math('g')+' from '+math('x')+' takes you to '+math('xg')+'.</p>'+
          '<p><strong>'+math('(123)(23) = (13)')+'</strong><br>Apply '+math('(123)')+' first, then '+math('(23)')+'. Follow 1 through both steps, '+math('1 → 2 → 3')+'.</p>'+
          '<h3>Right to left'+(rtl?' · Current':'')+'</h3><p>Write '+math('ba')+'. Each step multiplies on the left, so following '+math('g')+' from '+math('x')+' takes you to '+math('gx')+'.</p>'+
          '<p><strong>'+math('(123)(23) = (12)')+'</strong><br>Use the usual order of function composition. Just as in '+math('f(g(x))')+', the function on the right acts first. Apply '+math('(23)')+' first, then '+math('(123)')+'. Now '+math('1 → 1 → 2')+'.</p>'+
          '<p>Switching the direction rewrites your path and relations. You stay at the same vertex.</p>');
        break;
      case 'direction':switchDirection();break;
      case 'close':dialog.close();break;
      case 'free':location.hash='free';break;
      case 'rank':location.hash=i===2?'free':'free/'+i;break;
      case 'groups':groups();break;
      case 'tour-back':case 'tour-next':{
        const delta=x==='tour-next'?1:-1;
        if(mode==='regular'){
          const example=regularTour[regularTour.indexOf(activity)+delta];
          if(example)location.hash='regular/'+example.id;
          else if(delta<0)gallery('regular');
          break;
        }
        const next=tour[tour.indexOf(activity.id)+delta];
        if(next&&x==='tour-next'){
          const key='player/'+next,saved=memory.get(key);
          if(saved)saved.at=0;
          location.hash=key;
        }else if(next)location.hash='player/'+next+'/graph';
        else gallery('cabley');
        break;
      }
      case 'portrait':
        pauseSequence();
        layoutStyle=layoutStyle==='Portrait'?'':'Portrait';
        if(layoutStyle){
          if(at!==rows.length)view='target';
          colorNodes.checked=false;
        }
        renderSequence();draw(true);break;
      case 'view-final':
        if(layoutStyle==='Portrait')layoutStyle='';
        pauseSequence();view=view==='target'?'mine':'target';
        renderSequence();draw(true);break;
      case 'choose-series':chooseSeries(groupFor(b.dataset.key));break;
      case 'up':case 'down':reorder(i,i+(x==='up'?-1:1));break;
      case 'manual':case 'auto':pauseSequence();playMode=x;renderSequence();break;
      case 'previous':restore(at-1);break;
      case 'rewind':restore(0);break;
      case 'next':stepForward();break;
      case 'autoplay':
        if(playing){pauseSequence();renderSequence()}
        else if(at===rows.length){restore(0);playing=true;renderSequence()}
        else if(!busy){playing=true;stepForward()}
        break;
      case 'transfer':
        transfer={rows:rows.map(r=>({...r})),label:'From '+(activity.title||goal.name)+(names[0]!=='a'?' ('+names[0]+' → a, '+names[1]+' → b)':'')};
        location.hash='free';break;
      case 'explore':gallery('collapse');break;
      case 'challenges':gallery('build');break;
      case 'trace':traceStudy();break;
      case 'inspect':inspectAt(i);break;
      case 'pass':case 'fail':inspectAt(inspectRow,x);break;
      case 'unfold':unfold=!unfold;start%=4;draw(true);break;
      case 'fibers':fibers=!fibers;view='both';draw(true);break;
      case 'help':help();break;
      case 'limits':limits();break;
      case 'syntax':syntax();break;
      case 'reason':$('#why').hidden=!$('#why').hidden;break;
      case 'quick':enter(eq(A.parse(b.dataset.rule,names)[0]));break;
      case 'save':save();break;
      case 'restore':restore(i);break;
      case 'undo':restore(at-1);break;
      case 'redo':restore(at+1);break;
      case 'cancel':resetInput();draw();break;
      case 'capture':{
        const w=goal?targetWalk:walk;
        const right=goal?Diagram.vertexLabel(plots[0].G.nodes[plots[0].G.here],names):identity;
        resetInput();field.value=fmt(w)+' = '+right;field.focus();break;
      }
      case 'edit':
        resetInput();editing=i;field.value=eq(rows[i]);field.focus();field.select();
        $('#relation-form label').textContent='Edit relation';$('#submit').textContent='Save';$('[data-action=cancel]').hidden=false;break;
      case 'remove':commit(rows.filter((_,j)=>i!==j),{label:'Removed ',row:rows[i]});break;
      case 'test':explainTest(i);break;
      case 'restart':
        if(mode==='player'){restore(0);break}
        walk=[];targetWalk=[];radius=names.length===3?(mode==='free'?null:2):3;fibers=false;view=mode==='build'?'target':mode==='regular'?'both':'mine';
        commit(initial,'Restarted');break;
      case 'hint':modal('A hint for '+goal.name,note()+'<p>'+goal.hint+'</p>');break;
      case 'proof':proof();break;
      case 'check':if(!busy)modal('Check minimality','<p>'+$('#message').textContent+'</p><ol>'+model.tests.map((t,j)=>'<li>'+math(eq(active(rows)[j]))+' · '+t.status+'<br>Order without it = '+order(t.size)+'</li>').join('')+'</ol>');break;
      case 'pin-image':pinned=pinned===i?null:i;draw();break;
      case 'labels':labels=!labels;b.setAttribute('aria-pressed',String(labels));draw();break;
      case 'expand':expand();break;
      case 'replay':play();break;
      case 'in':changeZoom(1.28);break;
      case 'out':changeZoom(1/1.28);break;
      case 'reset-angle':$('#yaw').value=22;$('#pitch').value=16;rotate();break;
      case 'fit':zoom=1;pan=[0,0];applyView();break;
      case 'more':case 'less':
        if(!busy){radius=model.graph.radius+(x==='more'?1:-1);solve(false,true)}break;
      case 'product':
        if(!busy)move((view==='target'?targetWalk:walk).concat(Portraits.products[i]),view==='target',i+4);
        break;
      case 'home':case 'back':case 'step':
        if(!busy){const w=view==='target'?targetWalk:walk;move(x==='step'?w.concat(i):x==='back'?w.slice(0,-1):[])}break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dialog.open){
      if($('#board').classList.contains('expanded'))expand();
      else resetInput();
    }
  });
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
  window.addEventListener('hashchange',route);
  showDirection();route();
})();
