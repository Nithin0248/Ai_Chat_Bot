"use client";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function SettingsModal({ onClose }) {
  const { user, saveSettings } = useAuth();
  const [form, setForm] = useState({
    botName: user.settings.botName,
    theme: user.settings.theme,
    systemPrompt: user.settings.systemPrompt,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await saveSettings(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={save}
        className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold">Chatbot settings</h2>

        <label className="block space-y-1 text-sm">
          <span className="text-slate-500">Chatbot name</span>
          <input
            className="input"
            value={form.botName}
            maxLength={40}
            onChange={(e) => setForm({ ...form, botName: e.target.value })}
          />
        </label>

        <div className="space-y-1 text-sm">
          <span className="text-slate-500">Theme</span>
          <div className="flex gap-2">
            {["light", "dark"].map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setForm({ ...form, theme: t })}
                className={`btn-ghost flex-1 capitalize ${form.theme === t ? "!border-indigo-500 !bg-indigo-500/10" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="text-slate-500">Personality / instructions</span>
          <textarea
            className="input min-h-[100px]"
            value={form.systemPrompt}
            maxLength={1000}
            onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
          />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
