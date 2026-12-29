const { randomInt, randomBytes, createHash, createHmac, timingSafeEqual } = require('node:crypto');
const { rateLimit } = require('express-rate-limit');
const mailer = require('nodemailer');
const { check } = require('./game');
const hash = (s) => createHash('sha256').update(s).digest('hex');
const company = /^[a-z0-9][a-z0-9._+-]{0,63}@(bgts\.com|bgts\.com\.tr)$/;
const clean = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase();
function setupAuth(app, store, env, dev, basePath, disconnect) {
  const admins = new Set(
    (env.ADMIN_EMAILS || (dev ? 'moderator@bgts.com' : '')).split(',').map(clean),
  );
  if (![...admins].every((x) => company.test(x)))
    throw Error('ADMIN_EMAILS için geçerli şirket adresleri girin.');
  const port = Number(env.SMTP_PORT || 587);
  if (!dev && (!env.SMTP_HOST || !env.SMTP_FROM || !env.SMTP_USER || !env.SMTP_PASS))
    throw Error('SMTP ayarları eksik. OKU.md dosyasını kontrol edin.');
  const transport = dev
    ? null
    : mailer.createTransport({
        host: env.SMTP_HOST,
        port,
        secure: port === 465,
        requireTLS: true,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
        connectionTimeout: 12000,
        socketTimeout: 20000,
      });
  const cookie = basePath
    ? dev
      ? 'bgts-tombala'
      : '__Secure-bgts-tombala'
    : dev
      ? 'bgts'
      : '__Host-bgts';
  const options = { httpOnly: true, path: basePath || '/', secure: !dev, sameSite: 'strict' };
  const ttl = 8 * 3600000,
    challenges = new Map(),
    sent = new Map();
  function identity(email) {
    return {
      id: createHmac('sha256', store.secret).update(email).digest('hex').slice(0, 32),
      mod: admins.has(email),
      name: email
        .split('@')[0]
        .split(/[._-]/)
        .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
        .join(' ')
        .slice(0, 28),
    };
  }
  function getHash(req) {
    return hash(
      (req.headers.cookie || '')
        .split(';')
        .map((x) => x.trim())
        .find((x) => x.startsWith(cookie + '='))
        ?.slice(cookie.length + 1) || '',
    );
  }
  const limit = (n) =>
    rateLimit({
      windowMs: 60000,
      limit: n,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Çok fazla istek. Bir dakika sonra tekrar dene.' },
    });
  app.use('/api', (req, res, next) => {
    const h = getHash(req),
      session = store.session(h);
    if (session) {
      req.key = h;
      req.until = session.expires;
      req.user = identity(session.email);
    }
    next();
  });
  app.get('/api/me', (req, res) =>
    res.json({ me: req.user || null, dev, ...(dev ? { demoAdmin: [...admins][0] } : {}) }),
  );
  app.post('/api/code', limit(600), async (req, res) => {
    const email = clean(req.body?.email);
    check(
      company.test(email) && !email.includes('..'),
      '@bgts.com veya @bgts.com.tr uzantılı şirket adresini kullan.',
    );
    const now = Date.now();
    check(now >= (sent.get(email) || 0), 'Yeni kod için bir dakika bekle.', 429);
    check(challenges.size < 3000, 'Yoğunluk var. Biraz sonra tekrar dene.', 429);
    const code = String(randomInt(1000000)).padStart(6, '0'),
      challenge = randomBytes(24).toString('hex');
    sent.set(email, now + (dev ? 1000 : 60000));
    if (!dev) {
      try {
        await transport.sendMail({
          from: env.SMTP_FROM,
          to: email,
          subject: 'BGTS Tombala giriş kodu',
          text:
            'Tek kullanımlık giriş kodun ' +
            code +
            '. Kod 5 dakika geçerli. Bu kodu kimseyle paylaşma. İsteği sen yapmadıysan bu e-postayı dikkate alma.',
        });
      } catch (e) {
        sent.delete(email);
        console.error('SMTP gönderimi başarısız', e.code);
        return res.status(503).json({ error: 'Kod gönderilemedi. Biraz sonra tekrar dene.' });
      }
    }
    for (const [key, x] of challenges) if (x.email === email) challenges.delete(key);
    challenges.set(challenge, { email, code, expires: Date.now() + 300000, attempts: 0 });
    res.json({ challenge, ...(dev ? { demo: code } : {}) });
  });
  app.post('/api/verify', limit(1200), (req, res) => {
    const { challenge, code } = req.body || {};
    const entry = challenges.get(challenge);
    check(entry && entry.expires > Date.now(), 'Kodun süresi doldu. Yeni kod iste.', 401);
    if (++entry.attempts >= 5) challenges.delete(challenge);
    check(
      typeof code === 'string' &&
        /^\d{6}$/.test(code) &&
        timingSafeEqual(Buffer.from(code), Buffer.from(entry.code)),
      entry.attempts >= 5 ? 'Deneme hakkın bitti. Yeni kod iste.' : 'Kod eşleşmedi. Tekrar dene.',
      401,
    );
    for (const [key, x] of challenges) if (x.email === entry.email) challenges.delete(key);
    const token = randomBytes(32).toString('hex');
    store.login(hash(token), entry.email, Date.now() + ttl);
    res.cookie(cookie, token, { ...options, maxAge: ttl }).json({ me: identity(entry.email) });
  });
  app.use('/api', (req, res, next) =>
    req.user ? next() : res.status(401).json({ error: 'Tekrar giriş yapman gerekiyor.' }),
  );
  app.post('/api/logout', (req, res) => {
    store.logout(req.key);
    disconnect(req.key);
    res.clearCookie(cookie, options).json({});
  });
  return () => {
    const now = Date.now();
    store.expire();
    for (const [k, t] of sent) if (t <= now) sent.delete(k);
    for (const [k, c] of challenges) if (c.expires <= now) challenges.delete(k);
  };
}
module.exports = { setupAuth };
