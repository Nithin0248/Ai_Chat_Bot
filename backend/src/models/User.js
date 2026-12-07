import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    settings: {
      botName: { type: String, default: "Nova", maxlength: 40 },
      theme: { type: String, enum: ["light", "dark"], default: "dark" },
      systemPrompt: {
        type: String,
        default: "You are a helpful, friendly AI assistant. Keep answers clear and concise.",
        maxlength: 1000,
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
