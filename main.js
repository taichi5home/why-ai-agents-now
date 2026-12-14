const $ = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll('section')];
const last = slides.length - 1;
const contents = $('#contents');
const track = $('#track');
const play = $('#auto');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const number = i => String(i + 1).padStart(2, '0');
let current = 0;
let playing = false;
let timer;

const titles = slides.map((section, i) => {
  const title = section.dataset.title ?? '表紙';
  if (i) {
    const label = document.createElement('div');
    label.className = 'label';
    label.lang = 'en';
    label.textContent = section.dataset.label;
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
  const page = slides[current].querySelector('.page');
  slides[current].classList.toggle('scrolled', page.scrollHeight > page.clientHeight + 1);
}

function show(i) {
  current = i;
  slides.forEach((section, n) => {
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
  const page = slides[i].querySelector('.page');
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
  if (/^https?:$/.test(location.protocol)) history.replaceState(null, '', '#' + slides[i].id);
  show(i);
}
function fromHash() {
  show(Math.max(0, slides.findIndex(s => '#' + s.id === location.hash)));
}
function move(step) {
  setPlaying(false);
  go(current + step);
}
window.addEventListener('hashchange', fromHash);
window.addEventListener('resize', refreshMask);
window.addEventListener('beforeprint', () => {
  setPlaying(false);
  slides.forEach(section => section.inert = false);
});
window.addEventListener('afterprint', () => {
  slides.forEach((section, i) => section.inert = i !== current);
});
document.fonts.ready.then(refreshMask);
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#menu').onclick = () => {
  setPlaying(false);
  contents.showModal();
};
contents.querySelector('button').onclick = () => contents.close();
contents.onclick = event => {
  if (event.target === contents && event.clientX < contents.getBoundingClientRect().left) contents.close();
};
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link?.matches('a[href^="#"]') || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  contents.close();
  setPlaying(false);
  go(slides.findIndex(s => '#' + s.id === link.hash));
});

document.addEventListener('keydown', e => {
  if (e.target.matches('input') || contents.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowLeft') move(-1);
  if (e.key.toLowerCase() === 'f' && !fullscreen.hidden) fullscreen.click();
  if (e.key.toLowerCase() === 'a') play.click();
  if (e.target.closest('button,a')) return;
  if (e.key === ' ' || e.key === 'PageDown') {e.preventDefault(); move(1);}
  if (e.key === 'PageUp') {e.preventDefault(); move(-1);}
});
let touch;
$('#book').addEventListener('click', e => {
  if (!e.target.closest('button,a,input,label,.estimate,.map') && !getSelection().toString() && !slides[current].classList.contains('scrolled')) {
    move(e.clientX < innerWidth * .20 ? -1 : 1);
  }
});
$('#book').addEventListener('touchstart', e => {
  touch = !e.target.closest('input,button,a') && e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$('#book').addEventListener('touchend', e => {
  if (!touch || getSelection().toString()) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) {
    if (e.cancelable) e.preventDefault();
    move(Math.sign(-dx));
  } else if (Math.abs(dy) > 12) setPlaying(false);
  touch = null;
}, {passive:false});
let wheelTime = 0;
$('#book').addEventListener('wheel', e => {
  if (e.ctrlKey || Math.abs(e.deltaY) < 3) return;
  setPlaying(false);
  const page = slides[current].querySelector('.page');
  const fresh = performance.now() - wheelTime > 220;
  wheelTime = performance.now();
  if (!fresh || (e.deltaY < 0 ? page.scrollTop > 1 : page.scrollHeight - page.clientHeight - page.scrollTop > 1)) return;
  e.preventDefault();
  move(Math.sign(e.deltaY));
}, {passive:false});

function schedule() {
  cancelAnimationFrame(timer);
  const page = slides[current].querySelector('.page');
  const start = performance.now();
  const top = page.scrollTop;
  const duration = [7, 15, 16, 20, 16, 16, 14, 19, 18, 14, 16, 18][current] * 1000;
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
    await navigator.clipboard.writeText(question.innerText);
    button.textContent = 'コピーしました';
  } catch {
    getSelection().selectAllChildren(question);
    button.textContent = '選択中・長押しでコピー';
  }
  setTimeout(() => button.textContent = '提案文をコピー', 3500);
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
const areas = {
  'リード獲得': ['先行検知','AI検索露出','AI検索改善','SNS展開','ウェビナー準備','展示会準備','キャンペーン'],
  '商談創出': ['再燃検知','資料後フォロー','依頼読み取り','面談準備','候補選定','ナーチャリング','ウェビナー後フォロー','展示会フォロー','アカウントプラン'],
  '受注獲得': ['停滞フォロー','専門回答','稟議支援','契約前点検','商談準備','商談サマリー','提案準備','競合比較','決裁要約'],
  '顧客維持': ['更新リスク','解約防止','不満予兆','問い合わせ仕分け','変更影響','離反予兆','顧客対応'],
  '顧客拡大': ['紹介循環','追加需要','上位提案','提案時期','完了後提案','再購入'],
  '顧客基盤': ['重複統合','名寄せ','面談記録','失注分析','要望集約','見込み集計']
};
function selectArea(name) {
  for (const button of $('#areas').children) {
    button.setAttribute('aria-pressed',button.textContent === name);
  }
  $('#roles').replaceChildren(...areas[name].map(role => {
    const item = document.createElement('span');
    item.textContent = role;
    return item;
  }));
  refreshMask();
}
for (const name of Object.keys(areas)) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => {setPlaying(false); selectArea(name);};
  $('#areas').append(button);
}
selectArea('商談創出');
const minutes = $('#minutes');
function calculate() {
  const count = 10 * 20 * Number(minutes.value) / 30;
  $('#saved').textContent = minutes.value + '分';
  minutes.setAttribute('aria-valuetext', minutes.value + '分');
  $('#calls').innerHTML = `月に、あと <strong>${Math.floor(count)}</strong> 件の相談ができる`;
}
minutes.oninput = () => {setPlaying(false); calculate();};
calculate();
$('.people').innerHTML = '<svg viewBox="0 0 24 28" aria-hidden="true"><circle cx="12" cy="7" r="5"/><path d="M2 25v-2a10 9 0 0 1 20 0v2Z"/></svg>'.repeat(11);
for (let i=0;i<8;i++) $('.compression div').append(document.createElement('i'));

const fullscreen = $('#fullscreen');
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => fullscreen.hidden = true);
  };
  document.addEventListener('fullscreenchange', () => {
    fullscreen.setAttribute('aria-label',document.fullscreenElement ? '全画面を終了' : '全画面表示');
    fullscreen.setAttribute('aria-pressed', Boolean(document.fullscreenElement));
  });
}
if (!window.AudioContext) sound.hidden = true;
fromHash();
if (new URLSearchParams(location.search).has('auto')) setPlaying(true);
