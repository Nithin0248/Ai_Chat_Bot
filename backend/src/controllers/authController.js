import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  settings: u.settings,
});

export async function signup(req, res) {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password are required" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ error: "Email already registered" });

  const isAdmin =
    process.env.ADMIN_EMAIL && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role: isAdmin ? "admin" : "user",
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateSettings(req, res) {
  const { botName, theme, systemPrompt } = req.body || {};
  const s = req.user.settings;
  if (typeof botName === "string" && botName.trim()) s.botName = botName.trim().slice(0, 40);
  if (theme === "light" || theme === "dark") s.theme = theme;
  if (typeof systemPrompt === "string") s.systemPrompt = systemPrompt.slice(0, 1000);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
}
