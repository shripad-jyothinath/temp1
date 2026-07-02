import { extractProfiles, getSearchData, PLATFORMS } from "@/utils/dataHelpers";
import { loadProfileByUsername } from "@/utils/profileLoader";
import type { Platform, UserProfileSummary, ProfileDetailResponse } from "@/types";

/**
 * Helper to determine simulated API latency.
 * Can be overridden in localStorage: window.localStorage.setItem("wobb_slow_network_sim", "true")
 */
const getSimulatedLatency = (): number => {
  if (typeof window !== "undefined") {
    const isSlow = window.localStorage.getItem("wobb_slow_network_sim") === "true";
    if (isSlow) return 1500; // 1.5 seconds latency
  }
  return 300; // 300ms default latency
};

/**
 * Deterministic seed from a string — produces consistent "random" numbers per username
 * so the same profile always generates identical stats.
 */
function hashSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/** Returns a deterministic float between min and max, seeded by n */
function seededFloat(seed: number, n: number, min: number, max: number): number {
  const x = Math.abs(Math.sin(seed * 9301 + n * 49297 + 233280)) % 1;
  return min + x * (max - min);
}

/** Returns a deterministic int between min and max, seeded by n */
function seededInt(seed: number, n: number, min: number, max: number): number {
  return Math.floor(seededFloat(seed, n, min, max + 1));
}

/**
 * Builds a full ProfileDetailResponse from search index data.
 * Generates realistic audience demographics, top posts, similar creators,
 * and computed stats so every profile has the same depth as dedicated mock files.
 */
