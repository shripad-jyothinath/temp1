import { useNavigate } from "react-router-dom";
import { Plus, Check, Trash2, ExternalLink } from "lucide-react";
import type { Platform, UserProfileSummary } from "@/types";
import { VerifiedBadge } from "./VerifiedBadge";
import { formatFollowers } from "@/utils/formatters";
import { useInfluencerStore } from "@/store/useInfluencerStore";
import { toast } from "sonner";

interface ProfileCardProps {
  profile: UserProfileSummary;
  platform: Platform;
  searchQuery: string;
  onProfileClick?: (username: string) => void;
  index?: number;
}

// Minimal brand SVGs for overlays
const PlatformMiniBadges = {
  instagram: (
    <div className="absolute -bottom-1.5 -right-1.5 p-1 rounded-full bg-gradient-to-tr from-pink-500 to-yellow-500 text-white shadow-sm border-2 border-white dark:border-gray-900">
      <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    </div>
  ),
  youtube: (
    <div className="absolute -bottom-1.5 -right-1.5 p-1 rounded-full bg-red-600 text-white shadow-sm border-2 border-white dark:border-gray-900">
      <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
        <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11C4.482 20.455 12 20.455 12 20.455s7.518 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    </div>
  ),
  tiktok: (
    <div className="absolute -bottom-1.5 -right-1.5 p-1 rounded-full bg-black text-white shadow-sm border-2 border-white dark:border-gray-900">
      <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
        <path d="M12.525.02c1.31-.03 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.99-1.72-.08-.07-.15-.15-.22-.23v6.56c0 1.98-.45 4.02-1.8 5.48-1.46 1.58-3.76 2.37-5.91 2.08-2.6-.35-4.89-2.32-5.46-4.89-.74-3.37 1.05-7.1 4.5-7.78.69-.14 1.4-.15 2.11-.08v4.05c-1-.2-2.1.1-2.73.93-.68.89-.53 2.25.33 2.97.83.69 2.13.56 2.8-.31.28-.37.42-.83.41-1.3V.02z" />
      </svg>
    </div>
  ),
};

const avatarRingClass: Record<Platform, string> = {
  instagram: "avatar-ring-instagram",
  youtube: "avatar-ring-youtube",
  tiktok: "avatar-ring-tiktok",
};

export function ProfileCard({
  profile,
  platform,
  searchQuery,
  onProfileClick,
  index = 0,
}: ProfileCardProps) {
  const navigate = useNavigate();
  const { selectedInfluencers, addInfluencer, removeInfluencer, token, setAuthModalOpen } = useInfluencerStore();

  const isSelected = selectedInfluencers.some((p) => p.user_id === profile.user_id);

  const handleCardClick = () => {
    if (onProfileClick) onProfileClick(profile.username);
    navigate(`/profile/${profile.username}?platform=${platform}`);
  };

  const handleAddRemove = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering navigation
    if (isSelected) {
      removeInfluencer(profile.user_id);
      toast.info(`Removed @${profile.username} from campaign.`);
    } else {
      if (!token) {
        setAuthModalOpen(true);
        toast.info("Please sign in or sign up to add creators to your campaign.");
        return;
      }
      addInfluencer({ ...profile, platform });
      toast.success(`Added @${profile.username} to campaign.`);
    }
  };

  // Clamp index for stagger class (max 10)
  const staggerClass = `stagger-${Math.min(index + 1, 10)}`;

  return (
    <div
      onClick={handleCardClick}
      className={`glass card-gradient-hover group flex items-center justify-between gap-4 p-4 rounded-2xl cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:bg-white/90 dark:hover:bg-gray-900/80 hover:-translate-y-0.5 transition-all duration-300 w-full animate-slide-up ${staggerClass}`}
      data-search={searchQuery}
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Profile Avatar Container with Badge */}
        <div className="relative flex-shrink-0 select-none">
          <img
            src={profile.picture}
            alt={profile.fullname}
            loading="lazy"
            className={`w-14 h-14 rounded-full object-cover group-hover:scale-105 transition-transform duration-300 ${avatarRingClass[platform]}`}
          />
          {PlatformMiniBadges[platform]}
        </div>

        {/* Text Info */}
        <div className="text-left min-w-0">
          <div className="flex items-center gap-0.5 mb-0.5">
            <span className="font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              @{profile.username}
            </span>
            <VerifiedBadge verified={profile.is_verified} />
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 truncate font-medium">
            {profile.fullname}
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              {formatFollowers(profile.followers)} followers
            </span>
            {profile.engagement_rate !== undefined && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 shadow-sm">
                {(profile.engagement_rate * 100).toFixed(2)}% ER
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={handleAddRemove}
          className={`flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded-xl border select-none transition-all duration-300 ${
            isSelected
              ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/40 group/btn"
              : "bg-indigo-600 text-white border-transparent hover:bg-indigo-700 shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5 group-hover/btn:hidden" />
              <Trash2 className="w-3.5 h-3.5 hidden group-hover/btn:inline" />
              <span className="group-hover/btn:hidden">Selected</span>
              <span className="hidden group-hover/btn:inline">Remove</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Add to List</span>
            </>
          )}
        </button>
        
        {/* Navigation Indicator Icon */}
        <div className="p-2 text-gray-300 dark:text-gray-700 group-hover:text-indigo-400 dark:group-hover:text-indigo-600 transition-colors">
          <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all duration-300" />
        </div>
      </div>
    </div>
  );
}
