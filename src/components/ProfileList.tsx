import type { Platform, UserProfileSummary } from "@/types";
import { ProfileCard } from "./ProfileCard";
import { Search } from "lucide-react";

interface ProfileListProps {
  profiles: UserProfileSummary[];
  platform: Platform;
  searchQuery: string;
  onProfileClick: (username: string) => void;
}

export function ProfileList({
  profiles,
  platform,
  searchQuery,
  onProfileClick,
}: ProfileListProps) {
  return (
    <div className="w-full flex flex-col gap-3">
      {profiles.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center flex flex-col items-center justify-center animate-scale-in">
          <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-full text-gray-400 mb-4">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">No profiles found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
            We couldn't find any creators matching "{searchQuery}" on this platform. Try another query or switch tabs.
          </p>
        </div>
      ) : (
        profiles.map((profile, index) => (
          <ProfileCard
            key={profile.user_id}
            profile={profile}
            platform={platform}
            searchQuery={searchQuery}
            onProfileClick={onProfileClick}
            index={index}
          />
        ))
      )}
    </div>
  );
}