function buildProfileFromSearchData(username: string, hintPlatform?: string): ProfileDetailResponse | null {
  const platformOrder: Platform[] = hintPlatform
    ? [hintPlatform as Platform, ...PLATFORMS.filter(p => p !== hintPlatform)]
    : [...PLATFORMS];

  for (const plat of platformOrder) {
    const searchData = getSearchData(plat);
    const matchIdx = searchData.accounts.findIndex(
      (a) => (a.account.user_profile.username || a.account.user_profile.handle || "").toLowerCase() === username.toLowerCase()
    );
    if (matchIdx === -1) continue;

    const p = searchData.accounts[matchIdx].account.user_profile;
    const seed = hashSeed(username.toLowerCase());
    const followers = p.followers || 1000000;
    const er = p.engagement_rate || 0.03;
    const engagements = p.engagements || Math.round(followers * er);

    // Compute realistic stats from follower count and engagement rate
    const avgLikes = Math.round(engagements * seededFloat(seed, 1, 0.85, 0.95));
    const avgComments = Math.round(engagements * seededFloat(seed, 2, 0.02, 0.08));
    const avgViews = p.avg_views || Math.round(followers * seededFloat(seed, 3, 0.02, 0.15));
    const postsCount = seededInt(seed, 4, 200, 5000);

    // Gender split
    const malePct = seededFloat(seed, 10, 0.3, 0.7);
    const femalePct = +(1 - malePct).toFixed(2);

    // Age distribution (must sum to ~1.0)
    const age1824 = seededFloat(seed, 20, 0.15, 0.4);
    const age2534 = seededFloat(seed, 21, 0.25, 0.45);
    const age3544 = seededFloat(seed, 22, 0.08, 0.2);
    const ageRem = Math.max(0, +(1 - age1824 - age2534 - age3544).toFixed(2));

    // Country distribution
    const countries = [
      { name: "United States", code: "US" },
      { name: "India", code: "IN" },
      { name: "Brazil", code: "BR" },
      { name: "United Kingdom", code: "GB" },
      { name: "Indonesia", code: "ID" },
      { name: "Mexico", code: "MX" },
      { name: "Turkey", code: "TR" },
    ];
    const c1w = seededFloat(seed, 30, 0.25, 0.55);
    const c2w = seededFloat(seed, 31, 0.1, 0.25);
    const c3w = seededFloat(seed, 32, 0.05, 0.15);
    const c1i = seededInt(seed, 33, 0, countries.length - 1);
    const c2i = (c1i + seededInt(seed, 34, 1, 3)) % countries.length;
    const c3i = (c2i + seededInt(seed, 35, 1, 2)) % countries.length;

    // Top posts (3 simulated posts)
    const postTypes = plat === "youtube" ? ["video", "short", "video"] 
                    : plat === "tiktok" ? ["clip", "clip", "duet"] 
                    : ["reel", "image", "carousel"];
    const postCaptions = [
      "Incredible journey building this from scratch 🚀 #motivation",
      "Behind the scenes of something special coming soon ✨",
      "Thank you all for the amazing support! 💛 #grateful",
    ];
    const postThumbnails = [
      "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=300",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=300",
      "https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&q=80&w=300",
    ];

    const topPosts = postCaptions.map((text, i) => ({
      post_id: `gen_${seed}_${i}`,
      thumbnail: postThumbnails[i],
      link: `${p.url || `https://${plat}.com/${username}`}`,
      type: postTypes[i],
      text,
      created: new Date(Date.now() - (i + 1) * seededInt(seed, 40 + i, 2, 14) * 24 * 60 * 60 * 1000).toISOString(),
      stat: {
        likes: seededInt(seed, 50 + i, Math.round(avgLikes * 0.5), Math.round(avgLikes * 2)),
        comments: seededInt(seed, 60 + i, Math.round(avgComments * 0.3), Math.round(avgComments * 2.5)),
        views: seededInt(seed, 70 + i, Math.round(avgViews * 0.4), Math.round(avgViews * 1.8)),
      },
    }));

    // Similar creators — pick other creators from the same platform, excluding self
    const similarUsers = searchData.accounts
      .filter((_, idx) => idx !== matchIdx)
      .slice(0, 3)
      .map((a, idx) => ({
        user_id: a.account.user_profile.user_id || `sim_${idx}`,
        username: a.account.user_profile.username || a.account.user_profile.handle || "creator",
        fullname: a.account.user_profile.fullname,
        picture: a.account.user_profile.picture,
        followers: a.account.user_profile.followers,
      }));

    // Bio description
    const descriptions: Record<string, string> = {
      instagram: `Welcome to my official Instagram ✨ Business: contact@${username}.com`,
      youtube: `Official YouTube Channel 🎬 Subscribe for new content every week!`,
      tiktok: `Creating content that makes you smile 😊 Follow for daily videos!`,
    };

    const genders = ["MALE", "FEMALE"] as const;
    const genderGuess = seededInt(seed, 90, 0, 1);

    return {
      data: {
        success: true,
        user_profile: {
          ...p,
          username: p.username || p.handle || username,
          type: plat,
          description: descriptions[plat] || descriptions.instagram,
          posts_count: postsCount,
          avg_likes: avgLikes,
          avg_comments: avgComments,
          avg_views: avgViews,
          gender: genders[genderGuess],
          age_group: "25-34",
          geo: {
            country: {
              name: countries[c1i].name,
              code: countries[c1i].code,
            },
          },
        },
        audience_followers: {
          data: {
            audience_genders: [
              { code: "MALE", weight: +malePct.toFixed(2) },
              { code: "FEMALE", weight: femalePct },
            ],
            audience_ages: [
              { code: "13-17", weight: +ageRem.toFixed(2) },
              { code: "18-24", weight: +age1824.toFixed(2) },
              { code: "25-34", weight: +age2534.toFixed(2) },
              { code: "35-44", weight: +age3544.toFixed(2) },
            ],
            audience_geo: {
              countries: [
                { ...countries[c1i], weight: +c1w.toFixed(2) },
                { ...countries[c2i], weight: +c2w.toFixed(2) },
                { ...countries[c3i], weight: +c3w.toFixed(2) },
              ],
            },
          },
        },
        top_posts: topPosts,
        similar_users: similarUsers,
      },
    };
  }
  return null;
}

export const api = {
  /**
   * Fetches influencer summaries filtered by social media platform.
   */
  fetchProfilesByPlatform: async (platform: Platform): Promise<UserProfileSummary[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const data = extractProfiles(platform);
        resolve(data);
      }, getSimulatedLatency());
    });
  },

  /**
   * Fetches detailed profile analytics for a creator username.
   * Priority: 1) local mock JSON file  2) search index data  3) backend API
   */
  fetchProfileDetails: async (username: string, platform?: string): Promise<ProfileDetailResponse> => {
    // 1. Try local mock files first — these contain rich, curated profile data
    const localMock = await loadProfileByUsername(username);
    if (localMock) {
      return localMock;
    }

    // 2. Build a response from search index data (real names, pictures, followers)
    const fromSearch = buildProfileFromSearchData(username, platform);
    if (fromSearch) {
      return fromSearch;
    }

    // 3. No local data at all — try backend API (for genuinely scraped profiles)
    try {
      const baseApi = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const url = platform 
        ? `${baseApi}/api/profiles/${username}?platform=${platform}`
        : `${baseApi}/api/profiles/${username}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success !== false) {
          return data;
        }
      }
    } catch (err) {
      console.warn("Backend fetch for profile details failed:", err);
    }

    throw new Error(`Creator profile @${username} could not be resolved.`);
  },
};
