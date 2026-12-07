"use client";

import { useState } from "react";
import { api } from "../lib/api";

export default function MessageBubble({ message, botName }) {
  const isUser = message.role === "user";
  const [rating, setRating] = useState(message.rating || 0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState(message.feedback || "");
  const [saved, setSaved] = useState(false);

  async function rate(value) {
    const next = rating === value ? 0 : value;
    setRating(next);
    try {
      await api(`/api/chat/messages/${message._id}/rating`, { method: "PATCH", body: { rating: next, feedback } });
      if (next !== 0) setShowFeedback(true);
    } catch {
      setRating(rating);
    }
  }

  async function sendFeedback() {
    await api(`/api/chat/messages/${message._id}/rating`, { method: "PATCH", body: { rating, feedback } });
    setSaved(true);
    setShowFeedback(false);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] sm:max-w-[70%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        <span className="px-1 text-xs text-slate-500">{isUser ? "You" : botName}</span>
        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "rounded-br-sm bg-indigo-600 text-white"
              : "rounded-bl-sm border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          {message.content}
        </div>

        {!isUser && message._id && !String(message._id).startsWith("tmp-") && (
          <div className="flex items-center gap-2 px-1 text-sm">
            <button
              onClick={() => rate(1)}
              className={`rounded px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-800 ${rating === 1 ? "bg-emerald-500/20" : ""}`}
              title="Good response"
            >
              👍
            </button>
            <button
              onClick={() => rate(-1)}
              className={`rounded px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-800 ${rating === -1 ? "bg-red-500/20" : ""}`}
              title="Bad response"
            >
              👎
            </button>
            {saved && <span className="text-xs text-emerald-500">Thanks for the feedback</span>}
          </div>
        )}

        {showFeedback && (
          <div className="flex w-full gap-2">
            <input
              className="input"
              placeholder="Tell us more (optional)"
              value={feedback}
              maxLength={500}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <button className="btn" onClick={sendFeedback}>
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
