[['hintBtn',hint],['shuffleBtn',shuffle],['freezeBtn',freeze],['newBtn',()=>newGame()],['dailyBtn',()=>newGame(true)],['playAgainBtn',()=>newGame(daily)],
 ['stuckShuffleBtn',shuffle],['stuckNewBtn',()=>newGame()],['chestBtn',openChest],['chestDone',closeChest],['prizeBtn',closeChest],['helpBtn',showTutorial]].forEach(([id,fn])=>$(id).addEventListener('click',()=>{Sound.button();fn();}));
document.querySelectorAll('[data-modal-dismiss]').forEach(b=>b.addEventListener('click',()=>b.closest('.overlay').classList.remove('show')));
$('winOwlIcon').innerHTML=owlIconHTML('happy');
new ResizeObserver(sizeBoard).observe($('boardWrap'));
renderMusicPanel();
// the win card follows the chest, however the chest was closed
let chestWasOpen=false;
new MutationObserver(()=>{const open=$('chestOverlay').classList.contains('show');if(chestWasOpen&&!open&&$('chestOverlay').dataset.from!=='wheel'){$('winOverlay').classList.add('show');launchConfetti();}chestWasOpen=open;}).observe($('chestOverlay'),{attributes:true,attributeFilter:['class']});
updateInv();
new MutationObserver(()=>{if(!$('tutorialOverlay').classList.contains('show')&&$('gameWrap').classList.contains('revealed'))maybeWheel();}).observe($('tutorialOverlay'),{attributes:true,attributeFilter:['class']});
$('relaxBtn').addEventListener('click',()=>setRelax(!store('relax')));
setRelax(false);
// with no New button, closing the win card moves on to the next board
new MutationObserver(()=>{if(!$('winOverlay').classList.contains('show')&&!live().length)newGame();}).observe($('winOverlay'),{attributes:true,attributeFilter:['class']});
level=store('level')||1;
newGame();
