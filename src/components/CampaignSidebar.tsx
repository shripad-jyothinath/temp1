import { useInfluencerStore } from "@/store/useInfluencerStore";
import { formatFollowers } from "@/utils/formatters";
import { Users, TrendingUp, Layers, X, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

// Mini brand SVGs
const PlatformIconSmall = {
  instagram: (
    <svg className="w-3.5 h-3.5 text-pink-500 fill-current" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  ),
  youtube: (
    <svg className="w-3.5 h-3.5 text-red-600 fill-current" viewBox="0 0 24 24">
      <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11C4.482 20.455 12 20.455 12 20.455s7.518 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  tiktok: (
    <svg className="w-3.5 h-3.5 text-gray-900 dark:text-gray-200 fill-current" viewBox="0 0 24 24">
      <path d="M12.525.02c1.31-.03 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.99-1.72-.08-.07-.15-.15-.22-.23v6.56c0 1.98-.45 4.02-1.8 5.48-1.46 1.58-3.76 2.37-5.91 2.08-2.6-.35-4.89-2.32-5.46-4.89-.74-3.37 1.05-7.1 4.5-7.78.69-.14 1.4-.15 2.11-.08v4.05c-1-.2-2.1.1-2.73.93-.68.89-.53 2.25.33 2.97.83.69 2.13.56 2.8-.31.28-.37.42-.83.41-1.3V.02z" />
    </svg>
  ),
};

export function CampaignSidebar() {
  const { selectedInfluencers, removeInfluencer, clearList } = useInfluencerStore();

  // Metrics calculation
  const totalReach = selectedInfluencers.reduce((sum, p) => sum + p.followers, 0);

  const erProfiles = selectedInfluencers.filter((p) => p.engagement_rate !== undefined);
  const avgER = erProfiles.length > 0
    ? erProfiles.reduce((sum, p) => sum + (p.engagement_rate || 0), 0) / erProfiles.length
    : 0;

  // Platform count
  const platformCounts = selectedInfluencers.reduce((acc, p) => {
    if (p.platform) {
      acc[p.platform] = (acc[p.platform] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <aside className="glass header-accent rounded-3xl p-5 w-full flex flex-col h-fit select-none animate-slide-in-right">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-500" />
          Campaign Builder
        </h3>
        {selectedInfluencers.length > 0 && (
          <button
            onClick={clearList}
            className="text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {selectedInfluencers.length === 0 ? (
        <div className="py-10 px-4 border border-dashed border-gray-200 dark:border-gray-800 rounded-xl text-center flex flex-col items-center justify-center animate-scale-in">
          <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5 animate-gentle-pulse" />
          </div>
          <p className="text-sm text-gray-900 dark:text-white font-extrabold">No creators selected</p>
          <p className="text-xs text-gray-400 mt-1 max-w-[200px] leading-normal">
            Click "Add to List" on creator cards to start building your campaign list.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Metrics summary */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150 dark:border-gray-800/60 p-3 rounded-xl text-left metric-glow transition-all duration-300">
              <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                Est. Reach
              </span>
              <span className="font-extrabold text-sm text-gray-900 dark:text-white block mt-0.5">
                {formatFollowers(totalReach)}
              </span>
            </div>
            <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150 dark:border-gray-800/60 p-3 rounded-xl text-left metric-glow transition-all duration-300">
              <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                Avg. Eng. Rate
              </span>
              <span className="font-extrabold text-sm text-gray-900 dark:text-white block mt-0.5">
                {(avgER * 100).toFixed(2)}%
              </span>
            </div>
          </div>

          {/* Platform breakdown */}
          <div className="flex flex-wrap gap-1.5 py-1.5 border-y border-gray-100 dark:border-gray-800/80">
            {Object.entries(platformCounts).map(([platform, count]) => (
              <span
                key={platform}
                className="flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 capitalize border border-gray-150 dark:border-gray-750"
              >
                {PlatformIconSmall[platform as keyof typeof PlatformIconSmall]}
                <span>{count}</span>
              </span>
            ))}
          </div>

          {/* List of creators */}
          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {selectedInfluencers.map((creator) => (
              <div
                key={creator.user_id}
                className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/40 dark:bg-gray-950/20 border border-gray-100/50 dark:border-gray-800/40 hover:border-gray-200 dark:hover:border-gray-850 hover:bg-white/80 dark:hover:bg-gray-900/50 transition-all duration-200 group animate-slide-up"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={creator.picture}
                    alt={creator.username}
                    className="w-8 h-8 rounded-full border border-gray-100 dark:border-gray-800 object-cover"
                  />
                  <div className="text-left min-w-0">
                    <Link
                      to={`/profile/${creator.username}?platform=${creator.platform || "unknown"}`}
                      className="font-bold text-xs text-gray-900 dark:text-white hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors truncate block"
                    >
                      @{creator.username}
                    </Link>
                    <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">
                      {formatFollowers(creator.followers)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => removeInfluencer(creator.user_id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  title="Remove"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
