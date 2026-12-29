[['hintBtn',hint],['shuffleBtn',shuffle],['freezeBtn',freeze],['newBtn',()=>newGame()],['dailyBtn',()=>newGame(true)],['playAgainBtn',()=>newGame(daily)],
 ['stuckShuffleBtn',shuffle],['stuckNewBtn',abandonBoard],['chestBtn',openChest],['chestDone',closeChest],['prizeBtn',closeChest],['helpBtn',showTutorial],['levelName',openLevels]].forEach(([id,fn])=>$(id).addEventListener('click',()=>{Sound.button();fn();}));
document.querySelectorAll('[data-modal-dismiss]').forEach(b=>b.addEventListener('click',()=>b.closest('.overlay').classList.remove('show')));
$('winOwlIcon').innerHTML=owlIconHTML('happy');
new ResizeObserver(sizeBoard).observe($('boardWrap'));
renderMusicPanel();
// whatever follows a board's chest screen runs however that screen was closed
let chestWasOpen=false;
new MutationObserver(()=>{const open=$('chestOverlay').classList.contains('show');if(chestWasOpen&&!open&&$('chestOverlay').dataset.from!=='wheel')chestThen?.();chestWasOpen=open;}).observe($('chestOverlay'),{attributes:true,attributeFilter:['class']});
updateInv();
new MutationObserver(()=>{if(!$('tutorialOverlay').classList.contains('show')&&$('gameWrap').classList.contains('revealed'))maybeWheel();}).observe($('tutorialOverlay'),{attributes:true,attributeFilter:['class']});
$('relaxBtn').addEventListener('click',()=>setRelax(!store('relax')));
setRelax(false);
// with no New button, closing the win card moves on to the next board
new MutationObserver(()=>{if(!$('winOverlay').classList.contains('show')&&!live().length)newGame();}).observe($('winOverlay'),{attributes:true,attributeFilter:['class']});
// an untouched classic board left open overnight is redealt, so the new day starts with a safe one
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!safe&&!counted&&mustBeSafe()&&!document.querySelector('.overlay.show'))newGame(daily);});
level=store('level')||1;
newGame();
