"use client";

import React, { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Send,
  Search,
  CheckCheck,
  Plus,
  ArrowLeft,
  X,
  MessageSquarePlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { Conversation, Message } from "@/types";
import {
  fetchConversationMessagesApi,
  getApiBase,
  sendConversationMessageApi,
  startDirectMessageApi,
} from "@/lib/api";
import { formatRelativeTime } from "@/lib/formatters";

function getWsBaseUrl(): string {
  const wsEnv = process.env.NEXT_PUBLIC_WS_URL;
  if (wsEnv) return wsEnv.replace(/\/+$/, "");
  const apiBase = getApiBase();
  if (apiBase) {
    return apiBase.replace(/^http/, "ws").replace(/\/+$/, "");
  }
  return "";
}

export default function MessagesPage() {
  const { currentUser, allUsers, isAuthenticated } = useAuth();
  const { conversations, setConversations } = useAppData();
  const { showToast } = useToast();

  const [activeConvId, setActiveConvId] = useState<number>(conversations[0]?.id || 1);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const [messagesByConv, setMessagesByConv] = useState<Record<number, Message[]>>(() => {
    const seeded: Record<number, Message[]> = {};
    for (const c of conversations) {
      if (c.last_message) {
        seeded[c.id] = [c.last_message];
      }
    }
    return seeded;
  });

  const activeConv: Conversation | undefined =
    conversations.find((c) => c.id === activeConvId) || conversations[0];
  const currentMessages = activeConv ? messagesByConv[activeConv.id] || [] : [];

  useEffect(() => {
    if (!activeConv) return;
    let active = true;
    if (isAuthenticated) {
      fetchConversationMessagesApi(activeConv.id).then((msgs) => {
        if (active && msgs) {
          setMessagesByConv((prev) => ({ ...prev, [activeConv.id]: msgs }));
          setConversations((prev) =>
            prev.map((c) => (c.id === activeConv.id ? { ...c, unread_count: 0 } : c))
          );
        }
      });
    } else if (!messagesByConv[activeConv.id] && activeConv.last_message) {
      setMessagesByConv((prev) => ({
        ...prev,
        [activeConv.id]: [activeConv.last_message!],
      }));
    }
    return () => {
      active = false;
    };
  }, [activeConv?.id, isAuthenticated]);

  useEffect(() => {
    if (!activeConv) return;
    const wsBase = getWsBaseUrl();
    if (!wsBase) return;

    const socket = new WebSocket(`${wsBase}/ws/chat/${activeConv.id}/`);
    wsRef.current = socket;

    socket.onopen = () => setWsConnected(true);
    socket.onclose = () => setWsConnected(false);
    socket.onerror = () => setWsConnected(false);
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (!data.message || data.sender === currentUser.username) return;
        const senderUser =
          activeConv.members_list.find((m) => m.username === data.sender) ||
          allUsers.find((u) => u.username === data.sender) ||
          activeConv.members_list[0] ||
          currentUser;
        const incoming: Message = {
          id: Date.now(),
          conversation: activeConv.id,
          sender: senderUser,
          content: data.message,
          message_type: "text",
          is_read: true,
          created_at: new Date().toISOString(),
        };
        setMessagesByConv((prev) => ({
          ...prev,
          [activeConv.id]: [...(prev[activeConv.id] || []), incoming],
        }));
      } catch {
        // Ignore malformed payloads
      }
    };

    return () => {
      socket.close();
      wsRef.current = null;
      setWsConnected(false);
    };
  }, [activeConv?.id, currentUser.username]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages.length]);

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConvId(conv.id);
    setMobileShowChat(true);
    setConversations((prev) =>
      prev.map((c) => (c.id === conv.id ? { ...c, unread_count: 0 } : c))
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;
    const content = inputText.trim();
    setInputText("");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && wsConnected) {
      wsRef.current.send(
        JSON.stringify({
          message: content,
          sender: currentUser.username,
        })
      );
    }

    let createdMsg: Message = {
      id: Date.now(),
      conversation: activeConv.id,
      sender: currentUser,
      content,
      message_type: "text",
      is_read: true,
      created_at: new Date().toISOString(),
    };

    if (isAuthenticated) {
      const remote = await sendConversationMessageApi(activeConv.id, content);
      if (remote) createdMsg = remote;
    }

    setMessagesByConv((prev) => ({
      ...prev,
      [activeConv.id]: [...(prev[activeConv.id] || []), createdMsg],
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, last_message: createdMsg, updated_at: createdMsg.created_at }
          : c
      )
    );
  };

  const handleStartDM = async (username: string) => {
    setIsNewChatOpen(false);
    const target = allUsers.find((u) => u.username === username);
    if (!target) return;

    if (isAuthenticated) {
      const conv = await startDirectMessageApi(username);
      if (conv) {
        setConversations((prev) =>
          prev.some((c) => c.id === conv.id) ? prev : [conv, ...prev]
        );
        setActiveConvId(conv.id);
        setMobileShowChat(true);
        return;
      }
    }

    const existing = conversations.find(
      (c) =>
        c.conv_type === "direct" &&
        c.members_list.some((m) => m.username === username)
    );
    if (existing) {
      setActiveConvId(existing.id);
      setMobileShowChat(true);
      return;
    }

    const newConv: Conversation = {
      id: Date.now(),
      title: `${target.first_name} ${target.last_name}`,
      conv_type: "direct",
      avatar_url: target.profile_picture,
      unread_count: 0,
      members_list: [currentUser, target],
      updated_at: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newConv.id);
    setMobileShowChat(true);
    showToast(`Started chat with @${username}`, "success");
  };

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout showRightSidebar={false}>
      <div className="h-[calc(100vh-4rem)] md:h-screen flex">
        {/* Left: Chat List */}
        <div
          className={`${
            mobileShowChat ? "hidden sm:flex" : "flex"
          } w-full sm:w-2/5 border-r border-slate-200 dark:border-white/5 flex-col bg-white/50 dark:bg-dark-900/40`}
        >
          <div className="p-3.5 border-b border-slate-200 dark:border-white/5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Direct &amp; Group Chats</h3>
              <button
                type="button"
                onClick={() => setIsNewChatOpen(true)}
                className="p-1.5 rounded-xl bg-sphere-600 text-white hover:bg-sphere-500 transition-colors"
                title="Start new conversation"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 p-2">
            {filteredConversations.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No matching chats</p>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-colors ${
                    activeConv?.id === conv.id
                      ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/25"
                      : "hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <img
                    src={conv.avatar_url || conv.members_list[0]?.profile_picture}
                    alt={conv.title}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-white/10 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold truncate">{conv.title}</p>
                      <span className="text-[10px] opacity-70 flex-shrink-0">
                        {formatRelativeTime(conv.updated_at)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-[11px] opacity-80 truncate">
                        {conv.last_message?.content || "Click to start chatting..."}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Chat Area */}
        <div
          className={`${
            mobileShowChat ? "flex" : "hidden sm:flex"
          } flex-1 flex-col bg-slate-50 dark:bg-dark-950`}
        >
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-3.5 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/70 dark:bg-dark-900/60 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="sm:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <img
                    src={activeConv.avatar_url || activeConv.members_list[0]?.profile_picture}
                    alt={activeConv.title}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold">{activeConv.title}</p>
                    <p className="text-[10px] text-emerald-400">
                      {wsConnected ? "Live WebSocket Connected" : "Synced Chat"} &bull;{" "}
                      {activeConv.members_list.length} members
                    </p>
                  </div>
                </div>
              </div>

              {/* Chat Messages Log */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {currentMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                    <MessageSquarePlus className="w-8 h-8 text-sphere-500/50" />
                    <p className="text-xs font-semibold">
                      Say hello to start your conversation with {activeConv.title}
                    </p>
                  </div>
                ) : (
                  currentMessages.map((m) => {
                    const isMine = m.sender.username === currentUser.username;
                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-2 ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        {!isMine && (
                          <img
                            src={m.sender.profile_picture}
                            alt=""
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        )}
                        <div
                          className={`max-w-xs md:max-w-md p-3 rounded-2xl text-xs leading-relaxed ${
                            isMine
                              ? "bg-sphere-600 text-white rounded-br-sm shadow-md shadow-sphere-600/20"
                              : "bg-slate-200 dark:bg-dark-850 text-slate-900 dark:text-slate-100 rounded-bl-sm"
                          }`}
                        >
                          {!isMine && (
                            <p className="text-[10px] font-bold text-sphere-400 mb-1">
                              {m.sender.first_name}
                            </p>
                          )}
                          <p>{m.content}</p>
                          <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75">
                            <span>{formatRelativeTime(m.created_at)}</span>
                            {isMine && <CheckCheck className="w-3 h-3 text-emerald-300" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-200 dark:border-white/5 flex items-center gap-2 bg-white/70 dark:bg-dark-900/60"
              >
                <input
                  type="text"
                  placeholder={`Message ${activeConv.title}...`}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-xl bg-sphere-600 text-white hover:bg-sphere-500 shadow-lg shadow-sphere-500/25 transition-colors disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : null}
        </div>
      </div>

      {/* New DM Modal */}
      {isNewChatOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold">Start New Conversation</h3>
              <button
                onClick={() => setIsNewChatOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
              {allUsers
                .filter((u) => u.username !== currentUser.username)
                .map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleStartDM(u.username)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-left transition-colors"
                  >
                    <img
                      src={u.profile_picture}
                      alt={u.username}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {u.first_name} {u.last_name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">@{u.username}</p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
