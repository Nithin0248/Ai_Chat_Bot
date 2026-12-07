import OpenAI from "openai";

let client = null;
function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });
  }
  return client;
}

/**
 * history: [{ role: "user" | "assistant", content }]
 * Returns { content, latencyMs }
 */
export async function generateReply({ history, botName, systemPrompt }) {
  const started = Date.now();
  const ai = getClient();

  if (!ai) {
    const last = history[history.length - 1]?.content || "";
    await new Promise((r) => setTimeout(r, 600));
    return {
      content:
        `Hi, I'm ${botName} running in demo mode because no OPENAI_API_KEY is set on the server.\n\n` +
        `You said: "${last.slice(0, 300)}"\n\nAdd a key to backend/.env to get real AI answers.`,
      latencyMs: Date.now() - started,
    };
  }

  try {
    const res = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: `${systemPrompt}\nYour name is ${botName}.` },
        ...history.slice(-20),
      ],
    });
    return {
      content: res.choices[0]?.message?.content?.trim() || "(empty response)",
      latencyMs: Date.now() - started,
    };
  } catch (err) {
    console.error("AI error:", err.message);
    return {
      content: "Sorry, I couldn't reach the AI service right now. Please try again in a moment.",
      latencyMs: Date.now() - started,
    };
  }
}
