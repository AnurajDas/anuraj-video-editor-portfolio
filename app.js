document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- sound (off until the visitor turns it on) ----------
let audio = null, soundOn = false;
function beep(notes, step = 0.08) {
  if (!soundOn) return;
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * step;
    o.type = 'square'; o.frequency.value = f;
    v.gain.setValueAtTime(0.07, t); v.gain.exponentialRampToValueAtTime(0.001, t + step * 2);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + step * 2);
  });
}
$('#sound').addEventListener('click', e => {
  soundOn = !soundOn;
  if (soundOn) { audio = audio || new AudioContext(); audio.resume(); }
  e.currentTarget.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
  e.currentTarget.setAttribute('aria-pressed', soundOn);
  beep([523, 784, 1047]);
});

// ---------- coins ----------
let coins = 0;
function collect(x, y) {
  coins += 1; $('#coins').textContent = String(coins).padStart(2, '0');
  const c = document.createElement('div'); c.className = 'pop';
  c.style.left = x - 15 + 'px'; c.style.top = y - 40 + 'px';
  document.body.appendChild(c); setTimeout(() => c.remove(), 750);
  beep([988, 1319]);
}
function hit(block) {
  const r = block.getBoundingClientRect();
  block.classList.remove('bumped'); void block.offsetWidth; block.classList.add('bumped');
  collect(r.left + r.width / 2, r.top);
}
$$('[data-coin]').forEach(b => b.addEventListener('click', () => hit(b)));

// ---------- 3D tool blocks ----------
const TOOLS = ['Figma', 'Photoshop', 'Illustrator', 'Premiere Pro', 'After Effects', 'Firefly', 'Canva', 'ChatGPT', 'Seedance', 'Higgsfield', 'Shopify', 'WordPress', 'HTML', 'CSS', 'JavaScript'];
TOOLS.forEach((name, i) => {
  const b = document.createElement('button');
  b.className = 'cube'; b.setAttribute('aria-label', name); b.style.animationDelay = -i * 0.6 + 's';
  const src = `https://anurajdas.github.io/img/icon-${name.toLowerCase().replace(/ /g, '-')}.webp`;
  b.innerHTML = Array(6).fill(`<img class="face" src="${src}" alt="">`).join('');
  const show = () => { $('#toolName').textContent = name.toUpperCase(); };
  b.addEventListener('pointerenter', show); b.addEventListener('focus', show);
  b.addEventListener('click', () => { show(); hit(b); });
  $('#tools').appendChild(b);
});

// ---------- expression picker ----------
const MOODS = ['happy', 'thinking', 'excited', 'surprised', 'serious', 'annoyed', 'relaxed', 'tired', 'confident'];
let moodIndex = 0, userPicked = false;
function setMood(i) {
  moodIndex = i;
  const img = $('#mood'); img.src = `https://anurajdas.github.io/img/${MOODS[i]}.webp`;
  img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap');
  $('#moodName').textContent = MOODS[i].toUpperCase();
  $$('#moods button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
}
MOODS.forEach((m, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', m); b.innerHTML = `<img src="https://anurajdas.github.io/img/${m}.webp" alt="">`;
  b.addEventListener('click', () => { userPicked = true; setMood(i); beep([660 + i * 40]); });
  $('#moods').appendChild(b);
});
setMood(0);
if (!calm) setInterval(() => { if (!userPicked) setMood((moodIndex + 1) % MOODS.length); }, 2200);

// ---------- mouse tilt ----------
if (!calm && matchMedia('(pointer: fine)').matches) {
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', x * 16 + 'deg'); el.style.setProperty('--rx', -y * 12 + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  });
}

// ---------- reveal, lazy previews, world counter ----------
const reveal = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { threshold: 0.15 });
$$('.reveal').forEach(el => reveal.observe(el));

// ---------- parallax + runner ----------
const runner = $('#runner'), sections = $$('section[data-world]');
let lastY = scrollY, ticking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
  const step = calm ? 0 : Math.abs(Math.sin(scrollY / 26)) * 12;
  runner.style.transform = `translate(${p * (document.documentElement.clientWidth - runner.offsetWidth - 8) + 4}px, ${-step}px) scaleX(${scrollY < lastY ? -1 : 1})`;
  if (!calm) $$('.layer').forEach(l => l.style.transform = `translateY(${scrollY * l.dataset.depth}px)`);
  const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * 0.5).pop();
  if (current) $('#world').textContent = current.dataset.world;
  lastY = scrollY; ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
addEventListener('click', e => {
  if (e.target.closest('a,button,video,[data-coin]')) return;
  runner.classList.remove('jump'); void runner.offsetWidth; runner.classList.add('jump'); beep([392, 784]);
});

// ---------- video player (Google Drive preview, no files hosted here) ----------
const modal = $('#player-modal'), frame = $('#vframe');
function closeVideo() { if (modal.open) modal.close(); }
$$('a[data-vid]').forEach(a => a.addEventListener('click', e => {
  if (!modal.showModal) return;
  e.preventDefault();
  frame.src = `https://drive.google.com/file/d/${a.dataset.vid}/preview`;
  frame.title = a.querySelector('h3').textContent;
  $('#vopen').href = a.href;
  modal.showModal(); beep([523, 659, 784]);
}));
$('#vclose').addEventListener('click', closeVideo);
modal.addEventListener('click', e => { if (e.target === modal) closeVideo(); });
modal.addEventListener('close', () => { frame.src = 'about:blank'; });
