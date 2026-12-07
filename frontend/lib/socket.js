import { io } from "socket.io-client";
import { API_URL } from "./api";

let socket = null;
let currentToken = null;

export function getSocket(token) {
  if (socket && currentToken === token) return socket;
  socket?.disconnect();
  currentToken = token;
  socket = io(API_URL, { auth: { token }, transports: ["websocket", "polling"] });
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
  currentToken = null;
}
