/* Combo counter, timer bar and floating points */
// [first combo count, name, multiplier, colour]
const TIERS=[[1,'Combo',1,'#f4eee0'],[6,'Super!',1.5,'#4fd6ff'],[11,'Extreme!',2,'#ffb84d'],[16,'Insane!',3,'#ff5fa8'],[21,'Unbelievable!',5,'#c59bff']];
const COMBO_MS=6000,calm=matchMedia('(prefers-reduced-motion: reduce)');
let comboLeft=0,comboTotal=0;
const tierOf=n=>TIERS.reduce((t,x,i)=>n>=x[0]?i:t,0);
const pointsAt=n=>100*TIERS[tierOf(n)][2];
// challenge levels ask for 45% of a perfect run (every pair in one unbroken combo), to the nearest 100
function challengeTarget(pairCount){
  let max=0;
  for(let n=1;n<=pairCount;n++)max+=pointsAt(n);
  return Math.round(max*45/10000)*100;
}
function floatText(points,x,y,color,big){
  const s=document.createElement('span');
  s.className='floater'+(big?' big':'');s.textContent=`+${points.toLocaleString()}!`;
  s.style.cssText=`left:${Math.max(70,Math.min(innerWidth-70,x))}px;top:${y}px;color:${color}`;
  document.body.appendChild(s);
  // fully visible for half a second, then fades
  s.animate([{opacity:1,transform:'scale(.6)'},{opacity:1,transform:'scale(1.15)',offset:.12},{opacity:1,transform:'scale(1)',offset:.62},{opacity:0,transform:'translateY(-28px)'}],800).onfinish=()=>s.remove();
}
function drawCombo(){
  const el=$('combo'),t=tierOf(combo);
  $('comboRow').classList.toggle('live',combo>0);
  el.dataset.tier=combo?t:0;el.style.scale=1+Math.min(combo,25)*.018;
  $('comboNum').textContent=`×${combo}`;$('comboName').textContent=TIERS[t][1];
}
function pourTiles(){
  if(calm.matches)return;
  const r=$('combo').getBoundingClientRect();
  for(let i=0;i<5;i++){
    const p=document.createElement('span');p.className='coin';
    p.style.cssText=`position:fixed;z-index:5;left:${r.left+r.width/2}px;top:${r.bottom-8}px`;
    document.body.appendChild(p);
    const x=Math.random()*90-65,y=70+Math.random()*80;
    p.animate([{transform:'none',opacity:1},{transform:`translate(${x*.6}px,${y*.3}px) rotate(${x}deg)`,opacity:1,offset:.4},{transform:`translate(${x}px,${y}px) rotate(${x*4}deg)`,opacity:0}],{duration:800,delay:i*60,fill:'both'}).onfinish=()=>p.remove();
  }
}
// called for each matched pair while its tiles are still on screen; returns the points
function comboHit(tile){
  if(!combo)comboTotal=0;
  combo++;comboLeft=COMBO_MS;
  const t=tierOf(combo),gain=pointsAt(combo);
  comboTotal+=gain;drawCombo();
  const a=Math.min(2+combo*.5,11);
  if(!calm.matches)$('combo').animate([{translate:'0'},{translate:`${-a}px ${a/3}px`},{translate:`${a*.6}px ${-a/3}px`},{translate:'0'}],260);
  const el=[...$('grid').children].find(c=>c.tile===tile);
  if(el){const r=el.getBoundingClientRect();floatText(gain,r.left+r.width/2,r.top+r.height/2,TIERS[t][3]);}
  if(t===4)pourTiles();
  if(frozen){
    const r=el&&el.getBoundingClientRect();
    shatterIce(r?r.left+r.width/2:innerWidth/2,r?r.top+r.height/2:innerHeight/2);
  }
  return gain;
}
function endCombo(show){
  if(!combo)return;
  if(show&&combo>1){const r=$('boardWrap').getBoundingClientRect();floatText(comboTotal,r.left+r.width/2,r.top+r.height/2,TIERS[tierOf(combo)][3],true);}
  combo=comboLeft=0;drawCombo();
}
setInterval(()=>{
  if(!combo||frozen||document.hidden||document.querySelector('.overlay.show'))return;
  comboLeft-=100;
  $('comboBar').firstElementChild.style.transform=`scaleX(${Math.max(0,comboLeft/COMBO_MS)})`;
  if(comboLeft<=0)endCombo(true);
},100);
