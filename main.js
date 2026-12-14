const $ = selector => document.querySelector(selector);
const chapters = [...document.querySelectorAll('section')];
const last = chapters.length - 1;
const contents = $('#contents');
const track = $('#track');
const play = $('#auto');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const number = i => String(i).padStart(2, '0');
let current = 0;
let playing = false;
let timer;

const titles = chapters.map((section, i) => {
  const title = section.querySelector('h2')?.textContent ?? '表紙';
  if (i) {
    const label = document.createElement('div');
    label.className = 'label';
    label.lang = 'en';
    label.textContent = `CHAPTER ${number(i)}`;
    section.querySelector('article').prepend(label);
  }
  const link = document.createElement('a');
  link.href = '#' + section.id;
  link.setAttribute('aria-label', `${number(i)} ${title}`);
  link.title = title;
  track.append(link.cloneNode());
  const index = document.createElement('span');
  index.textContent = number(i);
  link.append(index, title);
  const item = document.createElement('li');
  item.append(link);
  contents.querySelector('ol').append(item);
  return title;
});

function refreshMask() {
  const page = chapters[current].querySelector('.page');
  chapters[current].classList.toggle('scrolled', page.scrollHeight > page.clientHeight + 1);
}

function show(i) {
  current = i;
  chapters.forEach((section, n) => {
    section.classList.toggle('active', i === n);
    section.inert = i !== n;
  });
  for (const links of [track.children, contents.querySelectorAll('a')]) {
    [...links].forEach((a, n) => {
      if (i === n) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
      a.classList.toggle('past', n < i);
    });
  }
  const page = chapters[i].querySelector('.page');
  page.scrollTop = 0;
  refreshMask();
  track.style.setProperty('--pct', `${100 * i / last}%`);
  $('#current').textContent = number(i);
  $('#location').textContent = titles[i];
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === last;
  if (playing) schedule();
}

function go(i) {
  if (i < 0 || i > last) return;
  history.replaceState(null, '', '#' + chapters[i].id);
  show(i);
}
function fromHash() {
  show(Math.max(0, chapters.findIndex(s => '#' + s.id === location.hash)));
}
function move(step) {
  setPlaying(false);
  go(current + step);
}
window.addEventListener('hashchange', fromHash);
window.addEventListener('resize', refreshMask);
document.fonts.ready.then(refreshMask);
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#menu').onclick = () => {
  setPlaying(false);
  contents.showModal();
};
contents.querySelector('button').onclick = () => contents.close();
contents.onclick = event => {
  if (event.clientX < contents.getBoundingClientRect().left) contents.close();
};
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  contents.close();
  setPlaying(false);
  go(chapters.findIndex(s => '#' + s.id === link.hash));
});

document.addEventListener('keydown', e => {
  if (contents.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowLeft') move(-1);
  if (e.key.toLowerCase() === 'a') play.click();
  if (e.target.closest('button,a')) return;
  if (e.key === ' ' || e.key === 'PageDown') {e.preventDefault(); move(1);}
  if (e.key === 'PageUp') {e.preventDefault(); move(-1);}
});
let touch;
$('#book').addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$('#book').addEventListener('touchend', e => {
  if (!touch || getSelection().toString()) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(Math.sign(-dx));
  else if (Math.abs(dy) > 12) setPlaying(false);
}, {passive:true});
let wheelTime = 0;
$('#book').addEventListener('wheel', e => {
  if (e.ctrlKey || Math.abs(e.deltaY) < 3) return;
  setPlaying(false);
  const page = chapters[current].querySelector('.page');
  const fresh = performance.now() - wheelTime > 220;
  wheelTime = performance.now();
  if (!fresh || (e.deltaY < 0 ? page.scrollTop > 1 : page.scrollHeight - page.clientHeight - page.scrollTop > 1)) return;
  e.preventDefault();
  move(Math.sign(e.deltaY));
}, {passive:false});

function schedule() {
  cancelAnimationFrame(timer);
  const page = chapters[current].querySelector('.page');
  const start = performance.now();
  const top = page.scrollTop;
  const duration = current ? page.textContent.length * 184 + 1800 : 5500;
  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const remaining = page.scrollHeight - page.clientHeight - top;
    if (remaining > 0) {
      const scroll = Math.max(0, Math.min(1, (progress - .25) / .6));
      const steps = Math.ceil(remaining / Math.max(40, page.clientHeight - 255));
      const position = reduceMotion.matches ? Math.round(scroll * steps) / steps : scroll;
      page.scrollTop = top + remaining * position;
    }
    if (progress < 1) timer = requestAnimationFrame(tick);
    else if (current < last) go(current + 1);
    else setPlaying(false);
  }
  timer = requestAnimationFrame(tick);
}
function setPlaying(on) {
  playing = on;
  play.setAttribute('aria-pressed', on);
  play.setAttribute('aria-label', on ? '一時停止' : '自動再生');
  play.querySelector('span').textContent = on ? '一時停止' : '自動再生';
  if (on) schedule();
  else cancelAnimationFrame(timer);
}
play.onclick = () => {
  setPlaying(!playing);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPlaying(false);
});
$('#copy').onclick = async event => {
  const button = event.currentTarget;
  const question = $('#question');
  try {
    await navigator.clipboard.writeText(question.textContent.slice(1, -1));
    button.textContent = 'コピーしました';
  } catch {
    getSelection().selectAllChildren(question);
    button.textContent = '選択した文をコピーしてください';
  }
  setTimeout(() => button.textContent = '問いをコピー', 3500);
};

// Quiet, overlapping chords. Nothing plays until the reader opts in.
const sound = $('#sound');
let audio;
function score() {
  const chords = [[50,57,61,66,76],[45,52,59,64,73],[47,54,62,69,78],[43,50,57,66,71]];
  let beat = 0;
  function phrase() {
    if (audio.state !== 'running') return;
    const notes = chords[beat++ % chords.length];
    notes.forEach((note, i) => {
      const time = audio.currentTime + i * .48;
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(.035 - i * .004, time + (i < 3 ? 2 : .16));
      envelope.gain.exponentialRampToValueAtTime(.0001, time + 11);
      tone.connect(envelope).connect(audio.destination);
      tone.start(time);
      tone.stop(time + 11);
    });
  }
  phrase();
  setInterval(phrase, 6800);
}
sound.onclick = async () => {
  const on = sound.getAttribute('aria-pressed') !== 'true';
  if (!audio) {
    audio = new AudioContext();
    await audio.resume();
    score();
  } else if (on) await audio.resume();
  else await audio.suspend();
  sound.setAttribute('aria-pressed', on);
  sound.lastElementChild.textContent = on ? 'SOUND ON' : 'SOUND OFF';
};
if (!window.AudioContext) sound.hidden = true;
fromHash();
if (new URLSearchParams(location.search).has('auto')) setPlaying(true);
