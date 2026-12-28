/* The lock-and-chest jackpot. Cleared, failed and abandoned boards damage the lock by their score. */
const LOCK_HP=25000,STAGE=LOCK_HP/3;
const CHEST_ART=(()=>{
  const rivets=pts=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff0b0" stroke="#7a4a12"/>`).join('');
  return `<svg viewBox="0 0 220 200" aria-hidden="true"><defs>
  <linearGradient id="cw" x2="0" y2="1"><stop offset="0" stop-color="#4a3f63"/><stop offset="1" stop-color="#201a2c"/></linearGradient>
  <linearGradient id="cg" x2="1" y2="1"><stop offset="0" stop-color="#f4eee0"/><stop offset=".45" stop-color="#e8a33d"/><stop offset="1" stop-color="#715a2b"/></linearGradient>
  <radialGradient id="ci"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffc23d"/><stop offset="1" stop-color="#ffc23d" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="110" cy="186" rx="96" ry="12" fill="#000" opacity=".55"/>
  <ellipse class="inner" cx="110" cy="96" rx="92" ry="34" fill="url(#ci)"/>
  <g class="peek" fill="#e8a33d"><circle cx="66" cy="94" r="5"/><circle cx="82" cy="94" r="5"/></g>
  <g class="lid"><path d="M24 96V72Q30 30 110 28t86 44v24z" fill="url(#cw)" stroke="url(#cg)" stroke-width="7"/>
   <path d="M62 36v60M158 36v60" stroke="url(#cg)" stroke-width="12"/>
   <circle cx="110" cy="62" r="27" fill="#17131f" stroke="url(#cg)" stroke-width="4"/><image href="sprites/owl.svg" x="88" y="40" width="44" height="44"/>
   ${rivets([[62,48],[62,80],[158,48],[158,80]])}</g>
  <path d="M24 96h172v76q0 12-12 12H36q-12 0-12-12z" fill="url(#cw)" stroke="url(#cg)" stroke-width="7"/>
  <path d="M30 126h160M30 154h160" stroke="#201a2c" stroke-width="2" opacity=".5"/>
  <path d="M62 96v88M158 96v88M24 98h172" stroke="url(#cg)" stroke-width="12"/>
  ${rivets([[34,98],[62,98],[158,98],[186,98],[62,140],[158,140],[62,174],[158,174]])}
  <path class="tube" d="M38 112v62q0 4 6 4h30" stroke="#4fd6ff"/><path class="tube" d="M182 112v62q0 4-6 4h-30" stroke="#ff5fa8"/>
  <g class="lock"><path d="M94 112V98q0-18 16-18t16 18v14" fill="none" stroke="#d9d4e8" stroke-width="8"/>
   <rect x="84" y="106" width="52" height="46" rx="10" fill="url(#cg)" stroke="#5a3708" stroke-width="3"/>
   <circle cx="110" cy="124" r="7" fill="#201a2c"/><path d="M107 128h6l3 14h-12z" fill="#201a2c"/>
   <path class="c1" d="M86 112l14 10-4 9 11 8" fill="none" stroke="#201a2c" stroke-width="3"/>
   <path class="c2" d="M134 108l-15 13 8 8-10 11 4 11M98 151l8-10M124 81l-7 11 9 5" fill="none" stroke="#201a2c" stroke-width="4"/></g></svg>`;
})();
const wait=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?ms/4:ms));
let chestPrize=null,bonusPrize=null,chestBusy=false,chestThen=null,chestHp=LOCK_HP;

