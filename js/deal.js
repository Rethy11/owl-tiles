/* Safe deal: boards that cannot get stuck, whatever order the player matches in.

   Removing tiles only ever frees others, so the one way to get stuck is pairing the wrong two
   of a picture that has four copies. So the board is laid out as a list of pairs that clears it,
   and a picture only gets two of those pairs if one stays locked until the other is gone.
   Every tile then has exactly one partner it can ever be matched with. */
function dealSafe(set,faces){
  const n=set.length,ids=[...Array(n).keys()];
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rand()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
  const groups=new Map();
  faces.forEach(p=>{const k=key(p[0]);groups.has(k)?groups.get(k).push(p):groups.set(k,[p]);});
  // if nothing blocks anything, any arrangement is safe
  const open=set.every(t=>isFree(t,set));
  const doubled=open?[]:[...groups.values()].filter(g=>g.length===2);
  const singles=open?faces:[...groups.values()].filter(g=>g.length===1).map(g=>g[0]);

  // the free-tile rule of isFree(), with each tile's neighbours looked up once
  const above=set.map(t=>ids.filter(j=>set[j].z>t.z&&touches(set[j],t)));
  const side=dx=>set.map(t=>ids.filter(j=>set[j].z===t.z&&Math.abs(set[j].y-t.y)<2&&set[j].x===t.x+dx));
  const left=side(-2),right=side(2);
  const clear=(list,gone)=>{for(const j of list)if(!gone[j])return false;return true;};
  const free=(i,gone)=>!gone[i]&&clear(above[i],gone)&&(clear(left[i],gone)||clear(right[i],gone));

  // a random order of pairs that clears the board; `bias` favours two tiles from the same row
  function peel(bias){
    const gone=new Uint8Array(n),out=[];
    for(let rest=n;rest;rest-=2){
      const f=ids.filter(i=>free(i,gone));
      if(f.length<2)return null;
      let a,b;
      if(rand()<bias){
        const row=[];
        for(const x of f)for(const y of f)if(x<y&&set[x].z===set[y].z&&set[x].y===set[y].y)row.push([x,y]);
        if(row.length)[a,b]=row[rand()*row.length|0];
      }
      if(a===undefined){a=f.splice(rand()*f.length|0,1)[0];b=f[rand()*f.length|0];}
      gone[a]=gone[b]=1;out.push([a,b]);
    }
    return out;
  }
  // for each pair: which other pairs can never be touched while it is still on the board
  const locks=pairs=>pairs.map((_,held)=>{
    const gone=new Uint8Array(n);
    for(let moved=true;moved;){
      moved=false;
      pairs.forEach(([a,b],k)=>{if(k!==held&&!gone[a]&&free(a,gone)&&free(b,gone)){gone[a]=gone[b]=1;moved=true;}});
    }
    return pairs.flatMap(([a,b],k)=>k!==held&&!gone[a]&&!free(a,gone)&&!free(b,gone)?[k]:[]);
  });
  // pick `need` separate couples of pairs where one locks the other, hardest to place first
  function couples(lk,need){
    const near=lk.map(()=>new Set()),used=new Set(),out=[];
    lk.forEach((v,i)=>v.forEach(k=>{near[i].add(k);near[k].add(i);}));
    const options=i=>[...near[i]].filter(k=>!used.has(k));
    const fewest=list=>{let best,m=Infinity;for(const i of list){const d=options(i).length+rand();if(d<m){m=d;best=i;}}return best;};
    while(out.length<need){
      const i=fewest([...lk.keys()].filter(i=>!used.has(i)&&options(i).length));
      if(i===undefined)return null;
      const k=fewest(options(i));
      used.add(i);used.add(k);out.push([i,k]);
    }
    return out;
  }

  const start=n>120?.8:n>90?.6:.3;
  for(let tries=0;tries<40;tries++){
    const pairs=peel(Math.min(1,start+tries*.02));
    if(!pairs)continue;
    const chosen=doubled.length?couples(locks(pairs),doubled.length):[];
    if(!chosen)continue;
    const give=(k,face)=>{set[pairs[k][0]].face=face[0];set[pairs[k][1]].face=face[1];};
    const pictures=mix([...doubled]),used=new Set(chosen.flat());
    chosen.forEach(([i,k],m)=>{give(i,pictures[m][0]);give(k,pictures[m][1]);});
    const others=mix([...singles]);
    [...pairs.keys()].filter(k=>!used.has(k)).forEach((k,m)=>give(k,others[m]));
    return true;
  }
  return false;
}
