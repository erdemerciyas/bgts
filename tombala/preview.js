// Sadece Vercel önizlemesinde kullanılır. Hiçbir oyun veya kullanıcı verisi gönderilmez.
import { createRules } from './rules.mjs';
const { initial, apply, tick } = createRules({
  randomInt: (limit) => Math.floor(Math.random() * limit),
  randomUUID: () => crypto.randomUUID(),
});
const moderator = { id: 'preview', mod: true };
const game = initial();
apply(game, moderator, { type: 'join', name: 'Moderatör', round: 0 });
for (let i = 0; i < 3; i++) apply(game, moderator, { type: 'bot', round: 0 });
let publish, timer;
export function connect(update, status) {
  status(true);
  publish = () => update({ game: structuredClone(game), now: Date.now() });
  publish();
  timer = setInterval(() => {
    if (tick(game, Date.now())) publish();
  }, 100);
}
export async function api(url, body) {
  if (url === './api/logout') {
    clearInterval(timer);
    return;
  }
  if (url !== './api/action') throw Error('Deneme masasına özel işlem.');
  apply(game, moderator, body);
  publish();
  return { ok: true };
}
