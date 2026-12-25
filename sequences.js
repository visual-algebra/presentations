// Each item gives a marked presentation. Different choices for one
// abstract group may use different generating sets and Cayley graphs.
function sequences(catalog){
  const groups=[];
  for(const t of catalog.library){
    if(t.id==='mirrors')continue;
    const options=[];
    function add(label,rules,pair=t.names){
      options.push({id:t.id+'/'+options.length,label,names:[...pair],rules:typeof rules==='string'?rules.split(','):rules,
        title:t.name,order:t.order,groupId:t.id});
    }
    const dic=t.id==='q8'||t.id==='q32'||/^dic\d+$/.test(t.id);
    add(t.id==='dic6xc2'?'From Dic₆ · omit r³ = s²':t.id==='trivial'?'Direct':dic?'Four relations':'Standard',t.rules);
    if(/^d\d+$/.test(t.id)){
      const n=t.order/2;
      add('A second reflection','r'+n+',f2,(rf)2');
      add('Two reflections','s2,t2,(st)'+n,'st');
      const alternating=s=>s.repeat(n).slice(0,n);
      add('Alternating paths','s2,t2,'+alternating('st')+'='+alternating('ts'),'st');
      if(n===3){
        add('Two relations','f2,rf=fr2');
        add('One short braid','aba=bab,a2','ab');
      }
      add('Positive power','r'+n+',f2,rf=fr'+(n-1));
    }else if(dic){
      const m=t.order/4,[r,s]=t.names;
      add('Two relations',t.rules.slice(2));
      add('Reversing a power',r+'^'+m+'='+s+'2,'+s+r+'='+r+'^-1'+s);
      add('Three paths to one vertex','a2=b'+m+',(ab)2=a2','ab');
      if(t.id==='dic6')add('Three essential relations','s2=r3,sr=r5s,r6');
      if(m===2)add('Two commutators','ab=b3a,ba=a3b','ab');
    }else if(['a4','s4','a5'].includes(t.id)){
      const n={a4:3,s4:4,a5:5}[t.id];
      add(t.id==='s4'?'Rhombicuboctahedron · red squares':t.id==='a4'?'Cuboctahedron':'Icosidodecahedron','a'+n+',b3,(ab^-1)2');
      add('Hidden triangles','(ab)2,(ab2)3,(abab2)'+n);
      if(n>3)add('An involution and a longer turn','a2,b'+n+',(ab)3');
      else add('Two triangles','a3,b3,(ab)2');
      if(t.id==='s4'){
        options[0].label='Truncated cube';
        options[3].label='Truncated octahedron';
        add('Rhombicuboctahedron','a3,b4,(ab)2');
        add('Two 4-cycles','a4,b4,(a2b)2,(ab)3');
        add('Truncated cube · swap colors','a2,b3,(ab)4');
      }
    }else if(t.id==='trivial'){
      for(const s of catalog.puzzles)add(s.title,s.rules);
    }else if(t.id==='f21'){
      add('Three doublings','ba=a2b,b3');
      add('Inverse action','a7,b3,ba=a4b');
    }else if(t.id==='c6'||t.id==='torus'){
      add('One cycle and a jump','a'+t.order+',b=a'+(t.order/2));
      add('Coprime orders','a'+(t.order/3)+',b3,ab=ba');
      if(t.id==='c6')add('A six-cycle and two triangles','a6,b=a2');
      if(t.id==='torus')add('Reverse the jump','b12,a=b5');
    }else if(t.id==='v4'){
      add('Two reflections','a2,b2,(ab)2');
      add('A shared square','a2=b2,a2,ab=ba');
    }else if(t.id==='c9'){
      add('A different basis','a3,(ab)3,ab=ba');
      add('Two paths to a cube','a3=b3,b3,ab=ba');
    }
    for(const version of t.versions||[])add(...version);
    groups.push({...t,options});
  }
  // Keep triples in the guided player. The two-generator target and
  // Free play libraries stay independent of these marked presentations.
  const cube={id:'c2x3',key:'C2x3',name:'C₂³',order:8,identity:'1',options:[]};
  groups.push(cube);
  function triple(id,shape,label,letters,rules,hint){
    const g=groups.find(t=>t.id===id);
    const entry={id:id+'/'+g.options.length,groupId:id,title:g.name,order:g.order,
      shape,label,names:[...letters],rules:rules.split(','),hint};
    if(!g.options.length)Object.assign(g,{shape,names:entry.names,rules:entry.rules});
    g.options.push(entry);
  }
  triple('c2x3','cube','Cube','abc','a2,b2,c2,ab=ba,ac=ca,bc=cb',
    'Each color toggles one coordinate. Which faces close when you make two generators commute?');
  triple('s4','permutahedron','Permutahedron','abc','a2,b2,c2,(ab)3,(bc)3,(ac)2',
    'Use adjacent swaps a = (34), b = (23), c = (12). Which two colors trace the square faces?');
  triple('s4','nauru','Nauru graph','abc','a2,b2,c2,(ab)3,(bc)3,(ac)3,(abac)2',
    'Use a = (14), b = (13), c = (12). Leave the last relation until the end. Are the three hexagon relations enough?');
  triple('s4xc2','octahedral','Truncated cuboctahedron','stu','s2,t2,u2,(st)4,(tu)3,(su)2',
    'Three mirrors generate all the symmetries of a cube. Which pairs trace squares, hexagons and octagons?');
  return groups;
}
if(typeof module!=='undefined')module.exports=sequences;
