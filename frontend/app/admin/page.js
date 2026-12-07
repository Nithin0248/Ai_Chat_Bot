"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) return router.replace("/login");
    if (user.role !== "admin") return router.replace("/chat");
    Promise.all([api("/api/admin/stats"), api("/api/admin/users")])
      .then(([s, u]) => {
        setStats(s);
        setUsers(u.users);
      })
      .catch((e) => setError(e.message));
  }, [user, loading, router]);

  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!stats) return <div className="flex h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;

  const max = Math.max(1, ...stats.messagesPerDay.map((d) => d.count));
  const rated = stats.ai.thumbsUp + stats.ai.thumbsDown;
  const satisfaction = rated ? Math.round((stats.ai.thumbsUp / rated) * 100) + "%" : "–";

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin analytics</h1>
        <Link href="/chat" className="btn-ghost">
          ← Back to chat
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Users" value={stats.totals.users} />
        <Stat label="Active (7d)" value={stats.totals.activeUsers7d} />
        <Stat label="Conversations" value={stats.totals.conversations} />
        <Stat label="Messages" value={stats.totals.messages} />
        <Stat label="Avg AI latency" value={`${stats.ai.avgLatencyMs} ms`} />
        <Stat label="👍" value={stats.ai.thumbsUp} />
        <Stat label="👎" value={stats.ai.thumbsDown} />
        <Stat label="Satisfaction" value={satisfaction} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 font-medium">Messages, last 7 days</h2>
        {stats.messagesPerDay.length === 0 ? (
          <p className="text-sm text-slate-500">No activity yet.</p>
        ) : (
          <div className="flex h-40 items-end gap-3">
            {stats.messagesPerDay.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-slate-500">{d.count}</span>
                <div className="w-full rounded-t bg-indigo-500" style={{ height: `${(d.count / max) * 100}%` }} />
                <span className="text-[10px] text-slate-500">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 font-medium">Recent feedback</h2>
        {stats.recentFeedback.length === 0 && <p className="text-sm text-slate-500">No ratings yet.</p>}
        <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
          {stats.recentFeedback.map((f) => (
            <li key={f._id} className="py-2">
              <span className="mr-2">{f.rating === 1 ? "👍" : "👎"}</span>
              <span className="text-slate-500">{f.user?.email}</span>
              <p className="mt-1 line-clamp-2">{f.content}</p>
              {f.feedback && <p className="mt-1 text-slate-500">“{f.feedback}”</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 font-medium">Users</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="py-1.5">{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
