/* Owl Tiles: mahjong solitaire. Positions are in half-tile units. */
// each layer: [x, y, columns, rows]
const LAYOUTS=[
 {name:'Nest',l:[[[2,0,6,6]],[[4,2,4,4]],[[6,4,2,2]]]},
 {name:'Twin Towers',l:[[[0,0,8,7]],[[1,2,2,5],[11,2,2,5]],[[2,3,1,4],[12,3,1,4]]]},
 {name:'Skyline',l:[[[0,0,8,8]],[[2,2,6,6]],[[4,4,4,4]],[[6,6,2,2]]]},
 {name:'Rooftop',l:[[[0,0,8,10]],[[2,2,6,8]],[[4,7,4,3]],[[6,8,2,2]]]}];
const $=id=>document.getElementById(id);
// faces: 0-8 dots, 9-17 bamboo, 18-26 characters, 27-30 winds, 31-33 dragons, 34-37 flowers, 38-41 seasons (owls)
const CN='一二三四五六七八九',HONOR='東南西北中發白',FLOWERS=['🌸','🌷','🌼','🌻'];
const key=f=>f<34?f:f<38?'F':'S';
// the classic 144-tile set as 72 matching pairs
const fullSet=()=>[...Array(34)].flatMap((_,f)=>[[f,f],[f,f]]).concat([[34,35],[36,37],[38,39],[40,41]]);
function faceName(f){return f<27?(f%9+1)+' '+['dots','bamboo','characters'][f/9|0]:f<34?['East','South','West','North','Red dragon','Green dragon','White dragon'][f-27]:f<38?'Flower':'Season owl';}
let originX=0,tiles=[],history=[],picked=null,level=1,daily=false,score=0,combo=0,lastMatch=0,secs=0,playing=false,rand=Math.random;

