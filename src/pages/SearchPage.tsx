import { useState } from "react";
import type { Platform } from "@/types";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { CampaignSidebar } from "@/components/CampaignSidebar";
import { filterProfiles } from "@/utils/dataHelpers";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

function ProfileCardSkeleton() {
  return (
    <div className="glass flex items-center justify-between gap-4 p-4 rounded-2xl w-full animate-pulse select-none">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-800 flex-shrink-0" />
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="h-4 w-28 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="h-3 w-36 bg-gray-100 dark:bg-gray-850 rounded" />
          <div className="h-3 w-20 bg-gray-200 dark:bg-gray-800 rounded mt-1" />
        </div>
      </div>
      <div className="h-9 w-24 bg-gray-200 dark:bg-gray-800 rounded-xl" />
    </div>
  );
}

export function SearchPage() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [searchQuery, setSearchQuery] = useState("");

  // TanStack Query client-side caching hook
  const { data: allProfiles = [], isLoading } = useQuery({
    queryKey: ["profiles", platform],
    queryFn: () => api.fetchProfilesByPlatform(platform),
  });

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
              {isLoading ? "Fetching creators..." : `Showing ${filtered.length} of ${allProfiles.length} on ${platform}`}
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-3">
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
            </div>
          ) : (
            <ProfileList
              profiles={filtered}
              platform={platform}
              searchQuery={searchQuery}
              onProfileClick={handleProfileClick}
            />
          )}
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
