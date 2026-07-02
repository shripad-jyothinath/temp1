import { describe, it, expect } from "vitest";
import { filterProfiles, getPlatformLabel } from "./dataHelpers";
import type { UserProfileSummary } from "@/types";

describe("getPlatformLabel", () => {
  it("should return the correct display labels", () => {
    expect(getPlatformLabel("instagram")).toBe("Instagram");
    expect(getPlatformLabel("youtube")).toBe("YouTube");
    expect(getPlatformLabel("tiktok")).toBe("TikTok");
  });
});

describe("filterProfiles", () => {
  const mockProfiles: UserProfileSummary[] = [
    {
      user_id: "1",
      username: "cristiano",
      fullname: "Cristiano Ronaldo",
      followers: 600000000,
      picture: "img1.jpg",
      is_verified: true,
      url: "url1",
    },
    {
      user_id: "2",
      username: "leomessi",
      fullname: "Lionel Messi",
      followers: 500000000,
      picture: "img2.jpg",
      is_verified: true,
      url: "url2",
    },
  ];

  it("should return all profiles if query is empty", () => {
    expect(filterProfiles(mockProfiles, "")).toEqual(mockProfiles);
  });

  it("should match profiles case-insensitively by username", () => {
    const results = filterProfiles(mockProfiles, "Cris");
    expect(results).toHaveLength(1);
    expect(results[0].username).toBe("cristiano");
  });

  it("should match profiles case-insensitively by full name", () => {
    const results = filterProfiles(mockProfiles, "lionel");
    expect(results).toHaveLength(1);
    expect(results[0].username).toBe("leomessi");
  });

  it("should return an empty list if no matches are found", () => {
    const results = filterProfiles(mockProfiles, "mrbeast");
    expect(results).toHaveLength(0);
  });
});
