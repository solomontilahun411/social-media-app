"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User } from "@/types";
import { mockCurrentUser, mockUsers } from "@/lib/mockData";
import {
  clearAuthTokens,
  fetchCurrentUser,
  getAccessToken,
  loginWithCredentials,
  registerAccount,
  searchUsers,
  setAuthTokens,
  toggleFollowUser,
  updateCurrentUser,
} from "@/lib/api";

interface AuthContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  allUsers: User[];
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  authMode: "jwt" | "demo";
  isDarkMode: boolean;
  toggleTheme: () => void;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    username: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  switchDemoUser: (username: string) => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<boolean>;
  toggleFollow: (username: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const THEME_KEY = "socialsphere_theme";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(mockCurrentUser);
  const [allUsers, setAllUsers] = useState<User[]>(mockUsers);
  const [authMode, setAuthMode] = useState<"jwt" | "demo">("demo");
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light") {
      setIsDarkMode(false);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem(THEME_KEY, "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem(THEME_KEY, "light");
    }
  }, [isDarkMode]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      const token = getAccessToken();
      if (token) {
        const me = await fetchCurrentUser();
        if (active && me) {
          setCurrentUser(me);
          setAuthMode("jwt");
        } else if (active) {
          clearAuthTokens();
        }
      }
      const users = await searchUsers("");
      if (active && users.length > 0) {
        setAllUsers(users);
      }
      if (active) setIsLoadingAuth(false);
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const { data, error } = await loginWithCredentials(identifier, password);
    if (data) {
      setAuthTokens(data.access, data.refresh);
      setCurrentUser(data.user);
      setAuthMode("jwt");
      const users = await searchUsers("");
      if (users.length > 0) setAllUsers(users);
      return { ok: true };
    }
    // Offline/demo fallback when user matches seeded demo credentials
    const demoMatch = mockUsers.find(
      (u) =>
        u.username.toLowerCase() === identifier.toLowerCase() ||
        u.email.toLowerCase() === identifier.toLowerCase()
    );
    if (demoMatch && error?.includes("Unable to reach")) {
      setCurrentUser(demoMatch);
      setAuthMode("demo");
      return { ok: true };
    }
    return { ok: false, error: error || "Invalid credentials." };
  }, []);

  const register = useCallback(
    async (payload: {
      username: string;
      email: string;
      password: string;
      first_name?: string;
      last_name?: string;
    }) => {
      const { data, error } = await registerAccount(payload);
      if (data) {
        setAuthTokens(data.access, data.refresh);
        setCurrentUser(data.user);
        setAuthMode("jwt");
        setAllUsers((prev) => [data.user, ...prev.filter((u) => u.username !== data.user.username)]);
        return { ok: true };
      }
      if (error?.includes("Unable to reach")) {
        const localUser: User = {
          ...mockCurrentUser,
          id: Date.now(),
          username: payload.username,
          email: payload.email,
          first_name: payload.first_name || payload.username,
          last_name: payload.last_name || "",
          bio: "New member on SocialSphere AI",
          followers_count: 0,
          following_count: 0,
          posts_count: 0,
          is_verified: false,
          created_at: new Date().toISOString(),
        };
        setCurrentUser(localUser);
        setAllUsers((prev) => [localUser, ...prev]);
        setAuthMode("demo");
        return { ok: true };
      }
      return { ok: false, error: error || "Registration failed." };
    },
    []
  );

  const logout = useCallback(() => {
    clearAuthTokens();
    setAuthMode("demo");
    setCurrentUser(mockCurrentUser);
  }, []);

  const switchDemoUser = useCallback(async (username: string) => {
    const res = await loginWithCredentials(username, "Solomon123!");
    if (res.data) {
      setAuthTokens(res.data.access, res.data.refresh);
      setCurrentUser(res.data.user);
      setAuthMode("jwt");
      const users = await searchUsers("");
      if (users.length > 0) setAllUsers(users);
      return;
    }
    const found =
      allUsers.find((u) => u.username === username) ||
      mockUsers.find((u) => u.username === username);
    if (found) {
      clearAuthTokens();
      setAuthMode("demo");
      setCurrentUser(found);
    }
  }, [allUsers]);

  const updateProfile = useCallback(
    async (patch: Partial<User>) => {
      if (authMode === "jwt") {
        const updated = await updateCurrentUser(patch);
        if (updated) {
          setCurrentUser(updated);
          setAllUsers((prev) =>
            prev.map((u) => (u.username === updated.username ? updated : u))
          );
          return true;
        }
      }
      const nextUser = { ...currentUser, ...patch };
      setCurrentUser(nextUser);
      setAllUsers((prev) =>
        prev.map((u) => (u.username === nextUser.username ? nextUser : u))
      );
      return true;
    },
    [authMode, currentUser]
  );

  const toggleFollow = useCallback(
    async (username: string) => {
      if (authMode === "jwt") {
        const res = await toggleFollowUser(username);
        if (res) {
          setAllUsers((prev) =>
            prev.map((u) =>
              u.username === username
                ? {
                    ...u,
                    is_following: res.is_following,
                    followers_count: res.followers_count ?? u.followers_count,
                  }
                : u
            )
          );
          setCurrentUser((prev) => ({
            ...prev,
            following_count: Math.max(
              0,
              prev.following_count + (res.is_following ? 1 : -1)
            ),
          }));
          return res.is_following;
        }
      }
      let nextState = false;
      setAllUsers((prev) =>
        prev.map((u) => {
          if (u.username !== username) return u;
          nextState = !u.is_following;
          return {
            ...u,
            is_following: nextState,
            followers_count: Math.max(0, u.followers_count + (nextState ? 1 : -1)),
          };
        })
      );
      return nextState;
    },
    [authMode]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        allUsers,
        isAuthenticated: authMode === "jwt",
        isLoadingAuth,
        authMode,
        isDarkMode,
        toggleTheme,
        login,
        register,
        logout,
        switchDemoUser,
        updateProfile,
        toggleFollow,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
