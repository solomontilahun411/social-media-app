"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@/types";
import { mockCurrentUser, mockUsers } from "@/lib/mockData";

interface AuthContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  allUsers: User[];
  isDarkMode: boolean;
  toggleTheme: () => void;
  switchDemoUser: (username: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(mockCurrentUser);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const switchDemoUser = (username: string) => {
    const found = mockUsers.find((u) => u.username === username);
    if (found) {
      setCurrentUser(found);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        allUsers: mockUsers,
        isDarkMode,
        toggleTheme,
        switchDemoUser,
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
