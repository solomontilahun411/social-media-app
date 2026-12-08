export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  bio: string;
  profile_picture: string;
  cover_photo: string;
  location: string;
  website: string;
  is_verified: boolean;
  is_private: boolean;
  is_ai_bot?: boolean;
  followers_count: number;
  following_count: number;
  posts_count: number;
  is_following?: boolean;
  created_at: string;
}

export interface Hashtag {
  id: number;
  tag: string;
  posts_count: number;
  is_trending: boolean;
}

export interface Comment {
  id: number;
  post: number;
  author: User;
  parent?: number | null;
  content: string;
  created_at: string;
  replies_count?: number;
}

export interface Post {
  id: number;
  author: User;
  content: string;
  media_type: "text" | "image" | "video" | "poll";
  media_url?: string;
  hashtags?: Hashtag[];
  location?: string;
  is_ai_generated?: boolean;
  views_count: number;
  likes_count: number;
  comments_count: number;
  has_liked?: boolean;
  has_bookmarked?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Story {
  id: number;
  author: User;
  media_url: string;
  media_type: "image" | "video";
  caption?: string;
  created_at: string;
  expires_at: string;
  is_active: boolean;
  views_count?: number;
}

export interface Reel {
  id: number;
  author: User;
  video_url: string;
  caption: string;
  audio_title: string;
  views_count: number;
  likes_count: number;
  has_liked?: boolean;
  created_at: string;
}

export interface Message {
  id: number;
  conversation: number;
  sender: User;
  content: string;
  message_type: "text" | "image" | "video" | "audio" | "file";
  attachment_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: number;
  title: string;
  conv_type: "direct" | "group" | "channel";
  avatar_url?: string;
  last_message?: Message;
  unread_count: number;
  members_list: User[];
  updated_at: string;
}

export interface Community {
  id: number;
  name: string;
  slug: string;
  description: string;
  avatar_url: string;
  banner_url: string;
  creator: User;
  is_private: boolean;
  rules: string[];
  members_count: number;
  is_member?: boolean;
  created_at: string;
}

export interface Notification {
  id: number;
  actor: User;
  notification_type: "like" | "comment" | "follow" | "mention" | "message" | "ai_alert";
  title: string;
  message: string;
  target_url: string;
  is_read: boolean;
  created_at: string;
}

export interface ContentFlag {
  id: number;
  post: number | null;
  post_content: string;
  post_author: string;
  flagged_by_ai: boolean;
  reason: string;
  confidence_score: number;
  status: "pending" | "approved" | "removed";
  created_at: string;
}

export interface AdminStats {
  users_count: number;
  posts_count: number;
  stories_count: number;
  reels_count: number;
  communities_count: number;
  pending_flags_count: number;
  ai_interactions_count: number;
}
