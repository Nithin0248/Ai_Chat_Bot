import { Server } from "socket.io";
import { userFromToken } from "./middleware/auth.js";
import { handleUserMessage } from "./services/chatService.js";

export function initSocket(httpServer, clientUrl) {
  const io = new Server(httpServer, { cors: { origin: clientUrl, credentials: true } });

  io.use(async (socket, next) => {
    const user = await userFromToken(socket.handshake.auth?.token);
    if (!user) return next(new Error("Unauthorized"));
    socket.data.user = user;
    next();
  });

  io.on("connection", (socket) => {
    const room = `user:${socket.data.user._id}`;
    socket.join(room);

    socket.on("message:send", async (payload, ack) => {
      try {
        // reload so changed settings (bot name, prompt) apply immediately
        const user = (await userFromToken(socket.handshake.auth.token)) || socket.data.user;
        const result = await handleUserMessage({
          user,
          conversationId: payload?.conversationId,
          content: payload?.content,
          onTyping: (conversationId, typing) => io.to(room).emit("typing", { conversationId, typing }),
        });
        ack?.({ ok: true, ...JSON.parse(JSON.stringify(result)) });
      } catch (err) {
        io.to(room).emit("typing", { conversationId: payload?.conversationId, typing: false });
        ack?.({ ok: false, error: err.message });
      }
    });
  });

  return io;
}
