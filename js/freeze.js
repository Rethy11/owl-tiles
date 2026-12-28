/* Freeze powerup: holds the combo timer until the next match, which shatters the ice */
let frozen=false,frostFrame=0;
const frostCanvas=()=>$('frost').firstElementChild;

function freeze(){
  if(frozen)return;
  // with no combo running there is no timer to hold, so don't waste one
  if(!combo){say('Start a combo first');return;}
  if(!spend('freeze'))return;
  frozen=true;
  document.body.classList.add('frozen');
  Sound.freeze();
  growFrost(!calm.matches);
  render();
}
// removes the ice without any effect (new board)
function thaw(){
  frozen=false;
  cancelAnimationFrame(frostFrame);
  document.body.classList.remove('frozen');
  const c=frostCanvas();c.getContext('2d').clearRect(0,0,c.width,c.height);
}
function sizeFrost(){
  const c=frostCanvas(),dpr=Math.min(devicePixelRatio||1,2);
  c.width=innerWidth*dpr;c.height=innerHeight*dpr;
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  return g;
}
// fern-like ice crystals rooted around the screen edges; d is the distance grown from the edge
function crystals(W,H){
  const out=[],max=Math.min(W,H)*.24,rnd=(a,b)=>a+Math.random()*(b-a);
  const branch=(x,y,angle,len,width,d,depth)=>{
    const steps=4,step=len/steps;
    for(let i=0;i<steps;i++){
      angle+=rnd(-.14,.14);
      const nx=x+Math.cos(angle)*step,ny=y+Math.sin(angle)*step;
      out.push({x,y,nx,ny,d,w:width*(1-i/(steps+1))});
      x=nx;y=ny;d+=step;
      if(depth&&i<steps-1)for(const side of [-1,1])
        branch(x,y,angle+side*rnd(.8,1.2),len*rnd(.25,.45)*(1-i/steps),width*.6,d,depth-1);
    }
  };
  const root=(x,y,angle,boost=1)=>branch(x,y,angle+rnd(-.6,.6),Math.min(max,rnd(25,75))*boost,rnd(1,2.2),0,2);
  for(let x=10;x<W;x+=rnd(24,44)){root(x,0,Math.PI/2);root(x,H,-Math.PI/2);}
  for(let y=10;y<H;y+=rnd(24,44)){root(0,y,0);root(W,y,Math.PI);}
  for(const [x,y,a] of [[0,0,.785],[W,0,2.356],[W,H,-2.356],[0,H,-.785]])
    for(let i=-1;i<=1;i++)root(x,y,a+i*.45,1.9);
  return out.sort((a,b)=>a.d-b.d);
}
function growFrost(animate){
  cancelAnimationFrame(frostFrame);
  const g=sizeFrost(),segs=crystals(innerWidth,innerHeight),reach=segs[segs.length-1].d,start=performance.now();
  g.strokeStyle='rgba(225,246,255,.72)';g.lineCap='round';
  let next=0;
  const draw=now=>{
    // fast rush inwards that settles, done in under half a second
    const p=animate?Math.min(1,(now-start)/450):1,limit=reach*(1-(1-p)**2);
    for(;next<segs.length&&(p===1||segs[next].d<=limit);next++){
      const s=segs[next];
      g.lineWidth=s.w;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.nx,s.ny);g.stroke();
    }
    if(p<1)frostFrame=requestAnimationFrame(draw);
  };
  draw(start);
}
// the whole sheet of ice breaks into shards that burst away from (x,y)
function shatterIce(x,y){
  frozen=false;
  cancelAnimationFrame(frostFrame);
  document.body.classList.remove('frozen');
  Sound.shatter();
  const c=frostCanvas();
  if(calm.matches){c.getContext('2d').clearRect(0,0,c.width,c.height);return;}
  const W=innerWidth,H=innerHeight,art=document.createElement('canvas');
  art.width=c.width;art.height=c.height;art.getContext('2d').drawImage(c,0,0);
  const dpr=c.width/W,g=sizeFrost();
  const cols=5,rows=Math.max(4,Math.round(cols*H/W)),cw=W/cols,ch=H/rows;
  const pts=[...Array(rows+1)].map((_,j)=>[...Array(cols+1)].map((_,i)=>[
    i*cw+(i&&i<cols?(Math.random()-.5)*cw*.7:0),
    j*ch+(j&&j<rows?(Math.random()-.5)*ch*.7:0)]));
  const shards=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=pts[j][i],b=pts[j][i+1],d=pts[j+1][i+1],e=pts[j+1][i];
    for(const tri of Math.random()<.5?[[a,b,d],[a,d,e]]:[[a,b,e],[b,d,e]]){
      const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3;
      const xs=tri.map(p=>p[0]),ys=tri.map(p=>p[1]),dist=Math.hypot(cx-x,cy-y)||1;
      const speed=260+Math.random()*340;
      shards.push({tri,cx,cy,vx:(cx-x)/dist*speed,vy:(cy-y)/dist*speed-120,spin:(Math.random()-.5)*7,
        bx:Math.min(...xs),by:Math.min(...ys),bw:Math.max(...xs)-Math.min(...xs),bh:Math.max(...ys)-Math.min(...ys),
        shade:.1+Math.random()*.22});
    }
  }
  const start=performance.now(),life=.85;
  const draw=now=>{
    const t=Math.max(0,(now-start)/1000),k=t/life;
    g.clearRect(0,0,W,H);
    if(k>=1)return;
    for(const s of shards){
      g.save();
      g.globalAlpha=1-k*k;
      g.translate(s.cx+s.vx*t,s.cy+s.vy*t+600*t*t);
      g.rotate(s.spin*t);
      g.scale(1-k*.4,1-k*.4);
      g.translate(-s.cx,-s.cy);
      g.beginPath();s.tri.forEach(([px,py],n)=>n?g.lineTo(px,py):g.moveTo(px,py));g.closePath();
      g.fillStyle=`rgba(190,230,255,${s.shade})`;g.fill();
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;g.stroke();
      g.clip();
      if(s.bw>1&&s.bh>1)g.drawImage(art,s.bx*dpr,s.by*dpr,s.bw*dpr,s.bh*dpr,s.bx,s.by,s.bw,s.bh);
      g.restore();
    }
    frostFrame=requestAnimationFrame(draw);
  };
  draw(start);
}
addEventListener('resize',()=>{if(frozen)growFrost(false);});
