import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { handleUserMessage } from "../services/chatService.js";

const validId = (id) => mongoose.isValidObjectId(id);

export async function listConversations(req, res) {
  const items = await Conversation.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(100);
  res.json({ conversations: items });
}

export async function getMessages(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  const convo = await Conversation.findOne({ _id: req.params.id, user: req.user._id });
  if (!convo) return res.status(404).json({ error: "Conversation not found" });
  const messages = await Message.find({ conversation: convo._id }).sort({ createdAt: 1 });
  res.json({ conversation: convo, messages });
}

export async function renameConversation(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  const title = String(req.body?.title || "").trim().slice(0, 120);
  if (!title) return res.status(400).json({ error: "Title required" });
  const convo = await Conversation.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { title },
    { new: true }
  );
  if (!convo) return res.status(404).json({ error: "Conversation not found" });
  res.json({ conversation: convo });
}

export async function deleteConversation(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  const convo = await Conversation.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!convo) return res.status(404).json({ error: "Conversation not found" });
  await Message.deleteMany({ conversation: convo._id });
  res.json({ ok: true });
}

export async function rateMessage(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  const { rating, feedback } = req.body || {};
  if (![-1, 0, 1].includes(rating)) return res.status(400).json({ error: "Rating must be -1, 0 or 1" });
  const msg = await Message.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, role: "assistant" },
    { rating, feedback: String(feedback || "").slice(0, 500) },
    { new: true }
  );
  if (!msg) return res.status(404).json({ error: "Message not found" });
  res.json({ message: msg });
}

// REST fallback in case WebSockets are blocked
export async function sendMessage(req, res) {
  try {
    const result = await handleUserMessage({
      user: req.user,
      conversationId: req.body?.conversationId,
      content: req.body?.content,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