function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('owltiles_'+k));localStorage.setItem('owltiles_'+k,JSON.stringify(v));}catch(e){return null;}}
function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const touches=(a,b)=>Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2;
function isFree(t,set){
  let left=false,right=false;
  for(const o of set){
    if(o===t)continue;
    if(o.z>t.z&&touches(o,t))return false;
    if(o.z===t.z&&Math.abs(o.y-t.y)<2){if(o.x===t.x-2)left=true;if(o.x===t.x+2)right=true;}
  }
  return !(left&&right);
}
// Assigns faces by removing free pairs from the full shape, so every deal is solvable.
function deal(set,faces){
  for(let tries=0;tries<300;tries++){
    const rest=new Set(set),out=[];
    while(rest.size){
      const free=[...rest].filter(t=>isFree(t,rest));
      if(free.length<2)break;
      const a=free.splice(rand()*free.length|0,1)[0],b=free[rand()*free.length|0];
      rest.delete(a);rest.delete(b);out.push([a,b]);
    }
    if(!rest.size){
      const f=[...faces].sort(()=>rand()-.5);
      out.forEach((p,i)=>{p[0].face=f[i][0];p[1].face=f[i][1];});
      return true;
    }
  }
  return false;
}
const live=()=>tiles.filter(t=>!t.gone);
function pairs(){
  const set=live(),seen={},out=[];
  for(const t of set)if(isFree(t,set)){const k=key(t.face);if(seen[k])out.push([seen[k],t]);else seen[k]=t;}
  return out;
}
function newGame(isDaily){
  daily=!!isDaily;
  const today=new Date(),stamp=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
  rand=daily?seeded(stamp):Math.random;
  const lay=LAYOUTS[daily?2:(level-1)%LAYOUTS.length];
  tiles=[];
  lay.l.forEach((rects,z)=>rects.forEach(([x,y,c,r])=>{for(let j=0;j<r;j++)for(let i=0;i<c;i++)tiles.push({x:x+i*2,y:y+j*2,z});}));
  deal(tiles,fullSet().sort(()=>rand()-.5).slice(0,tiles.length/2));
  rand=Math.random;
  history=[];picked=null;score=combo=secs=0;playing=true;
  $('levelName').textContent=(daily?'Daily':'Level '+level)+' · '+lay.name;
  document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));
  sizeBoard();
}
function sizeBoard(){
  const box=$('boardWrap');if(!tiles.length||!box.clientWidth)return;
  const minX=Math.min(...tiles.map(t=>t.x)),maxX=-minX+Math.max(...tiles.map(t=>t.x))+2,maxY=Math.max(...tiles.map(t=>t.y))+2;
  originX=minX;
  const w=Math.min((box.clientWidth-30)/(maxX/2),(box.clientHeight-30)/(maxY/2*1.28),56);
  const g=$('grid');g.style.cssText=`width:${maxX/2*w}px;height:${maxY/2*w*1.28}px;--w:${w}px`;
  render();
}
function faceHTML(f){
  if(f>=38)return `<span class="face" style="filter:hue-rotate(${(f-38)*90}deg)">${owlIconHTML()}</span>`;
  if(f>=34)return `<span class="face">${FLOWERS[f-34]}</span>`;
  if(f>=27)return `<span class="face honor h${f-27}">${f===33?'▢':HONOR[f-27]}</span>`;
  const n=f%9,suit=f/9|0;
  return `<span class="face suit${suit}"><b>${suit===2?CN[n]:n+1}</b><i>${['●','竹','萬'][suit]}</i></span>`;
}
function render(){
  const set=live(),w=parseFloat($('grid').style.getPropertyValue('--w')),g=$('grid');
  g.innerHTML='';
  set.forEach(t=>{
    const b=document.createElement('button'),free=isFree(t,set);
    b.className='tile-btn'+(free?'':' blocked')+(t===picked?' picked':'')+(t.hint?' hint':'');
    b.style.cssText=`left:${(t.x-originX)*w/2-t.z*4}px;top:${t.y*w*.64-t.z*5}px;z-index:${t.z*1000+t.y*20+t.x}`;
    b.innerHTML=faceHTML(t.face);
    b.setAttribute('aria-label',faceName(t.face)+(free?'':', blocked'));
    b.onclick=()=>tap(t);
    b.tile=t;b.onpointerdown=e=>startSlide(e,b);
    g.appendChild(b);
  });
  $('tilesLeft').textContent=set.length;$('score').textContent=score;
  $('undoBtn').disabled=!history.length;
}
function tap(t){
  if(!isFree(t,live())){Sound.owlRemove();const el=[...$('grid').children].find(c=>c.tile===t);if(el)el.animate([{translate:'-4px 0'},{translate:'4px 0'},{translate:'0 0'}],200);return;}
  live().forEach(o=>o.hint=false);
  if(picked===t)picked=null;
  else if(picked&&key(picked.face)===key(t.face)){
    const now=Date.now();combo=now-lastMatch<6000?combo+1:1;lastMatch=now;
    const gain=100*Math.min(combo,5);score+=gain;
    t.gone=picked.gone=true;history.push({a:picked,b:t,gain});picked=null;
    Sound.owlPlace();
    if(combo>=5){say('Super Combo ×'+combo);launchConfetti();}else if(combo>1)say('Combo ×'+combo);
  }else{if(picked)combo=0;picked=t;Sound.button();}
  render();checkEnd();
}
// slide a free tile onto its match
function startSlide(e,b){
  if(!isFree(b.tile,live()))return;
  const x=e.clientX,y=e.clientY;
  b.setPointerCapture(e.pointerId);
  b.onpointermove=m=>{b.style.translate=`${m.clientX-x}px ${m.clientY-y}px`;b.style.zIndex=99999;};
  b.onpointerup=u=>{
    b.onpointermove=b.onpointerup=null;
    if(Math.hypot(u.clientX-x,u.clientY-y)<12){b.style.translate='';return;}
    const hit=document.elementsFromPoint(u.clientX,u.clientY).find(el=>el.tile&&el!==b);
    if(hit&&key(hit.tile.face)===key(b.tile.face)&&isFree(hit.tile,live())){picked=b.tile;tap(hit.tile);}
    else{combo=0;render();}
  };
  b.onpointercancel=()=>render();
}
function setRelax(on){store('relax',on);$('gameWrap').classList.toggle('relax',on);$('relaxBtn').setAttribute('aria-pressed',on);}
function say(msg){const p=$('tipPopup');p.textContent=msg;p.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>p.classList.remove('show'),1400);}
function checkEnd(){
  if(!live().length){
    playing=false;
    const key=daily?'best_daily':'best_'+(level-1)%LAYOUTS.length,best=store(key);
    const isBest=best==null||secs<best;if(isBest)store(key,secs);
    $('winStats').textContent=`Cleared in ${clock(secs)} with ${score} points.`;
    $('newBestBadge').style.display=isBest?'':'none';
    if(!daily){level++;store('level',level);}
    else{const won=new Set(store('trophies')||[]);won.add(new Date().toDateString());store('trophies',[...won]);$('winStats').textContent+=` Daily trophies: ${won.size} 🏆`;}
    $('winOverlay').classList.add('show');launchConfetti();
  }else if(!pairs().length){$('stuckOverlay').classList.add('show');}
}
function hint(){const p=pairs()[0];if(!p){$('stuckOverlay').classList.add('show');return;}p[0].hint=p[1].hint=true;render();}
function undo(){const m=history.pop();if(!m)return;m.a.gone=m.b.gone=false;score-=m.gain;combo=0;picked=null;render();}
function shuffle(){
  const set=live(),open={},faces=[];
  set.forEach(t=>{const k=key(t.face);if(k in open){faces.push([open[k],t.face]);delete open[k];}else open[k]=t.face;});
  if(!deal(set,faces)){
    // the remaining shape cannot be cleared (e.g. a stack), so lay it flat
    set.forEach((t,i)=>{t.x=(i%8)*2;t.y=(i/8|0)*2;t.z=0;});deal(set,faces);history=[];
  }
  picked=null;combo=0;$('stuckOverlay').classList.remove('show');sizeBoard();
}
const clock=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
setInterval(()=>{if(playing&&!document.hidden&&!document.querySelector('.overlay.show')&&$('gameWrap').classList.contains('revealed'))secs++;$('timer').textContent=clock(secs);},1000);
function hasTutorialBeenSeen(){return !!store('tutorial');}
function showTutorial(){$('tutorialOverlay').classList.add('show');store('tutorial',1);}
function onGameRevealed(){sizeBoard();}
