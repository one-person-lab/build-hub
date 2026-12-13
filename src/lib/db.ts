import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DB_PATH =
  process.env.DATA_PATH || path.join(process.cwd(), "data", "buildhub.db");

let db: Database.Database | null = null;

function migrate(d: Database.Database) {
  d.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      wx_openid TEXT UNIQUE,
      wx_unionid TEXT,
      wx_nickname TEXT,
      gh_id TEXT UNIQUE,
      gh_login TEXT,
      gh_name TEXT,
      avatar_url TEXT,
      pro_until TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS verify_codes (
      email TEXT PRIMARY KEY,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_sent_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL REFERENCES users(id),
      slug TEXT NOT NULL,
      added_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, slug)
    );
    CREATE TABLE IF NOT EXISTS collections (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      name TEXT NOT NULL,
      slugs TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS collections_user ON collections(user_id);
    CREATE TABLE IF NOT EXISTS notes (
      user_id INTEGER NOT NULL REFERENCES users(id),
      slug TEXT NOT NULL,
      body TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, slug)
    );
    CREATE TABLE IF NOT EXISTS orders (
      out_trade_no TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      plan TEXT NOT NULL,
      name TEXT NOT NULL,
      money TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      trade_no TEXT,
      channel TEXT NOT NULL DEFAULT 'wx',
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    /* 一键复刻出来的个人副本：公开档案留在静态 JSON，这里只存用户自己的那份 */
    CREATE TABLE IF NOT EXISTS forks (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      playbook_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS forks_user ON forks(user_id);
    CREATE UNIQUE INDEX IF NOT EXISTS forks_user_playbook ON forks(user_id, playbook_id);
    CREATE TABLE IF NOT EXISTS fork_steps (
      fork_id TEXT NOT NULL REFERENCES forks(id),
      step_index INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'todo',
      result TEXT NOT NULL DEFAULT '',
      blocker TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (fork_id, step_index)
    );
    /* 复制提示词的账：免费账号按累计次数卡额度，PRO 不限 */
    CREATE TABLE IF NOT EXISTS prompt_copies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      source TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS prompt_copies_user ON prompt_copies(user_id);
    /* /skills 卡片的 GitHub 星数：每天同步一次，结果落库避免重启重复拉 */
    CREATE TABLE IF NOT EXISTS github_stars (
      repo TEXT PRIMARY KEY,
      stars INTEGER NOT NULL,
      etag TEXT,
      stars_at INTEGER NOT NULL,
      checked_at INTEGER NOT NULL
    );
    /* 单项路径包首次成功下载时间：退款「未下载 7 天内可退」的核验依据，
       与 orders 分开存是因为 PRO 用户没买单项也会下载 */
    CREATE TABLE IF NOT EXISTS path_downloads (
      user_id INTEGER NOT NULL REFERENCES users(id),
      path_id TEXT NOT NULL,
      first_downloaded_at TEXT NOT NULL,
      PRIMARY KEY (user_id, path_id)
    );
  `);
  /* 老库补列：orders 原来只有微信一条渠道，人工开通的单要能被单独捞出来核对 */
  const cols = d.prepare(`pragma table_info(orders)`).all() as { name: string }[];
  if (!cols.some((c) => c.name === "channel"))
    d.exec(`alter table orders add column channel text not null default 'wx'`);
  /* 微信扫码登录的账号没有邮箱，先把 users 换成 email 可空 + 微信身份列 */
  allowEmaillessUsers(d);
  /* openid 上的 UNIQUE 建表时已带索引，这里只补按 unionid 找人用的 */
  d.exec(`CREATE INDEX IF NOT EXISTS users_wx_unionid ON users(wx_unionid);`);
  /* GitHub 登录：老库补列；新建表已带这些列 */
  ensureGithubColumns(d);
  ensureAvatarColumn(d);
  /* 单项付费 MVP：微信 native 码要能复用待支付单，升级补差单要能回指原单 */
  ensureOrderColumns(d);
  ensureUserTestBuyer(d);
}

function ensureOrderColumns(d: Database.Database) {
  const cols = d.prepare(`pragma table_info(orders)`).all() as { name: string }[];
  const names = new Set(cols.map((c) => c.name));
  if (!names.has("code_url")) d.exec(`alter table orders add column code_url text`);
  if (!names.has("ref_out_trade_no"))
    d.exec(`alter table orders add column ref_out_trade_no text`);
  /* 联调测试单标记：真实金额但非经营收入，统计剔除到 test* 桶，订单本身照常结算/退款 */
  if (!names.has("is_test"))
    d.exec(`alter table orders add column is_test integer not null default 0`);
  if (!names.has("test_marked_at"))
    d.exec(`alter table orders add column test_marked_at text`);
  if (!names.has("test_marked_by"))
    d.exec(`alter table orders add column test_marked_by text`);
  if (!names.has("test_note"))
    d.exec(`alter table orders add column test_note text`);
}

/** ¥0.01 联调测试单资格：OWNER_EMAIL 白名单之外，管理员可按账号手动开 test_buyer */
function ensureUserTestBuyer(d: Database.Database) {
  const cols = d.prepare(`pragma table_info(users)`).all() as { name: string }[];
  if (!cols.some((c) => c.name === "test_buyer")) {
    d.exec(`alter table users add column test_buyer integer not null default 0`);
  }
}

function ensureGithubColumns(d: Database.Database) {
  const cols = d.prepare(`pragma table_info(users)`).all() as { name: string }[];
  const names = new Set(cols.map((c) => c.name));
  if (!names.has("gh_id")) d.exec(`alter table users add column gh_id text`);
  if (!names.has("gh_login")) d.exec(`alter table users add column gh_login text`);
  if (!names.has("gh_name")) d.exec(`alter table users add column gh_name text`);
  d.exec(`CREATE UNIQUE INDEX IF NOT EXISTS users_gh_id ON users(gh_id);`);
}

function ensureAvatarColumn(d: Database.Database) {
  const cols = d.prepare(`pragma table_info(users)`).all() as { name: string }[];
  if (!cols.some((c) => c.name === "avatar_url")) {
    d.exec(`alter table users add column avatar_url text`);
  }
}

/** SQLite 改不了列的 NOT NULL，只能按官方流程建新表、搬数据、换名 */
function allowEmaillessUsers(d: Database.Database) {
  const info = d.prepare(`pragma table_info(users)`).all() as {
    name: string;
    notnull: number;
  }[];
  const emailCol = info.find((c) => c.name === "email");
  const hasWx = info.some((c) => c.name === "wx_openid");
  if (emailCol && !emailCol.notnull && hasWx) return;

  const before = (d.prepare(`select count(*) as n from users`).get() as { n: number }).n;
  const fk = d.pragma("foreign_keys", { simple: true }) as number;
  /* legacy_alter_table 必须开：否则 rename 会把子表里引用 users 的外键一起改名 */
  d.pragma("foreign_keys = OFF");
  d.pragma("legacy_alter_table = ON");
  try {
    d.transaction(() => {
      d.exec(`
        CREATE TABLE users_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE,
          wx_openid TEXT UNIQUE,
          wx_unionid TEXT,
          wx_nickname TEXT,
          gh_id TEXT UNIQUE,
          gh_login TEXT,
          gh_name TEXT,
          pro_until TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        INSERT INTO users_new (id, email, pro_until, created_at)
          SELECT id,
                 CASE WHEN email = '' THEN NULL ELSE email END,
                 pro_until,
                 created_at
          FROM users;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
      `);
      const after = (d.prepare(`select count(*) as n from users`).get() as { n: number }).n;
      if (after !== before)
        throw new Error(`users migration rolled back: ${before} rows -> ${after} rows`);
    })();
  } finally {
    d.pragma("legacy_alter_table = OFF");
    d.pragma(`foreign_keys = ${fk ? "ON" : "OFF"}`);
  }
}

export function getDb(): Database.Database {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  migrate(db);
  return db;
}

export function nowIso(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

export function proActive(proUntil: string | null | undefined): boolean {
  if (!proUntil) return false;
  return new Date(proUntil.replace(" ", "T") + "Z").getTime() > Date.now();
}

export function userIsPro(userId: number): boolean {
  const row = getDb()
    .prepare(`select pro_until from users where id = ?`)
    .get(userId) as { pro_until: string | null } | undefined;
  return proActive(row?.pro_until);
}
