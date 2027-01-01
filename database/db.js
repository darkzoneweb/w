const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || '/data/darkzone.db';
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS guilds (
  guild_id TEXT PRIMARY KEY,
  prefix TEXT DEFAULT '!',
  welcome_channel TEXT,
  welcome_message TEXT DEFAULT 'Welcome {user} to {server}!',
  modlog_channel TEXT,
  ai_enabled INTEGER DEFAULT 1,
  ai_channel TEXT,
  ai_persona TEXT,
  automod_enabled INTEGER DEFAULT 0,
  leveling_enabled INTEGER DEFAULT 1,
  xp_per_message INTEGER DEFAULT 5,
  xp_cooldown INTEGER DEFAULT 60,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS users (
  user_id TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  firmware TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 0,
  balance INTEGER DEFAULT 0,
  bank INTEGER DEFAULT 0,
  last_daily INTEGER DEFAULT 0,
  last_work INTEGER DEFAULT 0,
  warns INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, guild_id)
);

CREATE TABLE IF NOT EXISTS warns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  user_id TEXT,
  moderator_id TEXT,
  reason TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  channel_id TEXT,
  user_id TEXT,
  subject TEXT,
  status TEXT DEFAULT 'open',
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS custom_commands (
  guild_id TEXT,
  name TEXT,
  response TEXT,
  PRIMARY KEY (guild_id, name)
);

CREATE TABLE IF NOT EXISTS ai_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  guild_id TEXT,
  tokens INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);
`);

const q = {
  ensureGuild: (id) => {
    let g = db.prepare('SELECT * FROM guilds WHERE guild_id=?').get(id);
    if (!g) { db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)').run(id); g = db.prepare('SELECT * FROM guilds WHERE guild_id=?').get(id); }
    return g;
  },
  getGuild: (id) => db.prepare('SELECT * FROM guilds WHERE guild_id=?').get(id),
  updateGuild: (id, field, value) => db.prepare(`UPDATE guilds SET ${field}=? WHERE guild_id=?`).run(value, id),

  ensureUser: (uid, gid) => {
    let u = db.prepare('SELECT * FROM users WHERE user_id=? AND guild_id=?').get(uid, gid);
    if (!u) { db.prepare('INSERT OR IGNORE INTO users (user_id, guild_id) VALUES (?,?)').run(uid, gid); u = db.prepare('SELECT * FROM users WHERE user_id=? AND guild_id=?').get(uid, gid); }
    return u;
  },
  getUser: (uid, gid) => db.prepare('SELECT * FROM users WHERE user_id=? AND guild_id=?').get(uid, gid),
  setFirmware: (uid, gid, fw) => {
    q.ensureUser(uid, gid);
    db.prepare('UPDATE users SET firmware=? WHERE user_id=? AND guild_id=?').run(fw, uid, gid);
  },
  addXP: (uid, gid, amount) => {
    q.ensureUser(uid, gid);
    db.prepare('UPDATE users SET xp = xp + ? WHERE user_id=? AND guild_id=?').run(amount, uid, gid);
    return q.getUser(uid, gid);
  },
  addBalance: (uid, gid, amount) => {
    q.ensureUser(uid, gid);
    db.prepare('UPDATE users SET balance = balance + ? WHERE user_id=? AND guild_id=?').run(amount, uid, gid);
    return q.getUser(uid, gid);
  },
  addBank: (uid, gid, amount) => {
    q.ensureUser(uid, gid);
    db.prepare('UPDATE users SET bank = bank + ? WHERE user_id=? AND guild_id=?').run(amount, uid, gid);
    return q.getUser(uid, gid);
  },

  addWarn: (gid, uid, mid, reason) => db.prepare('INSERT INTO warns (guild_id,user_id,moderator_id,reason) VALUES (?,?,?,?)').run(gid, uid, mid, reason),
  getWarns: (gid, uid) => db.prepare('SELECT * FROM warns WHERE guild_id=? AND user_id=? ORDER BY created_at DESC').all(gid, uid),
  clearWarns: (gid, uid) => db.prepare('DELETE FROM warns WHERE guild_id=? AND user_id=?').run(gid, uid),
  delWarn: (id) => db.prepare('DELETE FROM warns WHERE id=?').run(id),

  createTicket: (gid, cid, uid, subject) => db.prepare('INSERT INTO tickets (guild_id,channel_id,user_id,subject) VALUES (?,?,?,?)').run(gid, cid, uid, subject),
  getTicket: (cid) => db.prepare('SELECT * FROM tickets WHERE channel_id=?').get(cid),
  closeTicket: (cid) => db.prepare("UPDATE tickets SET status='closed' WHERE channel_id=?").run(cid),

  getCustomCommand: (gid, name) => db.prepare('SELECT * FROM custom_commands WHERE guild_id=? AND name=?').get(gid, name),
  setCustomCommand: (gid, name, response) => db.prepare('INSERT OR REPLACE INTO custom_commands (guild_id,name,response) VALUES (?,?,?)').run(gid, name, response),

  logAI: (uid, gid, tokens) => db.prepare('INSERT INTO ai_usage (user_id,guild_id,tokens) VALUES (?,?,?)').run(uid, gid, tokens),
};

module.exports = { db, q };