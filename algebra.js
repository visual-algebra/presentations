// The same factory runs in a Web Worker and in the Node tests.
// A word is an array of signed letters. Very large single powers are
// stored separately and never expanded into letters or graph vertices.
function makeAlgebra(rank=2) {
  if(![1,2,3].includes(rank))throw Error('Choose one, two or three generators.');
  const dirs=rank===1?[1,-1]:rank===3?[1,2,3,-1,-2,-3]:[1,2,-1,-2], digits='⁰¹²³⁴⁵⁶⁷⁸⁹', subs='₀₁₂₃₄₅₆₇₈₉';
  const sub=n=>[...String(n)].map(c=>subs[c]).join('');
  const sup=n=>[...String(n)].map(c=>c==='-'?'⁻':digits[c]).join('');
  const cyclic=n=>n===1?'{e}':n?'C'+sub(n):'ℤ';
  const abelianName=(a,b)=>a===1?cyclic(b):a===2&&b===2?'V₄':cyclic(a)+' × '+cyclic(b);
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const mod=(a,n)=>n?((a%n)+n)%n:a;
  const inv=w=>w.slice().reverse().map(x=>-x);
  function reduce(w,cyclic=false){
    const a=[];
    for(const x of w)if(x===-a.at(-1))a.pop();else a.push(x);
    if(cyclic)while(a.length>1&&a[0]===-a.at(-1)){a.pop();a.shift()}
    return a;
  }
  function format(w,names=['a','b']){
    if(w.big)return names[w.g-1]+sup(w.n);
    let s='';
    for(let i=0;i<w.length;){
      let j=i+1;
      while(w[i]===w[j])j++;
      const k=(j-i)*Math.sign(w[i]);
      s+=names[Math.abs(w[i])-1]+(k===1?'':sup(k));i=j;
    }
    return s||'e';
  }
  function word(raw,names=['a','b']){
    if(raw.length>300)throw Error('Use at most 300 characters per word.');
    let s=raw.toLowerCase().replace(/\s+/g,'').replace(/−/g,'-')
      .replace(/\^\{(-?\d+)\}/g,'^$1')
      .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,v=>'^'+[...v].map(c=>c==='⁻'?'-':digits.indexOf(c)).join(''));
    const fail=()=>{throw Error('Use '+names.join(' and ')+', e or 1, parentheses and integer powers like '+names[0]+'^-1.')};
    const big=/^([a-z])\^?(-?\d+)$/.exec(s);
    if(big&&names.includes(big[1])&&Math.abs(+big[2])>128){
      if(Math.abs(+big[2])>50000000)throw Error('A single power can be at most 50,000,000.');
      return {big:true,g:names.indexOf(big[1])+1,n:+big[2]};
    }
    let i=0;
    function read(){
      const out=[];let need=true;
      while(i<s.length&&s[i]!==')'){
        const c=s[i++];
        if(c==='·'||c==='*'){if(need)fail();need=true;continue}
        let p;
        if(c==='('){p=read();if(s[i++]!==')')fail()}
        else if(c==='1'||c==='e')p=[];
        else if(names.includes(c))p=[names.indexOf(c)+1];
        else fail();
        let n=1;
        if(s[i]==='^'||/[0-9]/.test(s[i]||'')){
          if(s[i]==='^')i++;
          const m=/^-?\d+/.exec(s.slice(i));
          if(!m)fail();
          n=+m[0];i+=m[0].length;
        }
        if(Math.abs(n)>128||out.length+Math.abs(n)*p.length>128)throw Error('Use up to 128 expanded letters per side, or a single power equal to e.');
        if(n<0)p=inv(p);
        for(let j=0;j<Math.abs(n);j++)out.push(...p);
        need=false;
      }
      if(need)fail();
      return out;
    }
    const w=read();if(i!==s.length)fail();return w;
  }
  function parse(raw,names=['a','b'],rtl=false){
    if(raw.length>600)throw Error('Try adding fewer relations at once.');
    const rows=[];
    for(const line of raw.split(/[,;\n]/)){
      const sides=line.split('=').map(x=>{
        const w=word(x,names);
        return rtl&&!w.big?w.reverse():w;
      });
      if(sides.length===1)sides.push([]);
      for(let i=1;i<sides.length;i++){
        const l=sides[i-1],r=sides.at(-1).length===0?[]:sides[i];
        if((l.big&&r.length!==0)||(r.big&&l.length!==0))throw Error('Set a large power equal to e on its own.');
        const rel=l.big?l:r.big?r:reduce(l.concat(inv(r)),true);
        rows.push({l,r,rel});
      }
    }
    if(rows.length>16)throw Error('Use at most 16 relations.');
    return rows;
  }
  const equation=(r,names)=>format(r.l,names)+' = '+format(r.r,names);
  const vector=w=>w.big?(w.g===1?[w.n,0]:[0,w.n]):w.reduce((v,x)=>(v[Math.abs(x)-1]+=Math.sign(x),v),[0,0]);
  const pure=w=>w.big?w.g:w.length&&w.every(x=>x===w[0])?Math.abs(w[0]):0;
  const period=(rs,g)=>rs.reduce((n,w)=>pure(w)===g?gcd(n,w.big?w.n:w.length):n,0);
  const comm=w=>w.length===4&&w[0]===-w[2]&&w[1]===-w[3]&&Math.abs(w[0])!==Math.abs(w[1]);
  // The lattice of exponent sums gives exact abelian normal forms.
  // In rank two, adjoining v preserves the index iff v is in the lattice.
  function lattice(rs){
    const vs=rs.map(vector).filter(([x,y])=>x||y),det=([a,b],[c,d])=>a*d-b*c;
    let d=0,index=0;
    for(const v of vs){
      d=gcd(d,gcd(...v));
      for(const u of vs)index=gcd(index,det(v,u));
    }
    if(!d)return {name:'ℤ × ℤ',size:Infinity,key:w=>vector(w).join(),index};
    if(!index){
      const [a,b]=vs[0],q=gcd(a,b),unit=[a/q,b/q];
      return {name:d===1?'ℤ':'ℤ × '+cyclic(d),size:Infinity,index,
        key:w=>{const v=vector(w);return [det(v,unit),...v.map(x=>mod(x,d))].join()}};
    }
    return {name:abelianName(d,index/d),size:index,index,
      key:w=>{const v=vector(w);return vs.map(u=>mod(det(v,u),index)).join()}};
  }
  function elementary(rs,names){
    const orders=[period(rs,1),period(rs,2)];
    // A generator occurring exactly once is expressible in the other.
    const elim=rs.some(w=>!w.big&&[1,2].some(g=>w.filter(x=>Math.abs(x)===g).length===1));
    if(elim||orders.includes(1)||rs.some(comm)){
      const L=lattice(rs);
      return {...L,kind:'abelian',orders,reason:(elim||orders.includes(1)?
        'One generator is a power of the other. The group is cyclic. ':'The generators commute, so each word is determined by its two exponent sums. ')+
        (L.size===Infinity?'The relations leave an unbounded integer direction.':
        'The exponent-sum lattice has index '+L.size.toLocaleString('en-US')+'.')};
    }
    const bases=[[[1],[2]],[[1],[-1,2]],[[1],[1,2]],[[1,-2],[2]],[[1,2],[2]],
      // x = ab, y = ab², z = xy. Each of (x,y), (x,z), (z,y)
      // is a free basis, so any two separate powers give a free product.
      [[1,-2,1],[-1,2]],[[1,-2,1,1],[-1,-1,2]],[[1,-2,-2,1,-2],[2,-1,2]]];
    for(const [i,basis] of bases.entries()){
      if(i&&rs.some(w=>w.big))break;
      const convert=w=>reduce(w.flatMap(c=>c>0?basis[c-1]:inv(basis[-c-1])));
      const parts=i?rs.map(w=>reduce(convert(w),true)):rs;
      if(!parts.every(pure))continue;
      const ns=[period(parts,1),period(parts,2)];
      if(ns.includes(1))continue;
      const key=w=>{
        const stack=[];
        const push=(g,v)=>{
          if(stack.at(-1)?.[0]===g)v+=stack.pop()[1];
          v=mod(v,ns[g-1]);if(v)stack.push([g,v]);
        };
        if(w.big)push(w.g,w.n);
        else for(const c of i?convert(w):w)push(Math.abs(c),Math.sign(c));
        return stack.join();
      };
      const free=ns.every(n=>!n);
      return {kind:i?'basis':'free',size:Infinity,key:i?w=>w.big?undefined:key(w):key,orders:ns,
        name:free?'F₂':ns.every(n=>n===2)?'D∞':ns.map(cyclic).join(' ∗ '),
        reason:free?'There are no effective relations. Every freely reduced word gives a distinct vertex.':
        (i?'After a change of generators, only separate power relations remain. ':'The relations restrict the two generators separately. ')+
        'Alternating nonidentity elements from the two factors gives infinitely many distinct words.'};
    }
    return extension(rs,names,orders)||amalgam(rs,names,orders)||braid(rs,names)||dihedralAmalgam(rs,orders);
  }
  // C_(2m) amalgamated with D_n along z = a^m, with x = zb.
  // Alternate a^i and x^j, moving any final z past x by inversion.
  function dihedralAmalgam(rs,orders){
    const m=orders[0]/2;
    if(!Number.isInteger(m)||m<2||orders[1]!==2)return;
    const mixed=rs.filter(w=>!pure(w));
    if(mixed.length!==1)return;
    const w=mixed[0],n=w.length/(m+1);
    if(!Number.isInteger(n)||n<2||!w.every((c,i)=>c===(i%(m+1)===m?2:1)))return;
    function key(w){
      const stack=[];let z=0;
      function push(g,v){
        if(stack.at(-1)?.[0]===g)v+=stack.pop()[1];
        if(g===1)z=mod(z+Math.floor(v/m),2);
        v=mod(v,g===1?m:n);
        if(v)stack.push([g,v]);
      }
      if(w.big)w=Array(mod(w.n,orders[w.g-1])).fill(w.g);
      for(const c of w){
        if(Math.abs(c)===1)push(1,c);
        else {z=1-z;push(2,z?-1:1)}
      }
      return [z,...stack].join();
    }
    return {kind:'amalgam',name:cyclic(2*m)+' ∗[C₂] D'+sub(n),size:Infinity,key,
      reason:'The half-turn and the second generator form a dihedral group. It shares the half-turn with the first cyclic factor. Alternating representatives outside this shared subgroup give infinitely many elements.'};
  }
  function braid(rs,names){
    if(rs.length!==1||rs[0].length!==6)return;
    const w=rs[0],pattern=[1,2,1,-2,-1,-2];
    if(![w,inv(w)].some(v=>v.some((_,j)=>pattern.every((c,i)=>c===v[(i+j)%6]))))return;
    // x = aba, y = ab. Conversely a = y^-1 x, b = x^-1 y^2.
    const M=amalgam([[1,1,-2,-2,-2]],names,[0,0]);
    const change=[[-2,1],[-1,2,2]];
    return {kind:'braid',size:Infinity,name:'B₃',
      key:w=>w.big?undefined:M.key(w.flatMap(c=>c>0?change[c-1]:inv(change[-c-1]))),
      reason:'This is the braid group on three strands. Sending both generators to 1 in the additive group of integers gives an infinite quotient.'};
  }
  // For x^m = y^n the common power z is central. Divide the two
  // exponents by m,n, collecting the carries into a power of z.
  // Modulo z the two residue classes generate a free product.
  function amalgam(rs,names,orders){
    const mixed=rs.filter(w=>!pure(w));
    if(mixed.length!==1)return;
    const w=mixed[0],v=vector(w);
    if(w.filter((x,i)=>x!==w[(i+1)%w.length]).length!==2)return;
    const m=v.map(Math.abs);
    if(m.some((n,i)=>n<2||orders[i]%n))return;
    const d=gcd(orders[0]/m[0],orders[1]/m[1]),signs=[Math.sign(v[0]),-Math.sign(v[1])];
    function key(w){
      const stack=[];let z=0;
      function push(g,n){
        if(stack.at(-1)?.[0]===g)n+=stack.pop()[1];
        z+=signs[g-1]*Math.floor(n/m[g-1]);
        const a=mod(n,m[g-1]);if(a)stack.push([g,a]);
      }
      if(w.big)push(w.g,w.n);
      else for(const c of w)push(Math.abs(c),Math.sign(c));
      return mod(z,d)+':'+stack.join();
    }
    const factors=m.map(n=>cyclic(n*d));
    return {kind:'amalgam',size:Infinity,key,
      name:factors.join(d===1?' ∗ ':' ∗['+cyclic(d)+'] '),
      reason:'The shared power is central. Setting it to e gives the infinite free product '+m.map(cyclic).join(' ∗ ')+
        '. '+(d===1?'The shared power was already trivial.':'The two cyclic factors share a subgroup isomorphic to '+cyclic(d)+'.')};
  }
  // One conjugation rule t x t^-1 = x^k, with optional power bounds.
  // Write a word as x^v t^j. The x-coordinate lives in Z[1/k]
  // or in Z/d, where k acts invertibly.
  function extension(rs,names,orders){
    const mixed=rs.filter(w=>!pure(w));
    if(mixed.length!==1)return;
    const w=mixed[0];
    for(const t of [2,1]){
      const x=3-t,q=orders[t-1];
      if(w.filter(c=>Math.abs(c)===t).length!==2)continue;
      for(const s of [t,-t]){
        const i=w.indexOf(s);
        if(i<0)continue;
        const u=w.slice(i).concat(w.slice(0,i));
        if(u[2]!==-s||Math.abs(u[1])!==x)continue;
        const k=-Math.sign(u[1])*vector(u.slice(3))[x-1];
        if(!k)continue;
        let d=orders[x-1];
        while(d&&gcd(d,k)>1)d/=gcd(d,k);
        const K=BigInt(k);
        if(q){
          if(q>4096&&Math.abs(k)>1)continue;
          const m=K**BigInt(q)-1n;
          if(!d&&Math.abs(Number(m))>Number.MAX_SAFE_INTEGER/q)continue;
          d=d?gcd(d,Number(m%BigInt(d))):Math.abs(Number(m));
        }
        const size=q&&d?q*d:Infinity;
        function key(w){
          let a=0n,b=1n,j=0;
          if(w.big){
            if(w.g===t)j=Math.sign(s)*w.n;else a=BigInt(w.n);
          }else{
            // Read from right to left, prepending one letter.
            for(let i=w.length-1;i>=0;i--){
              const c=w[i];
              if(c===s){j++;a*=K}
              else if(c===-s){j--;b*=K}
              else a+=BigInt(Math.sign(c))*b;
            }
          }
          if(d){
            const D=BigInt(d);
            let p=b%D,r=D,h=1n,l=0n;
            while(p){const f=r/p;[p,r]=[r%p,p];[h,l]=[l-f*h,h]}
            a=((a*l*r)%D+D)%D;b=1n;
          }else{
            if(b<0){a=-a;b=-b}
            const common=(p,q)=>q?common(q,p%q):p;
            const z=common(a<0?-a:a,b);a/=z;b/=z;
          }
          return a+'/'+b+','+mod(j,q);
        }
        let name=!d&&!q?'BS(1, '+k+')':d===1?cyclic(q):q===1?cyclic(d):
          (mod(k+1,d)===0&&q===2)?(d?'D'+sub(d):'D∞'):cyclic(d)+' ⋊ '+cyclic(q);
        if(d&&mod(k,d)===mod(1,d))name=lattice(rs).name;
        return {name,kind:'extension',size,key,orders:x===1?[d,q]:[q,d],
          reason:'Conjugation by '+format([s],names)+' takes '+names[x-1]+' to its '+(k===-1?'inverse':('power '+k))+
          '. The orders of '+names[x-1]+' and '+names[t-1]+' are '+(d||'infinite')+' and '+(q||'infinite')+', respectively.'};
      }
    }
  }
  // A partial regular action. Attach paths and identify endpoints only
  // when forced by a relator or consistency with an inverse edge.
  function action(){
    const edges=[],parent=[],queue=[];
    function add(){const n=edges.length;edges.push({});parent.push(n);return n}
    function root(v){
      while(v!==parent[v]){parent[v]=parent[parent[v]];v=parent[v]}
      return v;
    }
    function step(v,c){
      const u=edges[root(v)][c];return u===undefined?u:root(u);
    }
    function join(v,c,u){
      queue.push([v,c,u]);if(c)queue.push([u,-c,v]);
      while(queue.length){
        const [p,a,q]=queue.pop(),i=root(p),j=root(q),k=a?step(i,a):i;
        if(k===undefined){edges[i][a]=j;continue}
        if(j===k)continue;
        const lo=Math.min(j,k),hi=Math.max(j,k);
        parent[hi]=lo;
        for(const x of dirs)if(edges[hi][x]!==undefined)queue.push([lo,x,edges[hi][x]]);
      }
    }
    function read(v,w,extend=false){
      for(const c of w){
        if(extend&&step(v,c)===undefined)join(v,c,add());
        v=step(v,c);
        if(v===undefined)return;
      }
      return root(v);
    }
    add();
    return {edges,parent,add,root,step,join,read};
  }
  // Marked C3 ⋊ DQ8. Write a Pauli element as ±Y^a X^b Z^c.
  // Each letter inverts C3, and swapping distinct letters changes sign.
  // Lift Y,X,Z with C3 coordinates 0,1,2. Check every colored edge
  // and require a bijection, independently of the input relation order.
  function pauliExtension(m){
    const images=[0],queue=[0];
    for(const i of queue){
      const v=images[i],mask=v&7,sign=v&8;
      const odd=(mask^(mask>>1)^(mask>>2))&1;
      for(let c=1;c<=3;c++){
        const higher=mask>>c;
        const flip=(higher^(higher>>1))&1;
        const k=mod((v>>4)+(odd?-1:1)*(c-1),3);
        const next=16*k+(sign^(flip<<3))+(mask^(1<<(c-1)));
        const j=m.table[i][c];
        if(images[j]===undefined){images[j]=next;queue.push(j)}
        if(images[j]!==next)return false;
      }
    }
    return new Set(images).size===48;
  }
  function tableModel(table){
    const key=(w,v=0)=>{
      if(w.big){
        const c=Math.sign(w.n)*w.g;
        let n=1,i=table[v][c];while(i!==v){i=table[i][c];n++}
        for(let j=Math.abs(w.n)%n;j;j--)v=table[v][c];
      }else for(const c of w)v=table[v][c];
      return v;
    };
    return {rank,table,key,kind:'table',size:table.length,name:table.length===1?'{e}':'',
      reason:'The table closed at '+table.length+' '+(table.length===1?'vertex':'vertices')+'. Every move has an inverse and each relation closes at every vertex. Only forced identifications were used.'};
  }
  function enumerate(rs,limit=2100000){
    if(rs.some(w=>w.big))return;
    const {parent,add,root,step,join}=action();
    let first=0;
    while(limit>0&&parent.length<=1600){
      let changed=false;
      for(let a=0;a<parent.length;a++)if(root(a)===a)for(const w of rs){
        let u=root(a),v=u,i=0,j=w.length-1;
        while(i<=j&&step(u,w[i])!==undefined)u=step(u,w[i++]);
        while(i<=j&&step(v,-w[j])!==undefined)v=step(v,-w[j--]);
        limit-=w.length+1;
        if(limit<0)return;
        if(i===j){join(u,w[i],v);changed=true}
        else if(i>j&&u!==v){join(u,0,v);changed=true}
      }
      if(changed)continue;
      let missing;
      for(;first<parent.length;first++){
        if(root(first)!==first)continue;
        missing=dirs.find(c=>step(first,c)===undefined);
        if(missing)break;
      }
      if(missing){join(first,missing,add());continue}
      const ids=parent.filter((v,i)=>v===i);
      const indices=new Map(ids.map((a,i)=>[a,i]));
      const table=ids.map(a=>Object.fromEntries(dirs.map(c=>[c,indices.get(step(a,c))])));
      const model=tableModel(table);
      if(!table.every((row,i)=>dirs.every(c=>table[row[c]]?.[-c]===i)&&rs.every(w=>model.key(w,i)===i)))return;
      return model;
    }
  }
  function partial(rs,radius,center){
    const {read,join,root,edges}=action(),words=[[]];
    for(const w of words)if(w.length<=radius)for(const c of dirs)if(w.at(-1)!==-c)words.push(w.concat(c));
    const base=read(0,center,true);
    for(const w of words)read(base,w,true);
    const loops=rs.filter(w=>!w.big);
    for(let p=0;p<edges.length&&edges.length<22000&&p<2500;p++)if(root(p)===p)
      for(const w of loops)join(read(p,w.slice(0,-1),true),w.at(-1),p);
    return w=>w.big?undefined:read(0,w);
  }
  function infiniteReason(rs,names){
    const L=lattice(rs);
    if(!L.index)return 'The abelianization is '+L.name+'. This infinite quotient proves the group is infinite.';
    // Test maps onto free products of cyclic groups. Also catches
    // C6 *_{C2} C4, with quotient C3 * C2.
    for(const a of [2,3,5,7])for(const b of [2,3,5,7]){
      const M=elementary([Array(a).fill(1),Array(b).fill(2)],names);
      if(rs.every(w=>M.key(w)===M.key([])))return 'These relations hold in '+M.name+', an infinite quotient generated by the two factors.';
    }
    return '';
  }
  // Adding all three involution relations gives a Coxeter quotient
  // for these pairwise rules. An infinite quotient proves infinitude
  // even when the player puts the power relations last.
  function mirrors(rs,names){
    const pairs=new Map(),squares=new Set();
    for(const w of rs){
      if(w.length===2&&w[0]===w[1]){squares.add(Math.abs(w[0]));continue}
      if(![4,6,8].includes(w.length)||w.some((c,i)=>Math.abs(c)!==Math.abs(w[i%2])))return;
      const pair=w.slice(0,2).map(Math.abs).sort().join('');
      if(pair[0]===pair[1]||pairs.has(pair))return;
      pairs.set(pair,w.length/2);
    }
    const edges=['12','23','13'],free=edges.find(k=>!pairs.has(k));
    const periods=edges.map(k=>pairs.get(k)||0);
    if(!free&&periods.some(m=>m!==3))return; // finite examples use enumeration
    const reason=free?'With all three square relations, '+names[free[0]-1]+' and '+names[free[1]-1]+' generate an infinite dihedral subgroup. Their product has infinite order.':
      'Reflections in the sides of an equilateral triangle satisfy these relations. They generate an infinite tiling of the plane.';
    if(squares.size<3)return {name:'',kind:'partial',size:Infinity,rs,reason:'Even adding all three square relations leaves an infinite quotient. '+reason};
    if(!free){
      // The dual of the triangle tiling is the honeycomb. Every hexagon
      // boundary is a defining relation, so every closed walk is trivial.
      // Use exact triangular lattice coordinates in a basis at 60 degrees.
      const dx=[1,0,-1,-1,0,1],dy=[0,1,1,0,-1,-1];
      function key(w){
        let x=0,y=0,turn=0,sign=1;
        for(const c of w){
          const a=sign*2*(Math.abs(c)-1),d=mod(turn+a,6);
          x+=dx[d];y+=dy[d];turn=mod(turn+2*a+3,6);sign=-sign;
        }
        return x+','+y;
      }
      return {name:'Affine Ã₂',kind:'mirrors',size:Infinity,periods,key,reason};
    }
    // Write each other mirror g as (g h) h, where h is common
    // to the two constrained pairs. Moving h right inverts each factor.
    // The two rotations have no mixed relation, giving a free product.
    const h=6-Number(free[0])-Number(free[1]);
    const period=g=>pairs.get([g,h].sort().join(''))||0;
    function key(w){
      const stack=[];
      let sign=1;
      for(const c of w){
        const g=Math.abs(c);
        if(g!==h){
          const k=mod(sign+(stack.at(-1)?.[0]===g?stack.pop()[1]:0),period(g));
          if(k)stack.push([g,k]);
        }
        sign=-sign;
      }
      return sign+':'+stack.join();
    }
    const factors=[...pairs.values()].map(m=>m===2?'V₄':'D'+sub(m));
    const name=factors.length===1?factors[0]+' ∗ C₂':factors.join(' ∗[C₂] ');
    return {name,kind:'mirrors',size:Infinity,periods,key,reason};
  }

  // A single generator has one integer coordinate. Its period is the
  // gcd of all exponent differences, including powers kept unexpanded.
  function one(rs){
    const n=period(rs,1);
    return {name:cyclic(n),size:n||Infinity,kind:'cyclic',
      key:w=>mod(w.big?w.n:w.reduce((sum,c)=>sum+c,0),n),
      reason:n?'The greatest common divisor of the exponent differences is '+n.toLocaleString('en-US')+'. This is the order of the generator.':
        'No nonzero power is forced to be the identity. The free group on one generator is the infinite cyclic group.'};
  }

  // If one generator occurs once, eliminate it and read all moves
  // (including that generator) in the equivalent two-generator model.
  function three(rs,names){
    if(rs.every(pure)){
      const orders=[1,2,3].map(g=>period(rs,g));
      const factors=orders.filter(n=>n!==1);
      function key(w){
        const stack=[];
        function push(g,n){
          if(orders[g-1]===1)return;
          if(stack.at(-1)?.[0]===g)n+=stack.pop()[1];
          const k=mod(n,orders[g-1]);
          if(k)stack.push([g,k]);
        }
        if(w.big)push(w.g,w.n);
        else for(const c of w)push(Math.abs(c),Math.sign(c));
        return stack.join();
      }
      return {name:!rs.length?'F₃':factors.length?factors.map(cyclic).join(' ∗ '):'{e}',key,
        size:!factors.length?1:factors.length===1&&factors[0]?factors[0]:Infinity,
        kind:orders.every(n=>n===0||n===2)?'tree3':'powers3',
        reason:factors.length<2?'At most one generator survives. Its order is determined by its power relations.':
          'Each power rule only restricts one color. Alternating between nontrivial factors gives infinitely many distinct words.'};
    }
    if(rs.some(w=>w.big))return {name:'',kind:'partial',size:null,rs,
      reason:'The local search skips large powers in mixed three-generator presentations.'};
    const commuting=new Set(rs.filter(comm).map(w=>w.slice(0,2).map(Math.abs).sort().join('')));
    if(commuting.size===3&&rs.every(w=>pure(w)||comm(w))){
      const periods=[1,2,3].map(g=>period(rs,g));
      const size=periods.reduce((m,n)=>m*n,1)||Infinity;
      const factors=periods.filter(n=>n!==1).map(cyclic);
      return {name:factors.join(' × ')||'{e}',kind:'commuting3',size,
        key:w=>periods.map((n,i)=>mod(w.reduce((s,c)=>s+(Math.abs(c)===i+1?Math.sign(c):0),0),n)).join(),
        reason:'All three generators commute. Each exponent can be reduced independently by its period.'};
    }
    for(const rel of rs)for(const g of [3,2,1]){
      if(rel.filter(c=>Math.abs(c)===g).length!==1)continue;
      const i=rel.findIndex(c=>Math.abs(c)===g),tail=rel.slice(i+1).concat(rel.slice(0,i));
      const replacement=rel[i]>0?inv(tail):tail;
      const sub=w=>reduce(w.flatMap(c=>Math.abs(c)===g?(c>0?replacement:inv(replacement)):[c])
        .map(c=>Math.abs(c)>g?c-Math.sign(c):c));
      const B=makeAlgebra(),pair=names.filter((_,j)=>j!==g-1);
      const M=B.solve(rs.map(w=>reduce(sub(w),true)),pair);
      if(M.key)return {name:B.identify(M,[]),size:M.size,key:w=>M.key(sub(w)),kind:'reduced3',
        reason:'Substitute '+names[g-1]+' = '+format(replacement,names)+'. '+M.reason};
    }
    if(rs.length<3)return {name:'',kind:'partial',size:Infinity,rs,
      reason:'Fewer than three equations leave an infinite abelian quotient on three generators.'};
    const reflection=mirrors(rs,names);
    if(reflection)return reflection;
    const missing=[1,2,3].find(g=>rs.every(w=>w.reduce((s,c)=>s+(Math.abs(c)===g?Math.sign(c):0),0)===0));
    if(missing)return {name:'',kind:'partial',size:Infinity,rs,
      reason:'The exponent sum of '+names[missing-1]+' vanishes in every relation. Counting this exponent gives a map onto ℤ.'};
    const m=enumerate(rs);
    if(m){
      if(m.size===2)m.name='C₂';
      if(m.size===48&&pauliExtension(m)){
        m.name='C₃ ⋊ DQ₈';
        m.reason+=' Each generator inverts the normal C₃. The fourth power of the first two generators’ product generates this C₃. Setting it equal to the identity leaves DQ₈.';
      }
      return m;
    }
    return {name:'',kind:'partial',size:null,rs,reason:'The three-color search reached its limit.'};
  }
  const cache=new Map();
  function solve(rs,names=['a','b']){
    if(rank!==names.length)return makeAlgebra(names.length).solve(rs,names);
    rs=rs.filter(w=>w.big||w.length);
    const id=names.join()+JSON.stringify(rs);
    if(cache.has(id))return cache.get(id);
    let M=rank===1?one(rs):rank===3?three(rs,names):elementary(rs,names);
    if(!M){
      const reason=infiniteReason(rs,names);
      if(!reason)M=enumerate(rs);
      if(!M)M={name:'',kind:'partial',size:reason?Infinity:null,rs,
        reason:reason||'The bounded search did not close. The group could be finite or infinite. More vertices may still merge.'};
    }
    if(cache.size>=96)cache.delete(cache.keys().next().value);
    M.rank=rank;cache.set(id,M);return M;
  }
  // Breadth-first words in the labelled regular action. Finite tables
  // and local balls share the same edge representation.
  function graph(M,radius=3,walk=[],old=[]){
    if(M.rank&&M.rank!==rank)return makeAlgebra(M.rank).graph(M,radius,walk,old);
    const maxRadius=rank===1?16:M.periods?(M.periods.every(m=>m===3)?5:4):(rank===3||!M.key?3:5);
    if(rank===3||!M.key)radius=Math.min(maxRadius,radius);
    const exact=!!M.key,full=exact&&M.size<=128;
    const center=full?[]:walk,key=M.key||partial(M.rs,radius,center);
    const nodes=[],byKey=new Map(),edges=[],missing=[];
    function add(w,local){
      const id=key(w);
      if(id===undefined||byKey.has(id))return;
      byKey.set(id,nodes.length);
      nodes.push({w,local,next:{}});
    }
    add(center,[]);
    for(const p of nodes){
      if(!full&&p.local.length>=radius)break;
      for(const c of dirs)add(p.w.concat(c),p.local.concat(c));
    }
    for(const [i,p] of nodes.entries())for(const c of dirs){
      const j=byKey.get(key(p.w.concat(c)));
      if(j!==undefined)p.next[c]=j;
      else missing.push({i,c});
    }
    for(const [i,p] of nodes.entries())for(const c of dirs.filter(c=>c>0)){
      const j=p.next[c];if(j===undefined)continue;
      const two=nodes[j].next[c]===i&&j!==i;
      if(!two||j>i)edges.push({i,j,c,two});
    }
    const locate=w=>byKey.get(key(w))??-1;
    return {nodes,edges,missing,rank,maxRadius,periods:M.periods,full:full||exact&&M.size===nodes.length,exact,kind:M.kind,orders:M.orders,
      radius,home:locate([]),here:locate(walk),map:old.map(locate)};
  }
  function asTable(M){
    if(M.table)return M;
    if(M.rank&&M.rank!==rank)return makeAlgebra(M.rank).asTable(M);
    if(!M.key||M.size>128)return;
    return tableModel(graph(M).nodes.map(p=>p.next));
  }
  // Targets use verified closed tables. Identification of an unrelated
  // presentation requires an actual isomorphism, never just equal order.
  function target(t){
    const rows=t.rules.flatMap(x=>parse(x,t.names));
    const m=asTable(solve(rows.map(x=>x.rel),t.names));
    if(!m||m.size!==t.order)throw Error('Target failed verification: '+t.name);
    return m;
  }
  function ordersOf(table){
    const words=[[]];
    const seen=new Map([[0,[]]]);
    for(const w of words)for(const c of dirs){
      const v=w.concat(c),i=v.reduce((a,x)=>table[a][x],0);
      if(!seen.has(i)){seen.set(i,v);words.push(v)}
    }
    const product=table.map((_,i)=>table.map((_,j)=>seen.get(j).reduce((a,c)=>table[a][c],i)));
    const orders=table.map((_,i)=>{let v=i,n=1;while(v){v=product[v][i];n++}return n});
    return {orders,product};
  }
  function isomorphic(S,T){
    if(S.size!==T.size)return false;
    const o=ordersOf(S.table).orders,{product,orders}=ordersOf(T.table);
    const xs=orders.flatMap((v,i)=>v===o[S.table[0][1]]?[i]:[]);
    const ys=orders.flatMap((v,i)=>v===o[S.table[0][2]]?[i]:[]);
    for(const x of xs)outer:for(const y of ys){
      const f=[0],used=new Set([0]),q=[0];
      for(const a of q)for(const c of [1,2]){
        const j=S.table[a][c],v=product[f[a]][c===1?x:y];
        if(f[j]!==undefined){if(f[j]!==v)continue outer}
        else if(used.has(v))continue outer;
        else {used.add(v);f[j]=v;q.push(j)}
      }
      if(q.length===T.size)return true;
    }
    return false;
  }
  function identify(M,library){
    if(rank!==2||M.rank!==2||M.size===1)return M.name;
    if(!M.table){
      if(M.kind==='extension'&&M.size<=48&&library.some(t=>t.order===M.size)){
        const table=asTable(M);
        for(const t of library)if(t.order===M.size&&isomorphic(table,target(t)))return t.name;
      }
      return M.name;
    }
    if(M.table[0][1]!==undefined&&M.key([1,2])===M.key([2,1])){
      const exponent=Math.max(...ordersOf(M.table).orders);
      return abelianName(M.size/exponent,exponent);
    }
    for(const t of library)if(t.order===M.size&&isomorphic(M,target(t)))return t.name;
    // The two 24-element groups above Dic₆ have different Sylow 2-subgroups.
    if(M.size===24)for(const [a,b] of [[3,8],[6,4]]){
      const T=target({order:24,names:['a','b'],rules:['a'+a,'b'+b,'ba=a^-1b']});
      if(isomorphic(M,T))return cyclic(a)+' ⋊ '+cyclic(b);
    }
    if(M.size===20&&isomorphic(M,target({order:20,names:['a','b'],rules:['a5','b4','ba=a2b']})))return 'C₅ ⋊ C₄';
    const {product,orders}=ordersOf(M.table);
    if(M.size%2===0)for(let r=1;r<M.size;r++)if(orders[r]===M.size/2){
      const rot=new Set();let a=0;
      do{rot.add(a);a=product[a][r]}while(a);
      for(let s=1;s<M.size;s++)if(!rot.has(s)&&product[product[r][s]][r]===s){
        if(orders[s]===2)return 'D'+sub(rot.size);
        if(orders[s]===4&&rot.size%2===0)return [4,8,16].includes(rot.size)?'Q'+sub(M.size):'Dic'+sub(rot.size);
      }
    }
    return '';
  }
  function testRemoval(rs,i,M,names,library=[]){
    const w=rs[i],rest=rs.filter((_,j)=>i!==j),other=solve(rest,names);
    let status='Unknown';
    if(!w.big&&!w.length)status='Redundant';
    else if(other.key&&(!w.big||rank!==3||other.table||['tree3','powers3'].includes(other.kind))&&other.key(w)!==undefined)status=other.key(w)===other.key([])?'Redundant':'Needed';
    else if(M.size&&M.size!==Infinity&&other.size===Infinity)status='Needed';
    else {
      const L=rank===2&&lattice(rest);
      if(L&&L.key(w)!==L.key([]))status='Needed';
      else if(!w.big&&rest.some(v=>!v.big&&v.length===w.length&&[v,inv(v)].some(a=>a.some((_,k)=>w.every((x,j)=>x===a[(k+j)%a.length])))))status='Redundant';
    }
    return {status,size:other.size,name:identify(other,library),reason:other.reason};
  }
  function inspect({rows,names,radius,walk,old,quotient,library=[],goal,checks=true,pending=[]}){
    if(rank!==names.length)return makeAlgebra(names.length).inspect({rows,names,radius,walk,old,quotient,checks,pending});
    const rs=rows.filter(r=>!r.off).map(r=>r.rel);
    const M=solve(rs,names);
    const match=goal&&M.size===goal.order&&rs.every(w=>target(goal).key(w)===0);
    const name=match?goal.name:identify(M,library);
    const tests=checks?rs.map((_,i)=>testRemoval(rs,i,M,names,library)):[];
    const previous=pending.map(({i,rows})=>{
      const rels=rows.filter(r=>!r.off).map(r=>r.rel),other=solve(rels,names);
      const same=goal&&other.size===goal.order&&rels.every(w=>target(goal).key(w)===0);
      return {i,summary:{name:same?goal.name:identify(other,library),size:other.size,reason:other.reason}};
    });
    const diagram=graph(M,radius,walk,old);
    if(quotient){
      // Undo is a one-to-many operation. Evaluate the expanded words in
      // the smaller quotient, with its original neighborhood and center.
      const Q=solve(quotient.rows.filter(r=>!r.off).map(r=>r.rel),names);
      diagram.split=graph(Q,quotient.radius,quotient.walk,diagram.nodes.map(p=>p.w)).map;
    }
    return {name,size:M.size,reason:M.reason,match,tests,previous,graph:diagram};
  }
  return {parse,format,equation,word,inv,reduce,dirs,graph,inspect,solve,enumerate,identify,target,tableModel,asTable,isomorphic,testRemoval};
}
const Algebra=makeAlgebra();
if(typeof module!=='undefined')module.exports=Algebra;
