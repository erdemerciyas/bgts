import { createAnnouncer } from './announcer.mjs';
const preview = document.documentElement.hasAttribute('data-preview');
const { connect, api } = await import(preview ? './preview.js' : './baglanti.js');
const $ = (id) => document.getElementById(id);
function el(tag, cls = '', text = '') {
  const n = document.createElement(tag);
  n.className = cls;
  n.textContent = text;
  return n;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', './icons.svg#' + name);
  svg.append(use);
  return svg;
}
for (const i of document.querySelectorAll('[data-i]')) i.replaceWith(icon(i.dataset.i));
function button(label, fn, cls = '') {
  const b = el('button', cls, label);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function modal(title, ...content) {
  $('title').textContent = title;
  $('content').replaceChildren(...content);
  $('modal').showModal();
}
const close = () => $('modal').close();
document.querySelector('.close').onclick = close;
$('modal').onclick = (e) => {
  if (e.target === $('modal')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      close();
  }
};
let msgTimer;
function toast(t) {
  $('toast').textContent = t;
  $('toast').hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => ($('toast').hidden = true), 4200);
}
$('help').onclick = () =>
  modal(
    'Nasıl oynanır?',
    ...[
      preview
        ? '1. Deneme masasında kartları dağıtıp Başlat düğmesine bas. Üç sanal oyuncuyla aynı turda oynayabilirsin.'
        : '1. Şirket adresine gelen kodla giriş yap. Adını kontrol et ve Katıl düğmesine bas.',
      '2. Moderatör herkese bir kart dağıtır. Dağıtıma yetişemediysen bir sonraki turu bekle.',
      '3. Çekilen sayılar kartında sarı renkte yanıp söner. Sayıya dokunarak yeşile çevir. Sadece işaretlediğin sayılar geçerli.',
      '4. Bir satır 1. çinko, iki satır 2. çinko, üç satır tombala! Her aşamada sunucuya ilk ulaşan geçerli işaret kazanır.',
      'Küreye dokunarak topları karıştırabilirsin. Çekilişi sunucu yönetir.',
      'Sunucunun sayıları ve kazananları okuması için üstteki hoparlörü aç. Moderatör ekranında ses başlangıçta açık.',
    ].map((t) => el('p', '', t)),
    button('Anladım', close, 'primary'),
  );
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('Tam ekran kullanılamıyor.');
  }
};
document.addEventListener('fullscreenchange', () => {
  const full = !!document.fullscreenElement;
  $('full').replaceChildren(icon(full ? 'minimize' : 'maximize'));
  $('full').ariaLabel = $('full').title = full ? 'Tam ekrandan çık' : 'Tam ekran';
});
let sound = false,
  ctx;
