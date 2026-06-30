const { ApifyClient } = require("apify-client");
const { getDb } = require("../db.cjs");

// Initialize Apify client (token should be stored in environment variables)
const apifyClient = new ApifyClient({
  token: process.env.APIFY_TOKEN || "APIFY_PLACEHOLDER_TOKEN",
});

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // Cache profiles for 24 hours

async function getProfileDetails(req, res) {
  const { username } = req.params;
  const platform = req.query.platform || "instagram";

  if (!username) {
    return res.status(400).json({ success: false, message: "Username parameter is required." });
  }

  try {
    const db = await getDb();

    // 1. Look up profile in local SQLite cache
    const row = await db.get("SELECT * FROM profiles WHERE username = ?", username.toLowerCase());

    if (row) {
      // SQLite stores date as string or unix. Parse it to check freshness
      const lastScrapedTime = new Date(row.lastScraped).getTime();
      const isFresh = Date.now() - lastScrapedTime < CACHE_TTL_MS;

      if (isFresh) {
        console.log(`[Cache HIT] Serving SQLite data for @${username}`);
        return res.status(200).json({
          cached: true,
          data: {
            success: true,
            user_profile: JSON.parse(row.user_profile),
            audience_followers: row.audience_followers ? JSON.parse(row.audience_followers) : undefined,
            top_posts: row.top_posts ? JSON.parse(row.top_posts) : [],
            similar_users: row.similar_users ? JSON.parse(row.similar_users) : [],
          }
        });
      }
      console.log(`[Cache STALE] SQLite data for @${username} is older than TTL. Triggering scraper...`);
    } else {
      console.log(`[Cache MISS] @${username} not found in SQLite. Initializing scraper...`);
    }

    // 2. If missing or stale, trigger Apify scraper actor depending on platform
    const actorId = platform === "youtube"
      ? "apify/youtube-scraper"
      : platform === "tiktok"
        ? "apify/tiktok-scraper"
        : "apify/instagram-profile-scraper";

    console.log(`Triggering Apify scraper run (${actorId}) for @${username}...`);

    /*
    // REAL WORLD API RUN (To activate, set APIFY_TOKEN in .env and uncomment):
    const run = await apifyClient.actor(actorId).call({
      searchLimit: 1,
      usernames: [username]
    });
    const { items } = await apifyClient.dataset(run.defaultDatasetId).listItems();
    const scrapedResult = items[0]; // Convert output structure to match frontend schema
    */

    // Simulated Scraper Ingestion payload structure
    const userProfileObj = {
      user_id: `userId_${Date.now()}`,
      username: username,
      url: `https://${platform}.com/${username}`,
      picture: row?.user_profile ? JSON.parse(row.user_profile).picture : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      fullname: row?.user_profile ? JSON.parse(row.user_profile).fullname : `${username} Creator`,
      is_verified: true,
      followers: row?.user_profile ? JSON.parse(row.user_profile).followers : 500000,
      engagement_rate: row?.user_profile ? JSON.parse(row.user_profile).engagement_rate : 0.038,
      avg_views: row?.user_profile ? JSON.parse(row.user_profile).avg_views : 25000,
    };

    const audienceFollowersObj = row?.audience_followers ? JSON.parse(row.audience_followers) : {
      data: {
        audience_genders: [{ code: "MALE", weight: 0.42 }, { code: "FEMALE", weight: 0.58 }],
        audience_ages: [{ code: "18-24", weight: 0.35 }, { code: "25-34", weight: 0.45 }],
        audience_geo: {
          countries: [{ name: "United States", weight: 0.55, code: "US" }]
        }
      }
    };

    const topPostsObj = row?.top_posts ? JSON.parse(row.top_posts) : [];
    const similarUsersObj = row?.similar_users ? JSON.parse(row.similar_users) : [];
    const nowIsoString = new Date().toISOString();

    // 3. Upsert data in SQLite database
    await db.run(
      `INSERT OR REPLACE INTO profiles 
       (username, platform, user_profile, audience_followers, top_posts, similar_users, lastScraped) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        username.toLowerCase(),
        platform,
        JSON.stringify(userProfileObj),
        JSON.stringify(audienceFollowersObj),
        JSON.stringify(topPostsObj),
        JSON.stringify(similarUsersObj),
        nowIsoString
      ]
    );

    return res.status(200).json({
      cached: false,
      data: {
        success: true,
        user_profile: userProfileObj,
        audience_followers: audienceFollowersObj,
        top_posts: topPostsObj,
        similar_users: similarUsersObj,
      }
    });

  } catch (error) {
    console.error(`Scraper execution failed for @${username}:`, error);
    return res.status(500).json({
      success: false,
      message: "Failed to scrape profile metadata.",
      error: error.message,
    });
  }
}

async function searchCachedProfiles(req, res) {
  const query = req.query.q || "";
  const limit = parseInt(req.query.limit) || 10;
  const offset = parseInt(req.query.offset) || 0;

  try {
    const db = await getDb();
    let rows;

    if (query.trim() === "") {
      // Retrieve recent profiles if search query is empty
      rows = await db.all(
        "SELECT username, platform, user_profile FROM profiles ORDER BY lastScraped DESC LIMIT ? OFFSET ?",
        [limit, offset]
      );
    } else {
      const searchPattern = `%${query.trim().toLowerCase()}%`;
      rows = await db.all(
        "SELECT username, platform, user_profile FROM profiles WHERE username LIKE ? ORDER BY lastScraped DESC LIMIT ? OFFSET ?",
        [searchPattern, limit, offset]
      );
    }

    const list = rows.map((r) => {
      const parsed = JSON.parse(r.user_profile);
      return {
        ...parsed,
        platform: r.platform,
      };
    });

    return res.status(200).json({
      success: true,
      list,
    });
  } catch (error) {
    console.error("[Profile Controller] Search execution error:", error);
    return res.status(500).json({ success: false, message: "Search transaction failed." });
  }
}

module.exports = {
  getProfileDetails,
  searchCachedProfiles,
};
