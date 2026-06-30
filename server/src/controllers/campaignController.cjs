const { getDb } = require("../db.cjs");

/**
 * Retrieves the campaign list of selected influencers for the logged-in user.
 */
async function getCampaignList(req, res) {
  const username = req.user.username;

  try {
    const db = await getDb();
    const rows = await db.all(
      "SELECT influencer_data FROM campaigns WHERE username = ? ORDER BY createdAt DESC",
      username
    );

    const list = rows.map((r) => JSON.parse(r.influencer_data));

    return res.status(200).json({
      success: true,
      list,
    });
  } catch (error) {
    console.error("[Campaign] Fetch error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve campaign list." });
  }
}

/**
 * Adds or updates an influencer inside the user's campaign list.
 */
async function addInfluencerToCampaign(req, res) {
  const username = req.user.username;
  const { influencer } = req.body;

  if (!influencer || !influencer.user_id) {
    return res.status(400).json({ success: false, message: "Invalid influencer payload." });
  }

  try {
    const db = await getDb();

    // Use INSERT OR REPLACE to upsert selection state
    await db.run(
      "INSERT OR REPLACE INTO campaigns (username, user_id, influencer_data) VALUES (?, ?, ?)",
      [username, influencer.user_id, JSON.stringify(influencer)]
    );

    return res.status(200).json({
      success: true,
      message: "Influencer added to campaign list successfully.",
    });
  } catch (error) {
    console.error("[Campaign] Add selection error:", error);
    return res.status(500).json({ success: false, message: "Failed to save campaign entry." });
  }
}

/**
 * Removes an influencer from the user's campaign list.
 */
async function removeInfluencerFromCampaign(req, res) {
  const username = req.user.username;
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({ success: false, message: "Influencer user_id parameter is required." });
  }

  try {
    const db = await getDb();

    await db.run(
      "DELETE FROM campaigns WHERE username = ? AND user_id = ?",
      [username, user_id]
    );

    return res.status(200).json({
      success: true,
      message: "Influencer removed from campaign list successfully.",
    });
  } catch (error) {
    console.error("[Campaign] Remove selection error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete campaign entry." });
  }
}

module.exports = {
  getCampaignList,
  addInfluencerToCampaign,
  removeInfluencerFromCampaign,
};
