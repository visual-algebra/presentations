// Each target specifies a marked group. The engine constructs its
// regular action independently of the student's proposed relations.
const Catalog=(()=>{
  const sub=n=>[...String(n)].map(x=>'₀₁₂₃₄₅₆₇₈₉'[x]).join('');
  const group=(id,name,order,pair,rules,hint,extras={})=>({id,name,order,names:[...pair],rules:rules.split(','),hint,...extras});
  const dicHint='Follow the two paths rsr and s. Then look for a power of r that reaches the same vertex as s².';
  const targets=[
    group('d3','D₃',6,'rf','r3,f2,rf=fr^-1','A flip reverses a rotation. Write the inverse rotation using only forward moves.'),
    group('dic6','Dic₆',12,'rs','r6,s4,rsr=s,r3=s2',dicHint),
    group('q8','Q₈',8,'ij','i4,j4,iji=j,i2=j2','Which powers of i and j reach the same opposite vertex? Also compare iji with j.'),
    group('v4','V₄',4,'ab','a2,b2,ab=ba','Look for two short loops and a square with the same endpoints for ab and ba.'),
    group('c6','C₆',6,'ab','a3,b2,ab=ba','Compare the two triangles with D₃. Does the blue move reverse the direction of a red step?'),
    group('c9','C₃ × C₃',9,'ab','a3,b3,ab=ba','Each color forms triangles. Check whether the order of two different moves matters.'),
    group('torus','C₁₂',12,'ab','a3,b4,ab=ba','Try moving one step in each color, in either order. Can a single word generate the group?'),
    ...[4,5,6,7,8,9,10,12].map(n=>group('d'+n,'D'+sub(n),2*n,'rf','r'+n+',f2,rf=fr^-1','Compare a flip followed by a rotation with a rotation backwards followed by a flip.')),
    group('mirrors','D₄',8,'st','s2,t2,(st)4','Each color undoes itself. Count how many repeats of st bring you home.',{variant:'Two flips'}),
    ...[8,10,12].map(n=>group('dic'+n,n===8?'Q₁₆':'Dic'+sub(n),2*n,'rs','r'+n+',s4,rsr=s,r'+n/2+'=s2',dicHint)),
    group('f21','C₇ ⋊ C₃',21,'ab','a7,b3,ba=a2b','Try moving b past a. Count the red steps in the new path.'),
    group('a4','A₄',12,'ab','a3,b2,(ab)3','Find the orders of a, b and ab.'),
    group('s4','S₄',24,'ab','a3,b2,(ab)4','Walk in alternating colors. How many pairs close a loop?'),
    group('a5','A₅',60,'ab','a2,b3,(ab)5','Look for a two-step loop, a triangle and a loop alternating between colors.'),
    group('trivial','{e}',1,'ab','a,b','Each color traces a loop at the identity.')
  ];
  // Additional player groups. Alternate presentations use the same two
  // letters but can change which elements those letters represent.
  const extra=[];
  function include(key,name,n,rules,versions=[],pair='ab'){
    const id=key==='C9'?'cyclic9':key.toLowerCase();
    extra.push(group(id,name,n,pair,rules,'',{versions,key}));
  }
  const C=n=>'C'+sub(n);
  for(let n=2;n<=32;n++)if(n!==6&&n!==12){
    const k=n===2?1:n%2?2:n/2;
    include('C'+n,C(n),n,'a'+n+',b=a'+k,[
      ['Opposite steps','ab,a'+n],
      ['Consecutive powers','a=b2,a'+Math.floor(n/2)+(n%2?'b':'')]
    ]);
  }
  for(const n of [11,13,14,15,16])include('D'+n,'D'+sub(n),2*n,'r'+n+',f2,rf=fr^-1',[],'rf');
  for(const n of [14,16])include(n===14?'Dic14':'Q32',n===14?'Dic₁₄':'Q₃₂',2*n,'r'+n+',s4,rsr=s,r'+n/2+'=s2',[],'rs');
  for(const [m,n] of [[4,2],[6,2],[8,2],[4,4],[6,3],[10,2],[12,2],[5,5],[9,3],[14,2],[16,2],[8,4]]){
    include('C'+m+'xC'+n,C(m)+' × '+C(n),m*n,'a'+m+',b'+n+',ab=ba',[
      ['Diagonal generator','a'+m+',(ab)'+n+',ab=ba'],
      ['Shared power','a'+m+'=b'+n+',b'+n+',ab=ba']
    ]);
  }
  for(const [key,title,m,n,k] of [
    ['SD8','SD₈',8,2,3],['SA8','SA₈',8,2,5],['SD16','SD₁₆',16,2,7],['SA16','SA₁₆',16,2,9],
    ['C9rtC3','C₉ ⋊ C₃',9,3,4],['C4rtC4','C₄ ⋊ C₄',4,4,3],['AGL15','AGL₁(ℤ₅)',5,4,2],
    ['D3xC5','D₃ × C₅',15,2,11],['D5xC3','D₅ × C₃',15,2,4],['D4xC3','D₄ × C₃',12,2,7],
    ['D3xC4','D₃ × C₄',12,2,5],['D3xC3','D₃ × C₃',3,6,2]
  ]){
    include(key,title,m*n,'a'+m+',b'+n+',ba=a'+k+'b',[
      ['Negative power','a'+m+',b'+n+',ba=a^-'+(m-k)+'b'],
      key==='D3xC5'?['A shared power','a15,b2=a12,ba=a^-4b']:['Shift the second generator','a'+m+',(a^-1b)'+n+',ba=a'+k+'b']
    ]);
  }
  include('C3rtC8','C₃ ⋊ C₈',24,'a3,b8,ba=a^-1b',[
    ['From Dic₆ · omit r⁶ = 1','s2=r3,sr=r5s','rs'],
    ['A cycle of length twelve','r12,s2=r3,sr=r5s','rs'],
    ['Inversion by a product','a3,(ab)8,aba=b']
  ]);
  include('Dic6xC2','C₆ ⋊ C₄',24,'r6,s4,rsr=s',[
    ['Inversion','a6,b4,ba=a^-1b','ab'],
    ['Fifth power','r6,s4,sr=r5s','rs'],
    ['Shift the second generator','a6,(ab)4,aba=b','ab']
  ],'rs');
  // Use the inward blue step s⁻¹ from Explorer as the first marking.
  include('C7rtC6','C₇ ⋊ C₆',42,'r7,s6,sr=r5s',[
    ['Conjugation by the inverse step','r7,s6,srs^-1=r3'],
    ['A product of order three','r7,s6,sr=r^-2s,(rs2)3']
  ],'rs');
  include('GL23','GL₂(ℤ₃)',48,'a8,b3,(ab)2,a4b=ba4',[
    ['Move a past b','a8,b3,aba=b^-1,a4b=ba4'],
    ['An involution and an octagon','a8,b2,(a^-1b)3,a4b=ba4']
  ]);
  // Eliminating j = sis⁻¹ keeps the quaternion action visible with two colors.
  include('Q8rtC9','Q₈ ⋊ C₉',72,'i4,s9,(sis^-1)2=i2,(sis^-1)i=i^-1(sis^-1),s2is^-2=isis^-1',[
    ['A central square','i4,s9,si2=i2s,(isis^-1)2=i2,s2is^-2=isis^-1']
  ],'is');
  include('S5','S₅',120,'a5,b2,(ab)4,(aba^-1b)3,(a2ba^-2b)2',[
    ['Adjacent and disjoint swaps','a5,b2,(ab)4,(aba^-1)b(aba^-1)=b(aba^-1)b,a2ba^-2b=ba2ba^-2'],
    ['A four-cycle and a swap','a4,b2,(ab)5,(aba^-1b)3,(a2ba^-2b)3']
  ]);
  include('A5xC2','A₅ × C₂',120,'a5,b2,(ab)6,a(ab)3=(ab)3a',[
    ['Central half-turn','a5,b2,(ab)6,(ab)3=(ba)3'],
    ['A ten-cycle in the graph','a10,b2,a5b=ba5,(ab)3=a5']
  ]);
  include('2I','Binary icosahedral (2I)',120,'a5=b3,b3=(ab)2',[
    ['The central involution','a10,a5=b3,a5=(ab)2'],
    ['Orders ten and four','a10,b2=a5,(a^-1b)3=a5']
  ]);
  include('2O','Binary octahedral (2O)',48,'a4=b3,b3=(ab)2',[
    ['Eight steps and a triangle','a8,b3,a4=(ab)2'],
    ['A shared half-turn','a8,a4=b2,b2=(ab)3']
  ]);
  include('SL23','SL₂(ℤ₃)',24,'a6,a3=b3,a3=(ab2)2',[
    ['Two shared powers','a3=b3,a3=(ab)2'],
    ['Braid on two elements of order three','a3,b3,aba=bab'],
    ['Orders four and three','a4,b3,a2=(ab)3'],
    ['A central square','a4,b3,a2b=ba2,(ab)3=a2'],
    ['Two squares coincide','a3,b3,(ab)4,(ab)2=(ba)2'],
    ['Four hexagons','r6,s4,(rs)3,r3=s2','rs'],
    ['Two twelve-gons','a3,b3,(ab)2=(a^-1b)3']
  ]);
  // Nielsen changes of basis for the remaining groups. Substitute in
  // each defining equation so no extra generator needs to be introduced.
  for(const [key,title,n,rules] of [
    ['Heis3','Heis(ℤ₃)',27,'a3,b3,(ab)3,(ab^-1)3'],
    ['C3rtD4','C₃ ⋊ D₄',24,'a6,b4,ba2=a^-2b,a3ba3=b^-1'],
    ['Q8xC3','Q₈ × C₃',24,'a12,b2=a6,ba=a7b'],
    ['V4rtC4','V₄ ⋊ C₄',16,'a4,b2,a2b=ba2,(baba^-1)2'],
    ['A4xC2','A₄ × C₂',24,'a6,b2,a3b=ba3,(a4b)3'],
    ['S4xC2','S₄ × C₂',48,'a6,b2,a3b=ba3,(a4b)4']
  ])include(key,title,n,rules,[
    ['Use a product as generator',rules.replaceAll('b','(a^-1b)')],
    key==='Q8xC3'?['Negative power','a12,b2=a6,ba=a^-5b']:['Change the first generator',rules.replaceAll('a','(ab^-1)')]
  ]);
  const library=targets.concat(extra);
  for(const t of library)t.identity=/^(v4|a4|s4|a5|a4xc2|s4xc2|s5|a5xc2|trivial)$/.test(t.id)?'e':'1';
  const puzzles=[
    ['squares','Conjugate squares','ab=b2a,ba=a2b','Each generator conjugates the other to its square. What is left after just one relation?',
      ['Read ab = b²a as aba⁻¹ = b². Then aba⁻¹b⁻¹ = b.',
       'The second relation gives bab⁻¹a⁻¹ = a. The two left sides are inverses, so b = a⁻¹.',
       'Now a and b commute. The first relation gives b = b², so b = e. Its inverse a is also e.']],
    ['braid','The braid trick','aba=bab,a2=b3','Try conjugating a by ab. What happens to the square of a?',
      ['The braid relation says (ab)a = b(ab). Thus conjugation by ab carries a to b.',
       'The common power a² = b³ commutes with both generators. Conjugating it by ab leaves it fixed and also gives b².',
       'So b² = b³, hence b = e. The conjugate generator a is also e.']],
    ['coprime','Two clocks','a2,b3,aba=bab','Predict the intermediate order after two equations. Does it depend on which pair you choose?',
      ['The braid relation makes a and b conjugate, since (ab)a = b(ab).',
       'Their common order divides both 2 and 3. Both must have order 1.',
       'Try each pair first. The three possible intermediate groups have orders 6, 24 and ∞.']],
    ['powers','Consecutive powers','a2=b3,a3=b5','Can you express one generator as a power of the other without assuming they commute?',
      ['Compute a³(a²)⁻¹ in two ways. It equals a and also b⁵b⁻³ = b².',
       'Now a² = b⁴ = b³. Cancel b³ to get b = e, so a = e.']],
    ['square','A cycle of squares','a=b2,b=a2,(ab^-1)2','Can you keep a nontrivial cyclic group until the very last step?',
      ['From a = b² and b = a² we get b = b⁴. The first two relations give C₃.',
       'Since ab⁻¹ = b, the third relation says b² = e. But b³ = e, so b = e and a = e.']],
    ['lattice','The long way home','a6,b10,ab=ba,a2=b3,a3=b5','Build a 60-vertex group first. Then see how far the last two relations take you on their own.',
      ['With only the power rules and commutativity you have C₆ × C₁₀.',
       'The last two equations alone give a = a³(a²)⁻¹ = b². Then b⁴ = b³ forces b = e.',
       'All three starting rules are dispensable. How many vertices disappear if you add a³ = b⁵ before a² = b³?']]
  ].map(([id,title,rules,prompt,proof])=>({id,title,rules:rules.split(','),prompt,proof,names:['a','b']}));
  const examples=[
    ['plane','From a tree to a grid','ab=ba','Why does a single relation turn the free group into an infinite grid? Try adding a⁴ = e, then b³ = e.'],
    ['flips','Two infinite orders','a2,b2','Two involutions can generate an infinite group. Walk ab repeatedly. How does (ab)⁵ = e change the picture?'],
    ['triangle','The disappearing relation','a3,b2,ab=ba2','Turn off a³ = e. Then replace ab = ba² with ab = ba⁻¹. What made the order finite?'],
    ['large','Ten million vertices','a^10000000,b','Switch off the long power. Which visible edges change? Why can the same neighborhood have two different orders?'],
    ['simple','Sixty from three loops','a2,b3,(ab)5','This gives A₅. Change 5 to 4, then to 3. Which groups do you get? What can the search prove for 7?']
  ].map(([id,title,rules,prompt])=>({id,title,rules:rules.split(','),prompt,names:['a','b']}));
  const trims=[
    ['d3','Two ways to present D₃','r3,f2,rf=fr^-1,rf=fr2',2,
      'Keep f² = e. With rf = fr⁻¹ you need r³ = e. With rf = fr² conjugating twice gives r = r⁴, so the order relation follows. Both sets are minimal. Only the pair is minimum.'],
    ['dic6','Four relations for Dic₆','r6,s4,rsr=s,r3=s2',2,
      'The relation rsr = s makes conjugation by s invert r. Since r³ = s² commutes with s, r³ = r⁻³. Thus r⁶ = e and s⁴ = r⁶ = e. Without the shared power, the other three give C₆ ⋊ C₄, with the second generator acting by inversion. Without inversion, they map onto C₃ ∗ C₂.'],
    ['trivial','A disguised identity','a2,b3,aba=bab,a2=b3',2,
      'The braid makes a and b conjugate. With a² = b³ the common power is central, so b² = b³ and both generators vanish. Alternatively, use the first three relations. Each is then indispensable.'],
    ['q8','Too many loops in Q₈','i4,j4,i2=j2,iji=j,jij=i',2,
      'Keep i² = j² and iji = j. Conjugation by j both inverts i and fixes i², forcing i⁴ = e. Now j⁴ = e as well.'],
    ['v4','A square in disguise','a2,b2,ab=ba,(ab)2,a4,b6',3,
      'The two involution rules plus commutativity suffice. You can substitute (ab)² = e for commutativity. Check the smaller subsets by removing one relation at a time.'],
    ['f21','A hidden seventh power','a7,b3,ba=a2b,a14,b6',2,
      'Conjugate a by b three times. Since b³ = e, this gives a = a⁸. The order relation on a follows.']
  ].map(([id,title,rules,min,proof])=>({id,title,rules:rules.split(','),min,proof,...{names:targets.find(t=>t.id===id).names}}));
  return {targets,library,puzzles,examples,trims};
})();
if(typeof module!=='undefined')module.exports=Catalog;
