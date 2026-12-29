/* Owl Tiles: mahjong solitaire. Positions are in half-tile units. */
// each layer: [x, y, columns, rows]
const LAYOUTS=[
 {l:[[[2,0,6,6]],[[4,2,4,4]],[[6,4,2,2]]]},
 {l:[[[0,0,8,7]],[[1,2,2,5],[11,2,2,5]],[[2,3,1,4],[12,3,1,4]]]},
 {l:[[[0,0,8,8]],[[2,2,6,6]],[[4,4,4,4]],[[6,6,2,2]]]},
 {l:[[[0,0,8,10]],[[2,2,6,8]],[[4,7,4,3]],[[6,8,2,2]]]}];
// picture boards, drawn top-down: each digit is how many tiles are stacked on that spot
const SHAPES={
 elephant:['.11..111..11.','111.22222.111','111.1.1.1.111','111.22222.111','111.22222.111','.1...111...1.','.....111.....','.....111.....','......222.1..','.......222...'],
 coin:['..111111..','.12222221.','1221111221','1212332121','1212332121','1221111221','.12222221.','..111111..'],
 trafficLight:['.1111111.','11.....11','11.222.11','11.222.11','11.....11','11.222.11','11.222.11','11.....11','11.222.11','11.222.11','11.....11','.2222111.','...222...'],
 tiger:['.11.......11.','1111.....1111','11.1111111.11','1111.1.1.1111','11111.1.11111','11..11111..11','1111111111111','.11111.11111.','..222...211..','...2222222...'],
 frog:['.111.....111.','11.11...11.11','1111111111111','11111.1.11111','1...........1','1111111111111','.11111111111.','111.11111.111','11..1...1..11','222.22.22.221'],
 cat:['1....1....','11..11....','111111....','121121....','111111..11','.1111....1','.1221....1','222222...2','222222..22','222222222.'],
 heart:['.111..111.','1222112221','1233223321','1233333321','1223333221','.12222221.','..122221..','...1221...','....11....'],
 tigerSide:['............1','.1..1......11','.1111......1.','11.11......1.','1111111111111','11111.1.1.11.','.2221.1.1.11.','..22.2.2.222.','...222222222.','...22.....22.','..222....222.'],
 pawn:['...22...','..2332..','..2332..','...22...','..2222..','...22...','...22...','..2222..','.222222.','33333333'],
 sunflower:['.....111.....','.11..111..11.','.111.....111.','....22111....','111.22222.111','111.22222.111','....22222....','.111.....111.','.11..111..11.','.....111.....','..111.1.111..'],
 plus:['...222...','...222...','...222...','222222222','222222222','222222222','...222...','...222...','...222...'],
 elephantSide:['...11111.....','.1111111111..','11111.11111..','1.111.111111.','11111.11111.1','111..111111.1','11..1111111..','11..111.111..','111.111.111..','.11.111.111..'],
 rook:['22.22.22','22222222','.222222.','..2222..','..2222..','..2222..','..2222..','.222222.','22222222'],
 rose:['...111111...','.111....111.','11..1111..11','11.11..11.11','11.11.111.11','11..111...11','.111....111.','...221111...','.....11.....','111..11..111','.2222222222.'],
 minus:['3333333333','3333333333','3333333333'],
 owl:['11.........11','111111.111111','11...111...11','1..1..1..1..1','11...1.1...11','111111.111111','.1.1111111.1.','11.1.111.1.11','11.11.1.11.11','.1.1111111.1.','..211111111..','...22...22...'],
 shiba:['.1.1........','.111....111.','13111..11.11','211111111111','..1222222111','...12222211.','...22211111.','...22...22..','..22...22...'],
 knight:['.....1.1.....','....1111111..','...111111111.','..11.11111111','.111111111111','1111111111111','1111..1111111','.11..11111111','....11111111.','...11111111..','..1111111111.','.111111111111'],
 boba:['.......11..','......11...','..1111111..','11111111111','...........','.111111111.','.111111111.','.222222222.','.2.2.2.2.2.','..22.2.22..','..2.2.2.2..','..2222222..'],
 equals:['2222222222','2222222222','..........','2222222222','3333333322'],
 owlBranch:['..11.....11..','..111111111..','..1..111..1..','..1..111..1..','..1111.1111..','.11111111111.','.1.1111111.1.','.1.1111111.1.','...11...11...','1111111111111','1111111111111','.11.....111..','22.......1...'],
 rhino:['1............','11...........','11..1.1.1111.','.11.111111111','.11111.111111','111.11.111111','1111111111111','11111111111.1','.11.111111111','....221..111.','....222..222.'],
 bishop:['...22...','..22.2..','..2.22..','..2222..','...22...','..3333..','...22...','..2222..','.222222.','33333333'],
 egg:['...11...','..1111..','.112211.','.122221.','11233211','11233211','22233211','.222222.','..2222..'],
 hash:['..22..22..','..22..22..','2222222222','2222222222','..22..22..','..22..22..','2222222222','2222222222','..22..22..','..22..22..'],
 giraffe:['.1.1.........','.111.........','1.111........','222111.......','....222......','....222......','.....222.....','.....222222..','.....22.22.22','.....22222222','.....22.22.22','.....2....2..','....22...22..'],
 queen:['2...22...2','22..22..22','222.22.222','2222222222','.22222222.','..222222..','...2222...','..222222..','2222222222'],
 willow:['...11111...','.112222211.','11222222211','1.1.232.1.1','1.1.232.1.1','1.1..2..1.1','1.1.222.1.1','2...222...1','...22222...'],
 dollar:['....22....','.22222222.','22..22....','22..22....','.22222222.','....22..22','....22..22','.22222222.','....22....'],
 chessBoard:['21212121','12121212','21212121','12121212','21212121','12121212','21212121','12121212'],
 king:['....22....','..222222..','....22....','.22.22.22.','2222222222','2222222222','.22222222.','..222222..','..222222..','2222222222'],
 lotus:['......1......','.....111.....','..1..111..1..','..11.111.11..','1.11.111.11.1','11.1.111.1.11','11.11.1.11.11','111.1.1.1.111','.111.111.111.','..222211111..','.............','2222222222222'],
 cross:['22.....22','222...222','.222.222.','..22222..','...222...','..22222..','.222.222.','222...222','22.....22']};
