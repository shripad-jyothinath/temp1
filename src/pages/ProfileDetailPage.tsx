import { Link, useParams, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import type { FullUserProfile } from "@/types";
import { formatEngagementRate, formatFollowers } from "@/utils/formatters";
import { useInfluencerStore } from "@/store/useInfluencerStore";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { toast } from "sonner";
import { 
  ArrowLeft, Plus, Check, Trash2, MapPin, 
  Heart, MessageCircle, Eye, User, Compass
} from "lucide-react";

// Platform colors for details page accents
const PlatformColors = {
  instagram: "text-pink-500 bg-pink-50 dark:bg-pink-950/20 border-pink-100 dark:border-pink-900/30",
  youtube: "text-red-600 bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/30",
  tiktok: "text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900/30 border-gray-100 dark:border-gray-800/30",
  unknown: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30"
};

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const platformParam = searchParams.get("platform") || "unknown";
  const platformKey = (platformParam === "instagram" || platformParam === "youtube" || platformParam === "tiktok" || platformParam === "unknown")
    ? platformParam
    : "unknown";
  const platform = (platformKey !== "unknown") ? platformKey : undefined;
  
  // TanStack Query client-side cache-first detail fetch
  const { data: profileData, isLoading, isError, error } = useQuery({
    queryKey: ["profile", username, platform],
    queryFn: () => api.fetchProfileDetails(username!, platform),
    enabled: !!username,
    staleTime: 5 * 60 * 1000, // Keep data fresh for 5 minutes
    gcTime: 10 * 60 * 1000,   // Cache data in memory for 10 minutes
  });

  const { selectedInfluencers, addInfluencer, removeInfluencer, token, setAuthModalOpen } = useInfluencerStore();

  if (!username) {
    return (
      <Layout>
        <div className="glass rounded-2xl p-8 text-center max-w-md mx-auto my-8 animate-scale-in">
          <p className="text-red-500 font-bold mb-4">Invalid profile username.</p>
          <Link to="/" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer">
            Go back to search
          </Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout title={`@${username}`}>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-400 font-medium text-sm animate-pulse">Loading creator intelligence...</p>
        </div>
      </Layout>
    );
  }

  if (isError || !profileData) {
    return (
      <Layout title={`@${username}`}>
        <div className="glass rounded-2xl p-8 text-center max-w-md mx-auto my-8 animate-scale-in">
          <p className="text-red-500 font-bold mb-4">
            {error instanceof Error ? error.message : `Could not retrieve details for @${username}.`}
          </p>
          <Link to="/" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer">
            Back to search
          </Link>
        </div>
      </Layout>
    );
  }

  const user: FullUserProfile = profileData.data.user_profile;
  const isSelected = selectedInfluencers.some((p) => p.user_id === user.user_id);

  const handleAddRemove = () => {
    if (isSelected) {
      removeInfluencer(user.user_id);
      toast.info(`Removed @${user.username} from campaign.`);
    } else {
      if (!token) {
        setAuthModalOpen(true);
        toast.info("Please sign in or sign up to add creators to your campaign.");
        return;
      }
      addInfluencer({
        user_id: user.user_id,
        username: user.username,
        url: user.url,
        picture: user.picture,
        fullname: user.fullname,
        is_verified: user.is_verified,
        followers: user.followers,
        engagement_rate: user.engagement_rate,
        platform
      });
      toast.success(`Added @${user.username} to campaign.`);
    }
  };

  // Safe access helper for audience demographics
  const audienceFollowers = profileData.data.audience_followers?.data;
  const audienceGenders = audienceFollowers?.audience_genders || [];
  const audienceAges = audienceFollowers?.audience_ages || [];
  const audienceCountries = audienceFollowers?.audience_geo?.countries || [];
  
  const maleSplit = audienceGenders.find((g) => g.code === "MALE")?.weight || 0.5;
  const femaleSplit = audienceGenders.find((g) => g.code === "FEMALE")?.weight || 0.5;

  const topPosts = profileData.data.top_posts || [];
  const similarCreators = profileData.data.similar_users || [];

  return (
    <Layout>
      {/* Back button link */}
      <div className="mb-6 animate-slide-down">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-indigo-500 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full">
        
        {/* LEFT COLUMN: Main Info & Stats */}
        <div className="lg:col-span-2 flex flex-col gap-6 w-full">
          
          {/* Header Card */}
          <div className="glass rounded-3xl p-6 md:p-8 text-left relative overflow-hidden animate-slide-up stagger-1">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
              
              <div className="flex gap-4 md:gap-6 items-center min-w-0">
                <img
                  src={user.picture}
                  alt={user.fullname}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-gray-150 dark:border-gray-800 object-cover shadow-sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white truncate m-0 leading-tight">
                      @{user.username}
                    </h2>
                    <VerifiedBadge verified={user.is_verified} />
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border capitalize ${PlatformColors[platformKey]}`}>
                      {platformKey}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mt-1">{user.fullname}</p>
                  
                  {user.geo?.country && (
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{user.geo.country.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto">
                <button
                  onClick={handleAddRemove}
                  className={`flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border text-sm font-bold w-full md:w-44 shadow-sm select-none transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/40 group/btn"
                      : "bg-indigo-600 text-white border-transparent hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/10 active:scale-95"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4 group-hover/btn:hidden" />
                      <Trash2 className="w-4 h-4 hidden group-hover/btn:inline" />
                      <span className="group-hover/btn:hidden">Selected</span>
                      <span className="hidden group-hover/btn:inline">Remove</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add to Campaign</span>
                    </>
                  )}
                </button>

                {user.url && (
                  <a
                    href={user.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950/40 text-gray-700 dark:text-gray-300 text-sm font-bold w-full md:w-44 hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-all duration-200 cursor-pointer"
                  >
                    <span>View Profile</span>
                  </a>
                )}
              </div>

            </div>

            {user.description && (
              <div className="mt-6 pt-5 border-t border-gray-150 dark:border-gray-800/80">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Biography</h4>
                <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 font-medium">
                  {user.description}
                </p>
              </div>
            )}
          </div>

          {/* Performance Metrics Cards */}
          <div className="animate-slide-up stagger-2">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4 px-1">Performance Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              
              <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Followers</span>
                <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                  {formatFollowers(user.followers)}
                </span>
              </div>

              <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Engagement Rate</span>
                <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                  {formatEngagementRate(user.engagement_rate)}
                </span>
              </div>

              {user.posts_count !== undefined && (
                <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                  <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Total Posts</span>
                  <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                    {user.posts_count.toLocaleString()}
                  </span>
                </div>
              )}

              {user.engagements !== undefined && (
                <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                  <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Est. Engagements</span>
                  <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                    {formatFollowers(user.engagements)}
                  </span>
                </div>
              )}

              {user.avg_likes !== undefined && (
                <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                  <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Avg. Likes</span>
                  <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                    {formatFollowers(user.avg_likes)}
                  </span>
                </div>
              )}

              {user.avg_comments !== undefined && (
                <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                  <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Avg. Comments</span>
                  <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                    {formatFollowers(user.avg_comments)}
                  </span>
                </div>
              )}

              {user.avg_views !== undefined && user.avg_views > 0 && (
                <div className="glass p-4 rounded-2xl metric-glow transition-all duration-300">
                  <span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">Avg. Views</span>
                  <span className="text-lg md:text-xl font-extrabold text-gray-900 dark:text-white block mt-0.5">
                    {formatFollowers(user.avg_views)}
                  </span>
                </div>
              )}

            </div>
          </div>

          {/* Top Performing Content (Grid) */}
          {topPosts.length > 0 && (
            <div className="animate-slide-up stagger-3">
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4 px-1">Top Performing Content</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topPosts.slice(0, 3).map((post, idx) => (
                  <a
                    key={post.post_id || idx}
                    href={post.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group flex flex-col cursor-pointer"
                  >
                    {/* Thumbnail area with overlay */}
                    <div className="relative aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-900">
                      <img
                        src={post.thumbnail}
                        alt="Post thumbnail"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {/* Dark overlay showing metrics on hover */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4 text-white text-xs font-bold">
                        {post.stat?.views !== undefined && (
                          <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            {formatFollowers(post.stat.views)}
                          </span>
                        )}
                        {post.stat?.likes !== undefined && (
                          <span className="flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 fill-current" />
                            {formatFollowers(post.stat.likes)}
                          </span>
                        )}
                        {post.stat?.comments !== undefined && (
                          <span className="flex items-center gap-1">
                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                            {formatFollowers(post.stat.comments)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-3 text-left flex-1 flex flex-col justify-between">
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 font-medium mb-2 leading-relaxed">
                        {post.text || "No post caption provided."}
                      </p>
                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold border-t border-gray-100 dark:border-gray-800/80 pt-2 uppercase tracking-wider">
                        <span>{post.type || "Post"}</span>
                        <span>
                          {post.created ? new Date(post.created).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : "N/A"}
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Audience Insights & Similar Creators */}
        <div className="flex flex-col gap-6 w-full text-left animate-slide-in-right stagger-2">
          
          {/* Audience Insights Card */}
          {audienceFollowers && (
            <div className="glass rounded-3xl p-6 flex flex-col gap-6">
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-500" />
                  Audience Intelligence
                </h3>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Follower Demographics</span>
              </div>

              {/* Gender Split */}
              <div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-2">Gender Breakdown</span>
                <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  <span className="text-indigo-500">Male {(maleSplit * 100).toFixed(0)}%</span>
                  <span className="text-pink-500">Female {(femaleSplit * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden flex bg-gray-250 dark:bg-gray-800">
                  <div className="bar-gradient-indigo h-full" style={{ width: `${maleSplit * 100}%` }}></div>
                  <div className="bg-gradient-to-r from-pink-500 to-rose-450 h-full flex-1"></div>
                </div>
              </div>

              {/* Age Split */}
              {audienceAges.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-3">Age Distribution</span>
                  <div className="flex flex-col gap-2">
                    {audienceAges.slice(0, 4).map((age) => (
                      <div key={age.code} className="flex items-center gap-3 text-xs font-semibold">
                        <span className="w-10 text-gray-500 text-right">{age.code}</span>
                        <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="bar-gradient-purple h-full rounded-full" 
                            style={{ width: `${age.weight * 100}%` }}
                          ></div>
                        </div>
                        <span className="w-8 text-right text-gray-700 dark:text-gray-300 font-bold">{(age.weight * 100).toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Geo splits */}
              {audienceCountries.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-3">Top Country Geo</span>
                  <div className="flex flex-col gap-2">
                    {audienceCountries.slice(0, 3).map((country) => (
                      <div key={country.code || country.name} className="flex items-center gap-3 text-xs font-semibold">
                        <span className="w-20 text-gray-700 dark:text-gray-300 truncate font-bold">{country.name}</span>
                        <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="bar-gradient-emerald h-full rounded-full" 
                            style={{ width: `${country.weight * 100}%` }}
                          ></div>
                        </div>
                        <span className="w-8 text-right text-gray-700 dark:text-gray-300 font-bold">{(country.weight * 100).toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Similar Creators Card */}
          {similarCreators.length > 0 && (
            <div className="glass rounded-3xl p-6 flex flex-col gap-4">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-500" />
                Similar Creators
              </h3>
              
              <div className="flex flex-col gap-2.5">
                {similarCreators.slice(0, 4).map((creator) => (
                  <Link
                    key={creator.user_id}
                    to={`/profile/${creator.username}?platform=${platform}`}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/40 dark:bg-gray-950/20 border border-gray-100/50 dark:border-gray-850/40 hover:border-indigo-200 dark:hover:border-indigo-900 hover:bg-white/80 dark:hover:bg-gray-900/50 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={creator.picture}
                        alt={creator.username}
                        className="w-9 h-9 rounded-full border border-gray-100 dark:border-gray-800 object-cover"
                      />
                      <div className="text-left min-w-0">
                        <span className="font-bold text-xs text-gray-900 dark:text-white truncate block">
                          @{creator.username}
                        </span>
                        <span className="text-[10px] text-gray-400 font-semibold truncate block">
                          {creator.fullname}
                        </span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 block">
                        {formatFollowers(creator.followers)}
                      </span>
                      <span className="text-[8px] font-extrabold uppercase text-gray-400 tracking-wider">
                        Followers
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </Layout>
  );
}
export default ProfileDetailPage;
