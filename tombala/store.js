const { DatabaseSync } = require('node:sqlite');
const { mkdirSync, existsSync, statSync } = require('node:fs');
const { dirname } = require('node:path');
const { randomBytes } = require('node:crypto');
const { initial } = require('./game');
function open(filename) {
  const fresh = filename === ':memory:' || !existsSync(filename);
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true });
    if (!fresh && !statSync(filename).size) throw Error('Kayıt dosyası boş. Yedeği kontrol edin.');
  }
  const db = new DatabaseSync(filename);
  try {
    if (db.prepare('PRAGMA quick_check').get().quick_check !== 'ok')
      throw Error('Veri bütünlüğü kontrolü başarısız.');
    db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;');
    if (fresh) {
      db.exec(
        'BEGIN; CREATE TABLE game(id INTEGER PRIMARY KEY, data TEXT, secret TEXT); CREATE TABLE history(round INTEGER PRIMARY KEY, data TEXT); CREATE TABLE sessions(hash TEXT PRIMARY KEY, email TEXT, expires INTEGER);',
      );
      db.prepare('INSERT INTO game VALUES(1,?,?)').run(
        JSON.stringify(initial()),
        randomBytes(32).toString('hex'),
      );
      db.exec('COMMIT');
    }
    const row = db.prepare('SELECT * FROM game WHERE id=1').get();
    const game = JSON.parse(row.data);
    if (
      !game.players ||
      !Array.isArray(game.drawn) ||
      !['lobby', 'deal', 'count', 'play', 'pause', 'end'].includes(game.phase) ||
      !row.secret
    )
      throw Error('Beklenmeyen oyun kaydı.');
    const write = db.prepare('UPDATE game SET data=? WHERE id=1');
    const addHistory = db.prepare('INSERT INTO history VALUES(?,?)');
    const find = db.prepare('SELECT email,expires FROM sessions WHERE hash=? AND expires>?');
    return {
      game,
      secret: row.secret,
      save(next, previous, clear, now) {
        db.exec('BEGIN IMMEDIATE');
        try {
          write.run(JSON.stringify(next));
          if (clear) db.exec('DELETE FROM history');
          else if (previous.phase !== 'end' && next.phase === 'end') {
            addHistory.run(
              next.round,
              JSON.stringify({
                round: next.round,
                date: now,
                count: next.drawn.length,
                players: Object.values(next.players).filter((p) => p.card).length,
                prizes: next.prizes,
                wins: next.wins,
              }),
            );
            db.exec(
              'DELETE FROM history WHERE round NOT IN (SELECT round FROM history ORDER BY round DESC LIMIT 50)',
            );
          }
          db.exec('COMMIT');
        } catch (e) {
          db.exec('ROLLBACK');
          throw e;
        }
      },
      history: () =>
        db
          .prepare('SELECT data FROM history ORDER BY round DESC')
          .all()
          .map((r) => JSON.parse(r.data)),
      session: (h) => find.get(h, Date.now()),
      login(hash, email, expires) {
        db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash, email, expires);
      },
      logout: (h) => db.prepare('DELETE FROM sessions WHERE hash=?').run(h),
      expire: () => db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now()),
      close: () => db.close(),
    };
  } catch (e) {
    db.close();
    throw e;
  }
}
module.exports = { open };
