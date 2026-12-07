import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    rating: { type: Number, enum: [-1, 0, 1], default: 0 },
    feedback: { type: String, default: "", maxlength: 500 },
    latencyMs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
