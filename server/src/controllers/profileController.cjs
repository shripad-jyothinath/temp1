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
    const parsedOldProfile = row?.user_profile ? JSON.parse(row.user_profile) : {};
    const userProfileObj = {
      type: platform,
      user_id: parsedOldProfile.user_id || `userId_${Date.now()}`,
      username: username,
      url: `https://${platform}.com/${username}`,
      picture: parsedOldProfile.picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      fullname: parsedOldProfile.fullname || `${username} Creator`,
      description: parsedOldProfile.description || `Welcome to my official ${platform} page! Business inquiries: contact@${username}.com`,
      is_verified: parsedOldProfile.is_verified !== undefined ? parsedOldProfile.is_verified : true,
      gender: parsedOldProfile.gender || "MALE",
      age_group: parsedOldProfile.age_group || "18-24",
      followers: parsedOldProfile.followers || 750000,
      posts_count: parsedOldProfile.posts_count || 320,
      engagements: parsedOldProfile.engagements || 28500,
      engagement_rate: parsedOldProfile.engagement_rate || 0.038,
      avg_likes: parsedOldProfile.avg_likes || 27000,
      avg_comments: parsedOldProfile.avg_comments || 1500,
      avg_views: parsedOldProfile.avg_views || 120000,
      geo: parsedOldProfile.geo || {
        country: {
          name: "United States",
          code: "US"
        }
      }
    };

    const audienceFollowersObj = row?.audience_followers ? JSON.parse(row.audience_followers) : {
      data: {
        audience_genders: [
          { code: "MALE", weight: 0.42 },
          { code: "FEMALE", weight: 0.58 }
        ],
        audience_ages: [
          { code: "18-24", weight: 0.35 },
          { code: "25-34", weight: 0.45 },
          { code: "35-44", weight: 0.15 },
          { code: "45-54", weight: 0.05 }
        ],
        audience_geo: {
          countries: [
            { name: "United States", weight: 0.55, code: "US" },
            { name: "United Kingdom", weight: 0.20, code: "GB" },
            { name: "Canada", weight: 0.15, code: "CA" },
            { name: "Australia", weight: 0.10, code: "AU" }
          ]
        }
      }
    };

    const topPostsObj = row?.top_posts ? JSON.parse(row.top_posts) : [
      {
        post_id: `post_1`,
        thumbnail: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=300",
        link: `https://${platform}.com/p/post1`,
        type: platform === "youtube" ? "video" : platform === "tiktok" ? "clip" : "reel",
        text: "Building the future of marketing with Wobb! 🚀 #marketing #tech",
        created: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        stat: {
          likes: 45000,
          comments: 2100,
          views: 350000
        }
      },
      {
        post_id: `post_2`,
        thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=300",
        link: `https://${platform}.com/p/post2`,
        type: platform === "youtube" ? "video" : platform === "tiktok" ? "clip" : "image",
        text: "Had a great time presenting at the tech summit today.",
        created: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        stat: {
          likes: 32000,
          comments: 1400,
          views: 220000
        }
      }
    ];

    const defaultSimilar = {
      youtube: [
        { username: "tseries", fullname: "T-Series", followers: 260000000 },
        { username: "mrbeast", fullname: "MrBeast", followers: 240000000 },
        { username: "pewdiepie", fullname: "PewDiePie", followers: 111000000 }
      ],
      tiktok: [
        { username: "khaby.lame", fullname: "Khabane Lame", followers: 161000000 },
        { username: "bellapoarch", fullname: "Bella Poarch", followers: 93000000 },
        { username: "charlidamelio", fullname: "Charli D'Amelio", followers: 151000000 }
      ],
      instagram: [
        { username: "cristiano", fullname: "Cristiano Ronaldo", followers: 620000000 },
        { username: "leomessi", fullname: "Leo Messi", followers: 500000000 },
        { username: "selenagomez", fullname: "Selena Gomez", followers: 430000000 }
      ]
    };

    const candidates = defaultSimilar[platform] || defaultSimilar.instagram;
    const filteredCandidates = candidates.filter(
      (c) => c.username.toLowerCase() !== username.toLowerCase()
    );

    const similarUsersObj = row?.similar_users ? JSON.parse(row.similar_users) : filteredCandidates.map((c, idx) => ({
      user_id: `sim_${idx}_${Date.now()}`,
      username: c.username,
      fullname: c.fullname,
      picture: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      followers: c.followers
    }));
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
