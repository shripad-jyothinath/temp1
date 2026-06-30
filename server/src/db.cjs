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
 * Creates the profiles table structure if it does not already exist.
 */
async function initDb() {
  const db = await getDb();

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

  console.log("[SQLite] Database connection established and tables verified.");
}

module.exports = {
  getDb,
  initDb,
};
