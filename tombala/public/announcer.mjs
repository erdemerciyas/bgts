// Canlı çekiliş metinleri ve konuşma sırası. Oyun durumuna müdahale etmez.
const units = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

export function numberText(n) {
  return [tens[Math.floor(n / 10)], units[n % 10]].filter(Boolean).join(' ');
}

const remarks = [
  'Bu top da toplantıdan kaçmış!',
  'Kartlar hazır mı? Kahveler soğumasın!',
  'Fareyi sıkı tutun, toplar hızlandı!',
  'Bakıyorum da herkesin kamerası karta dönük!',
  'Şansınız bol, bildirimleriniz az olsun!',
  'Ben topları karıştırdım, siz sayıları karıştırmayın!',
  'Küreye sordum, ipucu vermiyor!',
  'Çinkoya yaklaşanlar, bir ses verin!',
  'Bu top biraz nazlandı ama geldi!',
  'Kahve molası mı? Önce bir çinko!',
  'Benim kartım yok, sizin yerinize heyecanlanıyorum!',
  'Tek sayısı kalanlar, derin bir nefes!',
  'Tombala diyecekler, mikrofonu kontrol edin!',
  'Kalan toplar sıraya girdi, herkes sahneye çıkmak istiyor!',
  'Küre hafifledi, heyecan ikiye katlandı!',
  'Son düzlüğe girdik! Gözler kartlarda!',
];
const short = [
  'Kimde var?',
  'Şans kimde?',
  'Haydi bakalım!',
  'Gözler kartta!',
  'Kaçırmayın!',
  'Kim seslendi?',
];
const stages = ['Birinci çinko', 'İkinci çinko', 'Tombala'];
function winnerNames(winners) {
  const list = winners.map((w) =>
    String(w.name)
      .replace(/[<>\[\]]/g, ' ')
      .trim(),
  );
  return list.length > 1 ? list.slice(0, -1).join(', ') + ' ve ' + list.at(-1) : list[0];
}
export function winnerText(index, winners) {
  const names = winnerNames(winners);
  return (
    stages[index] +
    '! ' +
    (winners.length > 1 ? 'Kazananlar, ' : 'Kazanan, ') +
    names +
    '! Tebrikler!'
  );
}
export function commentary(count, round, interval) {
  // Tüm ekranlarda aynı çekilişlere denk gelir. Kısa aralıklarda kısa yorumlar.
  if (count < 3 || (count - 3) % 6 !== 0) return '';
  const i = (count - 3) / 6;
  if (interval && interval <= 3) return short[(i + round) % short.length];
  const group = Math.floor(i / 4) * 4;
  if (interval === 5 && remarks[group + ((i + round) % 4)].length > 41)
    return short[(i + round) % short.length];
  return remarks[group + ((i + round) % 4)];
}
export function chooseVoice(voices) {
  const tr = voices.filter((v) => /^tr(?:[-_]|$)/i.test(v.lang));
  const local = tr.filter((v) => v.localService);
  const natural = (v) => /natural|neural|premium|enhanced|doğal/i.test(v.name);
  return local.find(natural) || local[0] || tr.find(natural) || tr[0];
}

const comments = [...remarks, ...short];
const prizes = ['cinko-1', 'cinko-2', 'tombala'];
const cheers = [
  ['tebrikler', 'Tebrikler!'],
  ['alkis', 'Alkışlar gelsin!'],
  ['harika', 'İşte bu! Harikasınız!'],
];

