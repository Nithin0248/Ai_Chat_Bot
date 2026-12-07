import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export async function stats(req, res) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [users, conversations, messages, aiAgg, perDay, activeUsers, recentFeedback] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Message.countDocuments(),
    Message.aggregate([
      { $match: { role: "assistant" } },
      {
        $group: {
          _id: null,
          avgLatency: { $avg: "$latencyMs" },
          up: { $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] } },
          down: { $sum: { $cond: [{ $eq: ["$rating", -1] }, 1, 0] } },
        },
      },
    ]),
    Message.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Message.distinct("user", { createdAt: { $gte: since } }),
    Message.find({ role: "assistant", rating: { $ne: 0 } })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate("user", "name email")
      .select("content rating feedback user updatedAt"),
  ]);

  const a = aiAgg[0] || { avgLatency: 0, up: 0, down: 0 };
  res.json({
    totals: { users, conversations, messages, activeUsers7d: activeUsers.length },
    ai: {
      avgLatencyMs: Math.round(a.avgLatency || 0),
      thumbsUp: a.up,
      thumbsDown: a.down,
    },
    messagesPerDay: perDay.map((d) => ({ date: d._id, count: d.count })),
    recentFeedback,
  });
}

export async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 }).limit(100).select("name email role createdAt");
  res.json({ users });
}
