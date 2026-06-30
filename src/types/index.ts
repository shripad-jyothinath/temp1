export type Platform = "instagram" | "youtube" | "tiktok";

export interface UserProfileSummary {
  user_id: string;
  username: string;
  url: string;
  picture: string;
  fullname: string;
  is_verified: boolean;
  followers: number;
  engagements?: number;
  engagement_rate?: number;
  handle?: string;
  avg_views?: number;
  platform?: Platform;
}

export interface SearchAccount {
  account: {
    user_profile: UserProfileSummary;
    audience_source: string;
  };
}

export interface SearchData {
  total: number;
  accounts: SearchAccount[];
}

export interface FullUserProfile extends UserProfileSummary {
  type?: string;
  description?: string;
  is_business?: boolean;
  posts_count?: number;
  avg_likes?: number;
  avg_comments?: number;
  avg_reels_plays?: number;
  gender?: string;
  age_group?: string;
  geo?: {
    country: {
      name: string;
      code: string;
    };
  };
}

export interface DemographicItem {
  code: string;
  weight: number;
}

export interface CountryItem {
  name: string;
  weight: number;
  code: string;
}

export interface AudienceFollowers {
  data: {
    audience_genders?: DemographicItem[];
    audience_ages?: DemographicItem[];
    audience_geo?: {
      countries?: CountryItem[];
    };
  };
}

export interface PostStat {
  likes?: number;
  comments?: number;
  views?: number;
}

export interface TopPost {
  post_id?: string;
  thumbnail: string;
  link: string;
  type?: string;
  text?: string;
  created?: string;
  stat?: PostStat;
}

export interface SimilarUser {
  user_id: string;
  username: string;
  fullname: string;
  picture: string;
  followers: number;
}

export interface ProfileDetailResponse {
  cached?: boolean;
  data: {
    success: boolean;
    user_profile: FullUserProfile;
    audience_followers?: AudienceFollowers;
    top_posts?: TopPost[];
    similar_users?: SimilarUser[];
  };
}
