"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Community, Conversation, Notification, Post, Story } from "@/types";
import {
  mockCommunities,
  mockConversations,
  mockNotifications,
  mockPosts,
  mockStories,
} from "@/lib/mockData";
import {
  createCommunityApi,
  createPostApi,
  createStoryApi,
  deletePostApi,
  fetchCommunitiesApi,
  fetchConversationsApi,
  fetchFeedPosts,
  fetchNotificationsApi,
  fetchStoriesApi,
  getWsBaseUrl,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  toggleBookmarkPostApi,
  toggleJoinCommunityApi,
  toggleLikePostApi,
  updatePostApi,
} from "@/lib/api";
import { extractHashtagsFromText } from "@/lib/formatters";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

interface AppDataContextType {
  posts: Post[];
  isLoadingPosts: boolean;
  dataSource: "api" | "mock";
  stories: Story[];
  communities: Community[];
  notifications: Notification[];
  conversations: Conversation[];
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  refreshFeed: (tab?: "forYou" | "following" | "trending") => Promise<void>;
  createPost: (payload: {
    content: string;
    media_url?: string;
    media_type?: "text" | "image" | "video" | "poll";
    location?: string;
    is_ai_generated?: boolean;
  }) => Promise<Post>;
  deletePost: (postId: number) => Promise<boolean>;
  updatePost: (postId: number, patch: { content: string; location?: string }) => Promise<boolean>;
  togglePostLike: (postId: number) => Promise<void>;
  togglePostBookmark: (postId: number) => Promise<void>;
  incrementPostCommentsCount: (postId: number) => void;
  createStory: (payload: { media_url: string; caption?: string }) => Promise<Story>;
  toggleCommunityJoin: (slug: string) => Promise<void>;
  createCommunity: (payload: {
    name: string;
    description: string;
    is_private?: boolean;
    avatar_url?: string;
    banner_url?: string;
  }) => Promise<Community>;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [isLoadingPosts, setIsLoadingPosts] = useState<boolean>(true);
  const [dataSource, setDataSource] = useState<"api" | "mock">("mock");
  const [stories, setStories] = useState<Story[]>(mockStories);
  const [communities, setCommunities] = useState<Community[]>(mockCommunities);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);

  const refreshFeed = useCallback(async (tab: "forYou" | "following" | "trending" = "forYou") => {
    setIsLoadingPosts(true);
    const { posts: loaded, source } = await fetchFeedPosts({ tab });
    setDataSource(source);
    if (source === "api") {
      setPosts(loaded);
    } else if (tab === "trending") {
      setPosts([...mockPosts].sort((a, b) => b.likes_count - a.likes_count));
    } else if (tab === "following") {
      const following = mockPosts.filter(
        (p) => p.author.is_following || p.author.username === currentUser.username
      );
      setPosts(following.length > 0 ? following : mockPosts);
    } else {
      setPosts(mockPosts);
    }
    setIsLoadingPosts(false);
  }, [currentUser.username]);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      await refreshFeed("forYou");

      const [remoteStories, remoteComms] = await Promise.all([
        fetchStoriesApi(),
        fetchCommunitiesApi(),
      ]);
      if (!active) return;
      if (remoteStories && remoteStories.length > 0) setStories(remoteStories);
      if (remoteComms && remoteComms.length > 0) setCommunities(remoteComms);

      if (isAuthenticated) {
        const [remoteNotifs, remoteConvs] = await Promise.all([
          fetchNotificationsApi(),
          fetchConversationsApi(),
        ]);
        if (!active) return;
        if (remoteNotifs) setNotifications(remoteNotifs);
        if (remoteConvs && remoteConvs.length > 0) setConversations(remoteConvs);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [isAuthenticated, refreshFeed]);

  // Real-time notification WebSocket listener
  useEffect(() => {
    if (!isAuthenticated || !currentUser?.id) return;
    const wsBase = getWsBaseUrl();
    if (!wsBase) return;

    const socket = new WebSocket(`${wsBase}/ws/notifications/${currentUser.id}/`);
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.type === "notification" && data.notification) {
          const incoming = data.notification as Notification;
          setNotifications((prev) =>
            prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev]
          );
          showToast(incoming.title, "info");
        }
      } catch {
        // Ignore malformed payloads
      }
    };
    return () => {
      socket.close();
    };
  }, [isAuthenticated, currentUser?.id, showToast]);

  const createPost = useCallback(
    async (payload: {
      content: string;
      media_url?: string;
      media_type?: "text" | "image" | "video" | "poll";
      location?: string;
      is_ai_generated?: boolean;
    }) => {
      if (isAuthenticated) {
        const created = await createPostApi(payload);
        if (created) {
          setPosts((prev) => [created, ...prev]);
          return created;
        }
      }
      const tags = extractHashtagsFromText(payload.content).map((tag, idx) => ({
        id: Date.now() + idx,
        tag,
        posts_count: 1,
        is_trending: false,
      }));
      const localPost: Post = {
        id: Date.now(),
        author: currentUser,
        content: payload.content,
        media_type: payload.media_type || (payload.media_url ? "image" : "text"),
        media_url: payload.media_url,
        location: payload.location,
        is_ai_generated: payload.is_ai_generated,
        hashtags: tags,
        likes_count: 0,
        comments_count: 0,
        views_count: 1,
        has_liked: false,
        has_bookmarked: false,
        created_at: new Date().toISOString(),
      };
      setPosts((prev) => [localPost, ...prev]);
      return localPost;
    },
    [currentUser, isAuthenticated]
  );

  const deletePost = useCallback(
    async (postId: number) => {
      if (isAuthenticated) {
        const ok = await deletePostApi(postId);
        if (!ok) return false;
      }
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      return true;
    },
    [isAuthenticated]
  );

  const updatePost = useCallback(
    async (postId: number, patch: { content: string; location?: string }) => {
      if (isAuthenticated) {
        const updated = await updatePostApi(postId, patch);
        if (updated) {
          setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
          return true;
        }
      }
      const tags = extractHashtagsFromText(patch.content).map((tag, idx) => ({
        id: Date.now() + idx,
        tag,
        posts_count: 1,
        is_trending: false,
      }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                content: patch.content,
                location: patch.location ?? p.location,
                hashtags: tags,
                updated_at: new Date().toISOString(),
              }
            : p
        )
      );
      return true;
    },
    [isAuthenticated]
  );

  const togglePostLike = useCallback(
    async (postId: number) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                has_liked: !p.has_liked,
                likes_count: Math.max(0, p.likes_count + (p.has_liked ? -1 : 1)),
              }
            : p
        )
      );
      if (isAuthenticated) {
        const res = await toggleLikePostApi(postId);
        if (res) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? { ...p, has_liked: res.liked, likes_count: res.likes_count }
                : p
            )
          );
        }
      }
    },
    [isAuthenticated]
  );

  const togglePostBookmark = useCallback(
    async (postId: number) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, has_bookmarked: !p.has_bookmarked } : p
        )
      );
      if (isAuthenticated) {
        const res = await toggleBookmarkPostApi(postId);
        if (res) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === postId ? { ...p, has_bookmarked: res.bookmarked } : p
            )
          );
        }
      }
    },
    [isAuthenticated]
  );

  const incrementPostCommentsCount = useCallback((postId: number) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p
      )
    );
  }, []);

  const createStory = useCallback(
    async (payload: { media_url: string; caption?: string }) => {
      if (isAuthenticated) {
        const created = await createStoryApi({ ...payload, media_type: "image" });
        if (created) {
          setStories((prev) => [created, ...prev]);
          return created;
        }
      }
      const localStory: Story = {
        id: Date.now(),
        author: currentUser,
        media_url: payload.media_url,
        media_type: "image",
        caption: payload.caption,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 86400000).toISOString(),
        is_active: true,
      };
      setStories((prev) => [localStory, ...prev]);
      return localStory;
    },
    [currentUser, isAuthenticated]
  );

  const toggleCommunityJoin = useCallback(
    async (slug: string) => {
      setCommunities((prev) =>
        prev.map((c) =>
          c.slug === slug
            ? {
                ...c,
                is_member: !c.is_member,
                members_count: Math.max(0, c.members_count + (c.is_member ? -1 : 1)),
              }
            : c
        )
      );
      if (isAuthenticated) {
        const res = await toggleJoinCommunityApi(slug);
        if (res) {
          setCommunities((prev) =>
            prev.map((c) =>
              c.slug === slug
                ? { ...c, is_member: res.joined, members_count: res.members_count }
                : c
            )
          );
        }
      }
    },
    [isAuthenticated]
  );

  const createCommunity = useCallback(
    async (payload: {
      name: string;
      description: string;
      is_private?: boolean;
      avatar_url?: string;
      banner_url?: string;
    }) => {
      if (isAuthenticated) {
        const created = await createCommunityApi(payload);
        if (created) {
          setCommunities((prev) => [created, ...prev]);
          return created;
        }
      }
      const slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const localComm: Community = {
        id: Date.now(),
        name: payload.name,
        slug: slug || `hub-${Date.now()}`,
        description: payload.description,
        avatar_url:
          payload.avatar_url ||
          "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80",
        banner_url:
          payload.banner_url ||
          "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
        creator: currentUser,
        is_private: Boolean(payload.is_private),
        rules: ["Be respectful", "Share clean code", "No spam"],
        members_count: 1,
        is_member: true,
        created_at: new Date().toISOString(),
      };
      setCommunities((prev) => [localComm, ...prev]);
      return localComm;
    },
    [currentUser, isAuthenticated]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (isAuthenticated) {
      await markAllNotificationsReadApi();
    }
  }, [isAuthenticated]);

  const markNotificationRead = useCallback(
    async (id: number) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      if (isAuthenticated) {
        await markNotificationReadApi(id);
      }
    },
    [isAuthenticated]
  );

  const unreadNotificationsCount = notifications.filter((n) => !n.is_read).length;
  const unreadMessagesCount = conversations.reduce(
    (sum, c) => sum + (c.unread_count || 0),
    0
  );

  return (
    <AppDataContext.Provider
      value={{
        posts,
        isLoadingPosts,
        dataSource,
        stories,
        communities,
        notifications,
        conversations,
        unreadNotificationsCount,
        unreadMessagesCount,
        refreshFeed,
        createPost,
        deletePost,
        updatePost,
        togglePostLike,
        togglePostBookmark,
        incrementPostCommentsCount,
        createStory,
        toggleCommunityJoin,
        createCommunity,
        markAllNotificationsRead,
        markNotificationRead,
        setConversations,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return ctx;
};
