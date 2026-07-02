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
 * Builds a minimal ProfileDetailResponse from search index data.
 * This uses the real profile info (name, picture, followers, etc.) from the
 * search JSON files, so profiles without a dedicated mock file still render
 * correctly instead of showing placeholder data.
 */
function buildProfileFromSearchData(username: string, hintPlatform?: string): ProfileDetailResponse | null {
  // Search the hinted platform first, then others
  const platformOrder: Platform[] = hintPlatform
    ? [hintPlatform as Platform, ...PLATFORMS.filter(p => p !== hintPlatform)]
    : [...PLATFORMS];

  for (const plat of platformOrder) {
    const searchData = getSearchData(plat);
    const match = searchData.accounts.find(
      (a) => (a.account.user_profile.username || a.account.user_profile.handle || "").toLowerCase() === username.toLowerCase()
    );
    if (match) {
      const p = match.account.user_profile;
      return {
        data: {
          success: true,
          user_profile: {
            ...p,
            username: p.username || p.handle || username,
            type: plat,
          },
          similar_users: [],
          top_posts: [],
        },
      };
    }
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
