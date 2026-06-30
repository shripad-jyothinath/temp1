import { extractProfiles } from "@/utils/dataHelpers";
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
   * Dynamically loads data from JSON file mock endpoints.
   */
  fetchProfileDetails: async (username: string): Promise<ProfileDetailResponse> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        loadProfileByUsername(username)
          .then((data) => {
            if (data) {
              resolve(data);
            } else {
              reject(new Error(`Creator profile @${username} could not be resolved.`));
            }
          })
          .catch((err) => reject(err));
      }, getSimulatedLatency());
    });
  },
};
