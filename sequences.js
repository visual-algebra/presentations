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
      add(t.id==='c6'?'Three nested pairs':'Coprime orders','a'+(t.order/3)+',b3,ab=ba');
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
    if(t.id==='2o'){
      options[0].label='Binary triangle (4, 3, 2)';
      for(const s of options)s.hint='Follow four red arrows. You’re halfway around an octagon. Which blue path or alternating path reaches the same vertex? Identifying opposite vertices in each red octagon gives S₄.';
    }
    if(t.id==='sl23')options[0].label='Two generators of order six';
    // Keep the existing numeric links for alternative generating pairs.
    // A direct product of coprime cyclic factors gives independent rings.
    const cyclic=/^C\d+$/.test(t.key)||['c6','torus'].includes(t.id);
    if(cyclic){
      const n=t.order;
      if(n===3){
        options.length=0;
        add('One red cycle','a3','a');
        add('Two periods','a6,a9','a');
        add('Equal powers','a5=a2','a');
      }else{
        options[0].label=n===6?'Two triangles':n===12?'Four triangles':'A cycle and a jump';
        add('One red cycle','a'+n,'a');
        let preferred=options.at(-1);
        const gcd=(a,b)=>b?gcd(b,a%b):a;
        const layers=[2,3,4,5].find(m=>n%m===0&&m<=n/m&&gcd(m,n/m)===1);
        if(layers){
          const rules='a'+n/layers+',b'+layers+',ab=ba';
          preferred=options.find(s=>s.rules.join(',')===rules);
          if(!preferred){add('Coprime factors',rules);preferred=options.at(-1)}
          preferred.label=layers+' rings of '+n/layers;
          // Preserve the two-ring link, but feature the C₃ factor when
          // there is also a coprime decomposition into three cycles.
          if(layers!==3&&n>6&&n%3===0&&gcd(n/3,3)===1){
            add('3 rings of '+n/3,'a'+n/3+',b3,ab=ba');
            preferred=options.at(-1);
          }
        }else if(n>=8){
          const m=[2,3,5].find(d=>n%d===0);
          if(m){
            add(m+' staggered rings','a'+n/m+',b'+m+'=a');
            preferred=options.at(-1);
          }
        }
        if(n===12)add('Hexagonal antiprism','a=b2,a6');
        options.splice(options.indexOf(preferred),1);options.unshift(preferred);
      }
    }
    groups.push({...t,options,cyclic});
  }
  // These marked triples are also the color targets in three-generator Free play.
  const cube={id:'c2x3',key:'C2x3',name:'C₂³',order:8,identity:'1',options:[]};
  groups.push(cube);
  function triple(id,shape,label,letters,rules,hint){
    const g=groups.find(t=>t.id===id);
    const entry={id:id+'/'+g.options.length,groupId:id,title:g.name,order:g.order,
      shape,label,names:[...letters],rules:rules.split(','),hint};
    if(!g.options.length)Object.assign(g,{shape,names:entry.names,rules:entry.rules});
    g.options.push(entry);
  }
  triple('q8rtc9','Q8rtC9','Rotate the quaternion units','ijs','i4,s9,i2=j2,ji=i^-1j,sis^-1=j,sjs^-1=ij',
    'Conjugation by s cycles i, j and ij. Which power of s first commutes with both i and j?');
  triple('c2x3','cube','Cube','abc','a2,b2,c2,ab=ba,ac=ca,bc=cb',
    'Each color toggles one coordinate. Which faces close when you make two generators commute?');
  triple('s4','permutahedron','Permutahedron','abc','a2,b2,c2,(ab)3,(bc)3,(ac)2',
    'Use adjacent swaps a = (34), b = (23), c = (12). Which two colors trace the square faces?');
  triple('s4','nauru','Nauru graph','abc','a2,b2,c2,(ab)3,(bc)3,(ac)3,(abac)2',
    'Use a = (14), b = (13), c = (12). Leave the last relation until the end. Are the three hexagon relations enough?');
  triple('s4xc2','octahedral','Truncated cuboctahedron','stu','s2,t2,u2,(st)4,(tu)3,(su)2',
    'Three mirrors generate all the symmetries of a cube. Which pairs trace squares, hexagons and octagons?');
  // One marked action per Explorer diagram. The different equations
  // below keep the generator colors fixed while changing intermediate groups.
  function addSet(key,name,order,letters,label,rules,alternatives,hint,shape=key){
    const id=key.toLowerCase();
    if(!groups.some(g=>g.id===id))groups.push({id,key,name,order,identity:'1',options:[]});
    triple(id,shape,label,letters,rules,hint);
    for(const [title,other] of alternatives)triple(id,shape,title,letters,other,hint);
  }
  for(const [key,name,n,m,k] of [
    ['C4xV4','C₄ × V₄',4,2,2],['C6xV4','C₆ × V₄',6,2,2],
    ['C8xV4','C₈ × V₄',8,2,2],['C4xC4xC2','C₄² × C₂',4,4,2],
    ['C3x3','C₃³',3,3,3],['C6xC3','C₆ × C₃',3,3,2]
  ]){
    const commute=',ab=ba,ac=ca,bc=cb';
    const diagonal=m%k===0?'(ab)'+n+',(bc)'+m+',c'+k:'(ab)3,b3,c2';
    addSet(key,name,n*m*k,'abc','Coordinate cycles','a'+n+',b'+m+',c'+k+commute,[
      ['Diagonal periods',diagonal+commute],
      ['Shared powers','a'+n+'=b'+m+',b'+m+'=c'+k+',c'+k+commute]
    ],'Which cycles close if you impose the commuting relations first? Compare the coordinate and diagonal periods.');
  }
  triple('c2x3','cube','Square faces','abc','a2,b2,c2,(ab)2,(ac)2,(bc)2',
    'Once two generators are involutions, why does a square face force them to commute?');
  triple('c2x3','cube','Diagonal periods','abc','(ab)2,(bc)2,c2,ab=ba,ac=ca,bc=cb',
    'Recover the orders of b and a from the diagonal steps.');
  for(const [key,name,n,k] of [
    ['D4xC2','D₄ × C₂',4,2],['D3xV4','D₃ × V₄',6,2],['D4xC3','D₄ × C₃',4,3],
    ['D3xC4','D₃ × C₄',3,4],['D3xC5','D₃ × C₅',3,5],['D5xC3','D₅ × C₃',5,3]
  ]){
    const tail=',c'+k+',rc=cr,fc=cf';
    addSet(key,name,2*n*k,'rfc','Rotation, reflection and central step','r'+n+',f2,frf=r^-1'+tail,[
      ['Two involutions','r'+n+',f2,(rf)2'+tail],
      ['Positive power','r'+n+',f2,rf=fr'+(n-1)+tail]
    ],key==='D3xV4'?'Combine the order-three rotation with one central flip to get r of order six. Its cube recovers the flip.':
      'Which two layers does the central step connect? Try adding its commutation rules last.');
  }
  for(const [key,name,n,k,letters] of [
    ['Q8xC2','Q₈ × C₂',4,2,'ijc'],['Q8xC3','Q₈ × C₃',4,3,'rsc'],['Dic6xC2','Dic₆ × C₂',6,2,'rsc']
  ]){
    const [a,b]=letters,half=a+n/2,tail=',c'+k+','+a+'c=c'+a+','+b+'c=c'+b;
    addSet(key,name,2*n*k,letters,key==='Dic6xC2'?'Dic₆ × C₂':'A central factor',
      a+n+','+b+'2='+half+','+a+b+a+'='+b+tail,[
        ['Two shared powers',half+'='+b+'2,('+a+b+')2='+half+tail],
        ['Conjugation',b+'2='+half+','+b+a+'='+a+'^-1'+b+tail]
      ],'The first two generators share a power. Can you recover the order of the first without its power relation?');
  }
  for(const [key,name,n] of [['DQ8','DQ₈',4],['DQ16','DQ₁₆',8]]){
    const half='(yx)'+n/2;
    addSet(key,name,4*n,'yxz','Three involutions','y2,x2,z2,'+half+'=(xz)2,(xz)2=(zy)2,(yx)'+n,[
      ['A hidden quaternion subgroup','y2,x2,z2,'+half+'=(zx)2,(yx)(zx)(yx)=zx'],
      ['A shared half-turn','y2,x2,z2,(yx)'+n+',(zx)2='+half+',(zy)2='+half]
    ],'Alternate red and blue around the rim. Compare the half-turn with the square of each other pair.');
  }
  triple('dic6','binaryTriangle','Binary triangle (2, 2, 3)','abc','a2=b2,b2=c3,c3=abc',
    'Follow the three powers from the identity. What is the order of the vertex they share?');

  // Seven generating triples of the Pauli group, up to automorphisms
  // and color permutations. Keep the three original links above.
  function pauli(shape,label,letters,rules,hint){triple('dq8',shape,label,letters,rules,hint)}
  pauli('DQ8','Cyclic permutations','yxz','y2,x2,z2,yxz=xzy,yxz=zyx',
    'Rotate the letters in a three-step walk. Why does the product commute with every generator?');
  pauli('DQ8','A common square','yxz','y2,x2,z2,(yxz)2=(yx)2,(yxz)2=(xz)2',
    'Which other two-step walk has the same square as the three-step walk?');
  pauli('dqQuaternion','Q₈ and a reflection','rsf','r4,f2,r2=s2,rsr=s,frf=r^-1,fsf=s^-1',
    'First build Q₈ with red and blue. How does the green reflection act on each generator?');
  pauli('dqQuaternion','Two more involutions','rsf','r2=s2,rsr=s,f2,(fr)2,(fs)2',
    'Where did the fourth power relation go? Try to deduce it from the first two equations.');
  pauli('dqFixed','Fix one quaternion generator','ijt','i2=j2,iji=j,t2,it=ti,tjt=j^-1',
    'Compare the two copies of Q₈. Which color keeps its direction across a green edge?');
  pauli('dqPhaseQ','Q₈ and a central fourth root','ijz','i2=j2,iji=j,z2=i2,iz=zi,jz=zj',
    'All three squares coincide. Which generator commutes with the other two?');
  pauli('dqPhaseD','D₄ and a central fourth root','rfz','r4,f2,frf=r^-1,z2=r2,rz=zr,fz=zf',
    'Start with a square and its reflections. Two green steps give the central half-turn.');
  pauli('dqPhaseXY','Two flips and a phase','xyz','x2,y2,(xy)2=z2,xz=zx,yz=zy',
    'Why must four green steps return you to the start even without a fourth power relation?');
  pauli('dqPhaseXY','Swapping two flips','xyz','x2,y2,z4,yx=z2xy,xz=zx,yz=zy',
    'Walk red then blue and blue then red. How many green steps separate the endpoints?');
  pauli('dqSplit','A copy of C₄ × C₂','abc','a4,b2,c2,bab=a^-1,ac=ca,(bc)2=a2',
    'Red and green commute. What does conjugation by the blue generator do to each of them?');

  function larger(shape,label,letters,rules,hint){triple('dq16',shape,label,letters,rules,hint)}
  larger('DQ16','A commuting product','yxz','y2,x2,z2,(yx)4=(zx)2,yxz=zyx',
    'Why does moving z past yx force the eighth power of yx to be trivial?');
  larger('DQ16','The order-eight rim','yxz','y2,x2,z2,(yx)8,(zx)2=(yx)4,yxz=zyx',
    'Leave out the order-eight relation. Does the graph change?');
  larger('dq16Quaternion','Q₁₆ and a reflection','rsf','r8,f2,r4=s2,rsr=s,frf=r^-1,fsf=s^-1',
    'Start with Q₁₆. Compare the green step with the reflection in DQ₈.');
  larger('dq16Quaternion','Two more involutions','rsf','r4=s2,rsr=s,f2,(fr)2,(fs)2',
    'Can you recover the order of r from the first two equations?');
  larger('dq16Fixed','Fix the order-eight generator','ijt','i4=j2,iji=j,t2,it=ti,tjt=j^-1',
    'Compare the red and blue directions on opposite sides of a green edge.');
  larger('dq16PhaseQ','Q₁₆ and a central fourth root','ijz','i4=j2,iji=j,z2=i4,iz=zi,jz=zj',
    'Which power of the red generator equals the square of each of the others?');
  larger('dq16PhaseD','D₈ and a central fourth root','rfz','r8,f2,frf=r^-1,z2=r4,rz=zr,fz=zf',
    'Compare the green square with the half-turn of the octagon.');
  larger('dq16PhaseXY','Two flips and a phase','xyz','x2,y2,(xy)4=z2,xz=zx,yz=zy',
    'How far around the rim do two green steps take you?');
  larger('dq16PhaseXY','Two paths around the rim','xyz','x2,y2,z4,(xy)2=z2(yx)2,xz=zx,yz=zy',
    'Walk four edges in opposite directions. What joins the two endpoints?');
  larger('dq16Split','A copy of C₈ × C₂','abc','a8,b2,c2,bab=a^-1,ac=ca,(bc)2=a4',
    'Which red steps compensate for exchanging the two involutions?');

  addSet('C3rtD3','C₃ ⋊ D₃',18,'rcf','Two inverted cycles','r3,c3,f2,rc=cr,frf=r2,fcf=c2',[
    ['Reflected steps','r3,c3,f2,(rf)2,(cf)2,rc=cr'],
    ['Conjugation','r3,c3,f2,fr=r^-1f,fc=c^-1f,rc=cr']
  ],'Compare this graph with D₃ × C₃. Does the green step reverse one cycle or both?');
  addSet('D3xC3','D₃ × C₃',18,'rcf','One inverted cycle','r3,c3,f2,rc=cr,frf=r2,fc=cf',[
    ['Central triangles','r3,c3,f2,(rf)2,rc=cr,fc=cf']
  ],'Compare this graph with C₃ ⋊ D₃. Which cycles keep their orientation after a flip?');
  addSet('C3rtD4','C₃ ⋊ D₄',24,'arf','Nested squares','a3,r4,f2,frf=r3,ra=a2r,fa=af',[
    ['A square and a flip','a3,r4,f2,(rf)2,ra=a^-1r,fa=af']
  ],'Which of the square symmetries reverses the red triangles?');
  for(const [key,name,n] of [['A4xC2','A₄ × C₂',3],['S4xC2','S₄ × C₂',4]]){
    addSet(key,name,n===3?24:48,'abc',n===3?'Tetrahedral rotations and inversion':'Truncated cube prism',
      'a3,b2,(ab)'+n+',c2,ac=ca,bc=cb',[
        ['Inversion and a diagonal','a3,b2,(ab)'+n+',c2,ac=ca,(bc)2']
      ],'Follow the green edges between the two copies of the rotation group.',key==='S4xC2'?'prism':key);
  }
  const cubeProduct=groups.find(t=>t.id==='a4xc2');
  for(const [label,rules] of [
    ['Truncated cube','a3,b2,(aba^-1b)2'],
    ['Truncated cube · central half-turn','a3,b2,(ab)6,(ab)3a=a(ab)3']
  ]){
    cubeProduct.options.push({id:'a4xc2/'+cubeProduct.options.length,groupId:'a4xc2',title:cubeProduct.name,
      order:24,label,names:['a','b'],rules:rules.split(',')});
  }
  // Put the geometric choices first without renumbering saved links.
  for(const [id,first] of [['a4xc2',[5,6]],['sl23',[6,7]]]){
    const g=groups.find(t=>t.id===id);
    g.options=[...first.map(i=>g.options[i]),...g.options.filter((_,i)=>!first.includes(i))];
  }
  triple('sl23','slTriangle','Binary triangle (3, 3, 2)','abc','a3=b3,b3=c2,c2=cab',
    'Which single element is reached by all three powers? What happens when you make it the identity?');
  triple('sl23','slQuaternion','Q₈ rotated by a third turn','abc','a4,c3,b2=a2,bab^-1=a^-1,cac^-1=b,cbc^-1=ab',
    'Build the quaternion subgroup first. Conjugation by c cycles a, b and ab.');
  triple('v4','tetrahedron','Tetrahedron','abc','a2,b2,c=ab,ab=ba',
    'The third involution is the product of the first two. Which opposite edges have the same color?');
  for(const [id,n,shape,label] of [
    ['d3xv4',6,'prism12','Dodecagonal prism'],['d4xc2',4,'prism8','Octagonal prism']
  ])triple(id,shape,label,'stc','s2,t2,(st)'+n+',c2,sc=cs,tc=ct',
    'Alternate the two reflections around the rim. A green step takes you to the other copy.');
  triple('s4','cables','“Cabley” diagrams · Two triangles','abc','a3,b2,(ba)2,c2,(bac)2,(ac)3',
    'Douglas Hofstadter’s “Cabley” diagram of S₄. In the original drawing, follow the twelve green strands from A₄ to its other coset, then look for cables of four inside each triangle.');
  triple('s4','wheel','“Cabley” diagrams · Six cosets','abc','a2,b2,c2,(ab)3,(ac)2,(bca)3',
    'Douglas Hofstadter’s second “Cabley” diagram. The top four vertices form V₄. In the original drawing, follow a purple or orange cable to see where all four land.');
  triple('a5','decagons','Six decagons · Francisco Lara-Dammer','abc','a2,b2,c2,(ab)5,(bc)5,(ac)2,(abc)3',
    'Francisco Lara-Dammer’s six decagons. In the original drawing, trace the ten white edges from the middle decagon. How many reach each of the other five?');
  const alternating=groups.find(t=>t.id==='a5');
  alternating.options.push({id:'a5/5',groupId:'a5',title:alternating.name,order:60,portrait:'triangles',
    label:'Twenty triangles · Francisco Lara-Dammer',names:['a','b'],rules:['a3','b2','(ab)5'],
    hint:'Francisco Lara-Dammer’s twenty triangles. In the original drawing, follow the three green edges from any triangle. Why do they lead to three different triangles?'});
  return groups;
}
if(typeof module!=='undefined')module.exports=sequences;
