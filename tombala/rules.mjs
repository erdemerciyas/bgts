export function createRules({ randomInt, randomUUID }) {
  const speeds = [0, 3, 5, 7, 10, 15];
  const clean = (v, n) =>
    typeof v === 'string'
      ? v
          .replace(/[\p{C}\s]+/gu, ' ')
          .trim()
          .slice(0, n)
      : '';
  function check(ok, message, status = 400) {
    if (!ok) throw Object.assign(new Error(message), { status });
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function makeCard() {
    let rows;
    do rows = [0, 1, 2].map(() => shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5));
    while (new Set(rows.flat()).size < 9);
    const card = Array(27).fill(0);
    for (let c = 0; c < 9; c++) {
      const spots = [0, 1, 2].filter((r) => rows[r].includes(c));
      const low = c ? c * 10 : 1,
        high = c === 8 ? 90 : c * 10 + 9;
      const nums = shuffle(Array.from({ length: high - low + 1 }, (_, i) => i + low))
        .slice(0, spots.length)
        .sort((a, b) => a - b);
      spots.forEach((r, i) => (card[9 * r + c] = nums[i]));
    }
    return card;
  }
  function rowsDone(p) {
    return [0, 1, 2].filter((r) =>
      p.card.slice(r * 9, r * 9 + 9).every((x) => !x || p.marks.includes(x)),
    ).length;
  }
  function initial(round = 0) {
    return {
      round,
      phase: 'lobby',
      players: {},
      drawn: [],
      wins: [],
      prizes: ['', '', ''],
      interval: 7,
      nextAt: 0,
    };
  }
  function finish(g) {
    g.phase = 'end';
    g.nextAt = 0;
  }
  function score(g, people) {
    const counts = people.map((p) => [p, rowsDone(p)]);
    while (g.wins.length < 3) {
      const winners = counts
        .filter(([, n]) => n > g.wins.length)
        .map(([p]) => ({ id: p.id, name: p.name }));
      if (!winners.length) break;
      g.wins.push({ winners, at: g.drawn.length });
    }
    if (g.wins.length === 3) finish(g);
  }
  function draw(g, now) {
    const left = Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !g.drawn.includes(n));
    check(left.length, 'Bütün numaralar çekildi.');
    const n = left[randomInt(left.length)];
    g.drawn.push(n);
    g.nextAt = g.interval && left.length > 1 ? now + 1000 * g.interval : 0;
    const bots = Object.values(g.players).filter((p) => p.bot && p.card?.includes(n));
    for (const bot of bots) bot.marks.push(n);
    score(g, bots);
    // Son sayıyı işaretlemek için insan oyunculara zaman tanı.
    if (!g.nextAt && left.length === 1 && g.phase !== 'end') g.nextAt = now + 30000;
  }
  function apply(g, user, a, now = Date.now()) {
    const { id, mod } = user;
    const p = g.players[id],
      idle = ['lobby', 'end'].includes(g.phase);
    check(a && a.round === g.round, 'Tur değişti. Ekranın güncellenmesini bekle.', 409);
    const all = () => Object.values(g.players);
    const add = (id, name, bot = false) => {
      check(all().length < 500, 'Masa dolu.');
      check(name, 'Görünen adını gir.');
      check(
        !all().some((x) => x.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr')),
        'Bu ad kullanılıyor. Soyadını da ekleyebilirsin.',
      );
      g.players[id] = { id, name, bot, marks: [] };
    };
    if (a.type === 'join') {
      check(!p, 'Zaten masadasın.');
      add(id, clean(a.name, 28));
    } else if (a.type === 'leave') {
      check(p && (!p.card || idle), 'Aktif tur bitmeden ayrılamazsın.');
      delete g.players[id];
    } else if (a.type === 'mark') {
      check(p?.card && g.phase === 'play', 'Şu anda işaretleme yapılamıyor.');
      check(
        Number.isInteger(a.n) && a.n > 0 && p.card.includes(a.n) && g.drawn.includes(a.n),
        'Yalnızca kartında bulunan ve çekilmiş sayıları işaretleyebilirsin.',
      );
      check(!p.marks.includes(a.n), 'Bu sayı zaten işaretli.');
      p.marks.push(a.n);
      score(g, [p]);
    } else {
      check(mod, 'Bu işlem moderatöre ait.', 403);
      switch (a.type) {
        case 'bot': {
          check(idle, 'Tur devam ediyor.');
          let i = 1;
          while (all().some((p) => p.name === 'Deneme ' + i)) i++;
          add('bot-' + randomUUID(), 'Deneme ' + i, true);
          break;
        }
        case 'removeBots':
          check(idle, 'Tur devam ediyor.');
          for (const b of all()) if (b.bot) delete g.players[b.id];
          break;
        case 'clear':
          check(idle, 'Önce turu bitir.');
          Object.assign(g, initial(g.round + 1));
          break;
        case 'deal': {
          check(idle || g.phase === 'deal', 'Önce turu bitir.');
          check(all().length, 'Önce en az bir oyuncu katılmalı.');
          check(speeds.includes(a.interval), 'Geçersiz çekiliş hızı.');
          const used = new Set();
          for (const x of all()) {
            do x.card = makeCard();
            while (used.has(x.card.join()));
            used.add(x.card.join());
            x.marks = [];
          }
          Object.assign(g, {
            round: g.round + 1,
            phase: 'deal',
            drawn: [],
            wins: [],
            prizes: [0, 1, 2].map((i) => clean(a.prizes?.[i], 48)),
            interval: a.interval,
            nextAt: 0,
          });
          break;
        }
        case 'start':
          check(g.phase === 'deal', 'Önce kartları dağıt.');
          if (a.interval !== undefined) {
            check(speeds.includes(a.interval), 'Geçersiz çekiliş hızı.');
            g.interval = a.interval;
          }
          if (a.prizes) g.prizes = [0, 1, 2].map((i) => clean(a.prizes[i], 48));
          g.phase = 'count';
          g.nextAt = now + 5000;
          break;
        case 'cancel':
          check(g.phase === 'count', 'Geri sayım başlamadı.');
          g.phase = 'deal';
          g.nextAt = 0;
          break;
        case 'draw':
          check(g.phase === 'play', 'Oyun aktif değil.');
          check(a.count === g.drawn.length, 'Sayı zaten çekildi.', 409);
          draw(g, now);
          break;
        case 'pause':
          check(g.phase === 'play', 'Oyun aktif değil.');
          g.phase = 'pause';
          g.nextAt = 0;
          break;
        case 'resume':
          check(g.phase === 'pause', 'Oyun duraklatılmadı.');
          g.phase = 'play';
          g.nextAt = g.drawn.length === 90 ? now + 30000 : g.interval ? now + 1000 * g.interval : 0;
          break;
        case 'speed':
          check(
            ['pause', 'play'].includes(g.phase) &&
              speeds.includes(a.interval) &&
              g.drawn.length < 90,
            'Hız değiştirilemiyor.',
          );
          g.interval = a.interval;
          g.nextAt = g.phase === 'play' && g.interval ? now + 1000 * g.interval : 0;
          break;
        case 'end':
          check(!idle, 'Aktif tur bulunmuyor.');
          finish(g);
          break;
        default:
          check(false, 'Bilinmeyen işlem.');
      }
    }
  }
  function tick(g, now) {
    if (!g.nextAt || g.nextAt > now) return false;
    if (g.phase === 'count') {
      g.phase = 'play';
      g.nextAt = g.interval ? now + 1200 : 0;
    } else if (g.phase === 'play') {
      if (g.drawn.length === 90) finish(g);
      else draw(g, now);
    } else return false;
    return true;
  }
  return { initial, apply, tick, makeCard, rowsDone, check };
}
