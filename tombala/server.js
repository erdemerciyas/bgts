const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('node:path');
const qr = require('qrcode');
const { apply, tick, check } = require('./game');
const { open } = require('./store');
const { setupAuth } = require('./auth');
const { createMail, hasGmail } = require('./mail');
function create(env = process.env) {
  const dev =
    env.NODE_ENV !== 'production' &&
    !env.PUBLIC_URL &&
    !env.SMTP_HOST &&
    !env.MAIL_PROVIDER &&
    !hasGmail(env);
  const port = Number(env.PORT || (dev ? 4876 : 3000));
  const local = 'http://127.0.0.1:' + port;
  const configured = dev ? local + (env.DEV_BASE_PATH || '') : env.PUBLIC_URL;
  if (!configured || !URL.canParse(configured))
    throw Error('PUBLIC_URL için geçerli bir HTTPS adresi gerekli.');
  const url = new URL(configured);
  const origin = url.origin;
  const basePath = url.pathname.replace(/\/$/, '');
  const publicUrl = origin + basePath;
  // Hem Express yolu hem de HTML base adresi için yalnızca sade dizin adları.
  if (
    (dev ? origin !== local : url.protocol !== 'https:') ||
    !/^(?:\/[a-zA-Z0-9_-]+)*$/.test(basePath) ||
    (configured !== publicUrl && configured !== publicUrl + '/')
  )
    throw Error('PUBLIC_URL örneği https://bgts.com/tombala');
  if (!dev && !env.ADMIN_EMAILS) throw Error('ADMIN_EMAILS ayarı gerekli.');
  const sendMail = dev ? null : createMail(env);
  const store = open(
    env.DB_PATH || path.join(__dirname, 'data', dev ? 'deneme.sqlite' : 'tombala.sqlite'),
  );
  const app = express(),
    clients = new Set();
  let game = store.game,
    failure = false,
    retry = 0;
  if (env.TRUST_PROXY === '1' && !dev) app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          upgradeInsecureRequests: dev ? null : [],
        },
      },
      strictTransportSecurity: dev ? false : undefined,
    }),
  );
  const routes = express.Router({ caseSensitive: true });
  app.set('case sensitive routing', true);
  app.use(basePath || '/', routes);
  routes.use((req, res, next) => {
    const h = req.headers.host || '';
    if (dev && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(h)) return res.sendStatus(403);
    if (req.method === 'POST') {
      const expected = dev ? 'http://' + h : origin;
      if (
        req.get('X-BGTS') !== '1' ||
        req.get('origin') !== expected ||
        !req.is('application/json')
      )
        return res.sendStatus(403);
    }
    if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
    next();
  });
  routes.use(express.json({ limit: '4kb' }));
  routes.get('/health', (_, res) => res.status(failure ? 503 : 200).json({ ok: !failure }));
  // /tombala ve /tombala/ aynı sayfayı açar. Yönlendirme veya site köküne erişim gerekmez.
  const index = require('node:fs')
    .readFileSync(path.join(__dirname, 'public/index.html'), 'utf8')
    .replace('<base href="./"', '<base href="' + basePath + '/"');
  routes.get(['/', '/index.html'], (_, res) =>
    res.set('Cache-Control', 'no-cache').type('html').send(index),
  );
  routes.use(express.static(path.join(__dirname, 'public'), { maxAge: 0 }));
  for (const f of ['three.module.js', 'three.core.js'])
    routes.get('/vendor/' + f, (_, res) =>
      res.sendFile(path.join(__dirname, 'node_modules/three/build', f)),
    );
  for (const font of ['space-grotesk', 'inter'])
    routes.use(
      '/fonts/' + font,
      express.static(path.join(__dirname, 'node_modules/@fontsource-variable', font, 'files')),
    );
  const expire = setupAuth(routes, store, env, dev, basePath, sendMail, (key) => {
    for (const c of clients) if (c.key === key) c.res.end();
  });
  const admin = (req, res, next) =>
    req.user.mod ? next() : res.status(403).json({ error: 'Moderatör yetkisi gerekli.' });
  routes.get('/api/qr', admin, async (req, res) =>
    res.json({ url: publicUrl, image: await qr.toDataURL(publicUrl, { width: 260, margin: 2 }) }),
  );
  routes.get('/api/history', admin, (req, res) => res.json(store.history()));
  const packet = (x) => 'data: ' + JSON.stringify({ ...x, now: Date.now() }) + '\n\n';
  function send(c, msg) {
    if (c.until <= Date.now() || c.res.writableLength > 1024 * 1024) return c.res.end();
    c.res.write(msg);
  }
  function broadcast(x) {
    const msg = packet(x);
    for (const c of clients) send(c, msg);
  }
  routes.get('/api/live', (req, res) => {
    res.set({
      'Content-Type': 'text/event-stream',
      'X-Accel-Buffering': 'no',
      'Cache-Control': 'no-cache, no-transform',
    });
    res.flushHeaders();
    const c = { key: req.key, res, until: req.until };
    clients.add(c);
    res.on('close', () => clients.delete(c));
    res.write('retry: 2000\n' + packet({ game, failure }));
  });
  function commit(next, action, user, now) {
    try {
      store.save(next, game, action === 'clear', now);
    } catch (e) {
      if (!failure) console.error('Kayıt işlemi başarısız', e.message);
      failure = true;
      retry = now + 3000;
      broadcast({ failure });
      check(false, 'Kayıt yapılamadı. Oyun verileri korunuyor.', 503);
    }
    const recovered = failure;
    failure = false;
    game = next;
    if (action === 'mark' || action === 'join' || action === 'leave') {
      broadcast({
        player: game.players[user.id] || null,
        id: user.id,
        wins: game.wins,
        phase: game.phase,
        nextAt: game.nextAt,
        failure,
      });
    } else broadcast({ game, failure });
    if (recovered) retry = 0;
  }
  const actions = rateLimit({
    windowMs: 10000,
    limit: 80,
    keyGenerator: (req) => req.user.id,
    legacyHeaders: false,
    message: { error: 'Lütfen biraz yavaşla.' },
  });
  routes.post('/api/action', actions, (req, res) => {
    const next = structuredClone(game),
      now = Date.now();
    check(dev || req.body?.type !== 'bot', 'Deneme oyuncusu üretimde kapalı.', 403);
    apply(next, req.user, req.body, now);
    commit(next, req.body.type, req.user, now);
    res.json({ ok: true });
  });
  routes.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (!err.status) console.error(err.message);
    res.status(err.status || 500).json({
      error: err.type ? 'İstek geçersiz.' : err.status ? err.message : 'Bir sunucu hatası oluştu.',
    });
  });
  const timer = setInterval(() => {
    const now = Date.now();
    if (!game.nextAt || now < game.nextAt || now < retry) return;
    try {
      const next = structuredClone(game);
      if (tick(next, now)) commit(next, 'timer', null, now);
    } catch (e) {
      retry = now + 3000;
      if (!e.status) console.error(e.message);
    }
  }, 100);
  const beat = setInterval(() => broadcast({ beat: true, failure }), 12000);
  const cleanup = setInterval(expire, 60000);
  function close() {
    for (const t of [timer, beat, cleanup]) clearInterval(t);
    for (const c of clients) c.res.end();
    store.close();
  }
  return { app, close, port, dev, origin, publicUrl };
}
if (require.main === module) {
  process.umask(0o077);
  const s = create();
  const server = s.app.listen(s.port, s.dev ? '127.0.0.1' : '0.0.0.0', () => {
    console.log('BGTS Tombala  ' + s.publicUrl);
    if (s.dev && process.argv.includes('--open') && process.platform === 'win32')
      require('node:child_process').execFile('explorer.exe', [s.publicUrl]);
    if (s.dev)
      console.log(
        'Yalnızca bu bilgisayarda deneme. Kod ekranda gösterilir. Moderatör ' +
          (process.env.ADMIN_EMAILS || 'moderator@bgts.com'),
      );
  });
  for (const sig of ['SIGTERM', 'SIGINT'])
    process.once(sig, () => {
      server.close();
      s.close();
      server.closeAllConnections();
    });
}
module.exports = { create };
