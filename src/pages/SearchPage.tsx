import { useState, useEffect, useCallback } from "react";
import type { Platform, UserProfileSummary } from "@/types";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { CampaignSidebar } from "@/components/CampaignSidebar";
import { api } from "@/services/api";
import { toast } from "sonner";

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
  const [allProfiles, setAllProfiles] = useState<UserProfileSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);
  const [scraping, setScraping] = useState(false);

  const baseApi = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch profiles from database cache, merging with mock files so default creators are always visible
  const loadProfiles = useCallback(async () => {
    // Avoid synchronous state update within effect by deferring to microtask queue
    await Promise.resolve();
    setIsLoading(true);
    try {
      const res = await fetch(`${baseApi}/api/search?limit=100`);
      const data = await res.json();
      
      const mockData = await api.fetchProfilesByPlatform(platform);

      if (res.ok && data.success) {
        const platformProfiles: UserProfileSummary[] = data.list.filter((p: UserProfileSummary) => p.platform === platform);
        
        // Mock data is the authoritative base; append only genuinely new DB profiles
        const mockUsernames = new Set(mockData.map(p => p.username.toLowerCase()));
        const merged = [...mockData];
        
        for (const dbProfile of platformProfiles) {
          if (!mockUsernames.has(dbProfile.username.toLowerCase())) {
            merged.push(dbProfile);
          }
        }
        
        setAllProfiles(merged);
      } else {
        setAllProfiles(mockData);
      }
    } catch (err) {
      console.error("Failed to load profiles from SQLite database:", err);
      const mockData = await api.fetchProfilesByPlatform(platform);
      setAllProfiles(mockData);
    } finally {
      setIsLoading(false);
    }
  }, [baseApi, platform]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfiles();
    setVisibleCount(10); // Reset page layout pagination limits
  }, [loadProfiles]);

  // Local filtering matching either username or fullname
  const filtered = allProfiles.filter(p => 
    (p.username || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.fullname && p.fullname.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Lazy loading profiles: paginate by visibleCount
  const paginatedProfiles = filtered.slice(0, visibleCount);

  // Scrapes the profile live using Apify, caching it on database
  const handleImportLive = async () => {
    if (!searchQuery.trim()) {
      toast.error("Please enter a username to fetch.");
      return;
    }
    setScraping(true);
    const targetUser = searchQuery.trim().toLowerCase();

    try {
      toast.info(`Importing @${targetUser} on ${platform} via Apify...`);
      const res = await fetch(`${baseApi}/api/profiles/${targetUser}?platform=${platform}`);
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Successfully imported and cached @${targetUser}!`);
        await loadProfiles();
        setSearchQuery("");
      } else {
        toast.error(data.message || "Failed to fetch profile from Apify.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during live profile import.");
    } finally {
      setScraping(false);
    }
  };

  return (
    <Layout title="Explore Creators">
      <p className="text-gray-500 dark:text-gray-400 -mt-4 mb-6 text-sm font-medium animate-slide-up stagger-1">
        Discover and analyze top creators across Instagram, YouTube, and TikTok to build your campaign.
      </p>

      <div className="flex flex-col lg:flex-row gap-8 items-start w-full">
        {/* Left Side: Platform select filter and results */}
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

          <div className="flex justify-between items-center px-1 mb-1 animate-fade-in stagger-2">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              {isLoading ? "Fetching creators..." : `Showing ${paginatedProfiles.length} of ${filtered.length} on ${platform}`}
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-3">
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
              <ProfileCardSkeleton />
            </div>
          ) : paginatedProfiles.length > 0 ? (
            <div className="flex flex-col gap-6">
              <ProfileList
                profiles={paginatedProfiles}
                platform={platform}
                searchQuery={searchQuery}
                onProfileClick={(username) => console.log("Detail view:", username)}
              />

              {/* Lazy Load controller button */}
              {visibleCount < filtered.length && (
                <button
                  onClick={() => setVisibleCount(prev => Math.min(prev + 10, 100))}
                  className="w-full py-3 rounded-2xl border border-dashed border-gray-300 dark:border-gray-800 hover:border-indigo-500 hover:text-indigo-500 dark:hover:border-indigo-400 dark:hover:text-indigo-400 text-xs font-bold text-gray-500 transition-colors cursor-pointer animate-fade-in"
                >
                  Load More Profiles (10 by 10)
                </button>
              )}
            </div>
          ) : (
            // Search Not Found / Fallback to Apify Scraper Card
            <div className="glass rounded-3xl p-8 border border-white/20 dark:border-gray-800/40 text-center flex flex-col items-center gap-4 animate-scale-in relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white text-center">
                  No local database matches for "{searchQuery}"
                </h4>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-sm text-center">
                  This profile hasn't been scraped yet. You can query Apify to fetch and cache it live now.
                </p>
              </div>

              <button
                onClick={handleImportLive}
                disabled={scraping}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all cursor-pointer flex items-center gap-2"
              >
                {scraping ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Fetch @{searchQuery} via Apify Scraper</span>
                )}
              </button>
            </div>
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
