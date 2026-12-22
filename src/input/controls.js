const view = $('view');
const overlay = $('overlay');
const lookHint = $('lookHint');
let exploring = false;
let pitch = 0;
let wasLocked = false;

function resetMovement() {
  for (const key of Object.keys(keys)) keys[key] = false;
}
function rotate(dx, dy) {
  a = (a + dx * 0.0025) % (2 * Math.PI);
  pitch = Math.max(-104, Math.min(104, pitch - dy * 0.55));
}
function panel(tab) {
  exploring = false;
  resetMovement();
  if (document.pointerLockElement === view) document.exitPointerLock();
  overlay.hidden = false;
  for (const id of ['map','talk','book','final']) $(id).hidden = id !== tab;
  if (tab === 'final' && active && !$('report').hasChildNodes()) report();
  $('back').hidden = !active;
  lookHint.textContent = '';
  overlay.querySelector('button').focus();
}
function explore() {
  if (!active) return;
  overlay.hidden = true;
  exploring = true;
  view.focus();
  lookHint.textContent = 'WASD 이동 · E 조사 · Tab 단말';
  if (!matchMedia('(pointer:fine)').matches || document.pointerLockElement === view) return;
  try { Promise.resolve(view.requestPointerLock?.()).catch(() => {}); } catch {}
}
let resumeAfterGuide = false;
function beginCase(resume) {
  resumeAfterGuide = resume;
  $('menu').hidden = true;
  $('game').hidden = false;
  $('guideStart').textContent = resume ? '조사 이어하기' : '조사 시작';
  $('guide').showModal();
  $('guideStart').focus();
}
function cancelGuide() {
  $('guide').close();
  $('game').hidden = true;
  $('menu').hidden = false;
  $('menu').querySelector(resumeAfterGuide ? 'button:last-of-type' : 'button').focus();
}
$('guide').addEventListener('cancel', event => {
  event.preventDefault();
  cancelGuide();
});
function confirmGuide() {
  if (!$('guide').open) return;
  $('guide').close();
  start(resumeAfterGuide);
  if (active) explore();
  else panel('final');
}
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === view;
  if (locked && !exploring) document.exitPointerLock();
  if (!locked && wasLocked && exploring && active) panel('map');
  wasLocked = locked;
});
document.addEventListener('mousemove', event => {
  if (!active || !exploring) return;
  if (document.pointerLockElement === view || event.target === view)
    rotate(event.movementX || 0, event.movementY || 0);
});
view.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' && active && exploring)
    rotate(event.movementX, event.movementY);
});
view.addEventListener('click', explore);
addEventListener('keydown', event => {
  if ($('game').hidden || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  if (event.key === 'Tab' && exploring) {
    event.preventDefault();
    panel('map');
    return;
  }
  if (!active || !exploring) return;
  if (event.key === 'Escape') { panel('map'); return; }
  keys[event.key.length === 1 ? event.key.toLowerCase() : event.key] = true;
  if (event.code === 'KeyE' && !event.repeat) inspect();
});
addEventListener('keyup', event => {
  keys[event.key.length === 1 ? event.key.toLowerCase() : event.key] = false;
});
addEventListener('blur', resetMovement);
document.querySelectorAll('[data-k]').forEach(button => {
  button.onpointerdown = event => {
    button.setPointerCapture(event.pointerId);
    keys[button.dataset.k] = true;
  };
  button.onpointerup = button.onpointercancel = () => { keys[button.dataset.k] = false; };
});
setInterval(() => { if (active) save(); }, 2000);
requestAnimationFrame(frame);
