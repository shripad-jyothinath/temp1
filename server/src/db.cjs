const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const path = require("path");

let dbInstance = null;

/**
 * Returns the active SQLite database connection instance.
 * Lazily opens the connection if not already open.
 */
async function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, "../database.sqlite");

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  return dbInstance;
}

/**
 * Creates the profiles, users, and campaigns tables if they do not exist.
 */
async function initDb() {
  const db = await getDb();

  // Create profiles cache table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      username TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      user_profile TEXT NOT NULL,
      audience_followers TEXT,
      top_posts TEXT,
      similar_users TEXT,
      lastScraped DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create users authentication table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      username TEXT PRIMARY KEY,
      password TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create user campaign selections table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      user_id TEXT NOT NULL,
      influencer_data TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(username, user_id),
      FOREIGN KEY(username) REFERENCES users(username) ON DELETE CASCADE
    );
  `);

  console.log("[SQLite] Database connection established and tables verified.");
}

module.exports = {
  getDb,
  initDb,
};
