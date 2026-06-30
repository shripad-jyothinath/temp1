import { useState } from "react";
import type { Platform } from "@/types";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { CampaignSidebar } from "@/components/CampaignSidebar";
import { extractProfiles, filterProfiles } from "@/utils/dataHelpers";

export function SearchPage() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [searchQuery, setSearchQuery] = useState("");

  const allProfiles = extractProfiles(platform);
  const filtered = filterProfiles(allProfiles, searchQuery);

  const handleProfileClick = (username: string) => {
    console.log("Clicked profile:", username);
  };

  return (
    <Layout title="Explore Creators">
      <p className="text-gray-500 dark:text-gray-400 -mt-4 mb-6 text-sm font-medium">
        Discover and analyze top creators across Instagram, YouTube, and TikTok to build your campaign.
      </p>

      {/* Responsive split grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start w-full">
        {/* Left Side: Filter and Lists */}
        <div className="flex-1 w-full flex flex-col gap-4">
          <PlatformFilter
            selected={platform}
            onChange={(p) => {
              setPlatform(p);
              setSearchQuery("");
            }}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="flex justify-between items-center px-1 mb-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Showing {filtered.length} of {allProfiles.length} on {platform}
            </p>
          </div>

          <ProfileList
            profiles={filtered}
            platform={platform}
            searchQuery={searchQuery}
            onProfileClick={handleProfileClick}
          />
        </div>

        {/* Right Side: Campaign Sidebar */}
        <div className="w-full lg:w-[360px] lg:sticky lg:top-24 flex-shrink-0">
          <CampaignSidebar />
        </div>
      </div>
    </Layout>
  );
}
export default SearchPage;
