"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { api, getToken } from "../../lib/api";
import { getSocket } from "../../lib/socket";
import MessageBubble from "../../components/MessageBubble";
import SettingsModal from "../../components/SettingsModal";

export default function ChatPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const activeRef = useRef(null);
  const bottomRef = useRef(null);

  activeRef.current = activeId;

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const loadConversations = useCallback(async () => {
    const d = await api("/api/chat/conversations");
    setConversations(d.conversations);
  }, []);

  useEffect(() => {
    if (user) loadConversations().catch(() => {});
  }, [user, loadConversations]);

  // socket: typing indicator
  useEffect(() => {
    if (!user) return;
    const socket = getSocket(getToken());
    const onTyping = ({ conversationId, typing }) => {
      if (!conversationId || conversationId === activeRef.current || activeRef.current === null) setTyping(typing);
    };
    socket.on("typing", onTyping);
    socket.on("connect_error", () => setError("Realtime connection failed. Is the backend running?"));
    socket.on("connect", () => setError(""));
    return () => {
      socket.off("typing", onTyping);
    };
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  async function openConversation(id) {
    setActiveId(id);
    setSidebarOpen(false);
    setError("");
    const d = await api(`/api/chat/conversations/${id}`);
    setMessages(d.messages);
  }

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setSidebarOpen(false);
    setError("");
  }

  async function removeConversation(id, e) {
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;
    await api(`/api/chat/conversations/${id}`, { method: "DELETE" });
    setConversations((c) => c.filter((x) => x._id !== id));
    if (id === activeId) newChat();
  }

  function send(e) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || typing) return;
    setInput("");
    setError("");
    const tmpId = `tmp-${Date.now()}`;
    setMessages((m) => [...m, { _id: tmpId, role: "user", content: text }]);
    setTyping(true);

    const socket = getSocket(getToken());
    socket.emit("message:send", { conversationId: activeId, content: text }, (res) => {
      setTyping(false);
      if (!res?.ok) {
        setError(res?.error || "Something went wrong");
        setMessages((m) => m.filter((x) => x._id !== tmpId));
        return;
      }
      setMessages((m) => [...m.filter((x) => x._id !== tmpId), res.userMessage, res.aiMessage]);
      if (!activeRef.current) setActiveId(res.conversation._id);
      loadConversations().catch(() => {});
    });
  }

  if (loading || !user) {
    return <div className="flex h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;
  }

  const botName = user.settings.botName;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-3">
          <button className="btn w-full" onClick={newChat}>
            + New chat
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2">
          {conversations.length === 0 && <p className="px-2 py-4 text-sm text-slate-500">No conversations yet.</p>}
          {conversations.map((c) => (
            <div
              key={c._id}
              onClick={() => openConversation(c._id)}
              className={`group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${
                c._id === activeId ? "bg-slate-100 dark:bg-slate-800" : ""
              }`}
            >
              <span className="truncate">{c.title}</span>
              <button
                onClick={(e) => removeConversation(c._id, e)}
                className="ml-2 hidden text-slate-400 hover:text-red-500 group-hover:block"
                title="Delete"
              >
                ✕
              </button>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-3 text-sm dark:border-slate-800">
          <div className="truncate text-slate-500">{user.name}</div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => setShowSettings(true)}>
              Settings
            </button>
            {user.role === "admin" && (
              <Link href="/admin" className="btn-ghost">
                Admin
              </Link>
            )}
            <button
              className="btn-ghost"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </aside>
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Chat */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <button className="btn-ghost md:hidden" onClick={() => setSidebarOpen(true)}>
            ☰
          </button>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
            {botName.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold">{botName}</div>
            <div className="text-xs text-emerald-500">online</div>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
          {messages.length === 0 && !typing && (
            <div className="mx-auto mt-24 max-w-md text-center">
              <h2 className="text-xl font-semibold">Hi {user.name.split(" ")[0]}, I'm {botName}.</h2>
              <p className="mt-2 text-sm text-slate-500">Ask me anything to get started.</p>
            </div>
          )}
          {messages.map((m) => (
            <MessageBubble key={m._id} message={m} botName={botName} />
          ))}
          {typing && (
            <div className="flex">
              <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <span className="inline-flex gap-1">
                  {[0, 150, 300].map((d) => (
                    <span
                      key={d}
                      className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                      style={{ animationDelay: `${d}ms` }}
                    />
                  ))}
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <div className="px-4 pb-2 text-sm text-red-500">{error}</div>}

        <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-4 dark:border-slate-800">
          <textarea
            className="input max-h-40 resize-none"
            rows={1}
            placeholder={`Message ${botName}…`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
          />
          <button className="btn" disabled={!input.trim() || typing}>
            Send
          </button>
        </form>
      </main>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
