import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { generateReply } from "./ai.js";

/**
 * Saves the user's message, asks the AI, saves the reply.
 * Used by both the Socket.io handler and the REST fallback.
 */
export async function handleUserMessage({ user, conversationId, content, onTyping }) {
  const text = String(content || "").trim();
  if (!text) throw new Error("Message cannot be empty");
  if (text.length > 4000) throw new Error("Message too long (max 4000 characters)");

  let conversation = null;
  if (conversationId) {
    conversation = await Conversation.findOne({ _id: conversationId, user: user._id });
    if (!conversation) throw new Error("Conversation not found");
  } else {
    conversation = await Conversation.create({
      user: user._id,
      title: text.slice(0, 50) + (text.length > 50 ? "…" : ""),
    });
  }

  const userMessage = await Message.create({
    conversation: conversation._id,
    user: user._id,
    role: "user",
    content: text,
  });

  onTyping?.(conversation._id.toString(), true);

  const rows = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .select("role content")
    .lean();

  const { content: reply, latencyMs } = await generateReply({
    history: rows.map((m) => ({ role: m.role, content: m.content })),
    botName: user.settings.botName,
    systemPrompt: user.settings.systemPrompt,
  });

  const aiMessage = await Message.create({
    conversation: conversation._id,
    user: user._id,
    role: "assistant",
    content: reply,
    latencyMs,
  });

  conversation.updatedAt = new Date();
  await conversation.save();
  onTyping?.(conversation._id.toString(), false);

  return { conversation, userMessage, aiMessage };
}