function getContext() {
  if (!sound || !window.AudioContext) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return undefined;
  }
}
function unlockSound() {
  if (sound && ctx?.state !== 'running') getContext();
}
document.addEventListener('pointerdown', unlockSound);
document.addEventListener('keydown', unlockSound);
function fx(high = false) {
  if (!getContext()) return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime;
  osc.frequency.setValueAtTime(high ? 1080 : 430, t);
  osc.frequency.exponentialRampToValueAtTime(high ? 520 : 95, t + 0.09);
  gain.gain.setValueAtTime(0.075, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(t + 0.15);
}

const presenterVoice = createAnnouncer({
  getContext,
  synth: window.speechSynthesis,
  Utterance: window.SpeechSynthesisUtterance,
  onLine(line) {
    machine?.speaking?.(!!line);
    $('sound').classList.toggle('speaking', !!line);
    $('line').textContent = line && line.kind !== 'number' ? line.text : '';
  },
  onError() {
    toast('Sesli anons başlatılamadı. Türkçe konuşma desteğini kontrol edip sesi tekrar aç.');
  },
});
function setSound(enabled, preview = false) {
  sound = enabled;
  $('sound').ariaPressed = String(sound);
  $('sound').ariaLabel = $('sound').title = sound ? 'Sesi kapat' : 'Sesi aç';
  $('sound').replaceChildren(
    icon(sound ? 'volume-2' : 'volume-x'),
    el('span', '', sound ? 'Ses açık' : 'Sesi aç'),
  );
  if (preview && sound) fx();
  presenterVoice.setEnabled(enabled, preview);
}
let chosenSound = null;
try {
  chosenSound = sessionStorage.getItem('bgts-voice');
} catch {}
$('sound').onclick = () => {
  chosenSound = sound ? 'off' : 'on';
  try {
    sessionStorage.setItem('bgts-voice', chosenSound);
  } catch {}
  setSound(!sound, true);
};
window.addEventListener('pagehide', () => presenterVoice.reset());
$('stageSize').onclick = () => {
  const expanded = document.querySelector('.layout').classList.toggle('bigStage');
  $('stageSize').ariaPressed = String(expanded);
  $('stageSize').title = $('stageSize').ariaLabel = expanded ? 'Sahneyi küçült' : 'Sahneyi büyüt';
  $('stageSize').replaceChildren(icon(expanded ? 'minimize' : 'maximize'));
};
let machine;
function fallback() {
  $('scene').replaceChildren();
  $('scene').className = 'fallback';
  const spin = () => {
    $('scene').classList.remove('spin');
    void $('scene').offsetWidth;
    $('scene').classList.add('spin');
  };

  const scene = $('scene'),
    label = el('span', 'heldNumber');
  label.setAttribute('aria-hidden', 'true');
  scene.append(label);
  let timer;
  function show(n, animate) {
    clearTimeout(timer);
    const present = () => {
      scene.classList.toggle('hold', !!n);
      label.textContent = n || '';
    };
    if (n && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scene.classList.remove('hold');
      spin();
      timer = setTimeout(present, 510);
    } else present();
  }
  scene.onclick = () => (g?.drawn.length ? show(g.drawn.at(-1), true) : spin());
  machine = { show, cheer: spin };
  show(g?.drawn.at(-1), false);
}
$('scene').addEventListener('click', () => fx());
import('./machine.js')
  .then((m) => {
    machine = m.machine($('scene'));
    machine.show(g?.drawn.at(-1));
    $('scene')
      .querySelector('canvas')
      .addEventListener('webglcontextlost', fallback, { once: true });
  })
  .catch(fallback);
let challenge = '',
  dev = false,
  me,
  g,
  online = false,
  offset = 0,
  loading = false;

function editAddress() {
  challenge = '';
  $('code').disabled = true;
  $('email').disabled = false;
  $('address').hidden = false;
  $('verify').hidden = true;
  $('resend').hidden = true;
  $('submit').firstElementChild.textContent = 'Giriş kodu gönder';
  $('authError').textContent = '';
  $('email').focus();
}
$('back').onclick = editAddress;
async function requestCode() {
  const email = $('email').value.trim();
  const r = await api('./api/code', { email });
  challenge = r.challenge;
  $('email').disabled = true;
  $('code').disabled = false;
  $('code').value = '';
  $('address').hidden = true;
  $('verify').hidden = false;
  $('recipient').textContent = r.demo
    ? 'Yerel deneme · ' + email
    : email + ' adresine gönderilen kodu 5 dakika içinde gir.';
  $('demo').hidden = !r.demo;
  $('demo').textContent = r.demo ? 'Deneme kodun  ' + r.demo : '';
  $('submit').firstElementChild.textContent = 'Oyuna giriş yap';
  $('resend').hidden = false;
  $('code').focus();
}
async function access(resend) {
  if (loading) return;
  loading = true;
  $('authError').textContent = '';
  $('submit').disabled = $('resend').disabled = $('back').disabled = true;
  try {
    if (!challenge || resend) await requestCode();
    else {
      const r = await api('./api/verify', { challenge, code: $('code').value });
      enter(r.me);
    }
  } catch (e) {
    $('authError').textContent = e.message;
  } finally {
    loading = false;
    $('submit').disabled = $('resend').disabled = $('back').disabled = false;
  }
}
$('resend').onclick = () => access(true);
$('access').onsubmit = (e) => {
  e.preventDefault();
  access(false);
};
async function init() {
  if (preview) {
    dev = true;
    $('mode').textContent = 'Önizleme · Bu sekmeye özel deneme masası';
    $('access').hidden = false;
    $('address').hidden = $('email').disabled = true;
    document.querySelector('.kicker').textContent = 'ÖNİZLEME · 3 SANAL OYUNCU';
    document.querySelector('.hint').textContent =
      'Bu masayı yalnızca sen görürsün. E-posta gerekmez.';
    $('submit').firstElementChild.textContent = 'Deneme masasına katıl';
    $('submit').disabled = false;
    $('access').onsubmit = (e) => {
      e.preventDefault();
      enter({ id: 'preview', name: 'Moderatör', mod: true });
      $('invite').hidden = $('history').hidden = true;
      $('mode').textContent = 'Önizleme · Bu sekmeye özel deneme masası';
    };
    return;
  }
  try {
    const r = await api('./api/me');
    dev = r.dev;
    $('mode').textContent = dev ? 'Yerel deneme · E-posta gönderilmez' : 'BGTS çalışanlarına özel';
    $('authError').textContent = '';
    if (dev && !r.me) {
      const quick = button(
        'Moderatör olarak dene',
        () => {
          document.getElementById('email').value = r.demoAdmin;
          access(true);
        },
        'plain',
      );
      document.getElementById('mode').append(' · ', quick);
    }
    if (r.me) enter(r.me);
    else $('submit').disabled = false;
  } catch (e) {
    $('authError').textContent = 'Sunucuya bağlanılamadı. Tekrar deneniyor…';
    setTimeout(init, 3000);
  }
}
function enter(user) {
  me = user;
  setSound(chosenSound === null ? !!me.mod : chosenSound === 'on');
  if (dev) document.getElementById('mode').textContent = 'Yerel deneme · E-posta gönderilmez';
  $('table').hidden = $('wordmark').hidden = $('logout').hidden = false;
  $('welcome').hidden = true;
  $('machineDock').append($('machine'));
  $('nick').value = me.name;
  $('adminTools').hidden = $('panel').hidden = !me.mod;
  connect(update, status, () => location.reload());
}
$('logout').onclick = async () => {
  try {
    await api('./api/logout', {});
    location.reload();
  } catch (e) {
    toast(e.message);
  }
};

const stages = ['1. çinko', '2. çinko', 'Tombala'];
const labels = {
  lobby: 'Lobi',
  deal: 'Kartlar dağıtıldı',
  count: 'Geri sayım',
  play: 'Son sayı',
  pause: 'Duraklatıldı',
  end: 'Tur bitti',
};
let first = true,
  prevWins = 0,
  lastDraw = 0,
  round = -1,
  shown = 12,
  redraw = 0,
  adminBusy = false;
function status(active, error) {
  online = active;
  document.body.classList.toggle('offline', !active);
  $('connection').textContent = active ? (preview ? 'Önizleme' : 'Bağlı') : 'Bağlanıyor';
  $('problem').hidden = active && !error;
  $('problem').textContent = error
    ? 'Sunucu kaydı bekliyor. Lütfen tekrar dene.'
    : 'Bağlantı kesildi. Yeniden bağlanılıyor…';
}
function update(d) {
  offset = d.now - Date.now();
  if (d.beat || (!d.game && !d.id)) return;
  if (d.game) g = d.game;
  else {
    if (!g) return;
    if (d.player) g.players[d.id] = d.player;
    else delete g.players[d.id];
    Object.assign(g, { wins: d.wins, phase: d.phase, nextAt: d.nextAt });
  }
  const newRound = g.round !== round;
  if (newRound) {
    presenterVoice.reset();
    machine?.show(g.drawn.at(-1));
    document.getElementById('win').hidden = true;
    prevWins = 0;
    lastDraw = 0;
    round = g.round;
    shown = 12;
    $('speed').value = String(g.interval);
    g.prizes.forEach((p, i) => ($('prize' + i).value = p));
  }
  const drew = !first && !newRound && lastDraw !== g.drawn.length && g.drawn.length > 0;
  if (drew) {
    machine?.show(g.drawn.at(-1), true);
    fx();
  }
  if (!first && !newRound) {
    if (g.phase === 'pause') presenterVoice.stopComment();
    presenterVoice.announce(g, drew, prevWins);
    if (g.wins.length > prevWins) celebrate(g.wins.length - 1);
  }
  const changed = d.game || prevWins !== g.wins.length;
  prevWins = g.wins.length;
  lastDraw = g.drawn.length;
  first = false;
  if (changed) renderGame();
  if (changed || d.id === me.id) renderMine();
  refreshList();
}
function refreshList() {
  if (!redraw)
    redraw = setTimeout(() => {
      redraw = 0;
      people();
    }, 120);
}
async function action(type, data = {}) {
  if (!online || !g) {
    toast('Bağlantı bekleniyor.');
    return;
  }
  try {
    await api('./api/action', { type, round: g.round, ...data });
    if (type === 'mark') fx(true);
    return true;
  } catch (e) {
    if (e.status === 401) location.reload();
    else toast(e.message);
  }
}
function clock() {
  if (!g) return;
  const left = Math.max(0, Math.ceil((g.nextAt - Date.now() - offset) / 1000));
  const n = g.drawn.at(-1);
  const t =
    g.phase === 'count'
      ? String(left || 'Başla')
      : n
        ? String(n)
        : { lobby: 'Lobi', deal: 'Hazır', end: 'Bitti', play: 'Başladı', pause: 'Mola' }[g.phase];
  if ($('current').textContent !== t) {
    $('current').textContent = t;
    $('current').classList.toggle('ball', !!n);
  }
  const line = {
    count: 'Oyun başlıyor',
    lobby: 'Katılım açık',
    deal: 'Başlatma bekleniyor',
    play: g.nextAt
      ? (g.drawn.length === 90 ? 'Son işaretler · ' : 'Sıradaki · ') + left + ' sn'
      : 'Moderatör çekecek',
    pause: 'Oyun duraklatıldı',
    end: g.wins.length === 3 ? 'Tombala!' : 'Tur tamamlandı',
  }[g.phase];
  if ($('clock').textContent !== line) $('clock').textContent = line;
}
setInterval(clock, 250);
const board = Array.from({ length: 90 }, (_, i) => el('span', '', i + 1));
$('board').append(...board);
function renderGame() {
  $('phase').textContent = g.phase === 'lobby' ? 'BGTS Tombala' : labels[g.phase];
  $('round').textContent = g.phase === 'lobby' ? 'Katılım açık' : 'Tur ' + g.round;
  $('count').textContent = g.drawn.length + ' / 90';
  const s = new Set(g.drawn);
  board.forEach(
    (b, i) => (b.className = i + 1 === g.drawn.at(-1) ? 'last' : s.has(i + 1) ? 'on' : ''),
  );
  $('trail').replaceChildren(
    ...Array.from({ length: 5 }, (_, i) => el('b', '', g.drawn.at(-2 - i) || '–')),
  );
  $('awards').replaceChildren(
    ...stages.map((t, i) => {
      const w = g.wins[i],
        line = el('div', 'award' + (w ? ' won' : '')),
        d = el('div');
      d.append(el('h3', '', t + (g.prizes[i] ? ' · ' + g.prizes[i] : '')));
      d.append(
        el(
          'p',
          '',
          w
            ? names(w) + ' · ' + w.at + '. çekiliş'
            : ['İlk satırı tamamla', 'İki satırı tamamla', '15 sayıyı da işaretle'][i],
        ),
      );
      line.append(icon(['medal', 'gift', 'crown'][i]), d);
      return line;
    }),
  );
  clock();
  if (me.mod) controls();
}
function names(w) {
  return w.winners.map((x) => x.name).join(', ');
}
function card(box, p, mine) {
  const key = p.card.join(',');
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.replaceChildren(
      ...p.card.map((n) => {
        if (!n || !mine) return el('span', '', n || '');
        const b = button(n, () => action('mark', { n }));
        b.ariaLabel = 'Sayı ' + n;
        return b;
      }),
    );
  }
  p.card.forEach((n, i) => {
    const b = box.children[i],
      on = p.marks.includes(n);
    b.className =
      'cell' +
      (!n
        ? ' empty'
        : on
          ? ' on'
          : mine && g.phase === 'play' && g.drawn.includes(n)
            ? ' wait'
            : '');
    if (n && mine) {
      b.disabled = g.phase !== 'play' || on;
      b.ariaPressed = String(on);
    }
  });
}
function renderMine() {
  const p = g.players[me.id],
    idle = ['lobby', 'end'].includes(g.phase);
  $('nickname').textContent = p?.name || '';
  $('joinBox').hidden = !!p;
  $('leave').hidden = !p || (!!p.card && !idle);
  $('joinInfo').textContent = idle
    ? 'Bu turda kullanacağın adı seç.'
    : 'Kartlar dağıtıldı. Şimdi katılırsan sonraki turda oynarsın.';
  $('progress').replaceChildren();
  const box = $('myCard');
  if (!p?.card) {
    box.replaceChildren();
    delete box.dataset.key;
    $('tip').textContent = p
      ? idle
        ? 'Masadasın. Kartın dağıtıldığında burada görünecek.'
        : 'Masadasın. Sonraki turda kartın gelecek.'
      : '';
    return;
  }
  card(box, p, true);
  for (let i = 0; i < 15; i++) $('progress').append(el('b', i < p.marks.length ? 'done' : ''));
  const left = 15 - p.marks.length;
  $('tip').textContent = {
    play: left + ' sayı kaldı · Sarı sayıları işaretle.',
    deal: 'Kartın hazır. Moderatör oyunu başlatacak.',
    count: 'Hazır ol, oyun başlıyor!',
    pause: 'Oyun duraklatıldı.',
    end: 'Tur bitti · ' + p.marks.length + ' / 15 işaretledin.',
  }[g.phase];
}
$('join').onsubmit = async (e) => {
  e.preventDefault();
  await action('join', { name: $('nick').value });
};
$('leave').onclick = () => action('leave');
function people() {
  if (!g) return;
  const all = Object.values(g.players),
    q = $('search').value.toLocaleLowerCase('tr').trim();
  $('total').textContent = all.length + ' kişi masada';
  $('peopleCount').textContent = all.length;
  const list = all
    .filter((p) => p.name.toLocaleLowerCase('tr').includes(q))
    .sort((a, b) => b.marks.length - a.marks.length || a.name.localeCompare(b.name, 'tr'));
  $('cards').replaceChildren(
    ...list.slice(0, shown).map((p) => {
      const x = el('article', 'person'),
        h = el('header');
      h.append(
        el('b', '', p.name + (p.id === me.id ? ' (sen)' : '')),
        el('small', '', p.card ? p.marks.length + ' / 15' : 'Bekliyor'),
      );
      x.append(h);
      if (p.card) {
        const k = el('div', 'mini');
        card(k, p, false);
        x.append(k);
      }
      return x;
    }),
  );
  if (!list.length)
    $('cards').append(el('p', '', q ? 'Eşleşen oyuncu yok.' : 'Henüz kimse katılmadı.'));
  $('more').hidden = list.length <= shown;
}
$('more').onclick = () => {
  shown += 12;
  people();
};
$('search').oninput = () => {
  shown = 12;
  people();
};
let celebration;
function celebrate(i) {
  machine?.cheer();
  const who = names(g.wins[i]),
    w = $('win'),
    d = el('div');
  d.append(el('strong', '', stages[i] + '!'), el('p', '', who));
  w.replaceChildren(d);
  w.hidden = false;

  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    for (let k = 0; k < 56; k++) {
      const f = el('i');
      f.style.cssText =
        'left:' +
        Math.random() * 100 +
        '%;background:' +
        ['#ffd543', '#41e9ff', '#bcde36', '#ff709e'][k % 4] +
        ';animation-delay:' +
        Math.random() +
        's';
      w.append(f);
    }
  clearTimeout(celebration);
  celebration = setTimeout(() => (w.hidden = true), i === 2 ? 4500 : 2400);
}
$('control').onclick = () => ($('panel').hidden = !$('panel').hidden);
$('hidePanel').onclick = () => ($('panel').hidden = true);
function confirmAction(label, body, fn) {
  const r = el('div', 'row');
  r.append(
    button('Vazgeç', close),
    button(
      label,
      () => {
        close();
        fn();
      },
      'primary',
    ),
  );
  modal(label, el('p', '', body), r);
}
function controls() {
  const idle = ['lobby', 'end'].includes(g.phase),
    deal = g.phase === 'deal',
    box = $('actions');
  for (let i = 0; i < 3; i++) $('prize' + i).disabled = !idle && !deal;
  $('speed').disabled = g.phase === 'count' || (g.drawn.length === 90 && !idle);
  if (!idle && !deal) $('speed').value = String(g.interval);
  box.replaceChildren();
  function add(label, type, data, confirm) {
    const b = button(
      label,
      () => {
        if (adminBusy) return;
        const go = async () => {
          adminBusy = true;
          b.disabled = true;
          try {
            await action(type, data?.());
          } finally {
            adminBusy = false;
            b.disabled = false;
          }
        };
        if (confirm) confirmAction(label, confirm, go);
        else go();
      },
      box.children.length ? '' : 'primary',
    );
    box.append(b);
  }
  if (deal)
    add('Başlat', 'start', () => ({
      interval: +document.getElementById('speed').value,
      prizes: [0, 1, 2].map((i) => document.getElementById('prize' + i).value),
    }));
  if (idle || deal) {
    add(
      deal ? 'Yeniden dağıt' : 'Kartları dağıt',
      'deal',
      () => ({ interval: +$('speed').value, prizes: [0, 1, 2].map((i) => $('prize' + i).value) }),
      deal ? 'Eski kartlar değişecek. Yeni kartlar dağıtılsın mı?' : '',
    );
  }
  if (idle) {
    if (dev) add('Deneme oyuncusu ekle', 'bot');
    if (Object.values(g.players).some((p) => p.bot)) add('Deneme oyuncularını çıkar', 'removeBots');
    add(
      'Masayı boşalt',
      'clear',
      null,
      'Tüm oyuncular, kartlar, ödüller ve kayıtlı tur geçmişi silinecek. Raporları saklamak istiyorsan önce indir.',
    );
  } else {
    if (g.phase === 'count') add('Geri sayımı durdur', 'cancel');
    if (g.phase === 'play') {
      if (g.drawn.length < 90) add('Numara çek', 'draw', () => ({ count: g.drawn.length }));
      add('Duraklat', 'pause');
    }
    if (g.phase === 'pause') add('Devam et', 'resume');
    add(
      'Turu bitir',
      'end',
      null,
      'Bu işlem turu sonlandırıp mevcut sonuçları geçmişe kaydedecek.',
    );
  }
}
$('speed').onchange = async () => {
  if (
    ['play', 'pause'].includes(g.phase) &&
    !(await action('speed', { interval: +$('speed').value }))
  )
    $('speed').value = String(g.interval);
};
$('invite').onclick = async () => {
  try {
    const { url, image } = await api('./api/qr'),
      img = el('img');
    img.src = image;
    img.alt = 'Oyuna giriş QR kodu';
    const copy = button(
      'Bağlantıyı kopyala',
      async () => {
        try {
          await navigator.clipboard.writeText(url);
          copy.textContent = 'Kopyalandı';
        } catch {
          copy.textContent = 'Yukarıdaki adresi seçip kopyala';
        }
      },
      'primary',
    );
    modal(
      'Oyuna davet',
      ...(dev
        ? [
            el(
              'p',
              '',
              'Yerel deneme yalnızca bu bilgisayarda açık. Telefonla katılım ve QR kodu, HTTPS yayınıyla kullanılabilir.',
            ),
          ]
        : [img]),
      el('p', '', url),
      copy,
    );
  } catch (e) {
    toast(e.message);
  }
};
function download(rows) {
  const csv = rows
    .map((row) =>
      row
        .map((v) => {
          let s = String(v);
          if (/^[=+@\-\s]/.test(s)) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(';'),
    )
    .join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
  const a = el('a');
  a.href = url;
  a.download = 'bgts-tombala-sonuclar.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('history').onclick = async () => {
  try {
    const history = await api('./api/history');
    const rows = [
      ['Tur', 'Tarih', 'Katılım', 'Çekilen sayı', 'Aşama', 'Kazanan', 'Ödül', 'Çekiliş'],
    ];
    const list = [];
    for (const h of history) {
      const date = new Date(h.date).toLocaleString('tr-TR');
      list.push(
        el('h3', '', 'Tur ' + h.round),
        el('small', '', date + ' · ' + h.players + ' oyuncu'),
      );
      stages.forEach((stage, i) => {
        const win = h.wins[i];
        rows.push([
          h.round,
          date,
          h.players,
          h.count,
          stage,
          win ? names(win) : '',
          h.prizes[i],
          win?.at || '',
        ]);
        list.push(el('p', '', stage + ' · ' + (win ? names(win) : 'Tamamlanmadı')));
      });
    }
    modal(
      'Tur geçmişi',
      ...(history.length
        ? [button('Raporu indir (.csv)', () => download(rows), 'primary'), ...list]
        : [el('p', '', 'Tamamlanmış tur bulunmuyor.')]),
    );
  } catch (e) {
    toast(e.message);
  }
};
init();