// Yalnızca sabit kayıt kimlikleri ağ isteğine dönüşür. Adlar URL'ye girmez.
async function loadClip(ctx, id) {
  const response = await fetch('./ses/' + id + '.mp3', { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Ses dosyası bulunamadı');
  return ctx.decodeAudioData(await response.arrayBuffer());
}
export function createAnnouncer({ synth, Utterance, onLine, onError, getContext }) {
  let queue = [],
    active = null,
    waiting = null,
    watchdog = null,
    failed = false;
  let enabled = false;
  // Bazı tarayıcılarda ses kataloğu ilk sorgudan sonra yükleniyor.
  synth?.getVoices();
  function stop() {
    clearTimeout(waiting);
    waiting = null;
    clearTimeout(watchdog);
    const was = active;
    active = null;
    if (was) {
      if (was.source) was.source.stop();
      if (was.utterance) synth.cancel();
      onLine(null);
    }
  }
  function reset() {
    queue = [];
    stop();
    failed = false;
  }
  function finish(item, error = false) {
    if (active !== item) return;
    active = null;
    clearTimeout(watchdog);
    onLine(null);
    if (error && !failed) {
      failed = true;
      onError();
    }
    if (!error) failed = false;
    pump();
  }
  function pump() {
    if (!enabled || active || waiting !== null || !queue.length) return;
    const item = queue[0],
      delay = item.ready - performance.now();
    if (delay > 1) {
      waiting = setTimeout(() => {
        waiting = null;
        pump();
      }, delay);
      return;
    }
    queue.shift();
    active = item;
    if (!item.audio) return speak(item);
    // Ağ veya tarayıcı beklerken çekilişi geciktirme.
    watchdog = setTimeout(() => speak(item), 1600);
    item.audio.then((buffer) => {
      if (active !== item || item.utterance) return;
      clearTimeout(watchdog);
      const ctx = item.ctx;
      if (!buffer || ctx.state !== 'running') return speak(item);
      try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => finish(item);
        source.start();
        item.source = source;
        watchdog = setTimeout(
          () => {
            if (active !== item) return;
            source.stop();
            finish(item, true);
          },
          buffer.duration * 1000 + 2000,
        );
      } catch {
        return speak(item);
      }
      onLine(item);
    });
  }
  function speak(item) {
    if (active !== item) return;
    if (!synth || !Utterance) return finish(item, true);
    const u = new Utterance(item.spoken);
    item.utterance = u;
    const voice = chooseVoice(synth.getVoices());
    if (voice) u.voice = voice;
    u.lang = 'tr-TR';
    u.rate = 1;
    u.pitch = 1;
    u.onstart = () => {
      if (active === item) onLine(item);
    };
    u.onend = () => finish(item);
    u.onerror = () => finish(item, true);
    watchdog = setTimeout(
      () => {
        if (active !== item) return;
        u.onerror = u.onend = null;
        synth.cancel();
        finish(item, true);
      },
      Math.max(6500, item.spoken.length * 155),
    );
    try {
      synth.speak(u);
    } catch {
      finish(item, true);
    }
  }
  function dropAside() {
    queue = queue.filter((i) => i.kind !== 'comment');
    if (active?.kind === 'comment' || (!active && waiting !== null)) stop();
  }
  function add(kind, text, delay = 0, clip, spoken = text) {
    const ctx = clip && getContext?.();
    const audio = ctx && loadClip(ctx, clip).catch(() => null);
    queue.push({ kind, text, spoken, ctx, audio, ready: performance.now() + delay });
  }
  function prize(index, winners) {
    if (!getContext?.()) return add('prize', winnerText(index, winners));
    const names = winnerNames(winners);
    const [key, cheer] = cheers[index];
    const caption = stages[index] + '! ' + names + '! ' + cheer;
    add('prize', caption, 0, prizes[index], stages[index] + '!');
    const bot = names.match(/^Deneme ([1-6])$/);
    add('prize', caption, 0, bot ? 'deneme-' + bot[1] : null, names + '!');
    add('prize', caption, 0, key, cheer);
  }
  function announce(game, drawn, previousWins) {
    if (!enabled) return;
    const awards = game.wins.slice(previousWins);
    if (!drawn && !awards.length) return;
    dropAside();
    if (drawn) {
      const n = game.drawn.at(-1);
      const words = numberText(n);
      const phrase = words.charAt(0).toLocaleUpperCase('tr') + words.slice(1) + '!';
      // Topun yukarı kalkışıyla birlikte konuşmaya başla.
      add('number', phrase, 550, String(n));
    }
    awards.forEach((award, i) => prize(previousWins + i, award.winners));
    if (drawn && !awards.length && !active && queue.length === 1 && game.phase === 'play') {
      const line = commentary(game.drawn.length, game.round, game.interval);
      if (line) add('comment', line, 0, 'yorum-' + (comments.indexOf(line) + 1));
    }
    pump();
  }
  return {
    reset,
    announce,
    setEnabled(value, preview = false) {
      reset();
      enabled = value;
      if (enabled && preview) {
        add('comment', 'Haydi, gözler kartlarda!', 0, 'acilis');
        pump();
      }
    },
    stopComment() {
      dropAside();
      pump();
    },
  };
}
