import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfileSummary } from "@/types";

interface InfluencerState {
  selectedInfluencers: UserProfileSummary[];
  addInfluencer: (profile: UserProfileSummary) => void;
  removeInfluencer: (userId: string) => void;
  clearList: () => void;
}

export const useInfluencerStore = create<InfluencerState>()(
  persist(
    (set) => ({
      selectedInfluencers: [],
      addInfluencer: (profile) =>
        set((state) => {
          const exists = state.selectedInfluencers.some((p) => p.user_id === profile.user_id);
          if (exists) return state;
          return { selectedInfluencers: [...state.selectedInfluencers, profile] };
        }),
      removeInfluencer: (userId) =>
        set((state) => ({
          selectedInfluencers: state.selectedInfluencers.filter((p) => p.user_id !== userId),
        })),
      clearList: () => set({ selectedInfluencers: [] }),
    }),
    {
      name: "wobb-campaign-storage",
    }
  )
);
