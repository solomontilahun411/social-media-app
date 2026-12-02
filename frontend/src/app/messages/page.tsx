"use client";

import React, { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Send, Phone, Video, MoreVertical, Search, Paperclip, Mic, CheckCheck } from "lucide-react";
import { mockConversations, mockCurrentUser } from "@/lib/mockData";
import { Conversation, Message } from "@/types";

function getWsBaseUrl(): string {
  const wsEnv = process.env.NEXT_PUBLIC_WS_URL;
  if (wsEnv) return wsEnv.replace(/\/+$/, "");
  const apiEnv = process.env.NEXT_PUBLIC_API_URL;
  if (apiEnv) {
    return apiEnv.replace(/^http/, "ws").replace(/\/+$/, "");
  }
  return "";
}

export default function MessagesPage() {
  const [conversations] = useState<Conversation[]>(mockConversations);
  const [activeConv, setActiveConv] = useState<Conversation>(mockConversations[0]);
  const [inputText, setInputText] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      conversation: 1,
      sender: mockConversations[0].members_list[1] || mockCurrentUser,
      content: "Hello Solomon! How is the real-time Django Channels backend coming along?",
      message_type: "text",
      is_read: true,
      created_at: "10:30 AM",
    },
    {
      id: 2,
      conversation: 1,
      sender: mockCurrentUser,
      content: "Everything is connected smoothly! WebSockets, JWT authentication, and multimodal AI endpoints are fully synced.",
      message_type: "text",
      is_read: true,
      created_at: "10:32 AM",
    },
    {
      id: 3,
      conversation: 1,
      sender: mockConversations[0].members_list[1] || mockCurrentUser,
      content: "Awesome. The glassmorphic UI cards render beautifully on mobile viewports too.",
      message_type: "text",
      is_read: true,
      created_at: "10:35 AM",
    },
  ]);

  useEffect(() => {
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
        if (!data.message || data.sender === mockCurrentUser.username) return;
        const incoming: Message = {
          id: Date.now(),
          conversation: activeConv.id,
          sender: activeConv.members_list[1] || mockCurrentUser,
          content: data.message,
          message_type: "text",
          is_read: true,
          created_at: "Just now",
        };
        setMessages((prev) => [...prev, incoming]);
      } catch {
        // Ignore malformed WebSocket payloads
      }
    };

    return () => {
      socket.close();
      wsRef.current = null;
      setWsConnected(false);
    };
  }, [activeConv]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const content = inputText.trim();

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && wsConnected) {
      wsRef.current.send(
        JSON.stringify({
          message: content,
          sender: mockCurrentUser.username,
        })
      );
    }

    const newMsg: Message = {
      id: Date.now(),
      conversation: activeConv.id,
      sender: mockCurrentUser,
      content,
      message_type: "text",
      is_read: true,
      created_at: "Just now",
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
  };

  return (
    <AppLayout showRightSidebar={false}>
      <div className="h-[calc(100vh-4rem)] md:h-screen flex">
        {/* Left: Chat List */}
        <div className="w-2/5 border-r border-slate-200 dark:border-white/5 flex flex-col bg-white/50 dark:bg-dark-900/40">
          <div className="p-3.5 border-b border-slate-200 dark:border-white/5">
            <h3 className="text-sm font-extrabold mb-2">Direct & Group Chats</h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search chats..."
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 p-2">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConv(conv)}
                className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-colors ${
                  activeConv.id === conv.id
                    ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/25"
                    : "hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200"
                }`}
              >
                <img
                  src={conv.avatar_url || conv.members_list[0]?.profile_picture}
                  alt={conv.title}
                  className="w-10 h-10 rounded-full object-cover ring-1 ring-white/10"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold truncate">{conv.title}</p>
                    <span className="text-[10px] opacity-70">{conv.updated_at}</span>
                  </div>
                  <p className="text-[11px] opacity-80 truncate mt-0.5">
                    {conv.last_message?.content || "Click to start chatting..."}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-50 dark:bg-dark-950">
          {/* Chat Header */}
          <div className="p-3.5 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/70 dark:bg-dark-900/60 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <img
                src={activeConv.avatar_url || activeConv.members_list[0]?.profile_picture}
                alt={activeConv.title}
                className="w-9 h-9 rounded-full object-cover"
              />
              <div>
                <p className="text-xs font-bold">{activeConv.title}</p>
                <p className="text-[10px] text-emerald-400">Online &bull; Encrypted</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><Phone className="w-4 h-4" /></button>
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><Video className="w-4 h-4" /></button>
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><MoreVertical className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map((m) => {
              const isMine = m.sender.username === mockCurrentUser.username;
              return (
                <div
                  key={m.id}
                  className={`flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"}`}
                >
                  {!isMine && (
                    <img src={m.sender.profile_picture} alt="" className="w-6 h-6 rounded-full object-cover" />
                  )}
                  <div
                    className={`max-w-xs md:max-w-md p-3 rounded-2xl text-xs leading-relaxed ${
                      isMine
                        ? "bg-sphere-600 text-white rounded-br-sm shadow-md shadow-sphere-600/20"
                        : "bg-slate-200 dark:bg-dark-850 text-slate-900 dark:text-slate-100 rounded-bl-sm"
                    }`}
                  >
                    {!isMine && (
                      <p className="text-[10px] font-bold text-sphere-400 mb-1">{m.sender.first_name}</p>
                    )}
                    <p>{m.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75">
                      <span>{m.created_at}</span>
                      {isMine && <CheckCheck className="w-3 h-3 text-emerald-300" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-white/5 flex items-center gap-2 bg-white/70 dark:bg-dark-900/60">
            <button type="button" className="p-2 text-slate-400 hover:text-white"><Paperclip className="w-4 h-4" /></button>
            <input
              type="text"
              placeholder="Write a message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
            />
            <button type="button" className="p-2 text-slate-400 hover:text-white"><Mic className="w-4 h-4" /></button>
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-sphere-600 text-white hover:bg-sphere-500 shadow-lg shadow-sphere-500/25 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
