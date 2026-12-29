const { test } = require('node:test');
const assert = require('node:assert/strict');

const speech = import('../public/announcer.mjs');
test('Türkçe sayı adları 1–90 ve yorum aralıkları', async () => {
  const { numberText, commentary, chooseVoice } = await speech;
  const words = Array.from({ length: 90 }, (_, i) => numberText(i + 1));
  assert.equal(new Set(words).size, 90);
  assert.deepEqual([1, 2, 10, 16, 41, 53, 73, 84, 90].map(numberText), [
    'bir',
    'iki',
    'on',
    'on altı',
    'kırk bir',
    'elli üç',
    'yetmiş üç',
    'seksen dört',
    'doksan',
  ]);
  assert.equal(commentary(1, 1, 7), '');
  assert(commentary(3, 2, 7));
  assert(commentary(9, 2, 3).length < 20);
  const voices = [
    { lang: 'en-US' },
    { name: 'TR', lang: 'tr-TR' },
    { name: 'Tolga', lang: 'tr-TR', localService: true },
  ];
  assert.equal(chooseVoice(voices), voices[2]);
});
async function sample() {
  const { createAnnouncer } = await speech;
  const lines = [];
  const synth = {
    getVoices: () => [],
    speak(u) {
      this.current = u;
      u.onstart();
    },
    cancel() {
      this.current?.onerror();
    },
    end() {
      this.current.onend();
    },
  };
  const voice = createAnnouncer({
    synth,
    Utterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    onLine: (x) => {
      if (x) lines.push(x.text);
    },
    onError: () => assert.fail('Beklenmeyen ses hatası'),
  });
  voice.setEnabled(true);
  return { lines, synth, voice };
}
test('Aynı çekilişte önce sayı sonra ortak kazananlar okunur, yeniden bildirim tekrarlanmaz', async () => {
  const { lines, synth, voice } = await sample();
  const g = {
    drawn: [1, 6, 22],
    round: 3,
    phase: 'play',
    interval: 7,
    wins: [{ winners: [{ name: 'Duru Öz' }, { name: 'Ada' }] }],
  };
  voice.announce(g, true, 0);
  await new Promise((r) => setTimeout(r, 660));
  assert.deepEqual(lines, ['Yirmi iki!']);
  synth.end();
  assert.equal(lines[1], 'Birinci çinko! Kazananlar, Duru Öz ve Ada! Tebrikler!');
  voice.announce(g, false, 1);
  synth.end();
  assert.equal(lines.length, 2);
  voice.reset();
});
test('Anons sırasında gelen kazanma olayları korunur, yorum kesilir, sessiz mod kuyruğu temizler', async () => {
  const { lines, synth, voice } = await sample();
  voice.setEnabled(true, true);
  const g = {
    wins: [
      { winners: [{ name: 'Mert' }] },
      { winners: [{ name: 'Ece' }] },
      { winners: [{ name: 'Deniz' }] },
    ],
  };
  voice.announce(g, false, 0);
  assert.match(lines.at(-1), /Mert/);
  synth.end();
  assert.match(lines.at(-1), /Ece/);
  voice.setEnabled(false);
  synth.end();
  voice.announce(g, false, 2);
  assert.equal(lines.length, 3);
  voice.setEnabled(true);
  voice.announce(g, false, 2);
  assert.match(lines.at(-1), /Tombala! Kazanan, Deniz!/);
  voice.reset();
});

test('Kayıtlar iptal edilince geç gelen ses başlamaz, eksik kayıt Türkçe okunur', async (t) => {
  const { createAnnouncer, chooseVoice } = await speech;
  const natural = { lang: 'tr', name: 'Ahmet Natural', localService: true };
  assert.equal(
    chooseVoice([{ lang: 'tr-TR', name: 'Tolga', localService: true }, natural]),
    natural,
  );
  const started = [],
    spoken = [];
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  let resolve, source;
  const pending = new Promise((done) => (resolve = done));
  const ctx = {
    state: 'running',
    decodeAudioData: (url) => ({ url, duration: 1 }),
    createBufferSource() {
      source = {
        connect() {},
        start() {
          started.push(this.buffer.url);
        },
        stop() {
          this.stopped = true;
        },
      };
      return source;
    },
  };
  const voice = createAnnouncer({
    getContext: () => ctx,
    synth: {
      getVoices: () => [natural],
      speak(u) {
        spoken.push(u.text);
        u.onstart();
        u.onend();
      },
    },
    Utterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    onLine: () => {},
    onError: () => assert.fail(),
  });
  const response = (url) => ({ ok: true, arrayBuffer: () => url });
  t.mock.method(globalThis, 'fetch', () => pending);
  voice.setEnabled(true, true);
  voice.setEnabled(false);
  resolve(response('eski'));
  await tick();
  assert.deepEqual(started, []);
  globalThis.fetch.mock.mockImplementation(async (url) => response(url));
  voice.setEnabled(true, true);
  await tick();
  assert.deepEqual(started, ['./ses/acilis.mp3']);
  const old = source;
  voice.announce({ wins: [{ winners: [{ name: 'Deneme 3' }] }] }, false, 0);
  await tick();
  assert(old.stopped);
  old.onended();
  for (let i = 0; i < 3; i++) {
    source.onended();
    await tick();
  }
  assert.deepEqual(started.slice(1), [
    './ses/cinko-1.mp3',
    './ses/deneme-3.mp3',
    './ses/tebrikler.mp3',
  ]);
  assert.deepEqual(spoken, []);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false }));
  voice.setEnabled(true, true);
  await tick();
  assert.deepEqual(spoken, ['Haydi, gözler kartlarda!']);
  voice.reset();
});
