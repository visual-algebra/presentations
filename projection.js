// Evaluate words in the selected marked quotient, independently of the
// word representatives chosen by the intermediate solver.
const Projection=(()=>{
  const turns=['#ffe574','#ff9290','#ffba72','#71dedc','#f5a6d1','#c8dc70','#a5a7fd','#d6ada1'];
  const flips=['#94c2ff','#d9a3fa','#8fe491','#f49967','#59c1a3','#ed86ad','#b4ccf0','#eed4a8'];
  function create(target){
    const A=Algebra,T=A.target(target),images=new Map();
    function add(word,fill){
      const id=T.key(word),i=images.size;
      if(!images.has(id))images.set(id,{id,word,fill:fill||'hsl('+Math.round(i*137.508%360)+' '+[76,58,86][i%3]+'% '+[73,82,68,78][i%4]+'%)'});
    }
    // List the subgroup <a>, then the coset <a>b. For a triangle these
    // are 1, r, r² in yellow/red/orange and f, rf, r²f in blue/purple/green.
    let n=1;
    while(T.key(Array(n).fill(1))!==0)n++;
    if(T.rank===1){
      for(let i=0;i<n;i++)add(Array(i).fill(1),turns[i]);
    }else if(n===9&&T.size===27&&T.key([2,1])===T.key([1,1,1,1,2])){
      for(let j=0;j<3;j++)for(let i=0;i<n;i++)add(Array(i).fill(1).concat(Array(j).fill(2)));
    }else if(2*n===T.size&&!Array.from({length:n},(_,i)=>T.key(Array(i).fill(1))).includes(T.key([2]))){
      for(let i=0;i<n;i++)add(Array(i).fill(1),turns[i]);
      for(let i=0;i<n;i++)add(Array(i).fill(1).concat(2),flips[i]);
    }else{
      const palette=turns.flatMap((x,i)=>[x,flips[i]]);
      for(const p of A.graph(T).nodes)add(p.w,palette[images.size]);
    }
    return {
      images:[...images.values()],
      image:w=>images.get(T.key(w)),
      compatible:rows=>rows.every(r=>r.off||T.key(r.rel)===0)
    };
  }
  return {create};
})();
if(typeof module!=='undefined')module.exports=Projection;