for(const rows of Object.values(SHAPES))LAYOUTS.push({l:[1,2,3,4,5].map(h=>rows.flatMap((row,y)=>[...row].flatMap((c,x)=>+c>=h?[[x*2,y*2,1,1]]:[])))});
// level order: numbers are the four original layouts, names are picture boards
const ORDER=[0,'heart','shiba',1,'pawn','sunflower','elephant','boba','plus',
 2,'giraffe','rook','coin','frog','hash','rose','tigerSide','egg','knight',
 'minus','owl',3,'rhino','bishop','willow','cat','dollar','trafficLight','elephantSide',
 'queen','equals','owlBranch','lotus','king','tiger','cross','chessBoard'];
const layoutIndex=()=>{const k=ORDER[(level-1)%ORDER.length];return typeof k==='number'?k:4+Object.keys(SHAPES).indexOf(k);};
const $=id=>document.getElementById(id);
// faces: 0-8 dots, 9-17 bamboo, 18-26 characters, 27-30 winds, 31-33 dragons, 34-37 flowers, 38-41 seasons (owls)
const CN='一二三四五六七八九',HONOR='東南西北中發';
const key=f=>f;
// the classic 144-tile set as 72 matching pairs
const fullSet=()=>[...Array(39).keys()].flatMap(f=>f>=34&&f<38?[[f,f]]:[[f,f],[f,f]]);
function faceName(f){return f<27?(f%9+1)+' '+['moons','bamboo','characters'][f/9|0]:['East','South','West','North','Red dragon','Green dragon','Window','Blossom','Daisy','Tulip','Lotus','Owl'][f-27];}
let originX=0,tiles=[],picked=null,level=1,daily=false,target=0,score=0,combo=0,lastMatch=0,secs=0,playing=false,rand=Math.random;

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
// Classic deal: assigns faces by removing free pairs from the full shape, so every deal is solvable.
function dealClassic(set,faces){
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
// The safe deal (dealSafe, in deal.js) is used for the daily puzzle, challenge levels and the first two games of each day, plus half of all other boards.
// A board counts as a game once its first pair is matched, so reloading or skipping it uses nothing up.
let safe=false,counted=false;
const gamesToday=()=>{const p=store('played');return p&&p.day===new Date().toDateString()?p.n:0;};
const mustBeSafe=()=>daily||level%10===0||gamesToday()<2;
function countGame(){
  if(counted)return;
  counted=true;store('played',{day:new Date().toDateString(),n:gamesToday()+1});
}
const live=()=>tiles.filter(t=>!t.gone);
function pairs(){
  const set=live(),seen={},out=[];
  for(const t of set)if(isFree(t,set)){const k=key(t.face);if(seen[k])out.push([seen[k],t]);else seen[k]=t;}
  return out;
}
// level menu: only beaten levels are listed; store('level') is the furthest level reached
const progress=()=>store('level')||1;
const noDamage=()=>!daily&&level===1&&progress()>1; // replaying level 1 leaves the lock alone
function goToLevel(n){level=n;newGame();}
function closeLevels(){
  if($('levelDrop').hidden)return;
  $('levelDrop').hidden=true;$('levelName').setAttribute('aria-expanded','false');
  $('levelName').focus({preventScroll:true});
}
// dropdown under the level indicator; the clear layer behind it keeps a closing tap off the tiles
function openLevels(){
  const top=progress(),list=$('levelList'),back=$('levelBack'),panel=$('levelPanel');
  const item=(b,n)=>{b.onclick=()=>{Sound.button();closeLevels();goToLevel(n);};return b;};
  list.innerHTML='';
  for(let n=1;n<top;n++){
    const b=item(document.createElement('button'),n);
    b.type='button';b.textContent='Level '+n;
    if(n===level)b.setAttribute('aria-current','true');
    list.appendChild(b);
  }
  $('levelEmpty').hidden=top>1;
  back.hidden=level>=top;back.textContent='Back to '+top;back.setAttribute('aria-label','Return to level '+top);item(back,top);
  $('levelDrop').hidden=false;$('levelName').setAttribute('aria-expanded','true');
  const r=$('levelName').getBoundingClientRect();
  panel.style.cssText=`left:${r.left}px;top:${r.bottom}px;max-height:${Math.min(320,innerHeight-r.bottom-12)}px`;
  // show whole rows only, six at most
  if(list.firstElementChild){
    const row=list.firstElementChild.getBoundingClientRect().height;
    list.style.maxHeight=row*Math.max(1,Math.min(6,Math.floor((innerHeight-r.bottom-12)/row)-1))+'px';
  }
  const current=list.querySelector('[aria-current]');
  list.scrollTop=current?current.offsetTop-list.offsetTop:list.scrollHeight;
  (current||list.lastElementChild||$('levelName')).focus({preventScroll:true});
}
$('levelDrop').addEventListener('click',e=>{if(e.target===$('levelDrop'))closeLevels();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLevels();});
addEventListener('resize',closeLevels);
function newGame(isDaily){
  daily=!!isDaily;
  const today=new Date(),stamp=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
  rand=daily?seeded(stamp):Math.random;
  const lay=LAYOUTS[daily?2:layoutIndex()];
  tiles=[];
  lay.l.forEach((rects,z)=>rects.forEach(([x,y,c,r])=>{for(let j=0;j<r;j++)for(let i=0;i<c;i++)tiles.push({x:x+i*2,y:y+j*2,z});}));
  const draw=()=>fullSet().sort(()=>rand()-.5).slice(0,tiles.length/2);
  safe=mustBeSafe()||Math.random()<.5;counted=false;
  // the safe deal may need a different set of pictures before it can lay one out
  // each picture used four times forces a lock, so safe boards use as few of those as they can
  const spreadDraw=()=>{
    const seen=new Set(),first=[],extra=[];
    for(const p of fullSet().sort(()=>rand()-.5)){(seen.has(p[0])?extra:first).push(p);seen.add(p[0]);}
    return first.concat(extra).slice(0,tiles.length/2);
  };
  if(safe)while(!dealSafe(tiles,spreadDraw()));
  else dealClassic(tiles,draw());
  rand=Math.random;
  endCombo(false);thaw();picked=null;score=secs=0;playing=true;
  $('levelName').textContent='Level '+level;
  // every 10th level is a challenge: reach the target score to pass
  target=!daily&&level%10===0?challengeTarget(tiles.length/2):0;
  $('challengeRow').hidden=!target;
  $('challengeRow').textContent=target?`Challenge: Score ${target.toLocaleString()} to beat the level!`:'';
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
const art=body=>`<svg viewBox="0 0 40 40">${body}</svg>`;
const petals=(n,rx,fill,mid)=>[...Array(n)].map((_,i)=>`<ellipse cx="20" cy="10" rx="${rx}" ry="9" fill="${fill}" stroke="#4a3f63" transform="rotate(${i*360/n} 20 20)"/>`).join('')+`<circle cx="20" cy="20" r="5" fill="${mid}"/>`;
const FLOWER=[petals(5,7,'#ef7fa8','#ffd36b'),petals(12,2.8,'#ffc23d','#7a4a1e'),
 '<path d="M20 25v14M20 36q-9 0-11-9 9 0 11 9" stroke="#2e7d5f" stroke-width="3" fill="#4fa37f"/><path d="M8 5l7 7 5-10 5 10 7-7q3 21-12 21T8 5z" fill="#9b4fc0" stroke="#4a3f63"/>',
 '<path d="M20 4q11 13 0 27Q9 17 20 4zM4 14q17 1 16 19Q4 32 4 14zM36 14q-17 1-16 19 16-1 16-19z" fill="#4fb6d6" stroke="#2c2440" stroke-width="1.500"/><path d="M6 37h28" stroke="#2e7d5f" stroke-width="3"/>'];
const MOON=art('<path d="M26 4a17 17 0 1 0 10 26A14 14 0 0 1 26 4z" fill="#35518f"/>');
const BAMBOO=art('<path d="M17 3v34" stroke="#2e7d5f" stroke-width="8" stroke-dasharray="10 2"/><path d="M21 17q5-12 16-11-4 12-16 11zM21 29q9-6 15 2-9 6-15-2z" fill="#4fa37f"/>');
const WINDOW=art('<rect x="6" y="3" width="28" height="34" rx="4" fill="#ffd36b" stroke="#35518f" stroke-width="4"/><path d="M20 3v34M6 20h28" stroke="#35518f" stroke-width="3"/>');
function faceHTML(f){
  if(f===38)return `<span class="face">${owlIconHTML()}</span>`;
  if(f>=34)return `<span class="face">${art(FLOWER[f-34])}</span>`;
  if(f===33)return `<span class="face">${WINDOW}</span>`;
  if(f>=27)return `<span class="face honor h${f-27}">${HONOR[f-27]}</span>`;
  const n=f%9,suit=f/9|0;
  return `<span class="face suit${suit}"><b>${suit===2?CN[n]:n+1}</b><i>${[MOON,BAMBOO,'萬'][suit]}</i></span>`;
}
function render(){
  const set=live(),w=parseFloat($('grid').style.getPropertyValue('--w')),g=$('grid');
  g.innerHTML='';
  set.forEach(t=>{
    const b=document.createElement('button'),free=isFree(t,set);
    b.className='tile-btn'+(t===picked?' picked':'')+(t.hint?' hint':'');
    b.style.cssText=`left:${(t.x-originX)*w/2-t.z*4}px;top:${t.y*w*.64-t.z*6}px;z-index:${t.z*1000+t.y*20+t.x}`;
    b.innerHTML=faceHTML(t.face);
    b.setAttribute('aria-label',faceName(t.face)+(free?'':', blocked'));
    b.tile=t;
    if(free){b.onclick=()=>tap(t);b.onpointerdown=e=>startSlide(e,b);}
    else{b.onpointerdown=()=>refuse(b);b.onclick=e=>{if(!e.detail)refuse(b);};}
    g.appendChild(b);
  });
  $('tilesLeft').textContent=set.length;$('score').textContent=score;
  $('freezeBtn').disabled=frozen;
}
function refuse(b){Sound.owlRemove();b.animate([{translate:'0 0'},{translate:'-6px 0'},{translate:'6px 0'},{translate:'-4px 0'},{translate:'0 0'}],280);}
function tap(t){
  if(!isFree(t,live()))return;
  if(picked===t)picked=null;
  else if(picked&&key(picked.face)===key(t.face)){
    countGame();
    score+=comboHit(t);
    t.gone=picked.gone=true;picked=null;
    tiles.forEach(o=>o.hint=false);
    Sound.owlPlace();
  }else{picked=t;Sound.button();}
  render();checkEnd();
}
// slide a free tile onto its match
function startSlide(e,b){
  const x=e.clientX,y=e.clientY;
  b.setPointerCapture(e.pointerId);
  b.onpointermove=m=>{b.style.translate=`${m.clientX-x}px ${m.clientY-y}px`;b.style.zIndex=99999;};
  b.onpointerup=u=>{
    b.onpointermove=b.onpointerup=null;
    if(Math.hypot(u.clientX-x,u.clientY-y)<12){b.style.translate='';return;}
    const hit=document.elementsFromPoint(u.clientX,u.clientY).find(el=>el.tile&&el!==b);
    if(hit&&key(hit.tile.face)===key(b.tile.face)&&isFree(hit.tile,live())){picked=b.tile;tap(hit.tile);}
    else render();
  };
  b.onpointercancel=()=>render();
}
function setRelax(on){store('relax',on);$('gameWrap').classList.toggle('relax',on);$('relaxBtn').setAttribute('aria-pressed',on);}
function say(msg){const p=$('tipPopup');p.textContent=msg;p.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>p.classList.remove('show'),1400);}
function checkEnd(){
  if(!live().length){
    playing=false;endCombo(true);
    // a replayed challenge level has already paid out its bonus chest
    const replay=!daily&&level<progress(),failed=score<target,challengeWon=target>0&&!failed&&!replay,safeLock=noDamage();
    $('winTitle').textContent=failed?'Challenge failed':'Board cleared';
    $('winOwlIcon').innerHTML=owlIconHTML(failed?'sad':'happy');
    $('playAgainBtn').textContent=failed?'Try again':'Next board';
    const showCard=()=>{$('winOverlay').classList.add('show');if(failed)Sound.lose();else launchConfetti();};
    if(failed){
      // no level up, best time or bonus chest, but the points still damage the lock
      $('winStats').textContent=`You scored ${score.toLocaleString()} of the ${target.toLocaleString()} points needed.`;
      $('newBestBadge').style.display='none';
      $('confettiLayer').innerHTML='';
      giveChest(score,false,showCard);
      return;
    }
    const key=daily?'best_daily':'best_'+layoutIndex(),best=store(key);
    const isBest=best==null||secs<best;if(isBest)store(key,secs);
    $('winStats').textContent=`Cleared in ${clock(secs)} with ${score} points.`;
    $('newBestBadge').style.display=isBest?'':'none';
    if(!daily){level++;if(level>progress())store('level',level);}
    else{const won=new Set(store('trophies')||[]);won.add(new Date().toDateString());store('trophies',[...won]);$('winStats').textContent+=` Daily trophies: ${won.size} 🏆`;}
    if(safeLock)showCard();else giveChest(score,challengeWon,showCard);
  }else if(!pairs().length){$('stuckOverlay').classList.add('show');}
}
// giving up on a stuck board: the points earned so far still damage the lock
function abandonBoard(){
  $('stuckOverlay').classList.remove('show');
  if(!score||noDamage()){newGame(daily);return;}
  playing=false;endCombo(false);
  giveChest(score,false,()=>newGame(daily));
}
// lights up one tile of a free pair; finding its partner is up to the player
function hint(){
  const p=pairs()[0];
  if(!p){$('stuckOverlay').classList.add('show');return;}
  if(live().some(t=>t.hint)||!spend('hint'))return;
  p[0].hint=true;picked=null;render();
}
function shuffle(){
  if(!spend('shuffle'))return;
  const set=live(),open={},faces=[];
  set.forEach(t=>{const k=key(t.face);if(k in open){faces.push([open[k],t.face]);delete open[k];}else open[k]=t.face;});
  // a shuffle keeps the method the board was dealt with
  const deal=safe?dealSafe:dealClassic;
  if(!deal(set,faces)){
    // the remaining shape cannot be dealt (e.g. a stack), so lay it flat
    set.forEach((t,i)=>{t.x=(i%8)*2;t.y=(i/8|0)*2;t.z=0;});
    // last resort: gaps between the tiles leave every one of them free
    if(!deal(set,faces)){set.forEach((t,i)=>{t.x=(i%4)*4;t.y=(i/4|0)*2;});deal(set,faces);}
  }
  set.forEach(t=>t.hint=false);picked=null;$('stuckOverlay').classList.remove('show');sizeBoard();
}
const clock=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
setInterval(()=>{if(playing&&!document.hidden&&!document.querySelector('.overlay.show')&&$('gameWrap').classList.contains('revealed'))secs++;$('timer').textContent=clock(secs);},1000);
function hasTutorialBeenSeen(){return !!store('tutorial');}
function showTutorial(){$('tutorialOverlay').classList.add('show');store('tutorial',1);}
function onGameRevealed(){sizeBoard();maybeWheel();}
