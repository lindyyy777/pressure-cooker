const btn = document.getElementById('holdBtn');
const timerEl = document.getElementById('timer');
const nameInput = document.getElementById('name');
const scoresList = document.getElementById('scores');

let startTime = null;
let tick = null;

function fmt(seconds){
  return seconds.toFixed(2) + 's';
}

function renderScores(scores){
  scoresList.innerHTML = '';
  scores.forEach((s, i) => {
    const li = document.createElement('li');
    const left = document.createElement('span');
    const right = document.createElement('span');
    left.textContent = `${i+1}. ${s.name}`;
    right.className = 'time';
    right.textContent = fmt(s.duration);
    li.appendChild(left);
    li.appendChild(right);
    scoresList.appendChild(li);
  });
}

async function loadScores(){
  try{
    const res = await fetch('/leaderboard', { cache: 'no-store' });
    const data = await res.json();
    renderScores(data);
  }catch(e){
    console.error(e);
  }
}

function startHold(e){
  e.preventDefault();
  if (startTime) return;
  btn.classList.add('is-holding');
  startTime = Date.now();
  tick = setInterval(() => {
    const t = (Date.now() - startTime) / 1000;
    timerEl.textContent = fmt(t);
  }, 50);
}

async function endHold(e){
  e.preventDefault();
  if (!startTime) return;
  clearInterval(tick);
  const duration = (Date.now() - startTime) / 1000;
  startTime = null;
  btn.classList.remove('is-holding');
  timerEl.textContent = fmt(duration);
  const name = (nameInput.value || 'Anonymous').trim().slice(0, 40);
  try{
    await fetch('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, duration })
    });
    await loadScores();
  }catch(e){
    console.error(e);
  }
}

// Mouse + touch
btn.addEventListener('mousedown', startHold);
btn.addEventListener('touchstart', startHold, { passive: false });
['mouseup','mouseleave'].forEach(evt => btn.addEventListener(evt, endHold));
btn.addEventListener('touchend', endHold);
btn.addEventListener('touchcancel', endHold);

// Prevent long-press context menus on mobile
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => { if (e.target === btn) e.preventDefault(); });

// Init
document.addEventListener('DOMContentLoaded', loadScores);
loadScores();