// 5% jackpot (7 of everything), 20% hints 2-5, 45% shuffles 2-3, 30% freezes 2-5
function rollChest(){
  const r=Math.random(),between=(lo,hi)=>lo+(Math.random()*(hi-lo+1)|0);
  if(r<.05)return [['hint',7],['shuffle',7],['freeze',7]];
  if(r<.25)return [['hint',between(2,5)]];
  if(r<.70)return [['shuffle',between(2,3)]];
  return [['freeze',between(2,5)]];
}
// then runs once the chest screen closes; the reward is saved at once so closing early loses nothing
function giveChest(points,challengeWon,then){
  chestThen=then;
  // older saves counted 0-2 hits, so convert those; points past the break carry over
  const before=store('lockPts')??(store('lockDmg')||0)*STAGE,sum=before+points,broke=sum>=LOCK_HP,total=Math.min(sum,LOCK_HP);
  store('lockPts',broke?Math.min(sum-LOCK_HP,LOCK_HP-1):sum);
  chestPrize=null;
  if(broke){
    chestPrize=rollChest();
    for(const [k,n] of chestPrize)addItem(k,n);
    updateInv();
  }
  // a beaten challenge level adds a guaranteed chest, shown after the lock sequence
  bonusPrize=null;
  if(challengeWon){
    bonusPrize=rollChest();
    for(const [k,n] of bonusPrize)addItem(k,n);
    updateInv();
  }
  showChest(before,total,points);
}
function lockState(pts){
  $('chestStage').dataset.dmg=Math.floor(pts/STAGE);
  const left=LOCK_HP-pts;
  $('lockPips').innerHTML=[0,1,2].map(i=>{const p=Math.max(0,Math.min(1,left/STAGE-i))*100;return `<i style="background:linear-gradient(90deg,#ff5f6d ${p}%,#201a2c ${p}%)"></i>`;}).join('');
}
async function showChest(before,total,points){
  const o=$('chestOverlay'),stage=$('chestStage'),btn=$('chestBtn');
  o.dataset.from='board';o.className='overlay show';chestBusy=true;
  stage.innerHTML=CHEST_ART;lockState(before);
  $('chestTitle').textContent=`${points.toLocaleString()} damage!`;$('chestMsg').textContent='';
  $('chestDone').hidden=true;btn.disabled=true;
  await wait(700);
  for(let h=1;h<=3;h++){
    stage.animate([{translate:'0'},{translate:'-14px 4px'},{translate:'12px -3px'},{translate:'-7px'},{translate:'0'}],350);
    lockState(before+(total-before)*h/3);Sound.lockHit();burst(14,true);await wait(650);
  }
  if(chestPrize){
    o.classList.add('broken');Sound.glitchZap();burst(30,true);
    $('chestTitle').textContent='Lock destroyed!';$('chestMsg').textContent='TAP THE CHEST';btn.disabled=false;
  }else{
    $('chestMsg').textContent=`${(LOCK_HP-total).toLocaleString()} points to break it`;$('chestDone').hidden=false;
  }
  chestBusy=false;
}
function burst(n,shapes){
  const layer=$('chestFx');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<n;i++){
    const p=document.createElement('span'),coin=!shapes;
    p.className=coin?'coin':'glint';
    layer.appendChild(p);
    const x=(Math.random()-.5)*innerWidth*1.1,up=-120-Math.random()*innerHeight*.4;
    p.animate([{transform:'translate(0,0) rotateY(0)'},{transform:`translate(${x*.6}px,${up}px) rotateY(540deg)`,offset:.4},{transform:`translate(${x}px,${innerHeight*.6}px) rotateY(1440deg)`}],
      {duration:1300+Math.random()*1200,delay:Math.random()*(coin?900:100),easing:'cubic-bezier(.3,.6,.6,1)',fill:'both'}).onfinish=()=>p.remove();
  }
}
async function openChest(){
  if(chestBusy||!chestPrize)return;
  chestBusy=true;$('chestBtn').disabled=true;
  const o=$('chestOverlay'),stage=$('chestStage'),items=chestPrize,jackpot=items.length>1,keys=Object.keys(ITEMS);
  $('chestMsg').textContent='';o.classList.add('charging');const hum=Sound.bulbHumStart();Sound.blink();
  for(let i=0;i<9;i++){
    const a=3+i*2;
    stage.animate([{rotate:'0deg',scale:1},{rotate:`-${a}deg`,scale:1+i*.02},{rotate:`${a}deg`},{rotate:'0deg',scale:1}],170);
    Sound.rise(i);await wait(230-i*14);
  }
  if(hum)hum.stop(.15);o.classList.add('open');Sound.glitchZap();Sound.jackpot();burst(40);burst(12,true);
  $('chestTitle').textContent='';
  await wait(900);
  // slot reel that slows down onto the prize
  const reel=$('reel');o.classList.add('rolling');
  for(let i=0;i<18;i++){
    reel.innerHTML=i<17?ITEMS[keys[i%3]]:jackpot?'<b>7</b>':ITEMS[items[0][0]];Sound.reel(i);
    reel.animate([{translate:'0 -40px',opacity:.2},{translate:'0 0',opacity:1}],90);
    await wait(80+i*i*.9);
  }
  o.classList.remove('rolling');revealPrize(items,jackpot);
}
function revealPrize(items,jackpot){
  const o=$('chestOverlay');
  o.classList.add('prize');o.classList.toggle('triple',items.length>1);o.classList.toggle('jackpot',jackpot);
  $('chestTitle').textContent=jackpot?'JACKPOT!':'';
  $('prizeIcon').innerHTML=items.map(([k])=>ITEMS[k]).join('');
  $('prizeText').textContent=items.length>1?'+7 of everything':`+${plural(...items[0])}`;
  Sound.collect();burst(40);chestBusy=false;$('prizeBtn').focus();
}
function showPrize(k,n){
  const o=$('chestOverlay');
  o.dataset.from='wheel';
  for(const id of ['chestStage','lockPips','chestMsg','chestFx'])$(id).innerHTML='';
  $('chestTitle').textContent='';$('chestDone').hidden=true;
  o.className='overlay show open';
  Sound.glitchZap();Sound.jackpot();
  revealPrize([[k,n]],k==='shuffle'&&n===3);
}
function showBonusChest(){
  const stage=$('chestStage'),btn=$('chestBtn');
  chestPrize=bonusPrize;bonusPrize=null;chestBusy=true;
  stage.innerHTML=CHEST_ART;stage.dataset.dmg=3;
  for(const id of ['lockPips','reel'])$(id).innerHTML='';
  $('chestDone').hidden=true;
  $('chestOverlay').className='overlay show broken';
  $('chestTitle').textContent='Challenge chest!';$('chestMsg').textContent='TAP THE CHEST';
  Sound.glitchZap();burst(30,true);
  btn.disabled=false;
  // brief lock-out so a double tap on the previous screen can't open this one
  setTimeout(()=>{chestBusy=false;btn.focus();},500);
}
function closeChest(){
  if(chestBusy)return;
  if(bonusPrize)showBonusChest();else $('chestOverlay').classList.remove('show');
}
