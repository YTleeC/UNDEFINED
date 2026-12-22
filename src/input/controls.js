const view = $('view');
const lookHint = $('lookHint');
const freeHint = '화면 클릭 · 마우스로 좌우 둘러보기 / Esc · 커서로 돌아가기';
const fullTurn = 2 * Math.PI;
const radiansPerPixel = 0.0025;

function resetMovement() {
  for (const key of Object.keys(keys)) keys[key] = false;
}

function lockFailed() {
  lookHint.textContent = '마우스 시점 잠금을 사용할 수 없습니다. 좌우 방향키로 회전하세요.';
}

view.addEventListener('click', async event => {
  if (!active || event.pointerType === 'touch' || document.pointerLockElement === view) return;
  if (!view.requestPointerLock) return lockFailed();
  view.focus({preventScroll: true});
  try {
    await view.requestPointerLock();
  } catch {
    lockFailed();
  }
});

document.addEventListener('pointerlockerror', lockFailed);
document.addEventListener('pointerlockchange', () => {
  resetMovement();
  lookHint.textContent = document.pointerLockElement === view
    ? '마우스 시점 사용 중 · Esc를 누르면 심문과 메뉴를 사용할 수 있습니다.'
    : freeHint;
});
document.addEventListener('mousemove', event => {
  if (active && document.pointerLockElement === view) {
    a = (a + event.movementX * radiansPerPixel) % fullTurn;
  }
});
addEventListener('blur', resetMovement);
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;keys[e.key]=true;if(e.key==='e')inspect()});addEventListener('keyup',e=>keys[e.key]=false);document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=false});setInterval(()=>{if(active)save()},2000);requestAnimationFrame(frame);
