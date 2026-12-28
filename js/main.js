[['hintBtn',hint],['shuffleBtn',shuffle],['undoBtn',undo],['newBtn',()=>newGame()],['dailyBtn',()=>newGame(true)],['playAgainBtn',()=>newGame(daily)],
 ['stuckShuffleBtn',shuffle],['helpBtn',showTutorial]].forEach(([id,fn])=>$(id).addEventListener('click',()=>{Sound.button();fn();}));
document.querySelectorAll('[data-modal-dismiss]').forEach(b=>b.addEventListener('click',()=>b.closest('.overlay').classList.remove('show')));
$('winOwlIcon').innerHTML=owlIconHTML('happy');
new ResizeObserver(sizeBoard).observe($('boardWrap'));
renderMusicPanel();
$('relaxBtn').addEventListener('click',()=>setRelax(!store('relax')));
setRelax(!!store('relax'));
level=store('level')||1;
newGame();
