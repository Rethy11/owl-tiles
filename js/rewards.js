/* Limited items, daily wheel and level chest */
const svg=(body,vb='0 0 24 24')=>`<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const line=d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
const ITEMS={
  hint:svg('<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2z" fill="#ffd36b"/>'+line('M9 19.500h6M10 22h4M10 10l2 2.500 2-2.500M12 12.500V17')),
  shuffle:svg(line('M3 7h3c5 0 7 10 12 10h3M3 17h3c5 0 7-10 12-10h3M18.500 4.500 21 7l-2.500 2.500M18.500 14.500 21 17l-2.500 2.500')),
  freeze:svg(line('M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500M3 10.500l3.200-1.200-.600-3.400M21 13.500l-3.200 1.200.600 3.400M3 13.500l3.200 1.200-.600 3.400M21 10.500l-3.200-1.200.600-3.400'))
};
function getInv(){
  const inv=store('inv')||{hint:3,shuffle:3,freeze:3};
  // saves from before the freeze powerup: unused undos carry over as freezes
  if(inv.freeze===undefined){inv.freeze=inv.undo??3;delete inv.undo;store('inv',inv);}
  return inv;
}
const plural=(k,n)=>`${n} ${k}${n===1?'':'s'}`;
function updateInv(){
  const inv=getInv();
  for(const k in ITEMS){const b=$(k+'Btn');b.innerHTML=`${ITEMS[k]}<em>${inv[k]}</em>`;b.setAttribute('aria-label',`${k}, ${inv[k]} left`);}
  $('stuckShuffleBtn').disabled=!inv.shuffle;
}
function addItem(k,n){const inv=getInv();inv[k]+=n;store('inv',inv);}
function spend(k){
  if(!getInv()[k]){say(`No ${k}s left`);return false;}
  addItem(k,-1);updateInv();return true;
}
const SLICES=['hint','shuffle','freeze'].flatMap(k=>[[k,3],[k,1]]).sort((a,b)=>b[1]-a[1]);
function drawWheel(){
  const pt=a=>`${100+95*Math.sin(a*Math.PI/180)} ${100-95*Math.cos(a*Math.PI/180)}`;
  $('wheel').innerHTML=svg(SLICES.map(([k,n],i)=>`<path d="M100 100L${pt(i*60)}A95 95 0 0 1 ${pt(i*60+60)}Z" fill="${i%2?'#362c4d':'#715a2b'}" stroke="#e8a33d" stroke-width="2"/><g transform="rotate(${i*60+30} 100 100)"><g transform="translate(86 17)" color="#f4eee0">${ITEMS[k].replace('<svg','<svg width="28" height="28"')}</g><text x="100" y="62" text-anchor="middle" fill="#f4eee0" font-weight="700" font-size="16">×${n}</text></g>`).join('')+'<circle cx="100" cy="100" r="12" fill="#e8a33d"/>','0 0 200 200');
}
function maybeWheel(){
  const today=new Date().toDateString();
  if(store('wheel')===today||document.querySelector('.overlay.show'))return;
  const i=Math.random()*SLICES.length|0,[k,n]=SLICES[i],w=$('wheel');
  addItem(k,n);store('wheel',today);
  drawWheel();$('wheelText').textContent='Spinning…';$('wheelBtn').hidden=true;
  $('wheelOverlay').classList.add('show');
  setTimeout(()=>{w.style.transform=`rotate(${1800-(i*60+30)}deg)`;},300);
  setTimeout(()=>{$('wheelText').textContent=`You won ${plural(k,n)}!`;updateInv();Sound.button();},4500);
  setTimeout(()=>{$('wheelOverlay').classList.remove('show');showPrize(k,n);},5200);
}
