import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfileSummary } from "@/types";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api";

interface InfluencerState {
  selectedInfluencers: UserProfileSummary[];
  currentUser: string | null;
  token: string | null;
  authModalOpen: boolean;
  
  // Auth Actions
  loginUser: (username: string, token: string) => Promise<void>;
  logoutUser: () => void;
  setAuthModalOpen: (open: boolean) => void;

  // Selection Actions
  addInfluencer: (profile: UserProfileSummary) => Promise<void>;
  removeInfluencer: (userId: string) => Promise<void>;
  clearList: () => void;
  fetchUserCampaigns: () => Promise<void>;
}

export const useInfluencerStore = create<InfluencerState>()(
  persist(
    (set, get) => ({
      selectedInfluencers: [],
      currentUser: null,
      token: null,
      authModalOpen: false,

      loginUser: async (username, token) => {
        set({ currentUser: username, token });
        // Fetch and sync campaign selections from SQLite db
        await get().fetchUserCampaigns();
      },

      logoutUser: () => {
        set({ currentUser: null, token: null, selectedInfluencers: [] });
      },

      setAuthModalOpen: (open) => set({ authModalOpen: open }),

      addInfluencer: async (profile) => {
        const { token } = get();
        // Optimistic local state update
        set((state) => {
          const exists = state.selectedInfluencers.some((p) => p.user_id === profile.user_id);
          if (exists) return state;
          return { selectedInfluencers: [...state.selectedInfluencers, profile] };
        });

        // Write-through to SQLite backend database if authenticated
        if (token) {
          try {
            const res = await fetch(`${API_BASE_URL}/campaign/add`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ influencer: profile }),
            });
            if (!res.ok) {
              console.error("Failed to sync campaign addition with server.");
            }
          } catch (err) {
            console.error("Sync connection error:", err);
          }
        }
      },

      removeInfluencer: async (userId) => {
        const { token } = get();
        // Optimistic local state update
        set((state) => ({
          selectedInfluencers: state.selectedInfluencers.filter((p) => p.user_id !== userId),
        }));

        // Write-through to SQLite backend database if authenticated
        if (token) {
          try {
            const res = await fetch(`${API_BASE_URL}/campaign/remove/${userId}`, {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
            if (!res.ok) {
              console.error("Failed to sync campaign deletion with server.");
            }
          } catch (err) {
            console.error("Sync connection error:", err);
          }
        }
      },

      clearList: () => {
        set({ selectedInfluencers: [] });
      },

      fetchUserCampaigns: async () => {
        const { token } = get();
        if (!token) return;

        try {
          const res = await fetch(`${API_BASE_URL}/campaign`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.success && Array.isArray(data.list)) {
              set({ selectedInfluencers: data.list });
            }
          }
        } catch (err) {
          console.error("Failed to pull campaigns from backend:", err);
        }
      },
    }),
    {
      name: "wobb-campaign-storage",
      // Persist auth credentials and locally cached selected influencers
      partialize: (state) => ({
        currentUser: state.currentUser,
        token: state.token,
        selectedInfluencers: state.selectedInfluencers,
      }),
    }
  )
);
